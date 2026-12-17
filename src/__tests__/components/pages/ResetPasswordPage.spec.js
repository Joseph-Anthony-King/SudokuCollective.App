import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import ResetPasswordPage from '@/components/pages/ResetPasswordPage.vue';
import { UsersService } from '@/services/usersService';
import vuetify from '@/plugins/vuetify';

vi.mock('@/services/usersService', () => ({
  UsersService: {
    postRequestPasswordResetAsync: vi.fn(),
    putResetPasswordAsync: vi.fn(),
  },
}));

const VALID_TOKEN = '3fa85f64-5717-4562-b3fc-2c963f66afa6';

const mountPage = (props = {}) =>
  mount(ResetPasswordPage, {
    props,
    global: { plugins: [vuetify], stubs: { RouterLink: true } },
  });

describe('ResetPasswordPage', () => {
  let wrapper;

  beforeEach(() => {
    vi.mocked(UsersService.postRequestPasswordResetAsync).mockReset();
    vi.mocked(UsersService.putResetPasswordAsync).mockReset();
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
  });

  describe('without a token', () => {
    it('rejects an invalid email without calling the service', async () => {
      wrapper = mountPage();

      await wrapper.find('input[type="email"]').setValue('not-an-email');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(UsersService.postRequestPasswordResetAsync).not.toHaveBeenCalled();
      expect(wrapper.text()).toContain('A valid email is required.');
    });

    it('shows the service message after a reset email is requested', async () => {
      vi.mocked(UsersService.postRequestPasswordResetAsync).mockResolvedValue({
        isSuccess: true,
        message: 'Check your inbox.',
      });
      wrapper = mountPage();

      await wrapper.find('input[type="email"]').setValue('player@example.com');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(UsersService.postRequestPasswordResetAsync).toHaveBeenCalledWith('player@example.com');
      expect(wrapper.text()).toContain('Check your inbox.');
    });

    it('shows the service error when the request fails', async () => {
      vi.mocked(UsersService.postRequestPasswordResetAsync).mockResolvedValue({
        isSuccess: false,
        message: 'Unknown account.',
      });
      wrapper = mountPage();

      await wrapper.find('input[type="email"]').setValue('player@example.com');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(wrapper.text()).toContain('Unknown account.');
    });
  });

  describe('with a token', () => {
    it('shows an error for a malformed token without rendering the form', () => {
      wrapper = mountPage({ token: 'not-a-token' });

      expect(wrapper.text()).toContain('This reset link is invalid.');
      expect(wrapper.find('form').exists()).toBe(false);
    });

    it('rejects mismatched passwords without calling the service', async () => {
      wrapper = mountPage({ token: VALID_TOKEN });

      const [password, confirm] = wrapper.findAll('input[type="password"]');
      await password.setValue('NewPassword1!');
      await confirm.setValue('Different1!');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(UsersService.putResetPasswordAsync).not.toHaveBeenCalled();
      expect(wrapper.text()).toContain('Passwords do not match.');
    });

    it('submits the new password with the token and shows success', async () => {
      vi.mocked(UsersService.putResetPasswordAsync).mockResolvedValue({
        isSuccess: true,
        message: 'Password updated.',
      });
      wrapper = mountPage({ token: VALID_TOKEN });

      const [password, confirm] = wrapper.findAll('input[type="password"]');
      await password.setValue('NewPassword1!');
      await confirm.setValue('NewPassword1!');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(UsersService.putResetPasswordAsync).toHaveBeenCalledWith(VALID_TOKEN, 'NewPassword1!');
      expect(wrapper.text()).toContain('Password updated.');
    });
  });
});
