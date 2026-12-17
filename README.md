# SudokuCollective.App

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run serve
```

Open the app at the URL printed by Vite. In browser DevTools, enable JavaScript
source maps and look for the original files under **Sources** (Chrome/Edge) or
**Debugger** (Firefox).

Use the toolbar button to switch between light and dark modes. The selection
lasts until the page is reloaded.
The app bar links to Home, Games, Sign in, and Sign up. Games requires signing in.
On the Games page, choose a difficulty and select **New game** to create a
puzzle. Hard and Evil games may take longer to generate.
On the game screen, **Check game** checks and saves the current entries.
**Main Screen** returns to saved games.

### Build for Local Debugging

```sh
npm run build:dev
npm run preview
```

The development-mode build includes source maps so browser DevTools can show
the original Vue and JavaScript files. These maps include source content, so
use this build only in trusted development environments. `build:dev` is still
a Vite build, not the hot-reloading development server.

### Compile and Minify for Production

```sh
npm run build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
npm run test:unit
```

For the interactive Vitest UI, run:

```sh
npm run test:unit-ui
```

### Run End-to-End Tests with [Cypress](https://www.cypress.io/)

```sh
npm run test:e2e:dev
```

This runs the end-to-end tests against the Vite development server.
It is much faster than the production build.

But it's still recommended to test the production build with `test:e2e` before deploying (e.g. in CI environments):

```sh
npm run build
npm run test:e2e
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```
