export class AppsEndpoints {
  static getAppEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/apps/{{id}}`;
}
