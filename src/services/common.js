import { useAdminStore } from '@/stores/adminStore/index';
import { useServiceFailStore } from '@/stores/serviceFailStore';

export class StaticServiceMethods {
  static processFailedResponse(response) {
    const adminStore = useAdminStore();
    const serviceFailStore = useServiceFailStore();
    serviceFailStore.updateIsSuccess(response.data.isSuccess);
    serviceFailStore.updateServiceMessage(response.data.message);
    serviceFailStore.updateStatusCode(response.status);

    if (
      response.status === 401 ||
      (response.status === 403 &&
        response.data.message === 'Status Code 403: Invalid request on this authorization token.')
    ) {
      adminStore.tokenHasExpired(response);
    }
  }
}
