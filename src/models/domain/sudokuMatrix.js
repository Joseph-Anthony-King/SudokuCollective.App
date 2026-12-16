import { Difficulty } from '@/models/domain/difficulty';

export class SudokuMatrix {
  constructor(id = 0, difficultyId = 0, difficulty = new Difficulty(), sudokuCells = []) {
    this.id = id || 0;
    this.difficultyId = difficultyId || 0;
    this.difficulty = difficulty || new Difficulty();
    this.sudokuCells = sudokuCells || [];
    this.firstRow = sudokuCells ? sudokuCells.slice(0, 9) : [];
    this.secondRow = sudokuCells ? sudokuCells.slice(9, 18) : [];
    this.thirdRow = sudokuCells ? sudokuCells.slice(18, 27) : [];
    this.fourthRow = sudokuCells ? sudokuCells.slice(27, 36) : [];
    this.fifthRow = sudokuCells ? sudokuCells.slice(36, 45) : [];
    this.sixthRow = sudokuCells ? sudokuCells.slice(45, 54) : [];
    this.seventhRow = sudokuCells ? sudokuCells.slice(54, 63) : [];
    this.eighthRow = sudokuCells ? sudokuCells.slice(63, 72) : [];
    this.ninthRow = sudokuCells ? sudokuCells.slice(72, 81) : [];
  }
}
