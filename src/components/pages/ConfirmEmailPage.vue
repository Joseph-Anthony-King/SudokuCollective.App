<template>
  <v-container
    class="fill-height"
    max-width="520">
    <v-card
      class="pa-4 w-100"
      :title="title">
      <v-alert
        v-if="isLoading"
        type="info"
        text="Confirming your email address..."></v-alert>
      <v-alert
        v-else-if="!isSuccess"
        type="error"
        :text="errorMessage"></v-alert>
      <v-card-text v-else>
        <p v-if="confirmationType === EmailConfirmationType.NEWPROFILECONFIRMED">
          Thank you for confirming your email address {{ userName }}, your profile has been updated.
          Hope you are having fun!
        </p>
        <p v-else-if="confirmationType === EmailConfirmationType.OLDEMAILCONFIRMED">
          Thank you for confirming your old email address {{ userName }}. Please review and confirm
          your new email address by following the link sent to
          <strong>{{ email }}</strong>
          by sudokucollective@gmail.com. If you do not complete this process within 24 hours of its
          initiation your email will revert to its original value.
        </p>
        <p v-else>
          Thank you for confirming your new email address {{ email }}, your profile has been
          updated.
        </p>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          variant="text"
          :to="{ name: isSuccess ? 'games' : 'login' }">
          {{ isSuccess ? 'Continue' : 'Sign in' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-container>
</template>

<script setup lang="js">
  import { computed, onMounted, ref } from 'vue';
  import { UsersService } from '@/services/usersService';
  import { EmailConfirmationType } from '@/enums/emailConfirmationType';
  import { isValidToken } from '@/utilities/tokens';

  const props = defineProps({
    token: {
      type: String,
      default: undefined,
    },
  });

  const isLoading = ref(true);
  const isSuccess = ref(false);
  const errorMessage = ref('The confirmation link is invalid or has expired.');
  const confirmationType = ref(EmailConfirmationType.NULL);
  const userName = ref(null);
  const email = ref(null);

  const title = computed(() => {
    if (confirmationType.value === EmailConfirmationType.NEWPROFILECONFIRMED) {
      return 'Email Confirmed';
    }
    if (confirmationType.value === EmailConfirmationType.OLDEMAILCONFIRMED) {
      return 'Old Email Confirmed';
    }
    if (confirmationType.value === EmailConfirmationType.NEWEMAILCONFIRMED) {
      return 'New Email Confirmed';
    }
    return 'Email Not Confirmed';
  });

  onMounted(async () => {
    if (!isValidToken(props.token)) {
      isLoading.value = false;
      return;
    }

    try {
      const result = await UsersService.getConfirmEmailAsync(props.token);
      isSuccess.value = result.isSuccess;
      if (result.isSuccess) {
        confirmationType.value = result.confirmationType;
        userName.value = result.userName;
        email.value = result.email;
      } else {
        errorMessage.value = result.message;
      }
    } finally {
      isLoading.value = false;
    }
  });
</script>
