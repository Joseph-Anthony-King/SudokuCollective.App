import { computed, ref, toRaw } from 'vue';
import { defineStore } from 'pinia';
import { SolutionsService } from '@/services/solutionsService';

export const useSolutionStore = defineStore('solutionStore', () => {
  //#region State
  const solution = ref(null);
  //#endregion

  //#region Mutations
  const setSolution = (value = null) => {
    if (value !== null && !Array.isArray(value)) {
      throw new Error('Solution must be null or an array');
    }
    solution.value = value;
  };
  //#endregion

  //#region Getters
  const getSolution = computed(() => (solution.value !== null ? toRaw(solution.value) : []));
  //#endregion

  //#region Actions
  const solveAsync = async (matrix) => {
    const result = await SolutionsService.solveAsync(matrix);

    if (result.isSuccess) {
      solution.value = result.solution;
    }

    return result;
  };

  const generateAsync = async () => {
    const result = await SolutionsService.generateAsync();

    if (result.isSuccess) {
      solution.value = result.solution;
    }

    return result;
  };

  const initializeStore = () => {
    solution.value = null;
  };
  //#endregion

  return {
    solution,
    setSolution,
    getSolution,
    solveAsync,
    generateAsync,
    initializeStore,
  };
});
