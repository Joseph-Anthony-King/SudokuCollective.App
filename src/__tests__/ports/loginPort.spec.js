import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';

vi.mock('axios');

const headers = {
  accept: 'application/json',
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
};

describe('LoginPort', () => {
  let LoginPort;

  beforeEach(async () => {
    vi.stubEnv('VITE_APP_API_URL', 'https://api.example.test/');
    vi.stubEnv('VITE_APP_LICENSE', 'request-license');
    vi.stubEnv('NODE_ENV', 'production');
    vi.resetModules();
    ({ LoginPort } = await import('@/ports/loginPort'));
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('posts credentials to the login endpoint', async () => {
    const response = { data: { token: 'abc' } };
    vi.mocked(axios).mockResolvedValue(response);

    await expect(
      LoginPort.postLoginAsync({ userName: 'joe', password: 'secret' }),
    ).resolves.toBe(response);
    expect(axios).toHaveBeenCalledWith({
      method: 'POST',
      url: 'https://api.example.test/api/v1/login',
      headers,
      data: { license: 'request-license', userName: 'joe', password: 'secret' },
    });
  });

  it('posts an email to the confirm user name endpoint', async () => {
    const response = { data: {} };
    vi.mocked(axios).mockResolvedValue(response);

    await expect(LoginPort.postConfirmUserNameAsync('joe@example.test')).resolves.toBe(response);
    expect(axios).toHaveBeenCalledWith({
      method: 'POST',
      url: 'https://api.example.test/api/v1/login/ConfirmUserName',
      headers,
      data: { license: 'request-license', email: 'joe@example.test' },
    });
  });

  it('returns the requested test error without making a request', async () => {
    await expect(LoginPort.postLoginAsync({ userName: 'joe', password: 'x' }, true)).resolves.toEqual(
      new Error('testErrorHandling is true, testing error handling...'),
    );
    expect(axios).not.toHaveBeenCalled();
  });

  it('returns request errors instead of throwing', async () => {
    const error = new Error('Request failed');
    vi.mocked(axios).mockRejectedValue(error);

    await expect(LoginPort.postLoginAsync({ userName: 'joe', password: 'x' })).resolves.toBe(error);
  });

  it.each([
    {
      description: 'missing credentials',
      invoke: () => LoginPort.postLoginAsync({ userName: 'joe' }),
      message: 'userName and password are required for postLoginAsync',
    },
    {
      description: 'a missing email',
      invoke: () => LoginPort.postConfirmUserNameAsync(''),
      message: 'email is required for postConfirmUserNameAsync',
    },
  ])('returns a validation error for $description', async ({ invoke, message }) => {
    await expect(invoke()).resolves.toEqual(new Error(message));
    expect(axios).not.toHaveBeenCalled();
  });
});
