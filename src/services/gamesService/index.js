import { GamesPort } from '@/ports/gamesPort';
import { StaticServiceMethods } from '@/services/common';
import { JobsService } from '@/services/jobsService';
import { toGame } from '@/services/domainMappers';
import { isNumber } from 'vuetify/lib/util/v0.mjs';

export class GamesService {
  static async createGameAsync(difficultyLevel) {
    const result = {};

    try {
      if (!isNumber(difficultyLevel)) {
        throw new Error('Difficulty level must be a number');
      }

      const createResponse = await GamesPort.createGameAsync(difficultyLevel);

      if (createResponse.response !== undefined || createResponse instanceof Error) {
        throw createResponse;
      }

      result.isSuccess = createResponse.data.isSuccess;
      result.message = createResponse.data.message;

      if (createResponse.data.isSuccess) {
        if (createResponse.status === 202) {
          const job = await JobsService.waitForJobAsync(createResponse.data.payload[0].jobId);

          if (!job.isSuccess) {
            throw new Error(job.message);
          }

          result.message = job.message;
          result.game = toGame(job.payload[0]);
        } else {
          result.game = toGame(createResponse.data.payload[0]);
        }
      }
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      if (error.response !== undefined) {
        result.isSuccess = error.response.data.isSuccess;
        result.message = error.response.data.message;
        StaticServiceMethods.processFailedResponse(error.response);
      } else {
        result.isSuccess = false;
        result.message = error.message;
      }
    }

    return result;
  }

  static async getMyGameAsync(gameId) {
    const result = {};

    try {
      if (!isNumber(gameId)) {
        throw new Error('Game ID must be a number');
      }

      const gameResponse = await GamesPort.getMyGameAsync(gameId);

      if (gameResponse.response !== undefined || gameResponse instanceof Error) {
        throw gameResponse;
      }

      result.isSuccess = gameResponse.data.isSuccess;
      result.message = gameResponse.data.message;

      if (gameResponse.data.isSuccess) {
        result.game = toGame(gameResponse.data.payload[0]);
      }
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      if (error.response !== undefined) {
        result.isSuccess = error.response.data.isSuccess;
        result.message = error.response.data.message;
        StaticServiceMethods.processFailedResponse(error.response);
      } else {
        result.isSuccess = false;
        result.message = error.message;
      }
    }

    return result;
  }

  static async getMyGamesAsync() {
    const result = {};

    try {
      const gamesResponse = await GamesPort.getMyGamesAsync();

      if (gamesResponse.response !== undefined || gamesResponse instanceof Error) {
        throw gamesResponse;
      }

      result.isSuccess = gamesResponse.data.isSuccess;
      result.message = gamesResponse.data.message;

      if (gamesResponse.data.isSuccess) {
        result.games = gamesResponse.data.payload.map(toGame);
      }
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      if (
        error.response?.status === 404 &&
        error.response.data?.message === 'Status Code 404: Games were not found.'
      ) {
        return { isSuccess: true, message: error.response.data.message, games: [] };
      }
      if (error.response !== undefined) {
        result.isSuccess = error.response.data.isSuccess;
        result.message = error.response.data.message;
        StaticServiceMethods.processFailedResponse(error.response);
      } else {
        result.isSuccess = false;
        result.message = error.message;
      }
    }

    return result;
  }

  static async updateMyGameAsync(data) {
    const result = {};

    try {
      if (!data) {
        throw new Error('Data is required');
      }

      if (!isNumber(data.gameId)) {
        throw new Error('Game ID must be a number');
      }

      const updateResponse = await GamesPort.updateMyGameAsync(data);

      if (updateResponse.response !== undefined || updateResponse instanceof Error) {
        throw updateResponse;
      }

      result.isSuccess = updateResponse.data.isSuccess;
      result.message = updateResponse.data.message;

      if (updateResponse.data.isSuccess) {
        result.game = toGame(updateResponse.data.payload[0]);
      }
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      if (error.response !== undefined) {
        result.isSuccess = error.response.data.isSuccess;
        result.message = error.response.data.message;
        StaticServiceMethods.processFailedResponse(error.response);
      } else {
        result.isSuccess = false;
        result.message = error.message;
      }
    }

    return result;
  }

  static async checkGameAsync(data) {
    const result = {};

    try {
      if (!data) {
        throw new Error('Data is required');
      }

      if (!isNumber(data.gameId)) {
        throw new Error('Game ID must be a number');
      }

      const checkResponse = await GamesPort.checkGameAsync(data);

      if (checkResponse.response !== undefined || checkResponse instanceof Error) {
        throw checkResponse;
      }

      result.isSuccess = checkResponse.data.isSuccess;
      result.message = checkResponse.data.message;
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      if (error.response !== undefined) {
        result.isSuccess = error.response.data.isSuccess;
        result.message = error.response.data.message;
        StaticServiceMethods.processFailedResponse(error.response);
      } else {
        result.isSuccess = false;
        result.message = error.message;
      }
    }

    return result;
  }

  static async deleteMyGameAsync(gameId) {
    const result = {};

    try {
      if (!isNumber(gameId)) {
        throw new Error('Game ID must be a number');
      }

      const deleteResponse = await GamesPort.deleteMyGameAsync(gameId);

      if (deleteResponse.response !== undefined || deleteResponse instanceof Error) {
        throw deleteResponse;
      }

      result.isSuccess = deleteResponse.data.isSuccess;
      result.message = deleteResponse.data.message;
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      if (error.response !== undefined) {
        result.isSuccess = error.response.data.isSuccess;
        result.message = error.response.data.message;
        StaticServiceMethods.processFailedResponse(error.response);
      } else {
        result.isSuccess = false;
        result.message = error.message;
      }
    }

    return result;
  }
}
