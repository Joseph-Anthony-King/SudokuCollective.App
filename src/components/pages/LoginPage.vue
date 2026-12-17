<template>
  <v-container
    class="fill-height"
    max-width="480">
    <v-card
      class="pa-4 w-100"
      title="Sign in">
      <v-form @submit.prevent="onSubmit">
        <v-text-field
          v-model="userName"
          label="User name"
          autocomplete="username"
          :error-messages="errors.userName"></v-text-field>
        <v-text-field
          v-model="password"
          label="Password"
          type="password"
          autocomplete="current-password"
          :error-messages="errors.password"></v-text-field>
        <v-checkbox
          v-model="stayLoggedIn"
          label="Stay logged in"></v-checkbox>
        <v-alert
          v-if="errorMessage"
          type="error"
          :text="errorMessage"
          class="mb-4"></v-alert>
        <v-btn
          type="submit"
          color="primary"
          block
          :loading="isSubmitting"
          >Sign in</v-btn
        >
      </v-form>
      <div class="mt-4 text-center">
        <router-link :to="{ name: 'signup' }">Create an account</router-link>
        <span class="mx-2">|</span>
        <router-link :to="{ name: 'reset-password' }">Forgot your password?</router-link>
      </div>
    </v-card>
  </v-container>
</template>

<script setup lang="js">
  import { reactive, ref } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { useAdminStore } from '@/stores/adminStore';
  import { LoginService } from '@/services/loginService';

  const router = useRouter();
  const route = useRoute();
  const adminStore = useAdminStore();

  const userName = ref('');
  const password = ref('');
  const stayLoggedIn = ref(false);
  const errorMessage = ref(null);
  const isSubmitting = ref(false);
  const errors = reactive({ userName: null, password: null });

  const validate = () => {
    errors.userName = userName.value.trim() ? null : 'User name is required.';
    errors.password = password.value ? null : 'Password is required.';
    return !errors.userName && !errors.password;
  };

  // Only same-site paths are honored so the redirect cannot leave the app.
  const redirectTarget = () => {
    const redirect = route.query.redirect;
    return typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
      ? redirect
      : { name: 'games' };
  };

  const onSubmit = async () => {
    errorMessage.value = null;
    if (!validate()) {
      return;
    }

    isSubmitting.value = true;
    try {
      const result = await LoginService.postLoginAsync({
        userName: userName.value.trim(),
        password: password.value,
        stayLoggedIn: stayLoggedIn.value,
      });

      if (!result.isSuccess) {
        errorMessage.value = result.message;
        return;
      }

      adminStore.setUser(result.user);
      adminStore.setToken(result.token);
      adminStore.setTokenExpirationDate(new Date(result.tokenExpirationDate));
      await router.push(redirectTarget());
    } finally {
      isSubmitting.value = false;
    }
  };
</script>
