export class User {
  constructor(
    id = 0,
    userName = null,
    firstName = null,
    lastName = null,
    nickName = null,
    fullName = null,
    email = null,
    isEmailConfirmed = false,
    receivedRequestToUpdateEmail = false,
    receivedRequestToUpdatePassword = false,
    isActive = false,
    isSuperUser = false,
    isAdmin = false,
    dateCreated = null,
    dateUpdated = null,
    isLoggedIn = false,
    isSignedUp = false,
    games = [],
  ) {
    this.id = id || 0;
    this.userName = userName || null;
    this.firstName = firstName || null;
    this.lastName = lastName || null;
    this.nickName = nickName || null;
    this.fullName = fullName || null;
    this.email = email || null;
    this.isEmailConfirmed = isEmailConfirmed || false;
    this.receivedRequestToUpdateEmail = receivedRequestToUpdateEmail || false;
    this.receivedRequestToUpdatePassword = receivedRequestToUpdatePassword || false;
    this.isActive = isActive || false;
    this.isSuperUser = isSuperUser || false;
    this.isAdmin = isAdmin || false;
    this.dateCreated = dateCreated || null;
    this.dateUpdated = dateUpdated || null;
    this.isLoggedIn = isLoggedIn || false;
    this.isLoggingIn = false;
    this.isObtainingAssistance = false;
    this.isSignedUp = isSignedUp || false;
    this.isSigningUp = false;
    this.isEditing = false;
    this.games = games || [];
  }
}
