import axios from 'axios';
import { ValuesEndpoints } from '@/ports/valuesPort/endpoint';

export class ValuesPort {
  static async getValuesAsync(testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }
      const config = {
        method: 'post',
        url: ValuesEndpoints.getEndpoint,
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
