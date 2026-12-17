<template>
  <ResetPasswordPage :token="token" />
</template>

<script setup lang="js">
  import ResetPasswordPage from '@/components/pages/ResetPasswordPage.vue';

  defineProps({
    token: {
      type: String,
      default: undefined,
    },
  });
</script>
