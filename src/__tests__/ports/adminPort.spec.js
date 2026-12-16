import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';

vi.mock('axios');

describe('AdminPort', () => {
  let AdminPort;

  beforeEach(async () => {
    vi.stubEnv('VITE_APP_API_URL', 'https://api.example.test/');
    vi.resetModules();
    const portModule = await import('../../ports/adminPort');
    AdminPort = portModule.AdminPort;
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('requests the configured hello-world endpoint and returns its response', async () => {
    const data = { message: 'Hello, world!' };
    vi.mocked(axios).mockResolvedValue({ data });

    await expect(AdminPort.getHelloWorldAsync()).resolves.toEqual(data);

    expect(axios).toHaveBeenCalledOnce();
    expect(axios).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: 'https://api.example.test/api/helloworld',
        headers: expect.objectContaining({
          accept: 'application/json',
          'Content-Type': 'application/json',
        }),
      }),
    );
  });

  it.each([
    ['development', true],
    ['production', false],
  ])('returns request errors in %s mode', async (environment, shouldLog) => {
    vi.stubEnv('NODE_ENV', environment);
    const error = new Error('Request failed');
    vi.mocked(axios).mockRejectedValue(error);
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(AdminPort.getHelloWorldAsync()).resolves.toBe(error);
    expect(consoleError.mock.calls).toEqual(shouldLog ? [['error: ', error]] : []);
  });
});
