<template>
  <v-container
    class="fill-height"
    max-width="560">
    <v-card
      class="pa-4 w-100"
      title="Create an account">
      <v-form @submit.prevent="onSubmit">
        <v-row dense>
          <v-col
            cols="12"
            sm="6">
            <v-text-field
              v-model="form.userName"
              label="User name"
              autocomplete="username"
              :error-messages="errors.userName"></v-text-field>
          </v-col>
          <v-col
            cols="12"
            sm="6">
            <v-text-field
              v-model="form.nickName"
              label="Nick name"
              :error-messages="errors.nickName"></v-text-field>
          </v-col>
          <v-col
            cols="12"
            sm="6">
            <v-text-field
              v-model="form.firstName"
              label="First name"
              autocomplete="given-name"
              :error-messages="errors.firstName"></v-text-field>
          </v-col>
          <v-col
            cols="12"
            sm="6">
            <v-text-field
              v-model="form.lastName"
              label="Last name"
              autocomplete="family-name"
              :error-messages="errors.lastName"></v-text-field>
          </v-col>
          <v-col cols="12">
            <v-text-field
              v-model="form.email"
              label="Email"
              type="email"
              autocomplete="email"
              :error-messages="errors.email"></v-text-field>
          </v-col>
          <v-col
            cols="12"
            sm="6">
            <v-text-field
              v-model="form.password"
              label="Password"
              type="password"
              autocomplete="new-password"
              :error-messages="errors.password"></v-text-field>
          </v-col>
          <v-col
            cols="12"
            sm="6">
            <v-text-field
              v-model="form.confirmPassword"
              label="Confirm password"
              type="password"
              autocomplete="new-password"
              :error-messages="errors.confirmPassword"></v-text-field>
          </v-col>
        </v-row>
        <v-checkbox
          v-model="form.stayLoggedIn"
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
          >Sign up</v-btn
        >
      </v-form>
      <div class="mt-4 text-center">
        Already have an account? <router-link :to="{ name: 'login' }">Sign in</router-link>
      </div>
    </v-card>
  </v-container>
</template>

<script setup lang="js">
  import { reactive, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { useAdminStore } from '@/stores/adminStore';
  import { SignupService } from '@/services/signupService';

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const router = useRouter();
  const adminStore = useAdminStore();

  const emptyForm = () => ({
    userName: '',
    firstName: '',
    lastName: '',
    nickName: '',
    email: '',
    password: '',
    confirmPassword: '',
    stayLoggedIn: false,
  });

  const form = reactive(emptyForm());
  const errors = reactive({
    userName: null,
    firstName: null,
    lastName: null,
    nickName: null,
    email: null,
    password: null,
    confirmPassword: null,
  });
  const errorMessage = ref(null);
  const isSubmitting = ref(false);

  const validate = () => {
    errors.userName = form.userName.trim() ? null : 'User name is required.';
    errors.firstName = form.firstName.trim() ? null : 'First name is required.';
    errors.lastName = form.lastName.trim() ? null : 'Last name is required.';
    errors.nickName = form.nickName.trim() ? null : 'Nick name is required.';
    errors.email = EMAIL_PATTERN.test(form.email.trim()) ? null : 'A valid email is required.';
    errors.password = form.password ? null : 'Password is required.';
    errors.confirmPassword =
      form.confirmPassword === form.password ? null : 'Passwords do not match.';

    return Object.values(errors).every((error) => error === null);
  };

  const onSubmit = async () => {
    errorMessage.value = null;
    if (!validate()) {
      return;
    }

    isSubmitting.value = true;
    try {
      const result = await SignupService.postSignupAsync({
        userName: form.userName.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        nickName: form.nickName.trim(),
        email: form.email.trim(),
        password: form.password,
        stayLoggedIn: form.stayLoggedIn,
      });

      if (!result.isSuccess) {
        errorMessage.value = result.message;
        return;
      }

      // Signup issues a token, so the new user is signed in immediately.
      result.user.isLoggedIn = true;
      adminStore.setUser(result.user);
      adminStore.setToken(result.token);
      adminStore.setTokenExpirationDate(new Date(result.tokenExpirationDate));
      await router.push({ name: 'games' });
    } finally {
      isSubmitting.value = false;
    }
  };
</script>
