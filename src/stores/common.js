import { useAdminStore } from '@/stores/adminStore';
import { useServiceFailStore } from '@/stores/serviceFailStore';
import { useValueStore } from '@/stores/valuesStore';

export default function () {
  const clearStores = async () => {
    await useAdminStore().initializeStoreAsync();
    useServiceFailStore().initializeStore();
    await useValueStore().initializeStoreAsync();
  };

  return { clearStores };
}
