import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JobsPort } from '@/ports/jobsPort';
import { StaticServiceMethods } from '@/services/common';
import { JobsService } from '@/services/jobsService';

vi.mock('@/ports/jobsPort', () => ({
  JobsPort: { getJobAsync: vi.fn(), pollJobAsync: vi.fn() },
}));
vi.mock('@/services/common', () => ({
  StaticServiceMethods: { processFailedResponse: vi.fn() },
}));

describe('JobsService', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production');
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  describe('getJobAsync', () => {
    it('rejects an empty job ID without calling the port', async () => {
      await expect(JobsService.getJobAsync('')).resolves.toEqual({
        isSuccess: false,
        message: 'Job ID must be a non-empty string or number',
      });
      expect(JobsPort.getJobAsync).not.toHaveBeenCalled();
    });

    it('returns the job payload when the job succeeded', async () => {
      vi.mocked(JobsPort.getJobAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Done', payload: [{ rows: [] }] },
      });

      await expect(JobsService.getJobAsync('job-1')).resolves.toEqual({
        isSuccess: true,
        message: 'Done',
        payload: [{ rows: [] }],
      });
      expect(JobsPort.getJobAsync).toHaveBeenCalledWith('job-1');
    });

    it('continues to accept numeric job IDs', async () => {
      vi.mocked(JobsPort.getJobAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Done', payload: [] },
      });

      expect((await JobsService.getJobAsync(1)).isSuccess).toBe(true);
      expect(JobsPort.getJobAsync).toHaveBeenCalledWith(1);
    });

    it('extracts and processes a returned HTTP error response', async () => {
      const response = { status: 404, data: { isSuccess: false, message: 'Not found' } };
      vi.mocked(JobsPort.getJobAsync).mockResolvedValue({ response });

      await expect(JobsService.getJobAsync('job-1')).resolves.toEqual({
        isSuccess: false,
        message: 'Not found',
      });
      expect(StaticServiceMethods.processFailedResponse).toHaveBeenCalledWith(response);
    });
  });

  describe('waitForJobAsync', () => {
    it('rejects a missing job ID without polling', async () => {
      await expect(JobsService.waitForJobAsync('', 0, 3)).resolves.toEqual({
        isSuccess: false,
        message: 'Job ID must be a non-empty string or number',
      });
      expect(JobsPort.pollJobAsync).not.toHaveBeenCalled();
    });

    it('polls until the job completes and then returns its result', async () => {
      vi.mocked(JobsPort.pollJobAsync)
        .mockResolvedValueOnce({ data: { isSuccess: false } })
        .mockResolvedValueOnce({ data: { isSuccess: true } });
      vi.mocked(JobsPort.getJobAsync).mockResolvedValue({
        data: { isSuccess: true, message: 'Done', payload: [{ id: 1 }] },
      });

      await expect(JobsService.waitForJobAsync('job-1', 0, 5)).resolves.toEqual({
        isSuccess: true,
        message: 'Done',
        payload: [{ id: 1 }],
      });
      expect(JobsPort.pollJobAsync).toHaveBeenCalledTimes(2);
      expect(JobsPort.getJobAsync).toHaveBeenCalledWith('job-1');
    });

    it('returns a failure when the job does not complete within the poll limit', async () => {
      vi.mocked(JobsPort.pollJobAsync).mockResolvedValue({ data: { isSuccess: false } });

      await expect(JobsService.waitForJobAsync('1', 0, 3)).resolves.toEqual({
        isSuccess: false,
        message: 'Job 1 did not complete after 3 polls.',
      });
      expect(JobsPort.pollJobAsync).toHaveBeenCalledTimes(3);
      expect(JobsPort.getJobAsync).not.toHaveBeenCalled();
    });

    it('stops polling and returns the failure when the job reaches a failed state', async () => {
      const message = 'Job 1 is not completed with status failed.';
      vi.mocked(JobsPort.pollJobAsync)
        .mockResolvedValueOnce({
          data: { isSuccess: false, message: 'Job 1 is not completed with status processing.' },
        })
        .mockResolvedValueOnce({ data: { isSuccess: false, message } });

      await expect(JobsService.waitForJobAsync('1', 0, 60)).resolves.toEqual({
        isSuccess: false,
        message,
      });
      expect(JobsPort.pollJobAsync).toHaveBeenCalledTimes(2);
      expect(JobsPort.getJobAsync).not.toHaveBeenCalled();
    });

    it('reports a rejected poll request', async () => {
      vi.mocked(JobsPort.pollJobAsync).mockRejectedValue(new Error('Lost connection'));

      await expect(JobsService.waitForJobAsync('1', 0, 3)).resolves.toEqual({
        isSuccess: false,
        message: 'Lost connection',
      });
    });
  });
});
