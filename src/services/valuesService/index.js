import { ValuesPort } from '@/ports/valuesPort';
import { Difficulty } from '@/models/domain/difficulty';
import { DropdownItem } from '@/models/infrastructure/dropdownItem';
import { StaticServiceMethods } from '@/services/common';

export class ValuesService {
  static async getValuesAsync() {
    const result = {};

    try {
      const valuesResponse = await ValuesPort.getValuesAsync();

      if (valuesResponse.response !== undefined || valuesResponse instanceof Error) {
        throw valuesResponse;
      }

      if (valuesResponse.data.isSuccess) {
        const difficulties = [];
        const releaseEnvironments = [];
        const sortValues = [];
        const timeFrames = [];

        valuesResponse.data.payload[0].difficulties.forEach((difficulty) => {
          difficulties.push(
            new Difficulty(
              difficulty.id,
              difficulty.name,
              difficulty.displayName,
              difficulty.difficultyLevel,
            ),
          );
        });

        result.difficulties = difficulties;

        valuesResponse.data.payload[0].releaseEnvironments.forEach((releaseEnvironment) => {
          releaseEnvironments.push(
            new DropdownItem(
              releaseEnvironment.label,
              releaseEnvironment.value,
              releaseEnvironment.appliesTo,
            ),
          );
        });

        result.releaseEnvironments = releaseEnvironments;

        valuesResponse.data.payload[0].sortValues.forEach((sortValue) => {
          sortValues.push(new DropdownItem(sortValue.label, sortValue.value, sortValue.appliesTo));
        });

        result.sortValues = sortValues;

        valuesResponse.data.payload[0].timeFrames.forEach((timeFrame) => {
          timeFrames.push(new DropdownItem(timeFrame.label, timeFrame.value, timeFrame.appliesTo));
        });

        result.timeFrames = timeFrames;

        result.isSuccess = valuesResponse.data.isSuccess;
        result.message = valuesResponse.data.message;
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
