export class SolutionsPortEndpoints {
  static solutionsEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/solutions`;
  static solveEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/solutions/solve`;
  static generateEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/solutions/generate`;
}
