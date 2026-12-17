import { ref } from 'vue';
import { defineStore } from 'pinia';
import { toast } from 'vue3-toastify';
import router from '@/router';
import { User } from '@/models/domain/user';
import { AdminService } from '@/services/adminService';
import commonUtitlities from '@/stores/common';

export const useAdminStore = defineStore(
  'adminStore',
  () => {
    //#region State
    const user = ref(null);
    const token = ref(null);
    const tokenExpirationDate = ref(null);
    const redirectUrl = ref(null);
    const difficulties = ref(null);
    const releaseEnvironments = ref(null);
    const sortValues = ref(null);
    const timeFrames = ref(null);
    const storeExpirationDate = ref(null);
    const message = ref(null);
    //#endregion

    //#region Getters
    const getUser = () => user.value;
    const getToken = () => token.value;
    const getTokenExpirationDate = () => tokenExpirationDate.value;
    const getRedirectUrl = () => redirectUrl.value;
    const getDifficulties = () => difficulties.value;
    const getReleaseEnvironments = () => releaseEnvironments.value;
    const getSortValues = () => sortValues.value;
    const getTimeFrames = () => timeFrames.value;
    const getStoreExpirationDate = () => storeExpirationDate.value;
    const getMessage = () => message.value;
    //#endregion

    //#region Mutations
    const setUser = (value) => {
      user.value = value;
    };
    const setToken = (value) => {
      token.value = value;
    };
    const setTokenExpirationDate = (value) => {
      tokenExpirationDate.value = value;
    };
    const setRedirectUrl = (value) => {
      redirectUrl.value = value;
    };
    const setDifficulties = (value) => {
      difficulties.value = value;
    };
    const setReleaseEnvironments = (value) => {
      releaseEnvironments.value = value;
    };
    const setSortValues = (value) => {
      sortValues.value = value;
    };
    const setTimeFrames = (value) => {
      timeFrames.value = value;
    };
    const setStoreExpirationDate = (value) => {
      storeExpirationDate.value = value;
    };
    const setMessage = (value) => {
      message.value = value;
    };
    //#endregion

    //#region Actions
    const initializeStoreAsync = async () => {
      setUser(new User());
      setToken(null);
      setTokenExpirationDate(null);
      setRedirectUrl(null);
      setDifficulties([]);
      setReleaseEnvironments([]);
      setSortValues([]);
      setTimeFrames([]);
      const result = await AdminService.getHelloWorldAsync();
      message.value = result.message;
      setStoreExpirationDate(new Date());
    };
    const isTokenExpired = () => {
      let result = false;
      if (tokenExpirationDate.value !== null && new Date(tokenExpirationDate.value) < new Date()) {
        redirectUrl.value = router.currentRoute.value.path;
        const user = new User();
        setUser(user);
        result = true;
      }
      return result;
    };
    const tokenHasExpired = (data) => {
      if (
        data.status === 401 ||
        (data.status === 403 &&
          data.data.message === 'Status Code 403: Invalid request on this authorization token')
      ) {
        const { clearStores } = commonUtitlities();
        clearStores();
        const user = new User();
        user.isLoggingIn = true;
        setUser(user);
        setRedirectUrl(router.currentRoute.value.path);
        router.push('/login');
        toast('The authorization token has expired, please sign in again', {
          position: toast.POSITION.TOP_CENTER,
          type: toast.TYPE.ERROR,
        });
      }
    };
    //#endregion

    return {
      message,
      user,
      token,
      getMessage,
      getUser,
      getToken,
      getTokenExpirationDate,
      getRedirectUrl,
      getDifficulties,
      getReleaseEnvironments,
      getSortValues,
      getTimeFrames,
      getStoreExpirationDate,
      setUser,
      setToken,
      setTokenExpirationDate,
      setRedirectUrl,
      setDifficulties,
      setReleaseEnvironments,
      setSortValues,
      setTimeFrames,
      setStoreExpirationDate,
      setMessage,
      initializeStoreAsync,
      isTokenExpired,
      tokenHasExpired,
    };
  },
  {
    persist: {
      key: import.meta.env.VITE_APP_CACHE_KEY,
    },
  },
);
