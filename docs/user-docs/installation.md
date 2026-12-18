# Installation

The apps are built on your machine (or the server) and copied to a DERIVA server with `rsync`. There is no local mode: the apps need ERMrest, the user's session, ERMrestJS and Chaise from the server, so test your changes by deploying to a DERIVA server you control.

## Table of contents

- [Prerequisites](#prerequisites)
- [Environment variables](#environment-variables)
- [Building and deploying](#building-and-deploying)
- [Configuration files](#configuration-files)
- [Development workflow](#development-workflow)
- [Opening the app](#opening-the-app)

## Prerequisites

- [make](https://en.wikipedia.org/wiki/Make_(software)), [rsync](https://rsync.samba.org/), and [Node.js](https://nodejs.org) 22.15 or newer with npm.
- A DERIVA server where [ERMrestJS](https://github.com/informatics-isi-edu/ermrestjs/blob/master/docs/user-docs/installation.md) and [Chaise](https://github.com/informatics-isi-edu/chaise/blob/master/docs/user-docs/installation.md) are already deployed. The apps load `ermrest.min.js` and `chaise-config.js` from those deployments when they open.

Don't clone Chaise, ERMrestJS or any other repository into this one. They come from npm and from the server.

## Environment variables

These variables tell the build where things are on the server. The defaults are:

```sh
WEB_URL_ROOT=/
WEB_INSTALL_ROOT=/var/www/html/
ERMRESTJS_REL_PATH=ermrestjs/
CHAISE_REL_PATH=chaise/
DERIVA_REACT_APP_REL_PATH=deriva-react-app/
```

- `WEB_INSTALL_ROOT` is the folder (or `user@host:folder/` for a remote server) that `make deploy` copies to, and `WEB_URL_ROOT` is the URL path of that folder.
- The apps are deployed to `WEB_INSTALL_ROOT` + `DERIVA_REACT_APP_REL_PATH`, and an app named `example` is served from `WEB_URL_ROOT` + `DERIVA_REACT_APP_REL_PATH` + `example/`. Use a folder under `apps/` for `DERIVA_REACT_APP_REL_PATH`, as described in [Recommended location for the apps](../dev-docs/dev-guide.md#recommended-location-for-the-apps).
- ERMrestJS and Chaise must be reachable at `WEB_URL_ROOT` + `ERMRESTJS_REL_PATH` and `WEB_URL_ROOT` + `CHAISE_REL_PATH`.
- All the values must end with a `/`.
- Run `make print-variables` to see the resulting locations.

`make deploy` refuses to deploy to the root of a filesystem (`/` or `host:/`).

## Building and deploying

1. Build the apps:

   ```sh
   make dist
   ```

   `make dist` installs the dependencies from `package-lock.json` first, so it's the one to use on a server or after the dependencies changed. During development, use `make dist-wo-deps`, which only builds. Run it as the owner of the repository folder, not with `sudo`.

2. Deploy them:

   ```sh
   make deploy
   ```

   You may need `sudo` for a local folder you don't own. On a server, `make root-install` (GNU) or `make root-install-alt` (macOS and FreeBSD) runs `make dist` as the folder's owner and then deploys as root.

`NODE_ENV` defaults to `production`. Set `NODE_ENV=development` for a build that's easier to debug.

## Configuration files

`make deploy` doesn't touch configuration files, so the ones on the server are kept. To deploy them, use:

```sh
make deploy-w-config
```

For each `config/<app>-config-sample.js`, it creates `config/<app>-config.js` from the sample if that file doesn't exist yet, and copies the `config` folder to the server. Edit `config/<app>-config.js`, never the sample. The copies are gitignored, so each deployment keeps its own. See [Configuration files](../dev-docs/dev-guide.md#configuration-files) for how they work.

## Development workflow

Deploy to a DERIVA server you control, such as your own development server, or your home folder on a shared one. Set the variables once in your shell profile, for example:

```sh
export WEB_URL_ROOT=/~username/
export WEB_INSTALL_ROOT=username@dev.example.org:public_html/
export DERIVA_REACT_APP_REL_PATH=apps/myapps/
```

With these, ERMrestJS and Chaise also have to be under `/~username/`, so deploy them there too, or point `ERMRESTJS_REL_PATH` and `CHAISE_REL_PATH` at existing deployments under it. Then, after each change:

```sh
make dist-wo-deps
make deploy
```

## Opening the app

Open `https://<host>` + `WEB_URL_ROOT` + `DERIVA_REACT_APP_REL_PATH` + `<app>/`, followed by the catalog in the hash. With the defaults, that's:

```
https://<host>/deriva-react-app/example/#1
```

Without a catalog in the URL, the app uses `defaultCatalog` from `chaise-config.js`. To pick a named config, add `?config=<name>` after the hash: `#1?config=short`.
