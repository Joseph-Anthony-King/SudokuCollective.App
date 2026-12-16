import axios from 'axios';
import { AppsEndpoints } from './endpoints';
import { useAdminStore } from '@/stores/adminStore';
import { isNumber } from 'vuetify/lib/util/index.mjs';

export class AppsPort {
  static async getAppByIdAsync(appId, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!isNumber(appId)) {
        throw new Error('appId must be a number');
      }

      const adminStore = useAdminStore();

      const url = AppsEndpoints.getAppEndpoint.replace('{{id}}', appId);

      const config = {
        method: 'post',
        url,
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

  static async putUpdateAppAsync(data, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!isNumber(data.id)) {
        throw new Error('data.id must be a number');
      }

      const adminStore = useAdminStore();

      const url = AppsEndpoints.getAppEndpoint.replace('{{id}}', data.id);

      const config = {
        method: 'put',
        url,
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
            name: data.name,
            license: data.license,
            ownerId: data.ownerId,
            localUrl: data.localUrl,
            testUrl: data.testUrl,
            stagingUrl: data.stagingUrl,
            prodUrl: data.prodUrl,
            sourceCodeUrl: data.sourceCodeUrl,
            isActive: data.isActive,
            environment: data.environment,
            permitSuperUserAccess: data.permitSuperUserAccess,
            permitCollectiveLogins: data.permitCollectiveLogins,
            disableCustomUrls: data.disableCustomUrls,
            customEmailConfirmationAction: data.customEmailConfirmationAction,
            customPasswordResetAction: data.customPasswordResetAction,
            useCustomSMTPServer: data.useCustomSMTPServer,
            smtpServerSettings: data.smtpServerSettings,
            timeFrame: data.timeFrame,
            accessDuration: data.accessDuration,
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
}
