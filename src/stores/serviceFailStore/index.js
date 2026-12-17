import { computed, ref, toRaw } from 'vue';
import { defineStore } from 'pinia';

export const useServiceFailStore = defineStore('serviceFailStore', () => {
  //#region State
  const isSuccess = ref(null);
  const serviceMessage = ref(null);
  const statusCode = ref(0);
  //#endregion

  //#region Getters
  const getIsSuccess = computed(() => toRaw(isSuccess.value));
  const getServiceMessage = computed(() => toRaw(serviceMessage.value));
  const getStatusCode = computed(() => toRaw(statusCode.value));
  //#endregion

  //#region Mutations
  const updateIsSuccess = (success = null) => {
    if (success !== null && typeof success !== 'boolean') {
      throw new Error('Success must be null or a boolean');
    }
    isSuccess.value = success;
  };
  const updateServiceMessage = (param = null) => {
    if (param !== null && typeof param !== 'string') {
      throw new Error('Service message must be null or a string');
    }
    serviceMessage.value = param;
  };
  const updateStatusCode = (code = 0) => {
    if (typeof code !== 'number') {
      throw new Error('Status code must be a number');
    }
    statusCode.value = code;
  };
  //#endregion

  //#region Actions
  const initializeStore = () => {
    isSuccess.value = null;
    serviceMessage.value = null;
    statusCode.value = 0;
  };
  //#endregion

  return {
    isSuccess,
    serviceMessage,
    statusCode,
    getIsSuccess,
    getServiceMessage,
    getStatusCode,
    updateIsSuccess,
    updateServiceMessage,
    updateStatusCode,
    initializeStore,
  };
});
