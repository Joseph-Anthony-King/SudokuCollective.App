import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';

vi.mock('axios');

const headers = {
  accept: 'application/json',
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
};

describe('SignupPort', () => {
  let SignupPort;

  beforeEach(async () => {
    vi.stubEnv('VITE_APP_API_URL', 'https://api.example.test/');
    vi.stubEnv('VITE_APP_LICENSE', 'request-license');
    vi.stubEnv('VITE_APP_ID', '42');
    vi.stubEnv('NODE_ENV', 'production');
    vi.resetModules();
    ({ SignupPort } = await import('@/ports/signupPort'));
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('posts the signup details to the signup endpoint', async () => {
    const response = { data: { id: 1 } };
    vi.mocked(axios).mockResolvedValue(response);
    const signup = {
      userName: 'joe',
      firstName: 'Joe',
      lastName: 'King',
      nickName: 'JK',
      email: 'joe@example.test',
      password: 'secret',
    };

    await expect(SignupPort.postSignupAsync(signup)).resolves.toBe(response);
    expect(axios).toHaveBeenCalledWith({
      method: 'POST',
      url: 'https://api.example.test/api/v1/signup',
      headers,
      data: { license: 'request-license', ...signup },
    });
  });

  it('puts a resend confirmation request for the requestor', async () => {
    const response = { data: {} };
    vi.mocked(axios).mockResolvedValue(response);

    await expect(SignupPort.putResendEmailConfirmationAsync(7)).resolves.toBe(response);
    expect(axios).toHaveBeenCalledWith({
      method: 'PUT',
      url: 'https://api.example.test/api/v1/signup/ResendEmailConfirmation',
      headers,
      data: { license: 'request-license', requestorId: 7, appId: '42' },
    });
  });

  it('returns the requested test error without making a request', async () => {
    await expect(SignupPort.postSignupAsync({}, true)).resolves.toEqual(
      new Error('testErrorHandling is true, testing error handling...'),
    );
    expect(axios).not.toHaveBeenCalled();
  });

  it('returns request errors instead of throwing', async () => {
    const error = new Error('Request failed');
    vi.mocked(axios).mockRejectedValue(error);

    await expect(SignupPort.putResendEmailConfirmationAsync(7)).resolves.toBe(error);
  });

  it.each([
    {
      description: 'a missing signup payload',
      invoke: () => SignupPort.postSignupAsync(null),
      message: 'No data provided for postSignupAsync',
    },
    {
      description: 'a nonnumeric requestor id',
      invoke: () => SignupPort.putResendEmailConfirmationAsync('7'),
      message: 'requestorId must be an integer',
    },
  ])('returns a validation error for $description', async ({ invoke, message }) => {
    await expect(invoke()).resolves.toEqual(new Error(message));
    expect(axios).not.toHaveBeenCalled();
  });
});
