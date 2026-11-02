// The video bundles the actual web application under Remotion's public directory.
// Normal Expo builds retain the app.json configuration unchanged.
module.exports = ({ config }) => process.env.EXPO_PUBLIC_VIDEO_DEMO === '1'
  ? { ...config, experiments: { ...config.experiments, baseUrl: '/live-app' } }
  : config;
