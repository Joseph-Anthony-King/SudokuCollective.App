import { UsersPort } from '@/ports/usersPort';
import { StaticServiceMethods } from '@/services/common';
import { toUser } from '@/services/domainMappers';
import { isNumber } from 'vuetify/lib/util/v0.mjs';

export class UsersService {
  static async getUserAsync(id) {
    const result = {};

    try {
      if (!isNumber(id)) {
        throw new Error('User ID must be a number');
      }

      const userResponse = await UsersPort.getUserAsync(id);

      if (userResponse.response !== undefined || userResponse instanceof Error) {
        throw userResponse;
      }

      result.isSuccess = userResponse.data.isSuccess;
      result.message = userResponse.data.message;

      if (userResponse.data.isSuccess) {
        result.user = toUser(userResponse.data.payload[0]);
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

  static async putUpdateUserAsync(data) {
    const result = {};

    try {
      if (!data || typeof data !== 'object') {
        throw new Error('Update data must be an object');
      }

      if (!isNumber(data.id)) {
        throw new Error('User ID must be a number');
      }

      const updateResponse = await UsersPort.putUpdateUserAsync(data);

      if (updateResponse.response !== undefined || updateResponse instanceof Error) {
        throw updateResponse;
      }

      result.isSuccess = updateResponse.data.isSuccess;
      result.message = updateResponse.data.message;

      if (updateResponse.data.isSuccess) {
        result.user = toUser(updateResponse.data.payload[0].user);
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

  static async getConfirmEmailAsync(token) {
    const result = {};

    try {
      if (!token || typeof token !== 'string') {
        throw new Error('Token must be a string');
      }

      const confirmResponse = await UsersPort.getConfirmEmailAsync(token);

      if (confirmResponse.response !== undefined || confirmResponse instanceof Error) {
        throw confirmResponse;
      }

      result.isSuccess = confirmResponse.data.isSuccess;
      result.message = confirmResponse.data.message;

      if (confirmResponse.data.isSuccess) {
        const payload = confirmResponse.data.payload[0];
        result.confirmationType = payload.confirmationType;
        result.userName = payload.userName;
        result.email = payload.email;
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

  static async postRequestPasswordResetAsync(email) {
    const result = {};

    try {
      if (!email || typeof email !== 'string') {
        throw new Error('Email must be a string');
      }

      const requestResponse = await UsersPort.postRequestPasswordResetAsync(email);

      if (requestResponse.response !== undefined || requestResponse instanceof Error) {
        throw requestResponse;
      }

      result.isSuccess = requestResponse.data.isSuccess;
      result.message = requestResponse.data.message;

      if (requestResponse.data.isSuccess) {
        result.user = toUser(requestResponse.data.payload[0]);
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

  static async putResetPasswordAsync(token, newPassword) {
    const result = {};

    try {
      if (!token || typeof token !== 'string') {
        throw new Error('Token must be a string');
      }

      if (!newPassword || typeof newPassword !== 'string') {
        throw new Error('New password must be a string');
      }

      const resetResponse = await UsersPort.putResetPasswordAsync(token, newPassword);

      if (resetResponse.response !== undefined || resetResponse instanceof Error) {
        throw resetResponse;
      }

      result.isSuccess = resetResponse.data.isSuccess;
      result.message = resetResponse.data.message;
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

  static async putResendPasswordResetAsync(userId) {
    const result = {};

    try {
      if (!isNumber(userId)) {
        throw new Error('User ID must be a number');
      }

      const resendResponse = await UsersPort.putResendPasswordResetAsync(userId);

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
