import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import HomePage from '@/components/pages/HomePage.vue';
import HomeView from '@/views/HomeView.vue';

vi.mock('@/components/pages/HomePage.vue', () => ({
  default: {
    name: 'HomePage',
    template: '<div data-test="home-page">Home page</div>',
  },
}));

describe('HomeView', () => {
  it('renders the home page', () => {
    const wrapper = mount(HomeView);

    expect(wrapper.findComponent(HomePage).exists()).toBe(true);
    expect(wrapper.get('[data-test="home-page"]').text()).toBe('Home page');
    wrapper.unmount();
  });
});
