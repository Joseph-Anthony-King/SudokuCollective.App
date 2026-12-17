export class SudokuCell {
  constructor(
    id = 0,
    column = 0,
    region = 0,
    row = 0,
    value = 0,
    displayedValue = null,
    hidden = false,
    sudokuMatrixId = 0,
    index = 0,
  ) {
    this.id = id || 0;
    this.index = index || 0;
    this.column = column || 0;
    this.region = region || 0;
    this.row = row || 0;
    this.value = value || 0;
    this.displayedValue = displayedValue || null;
    this.hidden = hidden || false;
    this.sudokuMatrixId = sudokuMatrixId || 0;
  }
}
