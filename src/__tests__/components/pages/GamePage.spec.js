import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { reactive } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import GamePage from '@/components/pages/GamePage.vue';
import { toGame } from '@/services/domainMappers';
import { useGameStore } from '@/stores/gameStore';
import vuetify from '@/plugins/vuetify';

vi.mock('@/stores/gameStore', () => ({ useGameStore: vi.fn() }));

describe('GamePage', () => {
  let wrapper;

  afterEach(() => {
    wrapper?.unmount();
    vi.restoreAllMocks();
  });

  it('renders only the 81 saved cells when the API includes blank placeholders', async () => {
    const blanks = Array.from({ length: 81 }, (_, index) => ({
      id: 0,
      row: Math.floor(index / 9) + 1,
      column: (index % 9) + 1,
      value: 0,
      hidden: true,
      sudokuMatrixId: 0,
    }));
    const saved = blanks.map((cell, index) => ({
      ...cell,
      id: index + 1,
      value: 5,
      hidden: false,
      sudokuMatrixId: 9,
    }));
    const game = toGame({ id: 12, sudokuMatrix: { sudokuCells: [...blanks, ...saved] } });
    vi.mocked(useGameStore).mockReturnValue({ getGame: game, game });

    wrapper = mount(GamePage, {
      props: { gameId: 12 },
      global: {
        plugins: [vuetify],
        stubs: {
          SudokuCell: { props: ['sudokuCell'], template: '<div>{{ sudokuCell.value }}</div>' },
          RouterLink: true,
        },
      },
    });
    await wrapper.vm.$nextTick();

    const cells = wrapper.get('.sudoku-board').findAll(':scope > div');
    expect(cells).toHaveLength(81);
    expect(cells.every((cell) => cell.text() === '5')).toBe(true);
  });

  it('shows an error rather than rendering a malformed matrix', async () => {
    const game = { id: 12, sudokuMatrix: { sudokuCells: Array.from({ length: 162 }, () => ({})) } };
    vi.mocked(useGameStore).mockReturnValue({ getGame: game, game });
    wrapper = mount(GamePage, {
      props: { gameId: 12 },
      global: { plugins: [vuetify], stubs: { RouterLink: true } },
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.sudoku-board').exists()).toBe(false);
    expect(wrapper.text()).toContain('the Sudoku matrix must contain 81 cells');
  });

  it('checks current entries and navigates to saved games', async () => {
    const game = reactive(
      toGame({
        id: 12,
        sudokuMatrix: {
          sudokuCells: Array.from({ length: 81 }, (_, index) => ({
            id: index + 1,
            row: Math.floor(index / 9) + 1,
            column: (index % 9) + 1,
            value: 7,
            displayedValue: index === 0 ? 4 : null,
            hidden: true,
          })),
        },
      }),
    );
    let finishCheck;
    const checkGameAsync = vi.fn(
      () =>
        new Promise((resolve) => {
          finishCheck = resolve;
        }),
    );
    vi.mocked(useGameStore).mockReturnValue({ getGame: game, game, checkGameAsync });
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/game/12', name: 'game', component: { template: '<div>Game</div>' } },
        { path: '/games', name: 'games', component: { template: '<div>Games</div>' } },
      ],
    });
    await router.push('/game/12');
    await router.isReady();
    wrapper = mount(GamePage, {
      props: { gameId: 12 },
      global: { plugins: [vuetify, router] },
    });
    await flushPromises();

    const input = wrapper.findAll('input')[0];
    expect(input.element.value).toBe('4');
    await input.setValue('5');
    const buttons = wrapper.findAll('button');
    await buttons.find((button) => button.text() === 'Check game').trigger('click');
    expect(checkGameAsync).toHaveBeenCalledOnce();
    const request = checkGameAsync.mock.calls[0][0];
    expect(request.gameId).toBe(12);
    expect(request.sudokuCells).toHaveLength(81);
    expect(request.sudokuCells[0]).toMatchObject({ id: 1, displayedValue: 5 });
    expect(wrapper.get('fieldset').attributes('disabled')).toBeDefined();
    finishCheck({ isSuccess: true, message: 'Game was not solved.' });
    await flushPromises();
    expect(wrapper.text()).toContain('Game was not solved.');
    await input.setValue('6');
    expect(wrapper.text()).not.toContain('Game was not solved.');
    expect(wrapper.text()).not.toContain('Reset game');
    const mainScreen = wrapper.get('a');
    expect(mainScreen.text()).toBe('Main Screen');
    expect(mainScreen.attributes('href')).toBe('/games');
    expect(mainScreen.classes()).toContain('bg-primary');
    await mainScreen.trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.name).toBe('games');
  });

  it('displays a failed check without removing the board', async () => {
    const game = reactive(
      toGame({
        id: 12,
        sudokuMatrix: { sudokuCells: Array.from({ length: 81 }, (_, id) => ({ id: id + 1 })) },
      }),
    );
    vi.mocked(useGameStore).mockReturnValue({
      getGame: game,
      game,
      checkGameAsync: vi.fn().mockResolvedValue({ isSuccess: false, message: 'Check failed' }),
    });
    wrapper = mount(GamePage, {
      props: { gameId: 12 },
      global: { plugins: [vuetify], stubs: { SudokuCell: true, RouterLink: true } },
    });
    await flushPromises();
    await wrapper
      .findAll('button')
      .find((button) => button.text() === 'Check game')
      .trigger('click');
    await flushPromises();
    expect(wrapper.text()).toContain('Check failed');
    expect(wrapper.find('.sudoku-board').exists()).toBe(true);
  });
});
