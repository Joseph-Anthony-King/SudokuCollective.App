import { computed, toRaw, ref } from 'vue';
import { defineStore } from 'pinia';
import { ValuesService } from '@/services/valuesService';

export const useValueStore = defineStore('valueStore', () => {
  //#region State
  const difficulties = ref(null);
  const releaseEnvironments = ref(null);
  const sortValues = ref(null);
  const timeFrames = ref(null);
  const storeExpirationDate = ref(new Date());
  //#endregion

  //#region Mutations
  const setDifficulties = (value = null) => {
    if (value !== null && !Array.isArray(value)) {
      throw new Error('Difficulties must be null or an array');
    }
    difficulties.value = value;
  };

  const setReleaseEnvironments = (value = null) => {
    if (value !== null && !Array.isArray(value)) {
      throw new Error('Release environments must be null or an array');
    }
    releaseEnvironments.value = value;
  };

  const setSortValues = (value = null) => {
    if (value !== null && !Array.isArray(value)) {
      throw new Error('Sort values must be null or an array');
    }
    sortValues.value = value;
  };

  const setTimeFrames = (value = null) => {
    if (value !== null && !Array.isArray(value)) {
      throw new Error('Time frames must be null or an array');
    }
    timeFrames.value = value;
  };
  //#endregion

  //#region Getters
  const getDifficulties = computed(() =>
    difficulties.value !== null ? toRaw(difficulties.value) : [],
  );
  const getReleaseEnvironments = computed(() =>
    releaseEnvironments.value !== null ? toRaw(releaseEnvironments.value) : [],
  );
  const getSortValues = computed(() => (sortValues.value !== null ? toRaw(sortValues.value) : []));
  const getTimeFrames = computed(() => (timeFrames.value !== null ? toRaw(timeFrames.value) : []));
  //#endregion

  //#region Actions
  const initializeStoreAsync = async () => {
    if (new Date() > storeExpirationDate.value) {
      const response = await ValuesService.getValuesAsync();

      if (response.difficulties) {
        difficulties.value = response.difficulties;
      }

      if (response.releaseEnvironments) {
        releaseEnvironments.value = response.releaseEnvironments;
      }

      if (response.sortValues) {
        sortValues.value = response.sortValues;
      }

      if (response.timeFrames) {
        timeFrames.value = response.timeFrames;
      }

      const newExpirationDate = new Date();

      newExpirationDate.setDate(newExpirationDate.getDate() + 1);

      storeExpirationDate.value = newExpirationDate;
    }
  };
  //#endregion

  return {
    difficulties,
    releaseEnvironments,
    sortValues,
    timeFrames,
    storeExpirationDate,
    getDifficulties,
    getReleaseEnvironments,
    getSortValues,
    getTimeFrames,
    setDifficulties,
    setReleaseEnvironments,
    setSortValues,
    setTimeFrames,
    initializeStoreAsync,
  };
});
