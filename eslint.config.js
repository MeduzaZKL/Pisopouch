const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  { ignores: ['pisopouch-video/**'] },
  expoConfig,
  {
    rules: {
      // React Native Animated values and gesture shared values are intentionally
      // read during render to build animated styles.
      'react-hooks/refs': 'off',
      // Zustand hydration can finish before the subscription is registered.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]);
