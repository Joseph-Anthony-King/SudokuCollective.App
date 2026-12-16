export class UsersPortEndpoints {
  static usersEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/users`;
  static confirmEmailEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/users/ConfirmEmail/{{token}}`;
  static requestPasswordResetEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/users/RequestPasswordReset`;
  static resetPasswordEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/users/ResetPassword/{{token}}`;
  static resendPasswordResetEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/users/ResendPasswordReset`;
}
