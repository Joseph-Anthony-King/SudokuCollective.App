import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useServiceFailStore } from '@/stores/serviceFailStore';

describe('serviceFailStore', () => {
  let store;

  beforeEach(() => {
    setActivePinia(createPinia());
    store = useServiceFailStore();
  });

  it('updates and exposes response details through its getters', () => {
    expect(store.getIsSuccess).toBeNull();
    expect(store.getServiceMessage).toBeNull();
    expect(store.getStatusCode).toBe(0);

    store.updateIsSuccess(false);
    store.updateServiceMessage('Access denied');
    store.updateStatusCode(403);

    expect(store.getIsSuccess).toBe(false);
    expect(store.getServiceMessage).toBe('Access denied');
    expect(store.getStatusCode).toBe(403);
  });

  it('resets response details when initialized', () => {
    store.updateIsSuccess(true);
    store.updateServiceMessage('Previous response');
    store.updateStatusCode(500);

    store.initializeStore();

    expect(store.getIsSuccess).toBeNull();
    expect(store.getServiceMessage).toBeNull();
    expect(store.getStatusCode).toBe(0);
  });

  it('uses the default values when update arguments are omitted', () => {
    store.updateIsSuccess(true);
    store.updateServiceMessage('Previous response');
    store.updateStatusCode(500);

    store.updateIsSuccess();
    store.updateServiceMessage();
    store.updateStatusCode();

    expect(store.getIsSuccess).toBeNull();
    expect(store.getServiceMessage).toBeNull();
    expect(store.getStatusCode).toBe(0);
  });
});
