export default ({ config }) => ({
  ...config,
  platforms:
    process.env.CUTFLOW_VISUAL_WEB === '1' ? [...config.platforms, 'web'] : config.platforms,
});
