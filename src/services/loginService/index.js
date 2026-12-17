import { LoginPort } from '@/ports/loginPort';
import { StaticServiceMethods } from '@/services/common';
import { toUser } from '@/services/domainMappers';

export class LoginService {
  static async postLoginAsync(data) {
    const result = {};

    try {
      if (!data || typeof data !== 'object') {
        throw new Error('Login data must be an object');
      }

      const loginResponse = await LoginPort.postLoginAsync(data);

      if (loginResponse.response !== undefined || loginResponse instanceof Error) {
        throw loginResponse;
      }

      result.isSuccess = loginResponse.data.isSuccess;
      result.message = loginResponse.data.message;

      if (loginResponse.data.isSuccess) {
        const payload = loginResponse.data.payload[0];
        result.user = toUser(payload.user, { isLoggedIn: true });
        result.token = payload.token;
        result.tokenExpirationDate = payload.tokenExpirationDate;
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

  static async postConfirmUserNameAsync(email) {
    const result = {};

    try {
      if (!email || typeof email !== 'string') {
        throw new Error('Email must be a string');
      }

      const confirmResponse = await LoginPort.postConfirmUserNameAsync(email);

      if (confirmResponse.response !== undefined || confirmResponse instanceof Error) {
        throw confirmResponse;
      }

      result.isSuccess = confirmResponse.data.isSuccess;
      result.message = confirmResponse.data.message;

      if (confirmResponse.data.isSuccess) {
        result.userName = confirmResponse.data.payload[0].userName;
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
}
