import axios from 'axios';
import { SolutionsPortEndpoints } from './endpoints';
import { useAdminStore } from '@/stores/adminStore';

const rowKeys = [
  'firstRow',
  'secondRow',
  'thirdRow',
  'fourthRow',
  'fifthRow',
  'sixthRow',
  'seventhRow',
  'eighthRow',
  'ninthRow',
];

export class SolutionsPort {
  static async postSolveAsync(matrix, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (
        !matrix ||
        !rowKeys.every((key) => Array.isArray(matrix[key]) && matrix[key].length === 9)
      ) {
        throw new Error('matrix must contain nine rows of nine values');
      }

      const config = {
        method: 'POST',
        url: SolutionsPortEndpoints.solveEndpoint,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        data: Object.fromEntries(rowKeys.map((key) => [key, matrix[key]])),
      };
      return await axios(config);
    } catch (error) {
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('error: ', error);
      }
      return error;
    }
  }

  static async getGenerateAsync(testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      const config = {
        method: 'GET',
        url: SolutionsPortEndpoints.generateEndpoint,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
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

  static async postSolutionAsync(id, testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      if (!Number.isInteger(id)) {
        throw new Error('id must be an integer');
      }

      const adminStore = useAdminStore();

      const config = {
        method: 'POST',
        url: `${SolutionsPortEndpoints.solutionsEndpoint}/${id}`,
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

  static async postSolutionsAsync(testErrorHandling) {
    try {
      if (testErrorHandling) {
        throw new Error(`testErrorHandling is ${testErrorHandling}, testing error handling...`);
      }

      const adminStore = useAdminStore();

      const config = {
        method: 'POST',
        url: SolutionsPortEndpoints.solutionsEndpoint,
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
