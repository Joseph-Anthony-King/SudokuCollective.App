import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAdminStore } from '@/stores/adminStore/index';
import { useServiceFailStore } from '@/stores/serviceFailStore';
import { StaticServiceMethods } from '@/services/common';

vi.mock('@/stores/adminStore/index', () => ({ useAdminStore: vi.fn() }));
vi.mock('@/stores/serviceFailStore', () => ({ useServiceFailStore: vi.fn() }));

describe('StaticServiceMethods.processFailedResponse', () => {
  let adminStore;
  let serviceFailStore;

  beforeEach(() => {
    adminStore = { tokenHasExpired: vi.fn() };
    serviceFailStore = {
      updateIsSuccess: vi.fn(),
      updateServiceMessage: vi.fn(),
      updateStatusCode: vi.fn(),
    };
    vi.mocked(useAdminStore).mockReturnValue(adminStore);
    vi.mocked(useServiceFailStore).mockReturnValue(serviceFailStore);
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it.each([
    [401, 'Unauthorized', true],
    [403, 'Status Code 403: Invalid request on this authorization token.', true],
    [403, 'Forbidden', false],
    [500, 'Server error', false],
  ])(
    'records a %i response and handles token expiration when appropriate',
    (status, message, expired) => {
      const response = { status, data: { isSuccess: false, message } };

      StaticServiceMethods.processFailedResponse(response);

      expect(serviceFailStore.updateIsSuccess).toHaveBeenCalledOnce();
      expect(serviceFailStore.updateIsSuccess).toHaveBeenCalledWith(false);
      expect(serviceFailStore.updateServiceMessage).toHaveBeenCalledOnce();
      expect(serviceFailStore.updateServiceMessage).toHaveBeenCalledWith(message);
      expect(serviceFailStore.updateStatusCode).toHaveBeenCalledOnce();
      expect(serviceFailStore.updateStatusCode).toHaveBeenCalledWith(status);
      expect(adminStore.tokenHasExpired.mock.calls).toEqual(expired ? [[response]] : []);
    },
  );
});
