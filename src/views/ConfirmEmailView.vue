<template>
  <ConfirmEmailPage :token="token" />
</template>

<script setup lang="js">
  import ConfirmEmailPage from '@/components/pages/ConfirmEmailPage.vue';

  defineProps({
    token: {
      type: String,
      default: undefined,
    },
  });
</script>
