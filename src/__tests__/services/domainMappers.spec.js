import { describe, expect, it } from 'vitest';
import { Game } from '@/models/domain/game';
import { SudokuCell } from '@/models/domain/sudokuCell';
import { SudokuMatrix } from '@/models/domain/sudokuMatrix';
import { User } from '@/models/domain/user';
import { toGame, toRequestData, toSolutionStrings, toUser } from '@/services/domainMappers';

const userSource = {
  id: 7,
  userName: 'player',
  firstName: 'Pat',
  lastName: 'Player',
  nickName: 'P',
  fullName: 'Pat Player',
  email: 'pat@example.com',
  isEmailConfirmed: true,
  receivedRequestToUpdateEmail: true,
  receivedRequestToUpdatePassword: false,
  isActive: true,
  isSuperUser: false,
  isAdmin: true,
  dateCreated: '2024-01-01',
  dateUpdated: '2024-01-02',
};

const cellSource = (id) => ({
  id,
  index: 19,
  column: 1,
  region: 2,
  row: 3,
  value: 4,
  displayedValue: '4',
  hidden: true,
  sudokuMatrixId: 9,
});

const gameSource = {
  id: 11,
  userId: 7,
  sudokuMatrixId: 9,
  sudokuSolutionId: 5,
  appId: 2,
  continueGame: true,
  score: 42,
  keepScore: true,
  dateCreated: '2024-03-01',
  dateUpdated: '2024-03-02',
  sudokuMatrix: {
    id: 9,
    difficultyId: 3,
    difficulty: { id: 3, name: 'Hard' },
    sudokuCells: [cellSource(1), cellSource(2)],
  },
};

const grid = (cell = (row, column) => `${row * 9 + column + 1}`) =>
  Array.from({ length: 9 }, (_, row) =>
    Array.from({ length: 9 }, (_, column) => cell(row, column)),
  );

describe('domainMappers', () => {
  describe('toUser', () => {
    it('maps every source field onto a User', () => {
      const user = toUser(userSource);

      expect(user).toBeInstanceOf(User);
      expect(user).toMatchObject({
        id: 7,
        userName: 'player',
        firstName: 'Pat',
        lastName: 'Player',
        nickName: 'P',
        fullName: 'Pat Player',
        email: 'pat@example.com',
        isEmailConfirmed: true,
        receivedRequestToUpdateEmail: true,
        receivedRequestToUpdatePassword: false,
        isActive: true,
        isSuperUser: false,
        isAdmin: true,
        dateCreated: '2024-01-01',
        dateUpdated: '2024-01-02',
      });
    });

    it('defaults to logged out and not signed up', () => {
      const user = toUser(userSource);

      expect(user.isLoggedIn).toBe(false);
      expect(user.isSignedUp).toBe(false);
    });

    it('applies the isLoggedIn and isSignedUp options', () => {
      const user = toUser(userSource, { isLoggedIn: true, isSignedUp: true });

      expect(user.isLoggedIn).toBe(true);
      expect(user.isSignedUp).toBe(true);
    });
  });

  describe('toGame', () => {
    it('removes constructor placeholders from a loaded matrix and orders saved cells', () => {
      const placeholders = Array.from({ length: 81 }, (_, index) => ({
        id: 0,
        row: Math.floor(index / 9) + 1,
        column: (index % 9) + 1,
        value: 0,
        hidden: true,
        sudokuMatrixId: 9,
      }));
      const saved = placeholders
        .map((cell, index) => ({
          ...cell,
          id: index + 1,
          value: (index % 9) + 1,
          hidden: false,
          sudokuMatrixId: 9,
        }))
        .reverse();
      const game = toGame({
        ...gameSource,
        sudokuMatrix: { ...gameSource.sudokuMatrix, sudokuCells: [...placeholders, ...saved] },
      });

      expect(game.sudokuMatrix.sudokuCells).toHaveLength(81);
      expect(game.sudokuMatrix.sudokuCells.map((cell) => cell.id)).toEqual(
        Array.from({ length: 81 }, (_, index) => index + 1),
      );
      expect(game.sudokuMatrix.firstRow.map((cell) => cell.id)).toEqual(
        Array.from({ length: 9 }, (_, index) => index + 1),
      );
    });

    it('does not silently discard malformed duplicate cells', () => {
      const cells = Array.from({ length: 162 }, (_, index) => cellSource(index + 1));
      const game = toGame({
        ...gameSource,
        sudokuMatrix: { ...gameSource.sudokuMatrix, sudokuCells: cells },
      });

      expect(game.sudokuMatrix.sudokuCells).toHaveLength(162);
    });

    it('maps the game and its sudoku matrix and cells', () => {
      const game = toGame(gameSource);

      expect(game).toBeInstanceOf(Game);
      expect(game).toMatchObject({
        id: 11,
        userId: 7,
        sudokuMatrixId: 9,
        sudokuSolutionId: 5,
        appId: 2,
        continueGame: true,
        score: 42,
        keepScore: true,
        dateCreated: '2024-03-01',
        dateUpdated: '2024-03-02',
      });
      expect(game.sudokuMatrix).toBeInstanceOf(SudokuMatrix);
      expect(game.sudokuMatrix.id).toBe(9);
      expect(game.sudokuMatrix.difficultyId).toBe(3);
      expect(game.sudokuMatrix.difficulty).toEqual({ id: 3, name: 'Hard' });
      expect(game.sudokuMatrix.sudokuCells).toHaveLength(2);
      expect(game.sudokuMatrix.sudokuCells[0]).toBeInstanceOf(SudokuCell);
      expect(game.sudokuMatrix.sudokuCells[0]).toMatchObject({
        id: 1,
        index: 19,
        column: 1,
        region: 2,
        row: 3,
        value: 4,
        displayedValue: '4',
        hidden: true,
        sudokuMatrixId: 9,
      });
    });

    it('treats a matrix without cells as an empty matrix', () => {
      const game = toGame({
        ...gameSource,
        sudokuMatrix: { id: 9, difficultyId: 3, difficulty: { id: 3, name: 'Hard' } },
      });

      expect(game.sudokuMatrix.sudokuCells).toEqual([]);
    });

    it('falls back to a default matrix when the game has none', () => {
      const game = toGame({ ...gameSource, sudokuMatrix: undefined });

      expect(game.sudokuMatrix).toBeInstanceOf(SudokuMatrix);
      expect(game.sudokuMatrix.id).toBe(0);
      expect(game.sudokuMatrix.sudokuCells).toEqual([]);
    });
  });

  describe('toSolutionStrings', () => {
    it('converts every cell value to a string', () => {
      expect(
        toSolutionStrings([
          [1, 2],
          [3, 4],
        ]),
      ).toEqual([
        ['1', '2'],
        ['3', '4'],
      ]);
    });

    it('returns an empty array for no rows', () => {
      expect(toSolutionStrings([])).toEqual([]);
    });
  });

  describe('toRequestData', () => {
    it('maps a 9x9 matrix to named rows, converting blanks to 0 and strings to numbers', () => {
      const matrix = grid((row, column) => (column === 0 ? '' : `${row + column}`));

      const data = toRequestData(matrix);

      expect(Object.keys(data)).toEqual([
        'firstRow',
        'secondRow',
        'thirdRow',
        'fourthRow',
        'fifthRow',
        'sixthRow',
        'seventhRow',
        'eighthRow',
        'ninthRow',
      ]);
      expect(data.firstRow).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
      expect(data.ninthRow).toEqual([0, 9, 10, 11, 12, 13, 14, 15, 16]);
    });

    it('throws when the matrix does not have nine rows', () => {
      expect(() => toRequestData(grid().slice(0, 8))).toThrow('Sudoku matrix is not valid.');
    });

    it('throws when a row does not have nine cells', () => {
      const matrix = grid();
      matrix[4] = matrix[4].slice(0, 8);

      expect(() => toRequestData(matrix)).toThrow('Sudoku matrix is not valid.');
    });
  });
});
