import { describe, expect, it } from 'vitest';
import { Difficulty } from '@/models/domain/difficulty';
import { SudokuMatrix } from '@/models/domain/sudokuMatrix';

describe('SudokuMatrix', () => {
  it('creates an empty matrix with independent defaults', () => {
    const matrix = new SudokuMatrix();
    const other = new SudokuMatrix();

    expect(matrix.id).toBe(0);
    expect(matrix.difficultyId).toBe(0);
    expect(matrix.difficulty).toBeInstanceOf(Difficulty);
    expect(matrix.difficulty).not.toBe(other.difficulty);
    expect(matrix.sudokuCells).toEqual([]);
    matrix.sudokuCells.push({ id: 1 });
    expect(other.sudokuCells).toEqual([]);
  });

  it('stores the supplied difficulty and divides 81 cells into nine ordered rows', () => {
    const difficulty = new Difficulty(2, 'hard', 'Hard', 3);
    const cells = Array.from({ length: 81 }, (_, index) => ({ id: index + 1 }));
    const matrix = new SudokuMatrix(42, 2, difficulty, cells);

    expect(matrix.id).toBe(42);
    expect(matrix.difficultyId).toBe(2);
    expect(matrix.difficulty).toBe(difficulty);
    expect(matrix.sudokuCells).toBe(cells);
    expect([
      matrix.firstRow,
      matrix.secondRow,
      matrix.thirdRow,
      matrix.fourthRow,
      matrix.fifthRow,
      matrix.sixthRow,
      matrix.seventhRow,
      matrix.eighthRow,
      matrix.ninthRow,
    ]).toEqual(
      Array.from({ length: 9 }, (_, row) =>
        Array.from({ length: 9 }, (_, column) => ({ id: row * 9 + column + 1 })),
      ),
    );
  });

  it('defaults explicitly falsy inputs and creates empty rows', () => {
    const matrix = new SudokuMatrix(null, null, null, null);

    expect(matrix.id).toBe(0);
    expect(matrix.difficultyId).toBe(0);
    expect(matrix.difficulty).toBeInstanceOf(Difficulty);
    expect(matrix.sudokuCells).toEqual([]);
    expect([
      matrix.firstRow,
      matrix.secondRow,
      matrix.thirdRow,
      matrix.fourthRow,
      matrix.fifthRow,
      matrix.sixthRow,
      matrix.seventhRow,
      matrix.eighthRow,
      matrix.ninthRow,
    ]).toEqual([[], [], [], [], [], [], [], [], []]);
  });

  it('leaves later rows empty when fewer than 81 cells are supplied', () => {
    const cells = Array.from({ length: 11 }, (_, index) => index + 1);
    const matrix = new SudokuMatrix(1, 2, new Difficulty(), cells);

    expect(matrix.firstRow).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(matrix.secondRow).toEqual([10, 11]);
    expect(matrix.thirdRow).toEqual([]);
    expect(matrix.ninthRow).toEqual([]);
  });
});
