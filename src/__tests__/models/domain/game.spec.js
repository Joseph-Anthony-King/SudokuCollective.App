import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Game } from '@/models/domain/game';
import { SudokuMatrix } from '@/models/domain/sudokuMatrix';
import { SudokuSolution } from '@/models/domain/sudokuSolution';

describe('Game', () => {
  const now = new Date('2026-01-15T12:00:00Z');

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('creates a game with current dates and independent default models', () => {
    const game = new Game();
    const other = new Game();

    expect(game).toMatchObject({
      id: 0,
      userId: 0,
      sudokuMatrixId: 0,
      sudokuSolutionId: 0,
      appId: 0,
      continueGame: false,
      score: 0,
      keepScore: false,
      dateCreated: now,
      dateUpdated: now,
    });
    expect(game.sudokuMatrix).toBeInstanceOf(SudokuMatrix);
    expect(game.sudokuSolution).toBeInstanceOf(SudokuSolution);
    expect(game.sudokuMatrix).not.toBe(other.sudokuMatrix);
    expect(game.sudokuSolution).not.toBe(other.sudokuSolution);
  });

  it('assigns the supplied identifiers, flags, dates and models', () => {
    const created = new Date('2025-01-01T00:00:00Z');
    const updated = new Date('2025-02-01T00:00:00Z');
    const matrix = new SudokuMatrix(3);
    const solution = new SudokuSolution(4);
    const game = new Game(1, 2, 3, 4, 5, true, 600, true, created, updated, matrix, solution);

    expect(game).toMatchObject({
      id: 1,
      userId: 2,
      sudokuMatrixId: 3,
      sudokuSolutionId: 4,
      appId: 5,
      continueGame: true,
      score: 600,
      keepScore: true,
    });
    expect(game.dateCreated).toBe(created);
    expect(game.dateUpdated).toBe(updated);
    expect(game.sudokuMatrix).toBe(matrix);
    expect(game.sudokuSolution).toBe(solution);
  });

  it('defaults explicitly falsy inputs', () => {
    const game = new Game(null, null, null, null, null, null, null, null, null, null, null, null);

    expect(game).toMatchObject({
      id: 0,
      userId: 0,
      sudokuMatrixId: 0,
      sudokuSolutionId: 0,
      appId: 0,
      continueGame: false,
      score: 0,
      keepScore: false,
      dateCreated: now,
      dateUpdated: now,
    });
    expect(game.sudokuMatrix).toBeInstanceOf(SudokuMatrix);
    expect(game.sudokuSolution).toBeInstanceOf(SudokuSolution);
  });

  it.each([
    [5, 'continueGame', 'keepScore'],
    [7, 'keepScore', 'continueGame'],
  ])('sets the flag at argument %i independently', (index, enabled, disabled) => {
    const args = Array(12).fill(undefined);
    args[index] = true;
    const game = new Game(...args);

    expect(game[enabled]).toBe(true);
    expect(game[disabled]).toBe(false);
  });
});
