import axios from 'axios';
import { GamesPortEndpoints } from './endpoints';
import { useAdminStore } from '@/stores/adminStore';
import { isNumber } from 'vuetify/lib/util/index.mjs';

export class GamesPort {
  static async createGameAsync(difficultyLevel, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!isNumber(difficultyLevel)) {
        throw new Error('difficultyLevel must be a number');
      }

      const adminStore = useAdminStore();

      const url = GamesPortEndpoints.gamesEndpoint;

      const config = {
        method: 'POST',
        url,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          Authorization: `Bearer ${adminStore.getToken()}`,
        },
        data: {
          license: import.meta.env.VITE_APP_LICENSE,
          requestorId: adminStore.getUser().id,
          appId: import.meta.env.VITE_APP_ID,
          paginator: {},
          payload: {
            difficultyLevel,
          },
        },
      };
      return await axios(config);
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      return error;
    }
  }

  static async getMyGameAsync(gameId, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!isNumber(gameId)) {
        throw new Error('gameId must be a number');
      }

      const adminStore = useAdminStore();

      const url = GamesPortEndpoints.getMyGamesIdEndpoint.replace('{{id}}', gameId);

      const config = {
        method: 'POST',
        url,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          Authorization: `Bearer ${adminStore.getToken()}`,
        },
        data: {
          license: import.meta.env.VITE_APP_LICENSE,
          requestorId: adminStore.getUser().id,
          appId: import.meta.env.VITE_APP_ID,
          paginator: {},
          payload: {},
        },
      };
      return await axios(config);
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      return error;
    }
  }

  static async getMyGamesAsync(testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      const adminStore = useAdminStore();

      const url = GamesPortEndpoints.getMyGamesEndpoint;

      const config = {
        method: 'POST',
        url,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          Authorization: `Bearer ${adminStore.getToken()}`,
        },
        data: {
          license: import.meta.env.VITE_APP_LICENSE,
          requestorId: adminStore.getUser().id,
          appId: import.meta.env.VITE_APP_ID,
          paginator: {},
          payload: { userId: adminStore.getUser().id },
        },
      };
      return await axios(config);
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      return error;
    }
  }

  static async updateMyGameAsync(data, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!data) {
        throw new Error('No data provided for updateMyGameAsync');
      }

      if (data.sudokuCells.length !== 81) {
        throw new Error('Invalid number of sudoku cells provided for updateMyGameAsync');
      }

      const adminStore = useAdminStore();

      const url = GamesPortEndpoints.updateMyGameEndpoint.replace('{{id}}', data.id);

      const config = {
        method: 'PUT',
        url,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          Authorization: `Bearer ${adminStore.getToken()}`,
        },
        data: {
          license: import.meta.env.VITE_APP_LICENSE,
          requestorId: adminStore.getUser().id,
          appId: import.meta.env.VITE_APP_ID,
          paginator: {},
          payload: {
            sudokuCells: data.sudokuCells,
          },
        },
      };
      return await axios(config);
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      return error;
    }
  }

  static async checkGameAsync(data, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!data) {
        throw new Error('No data provided for checkGameAsync');
      }

      if (data.sudokuCells.length !== 81) {
        throw new Error('Invalid number of sudoku cells provided for checkGameAsync');
      }

      const adminStore = useAdminStore();

      const url = GamesPortEndpoints.checkGameEndpoint.replace('{{id}}', data.gameId);

      const config = {
        method: 'PUT',
        url,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          Authorization: `Bearer ${adminStore.getToken()}`,
        },
        data: {
          license: import.meta.env.VITE_APP_LICENSE,
          requestorId: adminStore.getUser().id,
          appId: import.meta.env.VITE_APP_ID,
          paginator: {},
          payload: {
            sudokuCells: data.sudokuCells.map((cell) => ({
              ...cell,
              displayedValue: cell.displayedValue === null ? 0 : cell.displayedValue,
            })),
          },
        },
      };
      return await axios(config);
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      return error;
    }
  }

  static async deleteMyGameAsync(gameId, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!gameId) {
        throw new Error('No gameId provided for deleteMyGameAsync');
      }

      const adminStore = useAdminStore();

      const url = GamesPortEndpoints.deleteMyGameEndpoint.replace('{{id}}', gameId);

      const config = {
        method: 'DELETE',
        url,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          Authorization: `Bearer ${adminStore.getToken()}`,
        },
        data: {
          license: import.meta.env.VITE_APP_LICENSE,
          requestorId: adminStore.getUser().id,
          appId: import.meta.env.VITE_APP_ID,
          paginator: {},
          payload: {},
        },
      };
      return await axios(config);
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      return error;
    }
  }
}
