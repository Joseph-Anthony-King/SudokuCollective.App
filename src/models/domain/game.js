import { SudokuMatrix } from '@/models/domain/sudokuMatrix';
import { SudokuSolution } from '@/models/domain/sudokuSolution';

export class Game {
  constructor(
    id = 0,
    userId = 0,
    sudokuMatrixId = 0,
    sudokuSolutionId = 0,
    appId = 0,
    continueGame = false,
    score = 0,
    keepScore = false,
    dateCreated = new Date(),
    dateUpdated = new Date(),
    sudokuMatrix = new SudokuMatrix(),
    sudokuSolution = new SudokuSolution(),
  ) {
    this.id = id || 0;
    this.userId = userId || 0;
    this.sudokuMatrixId = sudokuMatrixId || 0;
    this.sudokuSolutionId = sudokuSolutionId || 0;
    this.appId = appId || 0;
    this.continueGame = continueGame || false;
    this.score = score || 0;
    this.keepScore = keepScore || false;
    this.dateCreated = dateCreated || new Date();
    this.dateUpdated = dateUpdated || new Date();
    this.sudokuMatrix = sudokuMatrix || new SudokuMatrix();
    this.sudokuSolution = sudokuSolution || new SudokuSolution();
  }
}
