import { useAdminStore } from '@/stores/adminStore';
import { useGameStore } from '@/stores/gameStore';
import { useServiceFailStore } from '@/stores/serviceFailStore';
import { useSolutionStore } from '@/stores/solutionStore';
import { useValueStore } from '@/stores/valuesStore';

export default function () {
  const clearStores = async () => {
    await useAdminStore().initializeStoreAsync();
    useGameStore().initializeStore();
    useSolutionStore().initializeStore();
    useServiceFailStore().initializeStore();
    await useValueStore().initializeStoreAsync();
  };

  return { clearStores };
}
