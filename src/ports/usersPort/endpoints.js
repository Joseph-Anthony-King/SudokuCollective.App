export class UsersPortEndpoints {
  static usersEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/users`;
  static confirmEmailEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/users/confirmemail/{{token}}`;
  static requestPasswordResetEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/users/requestpasswordreset`;
  static resetPasswordEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/users/resetpassword/{{token}}`;
  static resendPasswordResetEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/users/resendpasswordreset`;
}
