import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';

vi.mock('axios');

const headers = {
  accept: 'application/json',
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
};

describe('JobsPort', () => {
  let JobsPort;

  beforeEach(async () => {
    vi.stubEnv('VITE_APP_API_URL', 'https://api.example.test/');
    vi.stubEnv('NODE_ENV', 'production');
    vi.resetModules();
    ({ JobsPort } = await import('@/ports/jobsPort'));
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it.each([
    {
      name: 'getJobAsync',
      invoke: (jobId) => JobsPort.getJobAsync(jobId),
      url: 'https://api.example.test/api/v1/jobs/get?jobId=job-1',
    },
    {
      name: 'pollJobAsync',
      invoke: (jobId) => JobsPort.pollJobAsync(jobId),
      url: 'https://api.example.test/api/v1/jobs/poll?jobId=job-1',
    },
  ])('$name sends an anonymous GET with the job id', async ({ invoke, url }) => {
    const response = { data: {} };
    vi.mocked(axios).mockResolvedValue(response);

    await expect(invoke('job-1')).resolves.toBe(response);
    expect(axios).toHaveBeenCalledWith({ method: 'GET', url, headers });
  });

  it('encodes job ids in the query string', async () => {
    vi.mocked(axios).mockResolvedValue({ data: {} });

    await JobsPort.getJobAsync('a&b');
    expect(axios.mock.calls[0][0].url).toBe('https://api.example.test/api/v1/jobs/get?jobId=a%26b');
  });

  it('returns the requested test error without making a request', async () => {
    await expect(JobsPort.pollJobAsync('job-1', true)).resolves.toEqual(
      new Error('testErrorHandling is true, testing error handling...'),
    );
    expect(axios).not.toHaveBeenCalled();
  });

  it('returns request errors instead of throwing', async () => {
    const error = new Error('Request failed');
    vi.mocked(axios).mockRejectedValue(error);

    await expect(JobsPort.getJobAsync('job-1')).resolves.toBe(error);
  });

  it.each([
    {
      name: 'getJobAsync',
      invoke: () => JobsPort.getJobAsync(''),
      message: 'jobId is required for getJobAsync',
    },
    {
      name: 'pollJobAsync',
      invoke: () => JobsPort.pollJobAsync(undefined),
      message: 'jobId is required for pollJobAsync',
    },
  ])('$name returns a validation error for a missing job id', async ({ invoke, message }) => {
    await expect(invoke()).resolves.toEqual(new Error(message));
    expect(axios).not.toHaveBeenCalled();
  });
});
