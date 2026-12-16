import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { toast } from 'vue3-toastify';
import router from '@/router';
import { User } from '@/models/domain/user';
import { AdminService } from '@/services/adminService';
import commonUtilities from '@/stores/common';
import { useAdminStore } from '@/stores/adminStore';

vi.mock('@/services/adminService', () => ({
  AdminService: { getHelloWorldAsync: vi.fn() },
}));
vi.mock('@/stores/common', () => ({
  default: vi.fn(() => ({ clearStores: vi.fn() })),
}));
vi.mock('@/router', () => ({
  default: {
    currentRoute: { value: { path: '/games' } },
    push: vi.fn(),
  },
}));
vi.mock('vue3-toastify', () => ({
  toast: Object.assign(vi.fn(), {
    POSITION: { TOP_CENTER: 'top-center' },
    TYPE: { ERROR: 'error' },
  }),
}));

describe('adminStore', () => {
  let store;
  let clearStores;

  beforeEach(() => {
    setActivePinia(createPinia());
    clearStores = vi.fn();
    vi.mocked(commonUtilities).mockReturnValue({ clearStores });
    store = useAdminStore();
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.useRealTimers();
  });

  it('initializes the public user, token and message state from the service', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    store.setUser(new User(7));
    store.setToken('old-token');
    store.setTokenExpirationDate(new Date('2025-01-01T00:00:00Z'));
    store.setRedirectUrl('/old');
    store.setDifficulties(['easy']);
    store.setReleaseEnvironments(['production']);
    store.setSortValues(['name']);
    store.setTimeFrames(['week']);
    store.setStoreExpirationDate(new Date('2025-01-01T00:00:00Z'));
    store.setMessage('old message');
    vi.mocked(AdminService.getHelloWorldAsync).mockResolvedValue({ message: 'Hello!' });

    expect(store.getMessage()).toBe('old message');
    await store.initializeStoreAsync();

    expect(AdminService.getHelloWorldAsync).toHaveBeenCalledOnce();
    expect(store.getUser()).toBeInstanceOf(User);
    expect(store.getUser().id).toBe(0);
    expect(store.getToken()).toBeNull();
    expect(store.getTokenExpirationDate()).toBeNull();
    expect(store.getRedirectUrl()).toBeNull();
    expect(store.getDifficulties()).toEqual([]);
    expect(store.getReleaseEnvironments()).toEqual([]);
    expect(store.getSortValues()).toEqual([]);
    expect(store.getTimeFrames()).toEqual([]);
    expect(store.getStoreExpirationDate()).toEqual(new Date('2026-01-01T00:00:00Z'));
    expect(store.getMessage()).toBe('Hello!');
  });

  it('exposes values set for the redirect, lookup lists and store expiration', () => {
    const expiration = new Date('2026-01-01T00:00:00Z');
    store.setRedirectUrl('/games');
    store.setDifficulties(['easy']);
    store.setReleaseEnvironments(['production']);
    store.setSortValues(['name']);
    store.setTimeFrames(['week']);
    store.setStoreExpirationDate(expiration);

    expect(store.getRedirectUrl()).toBe('/games');
    expect(store.getDifficulties()).toEqual(['easy']);
    expect(store.getReleaseEnvironments()).toEqual(['production']);
    expect(store.getSortValues()).toEqual(['name']);
    expect(store.getTimeFrames()).toEqual(['week']);
    expect(store.getStoreExpirationDate()).toEqual(expiration);
  });

  it('propagates initialization failures', async () => {
    const error = new Error('Initialization failed');
    vi.mocked(AdminService.getHelloWorldAsync).mockRejectedValue(error);

    await expect(store.initializeStoreAsync()).rejects.toBe(error);
  });

  it('does not expire a token with no expiration date or a future date', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    store.setUser(new User(7));

    expect(store.isTokenExpired()).toBe(false);
    store.setTokenExpirationDate(new Date('2026-01-02T00:00:00Z'));
    expect(store.isTokenExpired()).toBe(false);
    expect(store.getUser().id).toBe(7);
    expect(store.getRedirectUrl()).toBeNull();
  });

  it('replaces the user and remembers the route when a token has expired', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    store.setUser(new User(7));
    store.setTokenExpirationDate(new Date('2025-12-31T23:59:59Z'));

    expect(store.isTokenExpired()).toBe(true);
    expect(store.getUser()).toBeInstanceOf(User);
    expect(store.getUser().id).toBe(0);
    expect(store.getRedirectUrl()).toBe('/games');
  });

  it.each([
    [401, 'Unauthorized'],
    [403, 'Status Code 403: Invalid request on this authorization token'],
  ])('clears stores and requests login for an expired token (%i)', (status, message) => {
    const originalUser = new User(7);
    store.setUser(originalUser);

    store.tokenHasExpired({ status, data: { message } });

    expect(clearStores).toHaveBeenCalledOnce();
    expect(store.getUser()).toBeInstanceOf(User);
    expect(store.getUser()).not.toBe(originalUser);
    expect(store.getUser().id).toBe(0);
    expect(store.getUser().isLoggingIn).toBe(true);
    expect(store.getRedirectUrl()).toBe('/games');
    expect(router.push).toHaveBeenCalledWith('/login');
    expect(toast).toHaveBeenCalledWith(
      'The authorization token has expired, please sign in again',
      {
        position: toast.POSITION.TOP_CENTER,
        type: toast.TYPE.ERROR,
      },
    );
  });

  it.each([
    [403, 'Forbidden'],
    [500, 'Server error'],
  ])('does not request login for an unrelated error (%i)', (status, message) => {
    store.setUser(new User(7));

    store.tokenHasExpired({ status, data: { message } });

    expect(clearStores).not.toHaveBeenCalled();
    expect(store.getUser().id).toBe(7);
    expect(router.push).not.toHaveBeenCalled();
    expect(toast).not.toHaveBeenCalled();
  });
});
