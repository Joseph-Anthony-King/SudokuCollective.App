import axios from 'axios';
import { AdminEndpoints } from './endpoints';

export class AdminPort {
  static async getHelloWorldAsync() {
    try {
      const config = {
        method: 'GET',
        url: AdminEndpoints.helloWorldEndpoint,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      };
      const response = await axios(config);
      return response.data;
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      return error;
    }
  }
}
