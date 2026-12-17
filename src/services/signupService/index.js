import { SignupPort } from '@/ports/signupPort';
import { StaticServiceMethods } from '@/services/common';
import { toUser } from '@/services/domainMappers';
import { isNumber } from 'vuetify/lib/util/v0.mjs';

export class SignupService {
  static async postSignupAsync(data) {
    const result = {};

    try {
      if (!data || typeof data !== 'object') {
        throw new Error('Signup data must be an object');
      }

      const signupResponse = await SignupPort.postSignupAsync(data);

      if (signupResponse.response !== undefined || signupResponse instanceof Error) {
        throw signupResponse;
      }

      result.isSuccess = signupResponse.data.isSuccess;
      result.message = signupResponse.data.message;

      if (signupResponse.data.isSuccess) {
        const payload = signupResponse.data.payload[0];
        result.user = toUser(payload.user, { isSignedUp: true });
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

  static async putResendEmailConfirmationAsync(requestorId) {
    const result = {};

    try {
      if (!isNumber(requestorId)) {
        throw new Error('Requestor ID must be a number');
      }

      const resendResponse = await SignupPort.putResendEmailConfirmationAsync(requestorId);

      if (resendResponse.response !== undefined || resendResponse instanceof Error) {
        throw resendResponse;
      }

      result.isSuccess = resendResponse.data.isSuccess;
      result.message = resendResponse.data.message;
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
