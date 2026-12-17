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
  );

export const toGame = (source) => {
  const matrix = source.sudokuMatrix;
  const sudokuMatrix = matrix
    ? new SudokuMatrix(
        matrix.id,
        matrix.difficultyId,
        matrix.difficulty,
        (matrix.sudokuCells || []).map(toSudokuCell),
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
