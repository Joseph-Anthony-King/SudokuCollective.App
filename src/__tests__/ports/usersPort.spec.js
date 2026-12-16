import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import { useAdminStore } from '@/stores/adminStore';

vi.mock('axios');
vi.mock('@/stores/adminStore', () => ({ useAdminStore: vi.fn() }));

const anonymousHeaders = {
  accept: 'application/json',
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
};
const authenticatedHeaders = { ...anonymousHeaders, Authorization: 'Bearer token' };

describe('UsersPort', () => {
  let UsersPort;

  beforeEach(async () => {
    vi.stubEnv('VITE_APP_API_URL', 'https://api.example.test/');
    vi.stubEnv('VITE_APP_LICENSE', 'request-license');
    vi.stubEnv('VITE_APP_ID', '42');
    vi.stubEnv('NODE_ENV', 'production');
    vi.mocked(useAdminStore).mockReturnValue({
      getToken: vi.fn(() => 'token'),
      getUser: vi.fn(() => ({ id: 7 })),
    });
    vi.resetModules();
    ({ UsersPort } = await import('@/ports/usersPort'));
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('gets a user with the authenticated envelope', async () => {
    const response = { data: { id: 7 } };
    vi.mocked(axios).mockResolvedValue(response);

    await expect(UsersPort.getUserAsync(7)).resolves.toBe(response);
    expect(axios).toHaveBeenCalledWith({
      method: 'POST',
      url: 'https://api.example.test/api/v1/users/7',
      headers: authenticatedHeaders,
      data: {
        license: 'request-license',
        requestorId: 7,
        appId: '42',
        paginator: {},
        payload: {},
      },
    });
  });

  it('updates the current user', async () => {
    vi.mocked(axios).mockResolvedValue({ data: {} });
    const update = {
      userName: 'joe',
      firstName: 'Joe',
      lastName: 'King',
      nickName: 'JK',
      email: 'joe@example.test',
    };

    await UsersPort.putUpdateUserAsync(update);
    expect(axios).toHaveBeenCalledWith({
      method: 'PUT',
      url: 'https://api.example.test/api/v1/users/7',
      headers: authenticatedHeaders,
      data: {
        license: 'request-license',
        requestorId: 7,
        appId: '42',
        paginator: {},
        payload: update,
      },
    });
  });

  it('confirms an email with the token in the path', async () => {
    vi.mocked(axios).mockResolvedValue({ data: {} });

    await UsersPort.getConfirmEmailAsync('abc');
    expect(axios).toHaveBeenCalledWith({
      method: 'GET',
      url: 'https://api.example.test/api/v1/users/ConfirmEmail/abc',
      headers: anonymousHeaders,
    });
  });

  it('requests a password reset for an email address', async () => {
    vi.mocked(axios).mockResolvedValue({ data: {} });

    await UsersPort.postRequestPasswordResetAsync('joe@example.test');
    expect(axios).toHaveBeenCalledWith({
      method: 'POST',
      url: 'https://api.example.test/api/v1/users/RequestPasswordReset',
      headers: anonymousHeaders,
      data: { license: 'request-license', email: 'joe@example.test' },
    });
  });

  it('resets a password using the token in the path', async () => {
    vi.mocked(axios).mockResolvedValue({ data: {} });

    await UsersPort.putResetPasswordAsync('abc', 'new-secret');
    expect(axios).toHaveBeenCalledWith({
      method: 'PUT',
      url: 'https://api.example.test/api/v1/users/ResetPassword/abc',
      headers: anonymousHeaders,
      data: { newPassword: 'new-secret' },
    });
  });

  it('resends a password reset for a user', async () => {
    vi.mocked(axios).mockResolvedValue({ data: {} });

    await UsersPort.putResendPasswordResetAsync(7);
    expect(axios).toHaveBeenCalledWith({
      method: 'PUT',
      url: 'https://api.example.test/api/v1/users/ResendPasswordReset',
      headers: anonymousHeaders,
      data: { userId: 7, appId: '42' },
    });
  });

  it('returns the requested test error without making a request', async () => {
    await expect(UsersPort.getUserAsync(7, true)).resolves.toEqual(
      new Error('testErrorHandling is true, testing error handling...'),
    );
    expect(useAdminStore).not.toHaveBeenCalled();
    expect(axios).not.toHaveBeenCalled();
  });

  it('returns request errors instead of throwing', async () => {
    const error = new Error('Request failed');
    vi.mocked(axios).mockRejectedValue(error);

    await expect(UsersPort.postRequestPasswordResetAsync('joe@example.test')).resolves.toBe(error);
  });

  it.each([
    {
      invoke: () => UsersPort.getUserAsync('7'),
      message: 'id must be an integer',
    },
    {
      invoke: () => UsersPort.putUpdateUserAsync(null),
      message: 'No data provided for putUpdateUserAsync',
    },
    {
      invoke: () => UsersPort.getConfirmEmailAsync(''),
      message: 'token is required for getConfirmEmailAsync',
    },
    {
      invoke: () => UsersPort.postRequestPasswordResetAsync(''),
      message: 'email is required for postRequestPasswordResetAsync',
    },
    {
      invoke: () => UsersPort.putResetPasswordAsync('abc', ''),
      message: 'newPassword is required for putResetPasswordAsync',
    },
    {
      invoke: () => UsersPort.putResendPasswordResetAsync('7'),
      message: 'userId must be an integer',
    },
  ])('returns a validation error: $message', async ({ invoke, message }) => {
    await expect(invoke()).resolves.toEqual(new Error(message));
    expect(axios).not.toHaveBeenCalled();
  });
});
