# deriva-react-template

A GitHub template for React apps that run on a DERIVA server next to Chaise. Apps made from it use Chaise's code, build setup and lint rules the same way [deriva-webapps](https://github.com/informatics-isi-edu/deriva-webapps) does: Chaise's navbar, login, error handling and styles come with the app, data is read through ERMrestJS, and Dependabot keeps Chaise (and the build and lint setup inherited from it) up to date.

The template comes with one working app, `example`, which reads rows of a table configured in a config file. Rename it and replace its content with your own.

## Create your app from this template

1. On GitHub, click **Use this template** and create the repository. GitHub copies the files of this repository into a new one with a single commit. Later changes to the template don't reach your repository.
2. Clone your repository and install the dependencies:

   ```sh
   make npm-install-all-modules
   ```

3. In `package.json`, change `name`, `description` and `repository`. Keep `"private": true`, so the app can't be published to npm by accident.
4. In `.github/dependabot.yml`, add yourself under `assignees` if you want the Dependabot pull requests assigned to you.
5. Rename the `example` app, following [Renaming the app](docs/dev-docs/dev-guide.md#renaming-the-app). Optionally, change the import alias, following [Import alias](docs/dev-docs/dev-guide.md#import-alias).
6. In `AGENTS.md`, fill in the "This app" section. AI coding tools (Cursor, Claude Code, Codex) read this file.
7. Build and deploy it to your DERIVA server, following [the installation guide](docs/user-docs/installation.md), and check that the app loads.
8. Replace this README with one about your app. Keep the links to the installation and developer guides.

## What's in it

- `src/`: the app's code, with one entry point per app under `src/pages/`.
- `config/`: sample config files. Deployments copy them and edit the copies.
- `webpack/main.config.js`: the list of apps, built with Chaise's webpack helper.
- `Makefile`: install, lint, build and deploy. Run `make` to see the targets.
- `eslint.config.js`, `tsconfig.json` and `babel.config.js`: inherited from the installed Chaise.
- `.github/`: CI (lint and build) and Dependabot, copied into your repository too.

## Installation

Please refer to [this guide](docs/user-docs/installation.md).

## Development

Please refer to [this guide](docs/dev-docs/dev-guide.md).

## License

This repository is made available as open source under the Apache License, Version 2.0. Please see the [LICENSE file](LICENSE) for more information.
