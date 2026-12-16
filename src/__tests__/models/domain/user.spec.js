import { describe, expect, it } from 'vitest';
import { User } from '@/models/domain/user';

describe('User', () => {
  it('initializes an empty user with default values', () => {
    expect(new User()).toEqual({
      id: 0,
      userName: null,
      firstName: null,
      lastName: null,
      nickName: null,
      fullName: null,
      email: null,
      isEmailConfirmed: false,
      receivedRequestToUpdateEmail: false,
      receivedRequestToUpdatePassword: false,
      isActive: false,
      isSuperUser: false,
      isAdmin: false,
      dateCreated: null,
      dateUpdated: null,
      isLoggedIn: false,
      isLoggingIn: false,
      isObtainingAssistance: false,
      isSignedUp: false,
      isSigningUp: false,
      isEditing: false,
      games: [],
    });
  });

  it('assigns supplied user details and dates to the correct properties', () => {
    const dateCreated = new Date('2025-01-01T00:00:00Z');
    const dateUpdated = new Date('2025-02-01T00:00:00Z');
    const games = [{ id: 1 }, { id: 2 }];
    const user = new User(
      42,
      'player',
      'First',
      'Last',
      'Nickname',
      'First Last',
      'player@example.test',
      true,
      false,
      true,
      false,
      true,
      false,
      dateCreated,
      dateUpdated,
      true,
      false,
      games,
    );

    expect(user).toEqual({
      id: 42,
      userName: 'player',
      firstName: 'First',
      lastName: 'Last',
      nickName: 'Nickname',
      fullName: 'First Last',
      email: 'player@example.test',
      isEmailConfirmed: true,
      receivedRequestToUpdateEmail: false,
      receivedRequestToUpdatePassword: true,
      isActive: false,
      isSuperUser: true,
      isAdmin: false,
      dateCreated,
      dateUpdated,
      isLoggedIn: true,
      isLoggingIn: false,
      isObtainingAssistance: false,
      isSignedUp: false,
      isSigningUp: false,
      isEditing: false,
      games,
    });
    expect(user.games).toBe(games);
  });

  it('uses independent empty game lists for omitted or null games', () => {
    const first = new User();
    const second = new User();
    const withNull = new User(...Array(17).fill(undefined), null);

    expect(withNull.games).toEqual([]);
    first.games.push({ id: 1 });
    expect(second.games).toEqual([]);
    expect(withNull.games).toEqual([]);
  });

  it.each([
    [7, 'isEmailConfirmed'],
    [8, 'receivedRequestToUpdateEmail'],
    [9, 'receivedRequestToUpdatePassword'],
    [10, 'isActive'],
    [11, 'isSuperUser'],
    [12, 'isAdmin'],
    [15, 'isLoggedIn'],
    [16, 'isSignedUp'],
  ])('sets the flag at argument %i independently', (index, property) => {
    const args = Array(17).fill(undefined);
    args[index] = true;

    expect(new User(...args)[property]).toBe(true);
  });

  it('normalizes empty strings and null values to their defaults', () => {
    expect(new User(null, '', '', '', '', '', '')).toEqual(new User());
  });
});
