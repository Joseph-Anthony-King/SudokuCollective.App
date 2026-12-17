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

  it.each([
    ['a string', 'true'],
    ['a number', 1],
    ['an object', {}],
  ])('rejects %s for isSuccess and leaves state unchanged', (_, value) => {
    store.updateIsSuccess(true);

    expect(() => store.updateIsSuccess(value)).toThrow('Success must be null or a boolean');
    expect(store.getIsSuccess).toBe(true);
  });

  it.each([
    ['a number', 404],
    ['an object', {}],
    ['a boolean', false],
  ])('rejects %s for serviceMessage and leaves state unchanged', (_, value) => {
    store.updateServiceMessage('Previous response');

    expect(() => store.updateServiceMessage(value)).toThrow(
      'Service message must be null or a string',
    );
    expect(store.getServiceMessage).toBe('Previous response');
  });

  it.each([
    ['a string', '500'],
    ['null', null],
    ['an object', {}],
  ])('rejects %s for statusCode and leaves state unchanged', (_, value) => {
    store.updateStatusCode(500);

    expect(() => store.updateStatusCode(value)).toThrow('Status code must be a number');
    expect(store.getStatusCode).toBe(500);
  });

  it('accepts null for isSuccess and serviceMessage', () => {
    store.updateIsSuccess(true);
    store.updateServiceMessage('Previous response');

    store.updateIsSuccess(null);
    store.updateServiceMessage(null);

    expect(store.getIsSuccess).toBeNull();
    expect(store.getServiceMessage).toBeNull();
  });
});
