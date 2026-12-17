import { SolutionsPort } from '@/ports/solutionsPort';
import { StaticServiceMethods } from '@/services/common';
import { toRequestData, toSolutionStrings } from '@/services/domainMappers';

export class SolutionsService {
  static async solveAsync(matrix) {
    const result = {};

    try {
      if (
        !Array.isArray(matrix) ||
        matrix.length !== 9 ||
        !matrix.every((row) => Array.isArray(row) && row.length === 9)
      ) {
        throw new Error('Matrix must be a 9x9 array');
      }

      const solveResponse = await SolutionsPort.postSolveAsync(toRequestData(matrix));

      if (solveResponse.response !== undefined || solveResponse instanceof Error) {
        throw solveResponse;
      }

      result.isSuccess = solveResponse.data.isSuccess;
      result.message = solveResponse.data.message;

      if (solveResponse.data.isSuccess) {
        result.solution = toSolutionStrings(solveResponse.data.payload[0].rows);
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

  static async generateAsync() {
    const result = {};

    try {
      const generateResponse = await SolutionsPort.getGenerateAsync();

      if (generateResponse.response !== undefined || generateResponse instanceof Error) {
        throw generateResponse;
      }

      result.isSuccess = generateResponse.data.isSuccess;
      result.message = generateResponse.data.message;

      if (generateResponse.data.isSuccess) {
        result.solution = toSolutionStrings(generateResponse.data.payload[0].rows);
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
}
