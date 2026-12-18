const { getWebPackConfig } = require('@isrd-isi-edu/chaise/webpack/app.config');
const path = require('path');

// use NODE_ENV if it's defined properly, otherwise production
const nodeDevs = ['production', 'development'];
let mode = process.env.NODE_ENV;
if (nodeDevs.indexOf(mode) === -1) {
  mode = nodeDevs[0];
}

const rootFolderLocation = path.resolve(__dirname, '..');

/*
 * `@app/...` imports point at the root of this repository. To use another alias, change it here,
 * in tsconfig.json's `paths`, and in the imports (see docs/dev-docs/dev-guide.md).
 */
const resolveAliases = { '@app': rootFolderLocation };

module.exports = (env) => {
  const BASE_PATH = env.BUILD_VARIABLES.DERIVA_REACT_APP_BASE_PATH;
  return getWebPackConfig(
    [
      {
        // the entry is src/pages/<appName>.tsx, and the app is served from <BASE_PATH><appName>/
        appName: 'example',
        // the browser tab title
        appTitle: 'Example',
        // the deployment's config file, loaded with a script tag before the app
        appConfigLocation: `${BASE_PATH}config/example-config.js`,
      },
    ],
    mode,
    env,
    { rootFolderLocation, resolveAliases, urlBasePath: BASE_PATH }
  );
};
