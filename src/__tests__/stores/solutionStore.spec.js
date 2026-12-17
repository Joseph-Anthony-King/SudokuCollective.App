import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { SolutionsService } from '@/services/solutionsService';
import { useSolutionStore } from '@/stores/solutionStore';

vi.mock('@/services/solutionsService', () => ({
  SolutionsService: {
    solveAsync: vi.fn(),
    generateAsync: vi.fn(),
  },
}));

describe('solutionStore', () => {
  let store;

  beforeEach(() => {
    setActivePinia(createPinia());
    store = useSolutionStore();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('starts with an empty solution', () => {
    expect(store.getSolution).toEqual([]);
  });

  it('stores the solution returned by solveAsync', async () => {
    const matrix = [['1']];
    const solution = [['1', '2']];
    vi.mocked(SolutionsService.solveAsync).mockResolvedValue({ isSuccess: true, solution });

    const result = await store.solveAsync(matrix);

    expect(SolutionsService.solveAsync).toHaveBeenCalledWith(matrix);
    expect(result.isSuccess).toBe(true);
    expect(store.getSolution).toBe(solution);
  });

  it('stores the solution returned by generateAsync', async () => {
    const solution = [['3']];
    vi.mocked(SolutionsService.generateAsync).mockResolvedValue({ isSuccess: true, solution });

    await store.generateAsync();

    expect(store.getSolution).toBe(solution);
  });

  it('keeps the previous solution when a solve fails', async () => {
    const previous = [['9']];
    store.solution = previous;
    vi.mocked(SolutionsService.solveAsync).mockResolvedValue({
      isSuccess: false,
      message: 'Matrix must be a 9x9 array',
    });

    const result = await store.solveAsync([]);

    expect(result.message).toBe('Matrix must be a 9x9 array');
    expect(store.getSolution).toBe(previous);
  });

  it('clears the solution when the store is initialized', () => {
    store.solution = [['1']];

    store.initializeStore();

    expect(store.getSolution).toEqual([]);
  });

  it('sets the solution to an array or null', () => {
    const solution = [['5']];

    store.setSolution(solution);
    expect(store.getSolution).toEqual(solution);

    store.setSolution(null);
    expect(store.getSolution).toEqual([]);
  });

  it.each([
    ['a string', 'not a solution'],
    ['an object', {}],
    ['a number', 1],
  ])('rejects %s and leaves the solution unchanged', (_, value) => {
    const previous = [['9']];
    store.setSolution(previous);

    expect(() => store.setSolution(value)).toThrow('Solution must be null or an array');
    expect(store.getSolution).toEqual(previous);
  });
});
