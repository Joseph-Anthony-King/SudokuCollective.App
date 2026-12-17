import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import GamesPage from '@/components/pages/GamesPage.vue';
import { useGameStore } from '@/stores/gameStore';
import vuetify from '@/plugins/vuetify';

vi.mock('@/stores/gameStore', () => ({ useGameStore: vi.fn() }));

describe('GamesPage', () => {
  let wrapper;
  let store;
  let router;

  beforeEach(async () => {
    store = {
      getGames: [],
      getMyGamesAsync: vi.fn().mockResolvedValue({ isSuccess: true, games: [] }),
      createGameAsync: vi.fn().mockResolvedValue({ isSuccess: true, game: { id: 12 } }),
    };
    vi.mocked(useGameStore).mockReturnValue(store);
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/games', name: 'games', component: { template: '<div />' } },
        { path: '/game/:gameId', name: 'game', component: { template: '<div />' } },
      ],
    });
    await router.push('/games');
    await router.isReady();
  });

  afterEach(() => {
    wrapper?.unmount();
    vi.restoreAllMocks();
  });

  async function mountPage() {
    wrapper = mount(GamesPage, { global: { plugins: [vuetify, router] } });
    await flushPromises();
  }

  it('shows an empty state and allows creating a game', async () => {
    await mountPage();
    expect(store.getMyGamesAsync).toHaveBeenCalledOnce();
    expect(wrapper.text()).toContain('You have no saved games yet.');
    expect(wrapper.text()).toContain('New game');

    await wrapper.get('form').trigger('submit');
    await flushPromises();

    expect(store.createGameAsync).toHaveBeenCalledWith(2);
    expect(router.currentRoute.value.path).toBe('/game/12');
  });

  it('uses the selected difficulty for a new game', async () => {
    await mountPage();
    wrapper.findComponent({ name: 'VSelect' }).vm.$emit('update:modelValue', 4);
    await wrapper.get('form').trigger('submit');
    await flushPromises();

    expect(store.createGameAsync).toHaveBeenCalledWith(4);
    expect(router.currentRoute.value.path).toBe('/game/12');
  });

  it('shows list failures without preventing game creation', async () => {
    store.getMyGamesAsync.mockResolvedValue({ isSuccess: false, message: 'Request is invalid.' });
    await mountPage();

    expect(wrapper.text()).toContain('Request is invalid.');
    expect(wrapper.text()).not.toContain('You have no saved games yet.');
    expect(wrapper.get('form').exists()).toBe(true);
  });

  it('shows creation failures without navigating', async () => {
    store.createGameAsync.mockResolvedValue({ isSuccess: false, message: 'Creation failed.' });
    await mountPage();
    await wrapper.get('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('Creation failed.');
    expect(router.currentRoute.value.path).toBe('/games');
  });

  it('does not navigate if the API returns a game without a valid id', async () => {
    store.createGameAsync.mockResolvedValue({ isSuccess: true, game: {} });
    await mountPage();
    await wrapper.get('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('The new game did not have a valid ID.');
    expect(router.currentRoute.value.path).toBe('/games');
  });

  it('prevents duplicate submissions while a game is being created', async () => {
    let finish;
    store.createGameAsync.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    await mountPage();
    await wrapper.get('form').trigger('submit');
    await wrapper.get('form').trigger('submit');
    expect(store.createGameAsync).toHaveBeenCalledOnce();

    finish({ isSuccess: true, game: { id: 12 } });
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/game/12');
  });
});
