import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import ConfirmEmailPage from '@/components/pages/ConfirmEmailPage.vue';
import { UsersService } from '@/services/usersService';
import vuetify from '@/plugins/vuetify';

vi.mock('@/services/usersService', () => ({
  UsersService: { getConfirmEmailAsync: vi.fn() },
}));

const VALID_TOKEN = '3fa85f64-5717-4562-b3fc-2c963f66afa6';

const mountPage = (props) =>
  mount(ConfirmEmailPage, {
    props,
    global: { plugins: [vuetify], stubs: { RouterLink: true } },
  });

describe('ConfirmEmailPage', () => {
  let wrapper;

  beforeEach(() => {
    vi.mocked(UsersService.getConfirmEmailAsync).mockReset();
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
  });

  it('does not call the service for an invalid token', async () => {
    wrapper = mountPage({ token: 'not-a-token' });
    await flushPromises();

    expect(UsersService.getConfirmEmailAsync).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('The confirmation link is invalid or has expired.');
  });

  it('shows the new-profile title when the profile is confirmed', async () => {
    vi.mocked(UsersService.getConfirmEmailAsync).mockResolvedValue({
      isSuccess: true,
      confirmationType: 1,
      userName: 'player',
      email: 'player@example.com',
    });
    wrapper = mountPage({ token: VALID_TOKEN });
    await flushPromises();

    expect(UsersService.getConfirmEmailAsync).toHaveBeenCalledWith(VALID_TOKEN);
    expect(wrapper.text()).toContain('Email Confirmed');
  });

  it('shows the service message when confirmation fails', async () => {
    vi.mocked(UsersService.getConfirmEmailAsync).mockResolvedValue({
      isSuccess: false,
      message: 'Token expired.',
    });
    wrapper = mountPage({ token: VALID_TOKEN });
    await flushPromises();

    expect(wrapper.text()).toContain('Token expired.');
  });
});
