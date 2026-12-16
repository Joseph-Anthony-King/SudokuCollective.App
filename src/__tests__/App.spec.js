import { describe, it, expect } from 'vitest';

import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import App from '../App.vue';
import vuetify from '../plugins/vuetify';

describe('App', () => {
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
});
