import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { ValuesService } from '@/services/valuesService';
import { useValueStore } from '@/stores/valuesStore';

vi.mock('@/services/valuesService', () => ({
  ValuesService: { getValuesAsync: vi.fn() },
}));

describe('valueStore', () => {
  let store;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 15, 12));
    setActivePinia(createPinia());
    store = useValueStore();
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.useRealTimers();
  });

  it('returns empty lists and skips fetching until the expiration time has passed', async () => {
    expect(store.getDifficulties).toEqual([]);
    expect(store.getReleaseEnvironments).toEqual([]);
    expect(store.getSortValues).toEqual([]);
    expect(store.getTimeFrames).toEqual([]);

    await store.initializeStoreAsync();
    store.storeExpirationDate = new Date(2026, 0, 16, 12);
    await store.initializeStoreAsync();

    expect(ValuesService.getValuesAsync).not.toHaveBeenCalled();
  });

  it('refreshes expired values and sets the next expiration date', async () => {
    const response = {
      difficulties: [{ id: 1, name: 'easy' }],
      releaseEnvironments: [{ label: 'Production', value: 1 }],
      sortValues: [{ label: 'Name', value: 2 }],
      timeFrames: [{ label: 'Week', value: 3 }],
    };
    vi.mocked(ValuesService.getValuesAsync).mockResolvedValue(response);
    store.storeExpirationDate = new Date(2026, 0, 15, 11);

    await store.initializeStoreAsync();

    expect(ValuesService.getValuesAsync).toHaveBeenCalledOnce();
    expect(store.getDifficulties).toBe(response.difficulties);
    expect(store.getReleaseEnvironments).toBe(response.releaseEnvironments);
    expect(store.getSortValues).toBe(response.sortValues);
    expect(store.getTimeFrames).toBe(response.timeFrames);
    expect(store.storeExpirationDate).toEqual(new Date(2026, 0, 16, 12));

    await store.initializeStoreAsync();
    expect(ValuesService.getValuesAsync).toHaveBeenCalledOnce();
  });

  it('preserves existing lists when the response omits them', async () => {
    store.difficulties = ['old difficulty'];
    store.releaseEnvironments = ['production'];
    store.sortValues = ['name'];
    store.timeFrames = ['week'];
    store.storeExpirationDate = new Date(2026, 0, 15, 11);
    vi.mocked(ValuesService.getValuesAsync).mockResolvedValue({ difficulties: ['new difficulty'] });

    await store.initializeStoreAsync();

    expect(store.getDifficulties).toEqual(['new difficulty']);
    expect(store.getReleaseEnvironments).toEqual(['production']);
    expect(store.getSortValues).toEqual(['name']);
    expect(store.getTimeFrames).toEqual(['week']);
    expect(store.storeExpirationDate).toEqual(new Date(2026, 0, 16, 12));
  });

  it('retains existing values and extends expiration for a reported service failure', async () => {
    store.difficulties = ['easy'];
    store.storeExpirationDate = new Date(2026, 0, 15, 11);
    vi.mocked(ValuesService.getValuesAsync).mockResolvedValue({
      isSuccess: false,
      message: 'Values unavailable',
    });

    await store.initializeStoreAsync();
    await store.initializeStoreAsync();

    expect(store.getDifficulties).toEqual(['easy']);
    expect(store.storeExpirationDate).toEqual(new Date(2026, 0, 16, 12));
    expect(ValuesService.getValuesAsync).toHaveBeenCalledOnce();
  });

  it('propagates service rejections without extending expiration', async () => {
    const expiration = new Date(2026, 0, 15, 11);
    const error = new Error('Values unavailable');
    store.storeExpirationDate = expiration;
    vi.mocked(ValuesService.getValuesAsync).mockRejectedValue(error);

    await expect(store.initializeStoreAsync()).rejects.toBe(error);
    expect(store.storeExpirationDate).toEqual(expiration);
  });

  it.each([
    ['setDifficulties', 'getDifficulties', 'Difficulties must be null or an array'],
    [
      'setReleaseEnvironments',
      'getReleaseEnvironments',
      'Release environments must be null or an array',
    ],
    ['setSortValues', 'getSortValues', 'Sort values must be null or an array'],
    ['setTimeFrames', 'getTimeFrames', 'Time frames must be null or an array'],
  ])('%s accepts arrays and null and rejects other values', (setter, getter, message) => {
    const list = [{ id: 1 }];

    store[setter](list);
    expect(store[getter]).toEqual(list);

    expect(() => store[setter]('invalid')).toThrow(message);
    expect(() => store[setter]({})).toThrow(message);
    expect(store[getter]).toEqual(list);

    store[setter](null);
    expect(store[getter]).toEqual([]);
  });
});
