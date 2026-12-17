import axios from 'axios';
import { UsersPortEndpoints } from './endpoints';
import { useAdminStore } from '@/stores/adminStore';

export class UsersPort {
  static async getUserAsync(id, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!Number.isInteger(id)) {
        throw new Error('id must be an integer');
      }

      const adminStore = useAdminStore();

      const config = {
        method: 'POST',
        url: `${UsersPortEndpoints.usersEndpoint}/${id}`,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          Authorization: `Bearer ${adminStore.getToken()}`,
        },
        data: {
          license: import.meta.env.VITE_APP_LICENSE,
          requestorId: adminStore.getUser().id,
          appId: import.meta.env.VITE_APP_ID,
          paginator: {},
          payload: {},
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

  static async putUpdateUserAsync(data, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!data) {
        throw new Error('No data provided for putUpdateUserAsync');
      }

      const adminStore = useAdminStore();

      const config = {
        method: 'PUT',
        url: `${UsersPortEndpoints.usersEndpoint}/${adminStore.getUser().id}`,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          Authorization: `Bearer ${adminStore.getToken()}`,
        },
        data: {
          license: import.meta.env.VITE_APP_LICENSE,
          requestorId: adminStore.getUser().id,
          appId: import.meta.env.VITE_APP_ID,
          paginator: {},
          payload: {
            userName: data.userName,
            firstName: data.firstName,
            lastName: data.lastName,
            nickName: data.nickName,
            email: data.email,
          },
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

  static async getConfirmEmailAsync(token, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!token) {
        throw new Error('token is required for getConfirmEmailAsync');
      }

      const config = {
        method: 'GET',
        url: UsersPortEndpoints.confirmEmailEndpoint.replace('{{token}}', token),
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

  static async postRequestPasswordResetAsync(email, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!email) {
        throw new Error('email is required for postRequestPasswordResetAsync');
      }

      const config = {
        method: 'POST',
        url: UsersPortEndpoints.requestPasswordResetEndpoint,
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

  static async putResetPasswordAsync(token, newPassword, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!token) {
        throw new Error('token is required for putResetPasswordAsync');
      }

      if (!newPassword) {
        throw new Error('newPassword is required for putResetPasswordAsync');
      }

      const config = {
        method: 'PUT',
        url: UsersPortEndpoints.resetPasswordEndpoint.replace('{{token}}', token),
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        data: {
          newPassword,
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

  static async putResendPasswordResetAsync(userId, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!Number.isInteger(userId)) {
        throw new Error('userId must be an integer');
      }

      const config = {
        method: 'PUT',
        url: UsersPortEndpoints.resendPasswordResetEndpoint,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        data: {
          userId,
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
