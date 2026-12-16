import axios from 'axios';
import { JobsPortEndpoints } from './endpoints';

export class JobsPort {
  static async getJobAsync(jobId, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!jobId) {
        throw new Error('jobId is required for getJobAsync');
      }

      const config = {
        method: 'GET',
        url: `${JobsPortEndpoints.getEndpoint}${encodeURIComponent(jobId)}`,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      };
      return await axios(config);
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      return error;
    }
  }

  static async pollJobAsync(jobId, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!jobId) {
        throw new Error('jobId is required for pollJobAsync');
      }

      const config = {
        method: 'GET',
        url: `${JobsPortEndpoints.pollEndpoint}${encodeURIComponent(jobId)}`,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      };
      return await axios(config);
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      return error;
    }
  }
}
