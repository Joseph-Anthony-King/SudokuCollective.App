import { Game } from '@/models/domain/game';
import { SudokuCell } from '@/models/domain/sudokuCell';
import { SudokuMatrix } from '@/models/domain/sudokuMatrix';
import { User } from '@/models/domain/user';

const ROW_NAMES = [
  'firstRow',
  'secondRow',
  'thirdRow',
  'fourthRow',
  'fifthRow',
  'sixthRow',
  'seventhRow',
  'eighthRow',
  'ninthRow',
];

export const toUser = (source, { isLoggedIn = false, isSignedUp = false } = {}) =>
  new User(
    source.id,
    source.userName,
    source.firstName,
    source.lastName,
    source.nickName,
    source.fullName,
    source.email,
    source.isEmailConfirmed,
    source.receivedRequestToUpdateEmail,
    source.receivedRequestToUpdatePassword,
    source.isActive,
    source.isSuperUser,
    source.isAdmin,
    source.dateCreated,
    source.dateUpdated,
    isLoggedIn,
    isSignedUp,
  );

const toSudokuCell = (cell) =>
  new SudokuCell(
    cell.id,
    cell.column,
    cell.region,
    cell.row,
    cell.value,
    cell.displayedValue,
    cell.hidden,
    cell.sudokuMatrixId,
    cell.index,
  );

const hasCompleteCoordinates = (cells) =>
  cells.length === 81 &&
  cells.every(
    (cell) =>
      Number.isInteger(cell.row) &&
      cell.row >= 1 &&
      cell.row <= 9 &&
      Number.isInteger(cell.column) &&
      cell.column >= 1 &&
      cell.column <= 9,
  ) &&
  new Set(cells.map((cell) => `${cell.row}:${cell.column}`)).size === 81;

const normalizeCells = (cells) => {
  let result = cells;
  if (cells.length === 162) {
    const placeholders = cells.filter(
      (cell) => cell.id === 0 && cell.value === 0 && cell.hidden === true,
    );
    const saved = cells.filter((cell) => Number.isInteger(cell.id) && cell.id > 0);
    // The API can include its constructor's blank cells alongside the saved cells.
    if (hasCompleteCoordinates(placeholders) && hasCompleteCoordinates(saved)) {
      result = saved;
    }
  }
  return hasCompleteCoordinates(result)
    ? [...result].sort((a, b) => a.row - b.row || a.column - b.column)
    : result;
};

export const toGame = (source) => {
  const matrix = source.sudokuMatrix;
  const sudokuMatrix = matrix
    ? new SudokuMatrix(
        matrix.id,
        matrix.difficultyId,
        matrix.difficulty,
        normalizeCells(matrix.sudokuCells || []).map(toSudokuCell),
      )
    : undefined;

  return new Game(
    source.id,
    source.userId,
    source.sudokuMatrixId,
    source.sudokuSolutionId,
    source.appId,
    source.continueGame,
    source.score,
    source.keepScore,
    source.dateCreated,
    source.dateUpdated,
    sudokuMatrix,
  );
};

export const toSolutionStrings = (rows) => rows.map((row) => row.map((value) => value.toString()));

export const toRequestData = (matrix) => {
  if (matrix.length !== 9 || matrix.some((row) => row.length !== 9)) {
    throw new Error('Sudoku matrix is not valid.');
  }

  const data = {};
  ROW_NAMES.forEach((name, index) => {
    data[name] = matrix[index].map((cell) => (cell === '' ? 0 : parseInt(cell, 10)));
  });
  return data;
};
