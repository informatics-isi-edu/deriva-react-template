# AGENTS.md

Instructions for AI coding tools (Cursor, Claude Code, Codex) working in this repository.

This repository holds React apps that run on a DERIVA server next to Chaise. They're built on Chaise (from npm): its webpack helper, its components, its lint rules and its TypeScript setup. Data comes from ERMrest through ERMrestJS. Follow the patterns of the existing code and [Chaise's developer guide](https://github.com/informatics-isi-edu/chaise/blob/master/docs/dev-docs/dev-guide.md).

## This app

<!-- Fill this in for your app: what it does, who uses it, which catalogs and tables it reads or writes,
and anything unusual about how it's deployed. -->

TODO: describe the app.

## Commands

```sh
make npm-install-all-modules   # install all dependencies (uses package-lock.json)
make lint                      # eslint, errors only. run it before every commit
make lint-w-warn               # eslint, with warnings
make dist-wo-deps              # build, without reinstalling dependencies
make deploy                    # copy the build to the server (see docs/user-docs/installation.md)
make deploy-w-config           # deploy, plus the config files
```

There is no local mode or dev server. The app needs ERMrest, the user's session, ERMrestJS and Chaise from a DERIVA server, so changes are tested by building and deploying to a development server. Don't add mock servers, `dontFetchSession`, or other workarounds to run it locally.

## Rules

Reading and writing data:
- Go through ERMrestJS: `ConfigService.ERMrest.resolve(uri)`, then `reference.read(...)` (see `src/components/example-rows.tsx`). For requests ERMrestJS doesn't cover, use `ConfigService.http`. Never call ERMrest with `fetch` or `axios`: those requests skip the session, the login and error modals, and the request logs.
- Never hardcode the host or the catalog. Use `ConfigService.ERMrestLocation` and `ConfigService.catalogID` (from the URL hash, or `defaultCatalog` in `chaise-config.js`).
- Put values that differ between deployments (table and column names, labels, page sizes) in `config/<app>-config-sample.js`, typed in `src/models/`. See "Configuration files" in `docs/dev-docs/dev-guide.md`.

Code:
- Import this repository's files with the `@app/` alias and Chaise's with `@isrd-isi-edu/chaise/src/...`. Relative imports fail lint.
- Use Chaise's building blocks: `AppWrapper` for every page, `useError` and `dispatchError` for errors, `DisplayValue` for values that can contain HTML (never `dangerouslySetInnerHTML`), `ChaiseSpinner` while loading.
- Import react-bootstrap components one at a time (`import Button from 'react-bootstrap/Button'`).
- Don't add packages that Chaise already provides, such as `react`, `react-dom`, `react-bootstrap` or `axios`. A second copy of React breaks the app. Check Chaise's `package.json` first.
- Don't edit anything under `node_modules`.
- Keep `src/`, `config/` and the docs in sync: when behavior or setup changes, update `README.md` and `docs/`.

Never commit:
- `node_modules`, `dist`, or `config/<app>-config.js` (the deployment copies)
- Python virtual environments or other local tools
- copies or clones of Chaise, ERMrestJS or any other repository
- credentials, tokens, cookies, or scripts with personal paths or hosts
