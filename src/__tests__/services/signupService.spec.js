import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SignupPort } from '@/ports/signupPort';
import { StaticServiceMethods } from '@/services/common';
import { SignupService } from '@/services/signupService';

vi.mock('@/ports/signupPort', () => ({
  SignupPort: { postSignupAsync: vi.fn(), putResendEmailConfirmationAsync: vi.fn() },
}));
vi.mock('@/services/common', () => ({
  StaticServiceMethods: { processFailedResponse: vi.fn() },
}));

describe('SignupService', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production');
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  describe('postSignupAsync', () => {
    it.each([null, undefined, 'new'])(
      'rejects signup data %j without calling the port',
      async (data) => {
        await expect(SignupService.postSignupAsync(data)).resolves.toEqual({
          isSuccess: false,
          message: 'Signup data must be an object',
        });
        expect(SignupPort.postSignupAsync).not.toHaveBeenCalled();
      },
    );

    it('maps the created user and marks it as signed up', async () => {
      vi.mocked(SignupPort.postSignupAsync).mockResolvedValue({
        data: {
          isSuccess: true,
          message: 'Signed up',
          payload: [
            {
              user: {
                id: 3,
                userName: 'new',
                email: 'new@example.com',
                isEmailConfirmed: false,
              },
              token: 'jwt',
              tokenExpirationDate: '2030-01-01',
            },
          ],
        },
      });

      const result = await SignupService.postSignupAsync({ userName: 'new' });

      expect(SignupPort.postSignupAsync).toHaveBeenCalledWith({ userName: 'new' });
      expect(result.isSuccess).toBe(true);
      expect(result.message).toBe('Signed up');
      expect(result.token).toBe('jwt');
      expect(result.tokenExpirationDate).toBe('2030-01-01');
      expect(result.user.userName).toBe('new');
      expect(result.user.isSignedUp).toBe(true);
      expect(result.user.isLoggedIn).toBe(false);
    });

    it('extracts and processes a returned HTTP error response', async () => {
      const response = { status: 400, data: { isSuccess: false, message: 'Email taken' } };
      vi.mocked(SignupPort.postSignupAsync).mockResolvedValue({ response });

      await expect(SignupService.postSignupAsync({})).resolves.toEqual({
        isSuccess: false,
        message: 'Email taken',
      });
      expect(StaticServiceMethods.processFailedResponse).toHaveBeenCalledWith(response);
    });
  });

  describe('putResendEmailConfirmationAsync', () => {
    it.each(['3', undefined, null])(
      'rejects requestor ID %j without calling the port',
      async (requestorId) => {
        await expect(SignupService.putResendEmailConfirmationAsync(requestorId)).resolves.toEqual({
          isSuccess: false,
          message: 'Requestor ID must be a number',
        });
        expect(SignupPort.putResendEmailConfirmationAsync).not.toHaveBeenCalled();
      },
    );

    it('returns the outcome of the resend request', async () => {
      vi.mocked(SignupPort.putResendEmailConfirmationAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Sent' },
      });

      await expect(SignupService.putResendEmailConfirmationAsync(3)).resolves.toEqual({
        isSuccess: true,
        message: 'Sent',
      });
      expect(SignupPort.putResendEmailConfirmationAsync).toHaveBeenCalledWith(3);
    });

    it('reports a rejected request', async () => {
      vi.mocked(SignupPort.putResendEmailConfirmationAsync).mockRejectedValue(new Error('Down'));

      await expect(SignupService.putResendEmailConfirmationAsync(3)).resolves.toEqual({
        isSuccess: false,
        message: 'Down',
      });
    });
  });
});
