import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';

vi.mock('axios');

describe('ValuesPort', () => {
  let ValuesPort;

  beforeEach(async () => {
    vi.stubEnv('VITE_APP_API_URL', 'https://api.example.test/');
    vi.stubEnv('NODE_ENV', 'production');
    vi.resetModules();
    const portModule = await import('@/ports/valuesPort');
    ValuesPort = portModule.ValuesPort;
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('posts the expected request and returns the axios response', async () => {
    const response = { data: { difficulties: [] } };
    vi.mocked(axios).mockResolvedValue(response);

    await expect(ValuesPort.getValuesAsync()).resolves.toBe(response);
    expect(axios).toHaveBeenCalledOnce();
    expect(axios).toHaveBeenCalledWith({
      method: 'post',
      url: 'https://api.example.test/api/v1/values',
      headers: {
        accept: 'application/json',
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      data: {
        page: 0,
        itemsPerPage: 0,
        sortBy: 0,
        orderByDescending: true,
        includeCompletedGames: true,
      },
    });
  });

  it('returns the requested test error without making a request', async () => {
    await expect(ValuesPort.getValuesAsync(true)).resolves.toEqual(
      new Error('testErrorHandling is true, testing error handling...'),
    );
    expect(axios).not.toHaveBeenCalled();
  });

  it.each([
    ['development', true],
    ['production', false],
  ])('returns request errors in %s mode', async (environment, shouldLog) => {
    vi.stubEnv('NODE_ENV', environment);
    const error = new Error('Request failed');
    vi.mocked(axios).mockRejectedValue(error);
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(ValuesPort.getValuesAsync()).resolves.toBe(error);
    expect(axios).toHaveBeenCalledOnce();
    expect(consoleError.mock.calls).toEqual(shouldLog ? [['error: ', error]] : []);
  });
});
