import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UsersPort } from '@/ports/usersPort';
import { StaticServiceMethods } from '@/services/common';
import { UsersService } from '@/services/usersService';

vi.mock('@/ports/usersPort', () => ({
  UsersPort: {
    getUserAsync: vi.fn(),
    putUpdateUserAsync: vi.fn(),
    getConfirmEmailAsync: vi.fn(),
    postRequestPasswordResetAsync: vi.fn(),
    putResetPasswordAsync: vi.fn(),
    putResendPasswordResetAsync: vi.fn(),
  },
}));
vi.mock('@/services/common', () => ({
  StaticServiceMethods: { processFailedResponse: vi.fn() },
}));

const userPayload = { id: 7, userName: 'player', email: 'pat@example.com' };

describe('UsersService', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production');
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  describe('getUserAsync', () => {
    it.each(['7', undefined, null])('rejects user ID %j without calling the port', async (id) => {
      await expect(UsersService.getUserAsync(id)).resolves.toEqual({
        isSuccess: false,
        message: 'User ID must be a number',
      });
      expect(UsersPort.getUserAsync).not.toHaveBeenCalled();
    });

    it('maps the flat user payload to a User', async () => {
      vi.mocked(UsersPort.getUserAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Found', payload: [userPayload] },
      });

      const result = await UsersService.getUserAsync(7);

      expect(UsersPort.getUserAsync).toHaveBeenCalledWith(7);
      expect(result.isSuccess).toBe(true);
      expect(result.user.id).toBe(7);
      expect(result.user.email).toBe('pat@example.com');
    });

    it('reports a rejected request', async () => {
      vi.mocked(UsersPort.getUserAsync).mockRejectedValue(new Error('Offline'));

      await expect(UsersService.getUserAsync(7)).resolves.toEqual({
        isSuccess: false,
        message: 'Offline',
      });
    });
  });

  describe('putUpdateUserAsync', () => {
    it.each([
      ['null', null],
      ['a string', 'player'],
    ])('rejects update data that is %s without calling the port', async (_, data) => {
      await expect(UsersService.putUpdateUserAsync(data)).resolves.toEqual({
        isSuccess: false,
        message: 'Update data must be an object',
      });
      expect(UsersPort.putUpdateUserAsync).not.toHaveBeenCalled();
    });

    it('rejects update data without a numeric user ID', async () => {
      await expect(UsersService.putUpdateUserAsync({ id: '7', nickName: 'P' })).resolves.toEqual({
        isSuccess: false,
        message: 'User ID must be a number',
      });
      expect(UsersPort.putUpdateUserAsync).not.toHaveBeenCalled();
    });

    it('maps the nested user from the update payload', async () => {
      vi.mocked(UsersPort.putUpdateUserAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Updated', payload: [{ user: userPayload }] },
      });

      const result = await UsersService.putUpdateUserAsync({ id: 7, nickName: 'P' });

      expect(UsersPort.putUpdateUserAsync).toHaveBeenCalledWith({ id: 7, nickName: 'P' });
      expect(result.user.userName).toBe('player');
      expect(result.message).toBe('Updated');
    });

    it('extracts and processes a returned HTTP error response', async () => {
      const response = { status: 400, data: { isSuccess: false, message: 'Invalid' } };
      vi.mocked(UsersPort.putUpdateUserAsync).mockResolvedValue({ response });

      await expect(UsersService.putUpdateUserAsync({ id: 7 })).resolves.toEqual({
        isSuccess: false,
        message: 'Invalid',
      });
      expect(StaticServiceMethods.processFailedResponse).toHaveBeenCalledWith(response);
    });
  });

  describe('getConfirmEmailAsync', () => {
    it.each(['', undefined, 42])('rejects token %j without calling the port', async (token) => {
      await expect(UsersService.getConfirmEmailAsync(token)).resolves.toEqual({
        isSuccess: false,
        message: 'Token must be a string',
      });
      expect(UsersPort.getConfirmEmailAsync).not.toHaveBeenCalled();
    });

    it('returns the confirmation details', async () => {
      vi.mocked(UsersPort.getConfirmEmailAsync).mockResolvedValue({
        data: {
          isSuccess: true,
          message: 'Confirmed',
          payload: [{ confirmationType: 'Email', userName: 'player', email: 'pat@example.com' }],
        },
      });

      await expect(UsersService.getConfirmEmailAsync('token')).resolves.toEqual({
        isSuccess: true,
        message: 'Confirmed',
        confirmationType: 'Email',
        userName: 'player',
        email: 'pat@example.com',
      });
    });
  });

  describe('postRequestPasswordResetAsync', () => {
    it.each(['', undefined, 42])('rejects email %j without calling the port', async (email) => {
      await expect(UsersService.postRequestPasswordResetAsync(email)).resolves.toEqual({
        isSuccess: false,
        message: 'Email must be a string',
      });
      expect(UsersPort.postRequestPasswordResetAsync).not.toHaveBeenCalled();
    });

    it('maps the user that will receive the reset request', async () => {
      vi.mocked(UsersPort.postRequestPasswordResetAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Requested', payload: [userPayload] },
      });

      const result = await UsersService.postRequestPasswordResetAsync('pat@example.com');

      expect(UsersPort.postRequestPasswordResetAsync).toHaveBeenCalledWith('pat@example.com');
      expect(result.user.id).toBe(7);
      expect(result.message).toBe('Requested');
    });
  });

  describe('putResetPasswordAsync', () => {
    it.each([
      ['token is missing', '', 'secret', 'Token must be a string'],
      ['token is not a string', 42, 'secret', 'Token must be a string'],
      ['new password is missing', 'token', '', 'New password must be a string'],
      ['new password is not a string', 'token', 42, 'New password must be a string'],
    ])('rejects when %s without calling the port', async (_, token, newPassword, message) => {
      await expect(UsersService.putResetPasswordAsync(token, newPassword)).resolves.toEqual({
        isSuccess: false,
        message,
      });
      expect(UsersPort.putResetPasswordAsync).not.toHaveBeenCalled();
    });

    it('passes the token and new password through and returns the outcome', async () => {
      vi.mocked(UsersPort.putResetPasswordAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Reset' },
      });

      await expect(UsersService.putResetPasswordAsync('token', 'secret')).resolves.toEqual({
        isSuccess: true,
        message: 'Reset',
      });
      expect(UsersPort.putResetPasswordAsync).toHaveBeenCalledWith('token', 'secret');
    });
  });

  describe('putResendPasswordResetAsync', () => {
    it.each(['7', undefined, null])(
      'rejects user ID %j without calling the port',
      async (userId) => {
        await expect(UsersService.putResendPasswordResetAsync(userId)).resolves.toEqual({
          isSuccess: false,
          message: 'User ID must be a number',
        });
        expect(UsersPort.putResendPasswordResetAsync).not.toHaveBeenCalled();
      },
    );

    it('returns the outcome of the resend request', async () => {
      vi.mocked(UsersPort.putResendPasswordResetAsync).mockResolvedValue({
        data: { isSuccess: false, message: 'Too many requests' },
      });

      await expect(UsersService.putResendPasswordResetAsync(7)).resolves.toEqual({
        isSuccess: false,
        message: 'Too many requests',
      });
      expect(UsersPort.putResendPasswordResetAsync).toHaveBeenCalledWith(7);
    });
  });
});
