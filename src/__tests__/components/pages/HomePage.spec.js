import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick, ref } from 'vue';
import HomePage from '@/components/pages/HomePage.vue';
import { useAdminStore } from '@/stores/adminStore';

vi.mock('@/stores/adminStore', () => ({ useAdminStore: vi.fn() }));

describe('HomePage', () => {
  let wrapper;
  let storeMessage;
  let store;

  beforeEach(() => {
    vi.useFakeTimers();
    storeMessage = ref('Welcome to Sudoku');
    store = {
      getMessage: vi.fn(() => storeMessage.value),
      initializeStoreAsync: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(useAdminStore).mockReturnValue(store);
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('initializes the store and displays its reactive message', async () => {
    wrapper = mount(HomePage);

    expect(store.initializeStoreAsync).toHaveBeenCalledOnce();
    expect(wrapper.findAll('h1')[0].text()).toBe('Welcome to Sudoku');

    storeMessage.value = 'Updated message';
    await nextTick();
    expect(wrapper.findAll('h1')[0].text()).toBe('Updated message');
  });

  it('updates the coming-soon message every second and repeats the sequence', async () => {
    wrapper = mount(HomePage);
    const heading = wrapper.findAll('h1')[1];

    expect(heading.text()).toBe('Vue Sudoku');
    vi.advanceTimersByTime(999);
    await nextTick();
    expect(heading.text()).toBe('Vue Sudoku');

    vi.advanceTimersByTime(1);
    await nextTick();
    expect(heading.text()).toBe('Vue Sudoku.');

    for (const message of [
      'Vue Sudoku..',
      'Vue Sudoku...',
      'Vue Sudoku... Coming Soon!',
      'Vue Sudoku',
      'Vue Sudoku.',
    ]) {
      vi.advanceTimersByTime(1000);
      await nextTick();
      expect(heading.text()).toBe(message);
    }
  });

  it('logs initialization failures', async () => {
    const error = new Error('Initialization failed');
    store.initializeStoreAsync.mockRejectedValue(error);
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    wrapper = mount(HomePage);
    await Promise.resolve();

    expect(consoleError).toHaveBeenCalledWith('Unable to initialize the admin store', error);
  });
});
