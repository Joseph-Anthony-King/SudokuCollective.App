export class JobsPortEndpoints {
  static getEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/jobs/get?jobId=`;
  static pollEndpoint = `${import.meta.env.VITE_APP_API_URL}api/v1/jobs/poll?jobId=`;
}
