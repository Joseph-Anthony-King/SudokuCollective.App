import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { nextTick, ref } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import HomePage from '@/components/pages/HomePage.vue';
import { useAdminStore } from '@/stores/adminStore';
import vuetify from '@/plugins/vuetify';

vi.mock('@/stores/adminStore', () => ({ useAdminStore: vi.fn() }));

describe('HomePage', () => {
  let wrapper;
  let storeMessage;
  let store;
  let router;

  beforeEach(async () => {
    storeMessage = ref('Welcome to Sudoku');
    store = {
      getMessage: vi.fn(() => storeMessage.value),
      getUser: vi.fn(() => null),
      initializeStoreAsync: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(useAdminStore).mockReturnValue(store);
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<div>Home</div>' } },
        { path: '/login', component: { template: '<div>Sign in</div>' } },
        { path: '/signup', component: { template: '<div>Sign up</div>' } },
      ],
    });
    await router.push('/');
    await router.isReady();
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
    vi.restoreAllMocks();
  });

  it('welcomes visitors and displays the reactive store message', async () => {
    wrapper = mount(HomePage, { global: { plugins: [vuetify, router] } });

    expect(store.initializeStoreAsync).toHaveBeenCalledOnce();
    expect(wrapper.get('h1').text()).toBe('Welcome to Sudoku Collective');
    expect(wrapper.text()).toContain('Welcome to Sudoku');

    storeMessage.value = 'Updated message';
    await nextTick();
    expect(wrapper.text()).toContain('Updated message');
  });

  it('navigates to sign in and sign up', async () => {
    wrapper = mount(HomePage, { global: { plugins: [vuetify, router] } });

    await wrapper.get('a[href="/login"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/login');

    await wrapper.get('a[href="/signup"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/signup');
  });

  it('preserves the signed-in session when returning home', () => {
    store.getUser.mockReturnValue({ isLoggedIn: true });
    wrapper = mount(HomePage, { global: { plugins: [vuetify, router] } });

    expect(store.initializeStoreAsync).not.toHaveBeenCalled();
    expect(wrapper.get('h1').text()).toBe('Welcome to Sudoku Collective');
  });

  it('logs initialization failures', async () => {
    const error = new Error('Initialization failed');
    store.initializeStoreAsync.mockRejectedValue(error);
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    wrapper = mount(HomePage, { global: { plugins: [vuetify, router] } });
    await flushPromises();

    expect(consoleError).toHaveBeenCalledWith('Unable to initialize the admin store', error);
  });
});
