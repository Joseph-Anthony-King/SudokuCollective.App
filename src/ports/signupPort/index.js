import axios from 'axios';
import { SignupPortEndpoints } from './endpoints';

export class SignupPort {
  static async postSignupAsync(data, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!data) {
        throw new Error('No data provided for postSignupAsync');
      }

      const config = {
        method: 'POST',
        url: SignupPortEndpoints.signupEndpoint,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        data: {
          license: import.meta.env.VITE_APP_LICENSE,
          userName: data.userName,
          firstName: data.firstName,
          lastName: data.lastName,
          nickName: data.nickName,
          email: data.email,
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

  static async putResendEmailConfirmationAsync(requestorId, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!Number.isInteger(requestorId)) {
        throw new Error('requestorId must be an integer');
      }

      const config = {
        method: 'PUT',
        url: SignupPortEndpoints.resendEmailConfirmationEndpoint,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        data: {
          license: import.meta.env.VITE_APP_LICENSE,
          requestorId,
          appId: import.meta.env.VITE_APP_ID,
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
