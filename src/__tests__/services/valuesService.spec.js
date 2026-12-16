import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Difficulty } from '@/models/domain/difficulty';
import { DropdownItem } from '@/models/infrastructure/dropdownItem';
import { ValuesPort } from '@/ports/valuesPort';
import { StaticServiceMethods } from '@/services/common';
import { ValuesService } from '@/services/valuesService';

vi.mock('@/ports/valuesPort', () => ({
  ValuesPort: { getValuesAsync: vi.fn() },
}));
vi.mock('@/services/common', () => ({
  StaticServiceMethods: { processFailedResponse: vi.fn() },
}));

describe('ValuesService', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production');
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('converts successful response payloads into domain and dropdown models', async () => {
    const payload = {
      difficulties: [
        { id: 1, name: 'easy', displayName: 'Easy', difficultyLevel: 1 },
        { id: 2, name: 'hard', displayName: 'Hard', difficultyLevel: 3 },
      ],
      releaseEnvironments: [{ label: 'Production', value: 1, appliesTo: ['apps'] }],
      sortValues: [{ label: 'Name', value: 2, appliesTo: ['users'] }],
      timeFrames: [{ label: 'Week', value: 3, appliesTo: ['games'] }],
    };
    vi.mocked(ValuesPort.getValuesAsync).mockResolvedValue({
      data: { isSuccess: true, message: 'Values loaded', payload: [payload] },
    });

    await expect(ValuesService.getValuesAsync()).resolves.toEqual({
      difficulties: [new Difficulty(1, 'easy', 'Easy', 1), new Difficulty(2, 'hard', 'Hard', 3)],
      releaseEnvironments: [new DropdownItem('Production', 1, ['apps'])],
      sortValues: [new DropdownItem('Name', 2, ['users'])],
      timeFrames: [new DropdownItem('Week', 3, ['games'])],
      isSuccess: true,
      message: 'Values loaded',
    });
    expect(ValuesPort.getValuesAsync).toHaveBeenCalledOnce();
    expect(ValuesPort.getValuesAsync).toHaveBeenCalledWith();
    expect(StaticServiceMethods.processFailedResponse).not.toHaveBeenCalled();
  });

  it('returns an empty result when the response is not successful', async () => {
    vi.mocked(ValuesPort.getValuesAsync).mockResolvedValue({
      data: { isSuccess: false, message: 'Not available' },
    });

    await expect(ValuesService.getValuesAsync()).resolves.toEqual({});
    expect(StaticServiceMethods.processFailedResponse).not.toHaveBeenCalled();
  });

  it('extracts and processes a returned HTTP error response', async () => {
    const response = { status: 403, data: { isSuccess: false, message: 'Access denied' } };
    vi.mocked(ValuesPort.getValuesAsync).mockResolvedValue({ response });

    await expect(ValuesService.getValuesAsync()).resolves.toEqual({
      isSuccess: false,
      message: 'Access denied',
    });
    expect(StaticServiceMethods.processFailedResponse).toHaveBeenCalledOnce();
    expect(StaticServiceMethods.processFailedResponse).toHaveBeenCalledWith(response);
  });

  it('reports and logs an error returned by the port in development mode', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    const error = new Error('Network failed');
    vi.mocked(ValuesPort.getValuesAsync).mockResolvedValue(error);
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(ValuesService.getValuesAsync()).resolves.toEqual({
      isSuccess: false,
      message: 'Network failed',
    });
    expect(consoleError).toHaveBeenCalledWith('error: ', error);
    expect(StaticServiceMethods.processFailedResponse).not.toHaveBeenCalled();
  });

  it('reports a rejected request without logging in production mode', async () => {
    const error = new Error('Request rejected');
    vi.mocked(ValuesPort.getValuesAsync).mockRejectedValue(error);
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(ValuesService.getValuesAsync()).resolves.toEqual({
      isSuccess: false,
      message: 'Request rejected',
    });
    expect(consoleError).not.toHaveBeenCalled();
    expect(StaticServiceMethods.processFailedResponse).not.toHaveBeenCalled();
  });
});
