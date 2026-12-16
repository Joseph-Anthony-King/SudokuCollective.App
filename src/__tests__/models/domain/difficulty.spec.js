import { describe, expect, it } from 'vitest';
import { Difficulty } from '@/models/domain/difficulty';

describe('Difficulty', () => {
  it('initializes all properties from supplied values', () => {
    const difficulty = new Difficulty(1, 'easy', 'Easy', 2);

    expect(difficulty).toEqual({
      id: 1,
      name: 'easy',
      displayName: 'Easy',
      difficultyLevel: 2,
    });
  });

  it('defaults omitted values to null', () => {
    expect(new Difficulty()).toEqual({
      id: null,
      name: null,
      displayName: null,
      difficultyLevel: null,
    });
    expect(new Difficulty(3, 'hard')).toEqual({
      id: 3,
      name: 'hard',
      displayName: null,
      difficultyLevel: null,
    });
  });

  it('normalizes falsy arguments to null', () => {
    expect(new Difficulty(0, '', '', 0)).toEqual({
      id: null,
      name: null,
      displayName: null,
      difficultyLevel: null,
    });
  });
});
