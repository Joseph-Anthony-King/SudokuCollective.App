import { JobsPort } from '@/ports/jobsPort';
import { StaticServiceMethods } from '@/services/common';

const sleepAsync = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const TERMINAL_FAILURE_STATES = ['failed', 'deleted'];
const isValidJobId = (id) =>
  (typeof id === 'string' && id.trim().length > 0) ||
  (typeof id === 'number' && Number.isFinite(id));

// Poll messages end with "... with status <state>." (see JobsMessages in the API).
const getJobStatus = (message = '') => message.match(/with status (\w+)/i)?.[1].toLowerCase();

export class JobsService {
  static async getJobAsync(jobId) {
    const result = {};

    try {
      if (!isValidJobId(jobId)) {
        throw new Error('Job ID must be a non-empty string or number');
      }

      const jobResponse = await JobsPort.getJobAsync(jobId);

      if (jobResponse.response !== undefined || jobResponse instanceof Error) {
        throw jobResponse;
      }

      result.isSuccess = jobResponse.data.isSuccess;
      result.message = jobResponse.data.message;

      if (jobResponse.data.isSuccess) {
        result.payload = jobResponse.data.payload;
      }
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      if (error.response !== undefined) {
        result.isSuccess = error.response.data.isSuccess;
        result.message = error.response.data.message;
        StaticServiceMethods.processFailedResponse(error.response);
      } else {
        result.isSuccess = false;
        result.message = error.message;
      }
    }

    return result;
  }

  static async waitForJobAsync(jobId, intervalMilliseconds = 5000, maxPolls = 60) {
    const result = {};

    try {
      if (!isValidJobId(jobId)) {
        throw new Error('Job ID must be a non-empty string or number');
      }

      for (let poll = 0; poll < maxPolls; poll++) {
        await sleepAsync(intervalMilliseconds);

        const pollResponse = await JobsPort.pollJobAsync(jobId);

        if (pollResponse.response !== undefined || pollResponse instanceof Error) {
          throw pollResponse;
        }

        if (pollResponse.data.isSuccess) {
          return JobsService.getJobAsync(jobId);
        }

        if (TERMINAL_FAILURE_STATES.includes(getJobStatus(pollResponse.data.message))) {
          return { isSuccess: false, message: pollResponse.data.message };
        }
      }

      result.isSuccess = false;
      result.message = `Job ${jobId} did not complete after ${maxPolls} polls.`;
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      if (error.response !== undefined) {
        result.isSuccess = error.response.data.isSuccess;
        result.message = error.response.data.message;
        StaticServiceMethods.processFailedResponse(error.response);
      } else {
        result.isSuccess = false;
        result.message = error.message;
      }
    }

    return result;
  }
}
