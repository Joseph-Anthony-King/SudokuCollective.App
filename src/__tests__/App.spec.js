import { describe, it, expect } from 'vitest';

import { flushPromises, mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import App from '../App.vue';
import vuetify from '../plugins/vuetify';

describe('App', () => {
  it('navigates using the app bar links', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<p>Home page</p>' } },
        { path: '/games', component: { template: '<p>Games page</p>' } },
        { path: '/login', component: { template: '<p>Sign in page</p>' } },
        { path: '/signup', component: { template: '<p>Sign up page</p>' } },
      ],
    });
    await router.push('/');
    await router.isReady();
    const wrapper = mount(App, { global: { plugins: [vuetify, router] } });
    const navigation = wrapper.get('nav[aria-label="Main navigation"]');

    for (const [path, content] of [
      ['/games', 'Games page'],
      ['/login', 'Sign in page'],
      ['/signup', 'Sign up page'],
      ['/', 'Home page'],
    ]) {
      await navigation.get(`a[href="${path}"]`).trigger('click');
      await flushPromises();
      expect(router.currentRoute.value.path).toBe(path);
      expect(wrapper.get('main').text()).toContain(content);
    }

    wrapper.unmount();
  });

  it('renders the active route inside the Vuetify app', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<p>Home route</p>' } },
        { path: '/other', component: { template: '<p>Other route</p>' } },
      ],
    });
    await router.push('/');
    await router.isReady();
    const wrapper = mount(App, { global: { plugins: [vuetify, router] } });

    expect(wrapper.get('.v-application').classes()).toContain('v-theme--light');
    expect(wrapper.text()).toContain('Home route');

    await router.push('/other');
    await nextTick();
    expect(wrapper.text()).toContain('Other route');
    expect(wrapper.text()).not.toContain('Home route');
    wrapper.unmount();
  });

  it('renders Vuetify components with the light theme', () => {
    const wrapper = mount({ template: '<v-btn>Play</v-btn>' }, { global: { plugins: [vuetify] } });

    expect(wrapper.get('button').text()).toContain('Play');
    expect(wrapper.get('button').classes()).toContain('v-theme--light');
    wrapper.unmount();
  });

  it('switches between light and dark themes', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { template: '<p>Home</p>' } }],
    });
    await router.push('/');
    await router.isReady();
    const wrapper = mount(App, { global: { plugins: [vuetify, router] } });

    expect(wrapper.get('.v-application').classes()).toContain('v-theme--light');
    expect(wrapper.get('button').text()).toContain('Switch to dark mode');
    await wrapper.get('button').trigger('click');
    expect(wrapper.get('.v-application').classes()).toContain('v-theme--dark');
    expect(wrapper.get('button').text()).toContain('Switch to light mode');
    await wrapper.get('button').trigger('click');
    expect(wrapper.get('.v-application').classes()).toContain('v-theme--light');
    wrapper.unmount();
  });
});
