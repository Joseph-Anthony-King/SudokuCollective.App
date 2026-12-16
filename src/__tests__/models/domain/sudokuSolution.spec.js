import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SudokuSolution } from '@/models/domain/sudokuSolution';

const rowsOf = (solution) => [
  solution.firstRow,
  solution.secondRow,
  solution.thirdRow,
  solution.fourthRow,
  solution.fifthRow,
  solution.sixthRow,
  solution.seventhRow,
  solution.eighthRow,
  solution.ninthRow,
];

describe('SudokuSolution', () => {
  const now = new Date('2026-01-15T12:00:00Z');

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('creates an empty solution with independent defaults and current dates', () => {
    const solution = new SudokuSolution();
    const other = new SudokuSolution();

    expect(solution.id).toBe(0);
    expect(solution.solutionList).toEqual([]);
    expect(solution.dateCreated).toEqual(now);
    expect(solution.dateSolved).toEqual(now);
    expect(rowsOf(solution)).toEqual([[], [], [], [], [], [], [], [], []]);
    solution.solutionList.push(1);
    expect(other.solutionList).toEqual([]);
  });

  it('retains supplied values and divides 81 entries into nine ordered rows', () => {
    const entries = Array.from({ length: 81 }, (_, index) => index + 1);
    const created = new Date('2025-01-01T00:00:00Z');
    const solved = new Date('2025-01-02T00:00:00Z');
    const solution = new SudokuSolution(42, entries, created, solved);

    expect(solution.id).toBe(42);
    expect(solution.solutionList).toBe(entries);
    expect(solution.dateCreated).toBe(created);
    expect(solution.dateSolved).toBe(solved);
    expect(rowsOf(solution)).toEqual(
      Array.from({ length: 9 }, (_, row) =>
        Array.from({ length: 9 }, (_, column) => row * 9 + column + 1),
      ),
    );
  });

  it('defaults explicitly falsy inputs and creates empty rows', () => {
    const solution = new SudokuSolution(null, null, null, null);

    expect(solution.id).toBe(0);
    expect(solution.solutionList).toEqual([]);
    expect(solution.dateCreated).toEqual(now);
    expect(solution.dateSolved).toEqual(now);
    expect(rowsOf(solution)).toEqual([[], [], [], [], [], [], [], [], []]);
  });

  it('leaves later rows empty for a partial solution', () => {
    const solution = new SudokuSolution(1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);

    expect(solution.firstRow).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(solution.secondRow).toEqual([10, 11]);
    expect(solution.thirdRow).toEqual([]);
    expect(solution.ninthRow).toEqual([]);
  });
});
