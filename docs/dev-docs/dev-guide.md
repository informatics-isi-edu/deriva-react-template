# Developer Guide

This is a guide for people who develop the apps in this repository. The apps are built with Chaise's code, conventions and lint rules, so also read [Chaise's developer guide](https://github.com/informatics-isi-edu/chaise/blob/master/docs/dev-docs/dev-guide.md).

## Table of contents

- [Structure](#structure)
- [Recommended location for the apps](#recommended-location-for-the-apps)
- [Reading data](#reading-data)
- [Configuration files](#configuration-files)
- [Renaming the app](#renaming-the-app)
- [Import alias](#import-alias)
- [Adding more apps](#adding-more-apps)

## Structure

The template comes with one working app, `example`. Every file that belongs to it starts with `example`, so you can find all of them when you rename it.

```
config/example-config-sample.js    sample config file, copied to example-config.js for a deployment
src/pages/example.tsx              entry point of the app (its name is the appName in webpack)
src/components/example-rows.tsx    reads rows through ermrestjs and lists them
src/models/example-config.ts       type of the config
src/utils/example-config.ts        reads and validates the config
src/utils/window-ref.ts            the globals that the config files define
src/assets/scss/example.scss       styles of the app
webpack/main.config.js             the apps that are built
```

## Recommended location for the apps

As mentioned in [the installation guide](../user-docs/installation.md), you should specify where to deploy this repository using `DERIVA_REACT_APP_REL_PATH` environment variable. This repository is designed to handle a collection of React applications. Therefore, with `DERIVA_REACT_APP_REL_PATH`, you're just describing the parent folder of bundles and all the apps defined in this repository. So if you didn't make any changes to the code or environment variables, the app will be accessible under `/deriva-react-app/example/` location.

In deriva, we would like to group all customized apps under the `/apps/` location (`/var/www/html/apps/`). We highly discourage defining `DERIVA_REACT_APP_REL_PATH` as the same folder as apps from other sources. This folder should only be designated for the apps described in this repository and nothing else. Therefore, you should define `DERIVA_REACT_APP_REL_PATH` in the `/apps/NAME/` format, where `NAME` describes this repository (your set of applications).

For example, you could do `/apps/graphs/` if all your apps show different graphs. And then, let's say you have a `gene` app in this repository, so your app would be accessible under `/apps/graphs/gene/`.

## Reading data

Read and write data through ermrestjs, the way `src/components/example-rows.tsx` does: resolve a reference with `ConfigService.ERMrest.resolve`, then read it with `reference.read`. These requests use the session that Chaise's `AppWrapper` fetched, show Chaise's login and error modals, and are logged like Chaise's own requests. Don't send requests to ERMrest with `fetch` or `axios`. For a request that ermrestjs doesn't cover, use `ConfigService.http`, which has the same session and error handling.

Don't hardcode the catalog or the host. Get the catalog from `ConfigService.catalogID`: Chaise reads it from the URL (`/deriva-react-app/example/#1`), or uses `defaultCatalog` from `chaise-config.js` when the URL has none. Build URLs from `ConfigService.ERMrestLocation`.

## Configuration files

Put the settings that differ between deployments (table and column names, page sizes, labels) in a configuration file, not in the code:

1. `config/<app>-config-sample.js` is committed. A deployment copies it to `config/<app>-config.js` (gitignored) and edits the copy. `make deploy-w-config` creates any missing copy from its sample, and deploys the `config` folder.
2. `appConfigLocation` in `webpack/main.config.js` adds a script tag for that file to the app's page, so it loads before the app.
3. The file defines a global object of named configs, like `exampleConfigs`. Its type goes in `src/models/` and the global goes in `src/utils/window-ref.ts`.
4. The app picks one with Chaise's `getConfigObject`: `?config=<name>` in the URL picks that config, and `*` is used without it. Like Chaise's query parameters, it goes after the hash (`/deriva-react-app/example/#1?config=short`), since everything after the last `?` is read as query parameters. A string value is an alias to another config name. See `src/utils/example-config.ts`.

Values that change on every visit, like the catalog or a record, belong in the URL instead.

## Renaming the app

Say you want to rename `example` to `grading`:

1. Rename the files listed under [Structure](#structure), replacing `example` with `grading`. For example, `src/pages/example.tsx` becomes `src/pages/grading.tsx`.
2. In `webpack/main.config.js`, change `appName` to `grading`, `appTitle` to the title you want in the browser tab, and the file name in `appConfigLocation`. Keep the `${BASE_PATH}` prefix, since the config folder is deployed next to the apps, not inside them:

   ```js
   appConfigLocation: `${BASE_PATH}config/grading-config.js`,
   ```
3. Rename the `exampleConfigs` global to `gradingConfigs` in the config sample, `src/utils/window-ref.ts` and `src/utils/example-config.ts` (now `grading-config.ts`), and rename the types and functions in those files.
4. In the page, change `appName` in the settings to `app/grading`. It identifies the app in the request logs.
5. Fix the imports of the renamed files, then search for leftovers. This should find nothing:

   ```sh
   grep -rni example src config webpack
   ```

## Import alias

Chaise's lint rules don't allow relative imports, so files of this repository are imported with the `@app/` alias, which points at the root of the repository:

```ts
import ExampleRows from '@app/src/components/example-rows';
```

`@app` never has to change. If you'd rather use a name that describes your project, for example `@eye-ai/grading`:

1. Change the key of `resolveAliases` in `webpack/main.config.js` to `@eye-ai/grading`.
2. Change the key in `paths` in `tsconfig.json` to `@eye-ai/grading/*`.
3. Replace the alias in all the imports:

   ```sh
   perl -pi -e 's#\@app/#\@eye-ai/grading/#g' $(grep -rl '@app/' src)
   ```

## Adding more apps

1. Create the entry point under `src/pages`, e.g. `src/pages/new-app.tsx`. Use `src/pages/example.tsx` as an example.
2. Add an entry to the array in `webpack/main.config.js`. `appName` must match the file name (`new-app`), and `appTitle` is the browser tab title. The other properties are described in [Chaise's webpack helper](https://github.com/informatics-isi-edu/chaise/blob/master/webpack/app.config.js).
3. If the app has a configuration file, follow [Configuration files](#configuration-files) and set `appConfigLocation`. The Makefile handles every `config/*-config-sample.js`, so it needs no changes.
