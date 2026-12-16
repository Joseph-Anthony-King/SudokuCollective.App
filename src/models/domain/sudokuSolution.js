export class SudokuSolution {
  constructor(id = 0, solutionList = [], dateCreated = new Date(), dateSolved = new Date()) {
    this.id = id || 0;
    this.solutionList = solutionList || [];
    this.dateCreated = dateCreated || new Date();
    this.dateSolved = dateSolved || new Date();
    this.firstRow = solutionList ? solutionList.slice(0, 9) : [];
    this.secondRow = solutionList ? solutionList.slice(9, 18) : [];
    this.thirdRow = solutionList ? solutionList.slice(18, 27) : [];
    this.fourthRow = solutionList ? solutionList.slice(27, 36) : [];
    this.fifthRow = solutionList ? solutionList.slice(36, 45) : [];
    this.sixthRow = solutionList ? solutionList.slice(45, 54) : [];
    this.seventhRow = solutionList ? solutionList.slice(54, 63) : [];
    this.eighthRow = solutionList ? solutionList.slice(63, 72) : [];
    this.ninthRow = solutionList ? solutionList.slice(72, 81) : [];
  }
}
