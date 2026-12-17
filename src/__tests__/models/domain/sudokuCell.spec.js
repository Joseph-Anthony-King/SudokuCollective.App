import { describe, expect, it } from 'vitest';
import { SudokuCell } from '@/models/domain/sudokuCell';

describe('SudokuCell', () => {
  it('initializes an empty cell with default values', () => {
    expect(new SudokuCell()).toEqual({
      id: 0,
      index: 0,
      column: 0,
      region: 0,
      row: 0,
      value: 0,
      displayedValue: null,
      hidden: false,
      sudokuMatrixId: 0,
    });
  });

  it('assigns supplied values to their corresponding properties', () => {
    expect(new SudokuCell(12, 3, 4, 5, 6, 7, true, 89, 39)).toEqual({
      id: 12,
      index: 39,
      column: 3,
      region: 4,
      row: 5,
      value: 6,
      displayedValue: 7,
      hidden: true,
      sudokuMatrixId: 89,
    });
  });

  it('normalizes explicitly supplied falsy values', () => {
    expect(new SudokuCell(null, null, null, null, null, 0, null, null)).toEqual(new SudokuCell());
  });
});
