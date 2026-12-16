import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAdminStore } from '@/stores/adminStore';
import { useServiceFailStore } from '@/stores/serviceFailStore';
import { useValueStore } from '@/stores/valuesStore';
import commonUtilities from '@/stores/common';

vi.mock('@/stores/adminStore', () => ({ useAdminStore: vi.fn() }));
vi.mock('@/stores/serviceFailStore', () => ({ useServiceFailStore: vi.fn() }));
vi.mock('@/stores/valuesStore', () => ({ useValueStore: vi.fn() }));

describe('clearStores', () => {
  let initializeAdmin;
  let initializeServiceFail;
  let initializeValues;

  beforeEach(() => {
    initializeAdmin = vi.fn().mockResolvedValue(undefined);
    initializeServiceFail = vi.fn();
    initializeValues = vi.fn().mockResolvedValue(undefined);
    vi.mocked(useAdminStore).mockReturnValue({ initializeStoreAsync: initializeAdmin });
    vi.mocked(useServiceFailStore).mockReturnValue({ initializeStore: initializeServiceFail });
    vi.mocked(useValueStore).mockReturnValue({ initializeStoreAsync: initializeValues });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('initializes the stores in order and waits for both asynchronous operations', async () => {
    let resolveAdmin;
    let resolveValues;
    initializeAdmin.mockReturnValue(
      new Promise((resolve) => {
        resolveAdmin = resolve;
      }),
    );
    initializeValues.mockReturnValue(
      new Promise((resolve) => {
        resolveValues = resolve;
      }),
    );
    const finished = vi.fn();

    const clearing = commonUtilities().clearStores();
    clearing.then(finished);
    expect(initializeAdmin).toHaveBeenCalledOnce();
    expect(initializeServiceFail).not.toHaveBeenCalled();
    expect(initializeValues).not.toHaveBeenCalled();

    resolveAdmin();
    await Promise.resolve();
    expect(initializeServiceFail).toHaveBeenCalledOnce();
    expect(initializeValues).toHaveBeenCalledOnce();
    expect(initializeAdmin.mock.invocationCallOrder[0]).toBeLessThan(
      initializeServiceFail.mock.invocationCallOrder[0],
    );
    expect(initializeServiceFail.mock.invocationCallOrder[0]).toBeLessThan(
      initializeValues.mock.invocationCallOrder[0],
    );
    expect(finished).not.toHaveBeenCalled();

    resolveValues();
    await clearing;
    expect(finished).toHaveBeenCalledOnce();
  });

  it('propagates an admin initialization failure without initializing later stores', async () => {
    const error = new Error('Admin initialization failed');
    initializeAdmin.mockRejectedValue(error);

    await expect(commonUtilities().clearStores()).rejects.toBe(error);
    expect(initializeServiceFail).not.toHaveBeenCalled();
    expect(initializeValues).not.toHaveBeenCalled();
  });

  it('propagates a service failure store error without initializing the values store', async () => {
    const error = new Error('Service failure store initialization failed');
    initializeServiceFail.mockImplementation(() => {
      throw error;
    });

    await expect(commonUtilities().clearStores()).rejects.toBe(error);
    expect(initializeValues).not.toHaveBeenCalled();
  });

  it('propagates a values initialization failure', async () => {
    const error = new Error('Values initialization failed');
    initializeValues.mockRejectedValue(error);

    await expect(commonUtilities().clearStores()).rejects.toBe(error);
    expect(initializeAdmin).toHaveBeenCalledOnce();
    expect(initializeServiceFail).toHaveBeenCalledOnce();
    expect(initializeValues).toHaveBeenCalledOnce();
  });
});
