<template>
  <v-container
    class="fill-height"
    max-width="480">
    <v-card
      class="pa-4 w-100"
      :title="isResetting ? 'Reset your password' : 'Forgot your password?'">
      <template v-if="isResetting">
        <v-alert
          v-if="!isTokenValid"
          type="error"
          text="This reset link is invalid."></v-alert>
        <v-form
          v-else-if="!isDone"
          @submit.prevent="onResetSubmit">
          <v-text-field
            v-model="password"
            label="New password"
            type="password"
            autocomplete="new-password"
            :error-messages="errors.password"></v-text-field>
          <v-text-field
            v-model="confirmPassword"
            label="Confirm new password"
            type="password"
            autocomplete="new-password"
            :error-messages="errors.confirmPassword"></v-text-field>
          <v-alert
            v-if="errorMessage"
            type="error"
            :text="errorMessage"
            class="mb-4"></v-alert>
          <v-btn
            type="submit"
            color="primary"
            block
            :loading="isSubmitting">
            Reset password
          </v-btn>
        </v-form>
        <v-alert
          v-if="isDone"
          type="success"
          :text="message"></v-alert>
        <div
          v-if="!isTokenValid || isDone"
          class="mt-4 text-center">
          <router-link :to="{ name: 'login' }">Back to sign in</router-link>
        </div>
      </template>

      <template v-else>
        <v-form
          v-if="!isDone"
          @submit.prevent="onRequestSubmit">
          <v-text-field
            v-model="email"
            label="Email"
            type="email"
            autocomplete="email"
            :error-messages="errors.email"></v-text-field>
          <v-alert
            v-if="errorMessage"
            type="error"
            :text="errorMessage"
            class="mb-4"></v-alert>
          <v-btn
            type="submit"
            color="primary"
            block
            :loading="isSubmitting">
            Send reset link
          </v-btn>
        </v-form>
        <v-alert
          v-if="isDone"
          type="success"
          :text="message"></v-alert>
        <div class="mt-4 text-center">
          <router-link :to="{ name: 'login' }">Back to sign in</router-link>
        </div>
      </template>
    </v-card>
  </v-container>
</template>

<script setup lang="js">
  import { computed, reactive, ref } from 'vue';
  import { UsersService } from '@/services/usersService';
  import { isValidToken } from '@/utilities/tokens';

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const props = defineProps({
    token: {
      type: String,
      default: undefined,
    },
  });

  // With a token this page completes a reset; without one it requests a reset email.
  const isResetting = computed(() => props.token !== undefined);
  const isTokenValid = computed(() => isValidToken(props.token));

  const email = ref('');
  const password = ref('');
  const confirmPassword = ref('');
  const errors = reactive({ email: null, password: null, confirmPassword: null });
  const errorMessage = ref(null);
  const message = ref(null);
  const isSubmitting = ref(false);
  const isDone = ref(false);

  const onRequestSubmit = async () => {
    errorMessage.value = null;
    errors.email = EMAIL_PATTERN.test(email.value.trim()) ? null : 'A valid email is required.';
    if (errors.email) {
      return;
    }

    isSubmitting.value = true;
    try {
      const result = await UsersService.postRequestPasswordResetAsync(email.value.trim());
      if (result.isSuccess) {
        message.value = result.message;
        isDone.value = true;
      } else {
        errorMessage.value = result.message;
      }
    } finally {
      isSubmitting.value = false;
    }
  };

  const onResetSubmit = async () => {
    errorMessage.value = null;
    errors.password = password.value ? null : 'Password is required.';
    errors.confirmPassword =
      confirmPassword.value === password.value ? null : 'Passwords do not match.';
    if (errors.password || errors.confirmPassword) {
      return;
    }

    isSubmitting.value = true;
    try {
      const result = await UsersService.putResetPasswordAsync(props.token, password.value);
      if (result.isSuccess) {
        message.value = result.message;
        isDone.value = true;
      } else {
        errorMessage.value = result.message;
      }
    } finally {
      isSubmitting.value = false;
    }
  };
</script>
