export class Difficulty {
  id = 0;
  name = null;
  displayName = null;
  difficultyLevel = null;

  constructor(id, name, displayName, difficultyLevel) {
    this.id = id || null;
    this.name = name || null;
    this.displayName = displayName || null;
    this.difficultyLevel = difficultyLevel || null;
  }
}
