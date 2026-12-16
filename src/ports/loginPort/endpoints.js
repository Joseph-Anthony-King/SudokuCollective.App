export class LoginPortEndpoints {
  static loginEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/login`;
  static confirmUserNameEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/login/confirmUserName`;
}
