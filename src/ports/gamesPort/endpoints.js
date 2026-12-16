export class GamesPortEndpoints {
  static gamesEndpoint = `${import.meta.env.VITE_API_BASE_URL}api/v1/games`;
  static getMyGamesIdEndpoint = `${import.meta.env.VITE_API_BASE_URL}api/v1/games/{{id}}/getMyGames`;
  static getMyGamesEndpoint = `${import.meta.env.VITE_API_BASE_URL}api/v1/games/getMyGames`;
  static updateMyGameEndpoint = `${import.meta.env.VITE_API_BASE_URL}api/v1/games/{{id}}/updateMyGame`;
  static deleteMyGameEndpoint = `${import.meta.env.VITE_API_BASE_URL}api/v1/games/{{id}}/deleteMyGame`;
  static checkGameEndpoint = `${import.meta.env.VITE_API_BASE_URL}api/v1/games/{{id}}/checkGame`;
}
