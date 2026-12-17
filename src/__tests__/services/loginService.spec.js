import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginPort } from '@/ports/loginPort';
import { StaticServiceMethods } from '@/services/common';
import { LoginService } from '@/services/loginService';

vi.mock('@/ports/loginPort', () => ({
  LoginPort: { postLoginAsync: vi.fn(), postConfirmUserNameAsync: vi.fn() },
}));
vi.mock('@/services/common', () => ({
  StaticServiceMethods: { processFailedResponse: vi.fn() },
}));

const userPayload = {
  id: 7,
  userName: 'player',
  firstName: 'Pat',
  lastName: 'Player',
  nickName: 'P',
  fullName: 'Pat Player',
  email: 'pat@example.com',
  isEmailConfirmed: true,
  receivedRequestToUpdateEmail: false,
  receivedRequestToUpdatePassword: false,
  isActive: true,
  isSuperUser: false,
  isAdmin: false,
  dateCreated: '2024-01-01',
  dateUpdated: '2024-01-02',
};

describe('LoginService', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production');
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  describe('postLoginAsync', () => {
    it.each([null, undefined, 'player'])(
      'rejects login data %j without calling the port',
      async (data) => {
        await expect(LoginService.postLoginAsync(data)).resolves.toEqual({
          isSuccess: false,
          message: 'Login data must be an object',
        });
        expect(LoginPort.postLoginAsync).not.toHaveBeenCalled();
      },
    );

    it('maps the logged in user, token and expiration date', async () => {
      vi.mocked(LoginPort.postLoginAsync).mockResolvedValue({
        data: {
          isSuccess: true,
          message: 'Logged in',
          payload: [{ user: userPayload, token: 'jwt', tokenExpirationDate: '2030-01-01' }],
        },
      });

      const result = await LoginService.postLoginAsync({ userName: 'player', password: 'pw' });

      expect(LoginPort.postLoginAsync).toHaveBeenCalledWith({ userName: 'player', password: 'pw' });
      expect(result.isSuccess).toBe(true);
      expect(result.message).toBe('Logged in');
      expect(result.token).toBe('jwt');
      expect(result.tokenExpirationDate).toBe('2030-01-01');
      expect(result.user.id).toBe(7);
      expect(result.user.userName).toBe('player');
      expect(result.user.isLoggedIn).toBe(true);
      expect(result.user.isSignedUp).toBe(false);
      expect(StaticServiceMethods.processFailedResponse).not.toHaveBeenCalled();
    });

    it('returns the failure message without a user when login is rejected', async () => {
      vi.mocked(LoginPort.postLoginAsync).mockResolvedValue({
        data: { isSuccess: false, message: 'Invalid credentials' },
      });

      await expect(LoginService.postLoginAsync({})).resolves.toEqual({
        isSuccess: false,
        message: 'Invalid credentials',
      });
    });

    it('extracts and processes a returned HTTP error response', async () => {
      const response = { status: 401, data: { isSuccess: false, message: 'Unauthorized' } };
      vi.mocked(LoginPort.postLoginAsync).mockResolvedValue({ response });

      await expect(LoginService.postLoginAsync({})).resolves.toEqual({
        isSuccess: false,
        message: 'Unauthorized',
      });
      expect(StaticServiceMethods.processFailedResponse).toHaveBeenCalledWith(response);
    });

    it('logs port errors in development mode', async () => {
      vi.stubEnv('NODE_ENV', 'development');
      const error = new Error('Network failed');
      vi.mocked(LoginPort.postLoginAsync).mockResolvedValue(error);
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

      await expect(LoginService.postLoginAsync({})).resolves.toEqual({
        isSuccess: false,
        message: 'Network failed',
      });
      expect(consoleError).toHaveBeenCalledWith('error: ', error);
    });
  });

  describe('postConfirmUserNameAsync', () => {
    it.each(['', undefined, 42])('rejects email %j without calling the port', async (email) => {
      await expect(LoginService.postConfirmUserNameAsync(email)).resolves.toEqual({
        isSuccess: false,
        message: 'Email must be a string',
      });
      expect(LoginPort.postConfirmUserNameAsync).not.toHaveBeenCalled();
    });

    it('returns the user name for the email address', async () => {
      vi.mocked(LoginPort.postConfirmUserNameAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Found', payload: [{ userName: 'player' }] },
      });

      await expect(LoginService.postConfirmUserNameAsync('pat@example.com')).resolves.toEqual({
        isSuccess: true,
        message: 'Found',
        userName: 'player',
      });
      expect(LoginPort.postConfirmUserNameAsync).toHaveBeenCalledWith('pat@example.com');
    });

    it('reports a rejected request', async () => {
      vi.mocked(LoginPort.postConfirmUserNameAsync).mockRejectedValue(new Error('Timeout'));

      await expect(LoginService.postConfirmUserNameAsync('pat@example.com')).resolves.toEqual({
        isSuccess: false,
        message: 'Timeout',
      });
    });
  });
});
