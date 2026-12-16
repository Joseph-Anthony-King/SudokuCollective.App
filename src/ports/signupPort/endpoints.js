export class SignupPortEndpoints {
  static signupEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/signup`;
  static resendEmailConfirmationEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/signup/resendEmailConfirmation`;
}
