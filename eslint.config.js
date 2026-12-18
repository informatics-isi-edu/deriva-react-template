const chaiseConfig = require('@isrd-isi-edu/chaise/eslint.config.js');

module.exports = [
  {
    ignores: ['config/**/*', 'dist/**/*'],
  },
  // chaise's rules, without its ignores (they list chaise's own folders)
  ...chaiseConfig.filter((c) => !c.ignores),
];
