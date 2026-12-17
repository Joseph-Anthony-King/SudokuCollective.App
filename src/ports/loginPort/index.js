import axios from 'axios';
import { LoginPortEndpoints } from './endpoints';

export class LoginPort {
  static async postLoginAsync(data, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!data?.userName || !data?.password) {
        throw new Error('userName and password are required for postLoginAsync');
      }

      const config = {
        method: 'POST',
        url: LoginPortEndpoints.loginEndpoint,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        data: {
          license: import.meta.env.VITE_APP_LICENSE,
          userName: data.userName,
          password: data.password,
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

  static async postConfirmUserNameAsync(email, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!email) {
        throw new Error('email is required for postConfirmUserNameAsync');
      }

      const config = {
        method: 'POST',
        url: LoginPortEndpoints.confirmUserNameEndpoint,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        data: {
          license: import.meta.env.VITE_APP_LICENSE,
          email,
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
