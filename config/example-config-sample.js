/**
 * Config of the example app. Copy this file to example-config.js and edit that copy:
 * `make deploy-w-config` creates it from this sample if it's missing, and deploys it.
 * The types are in src/models/example-config.ts.
 *
 * The `config` query parameter picks the config, and `*` is used without one. Like chaise's
 * query parameters, it goes after the hash:
 *   /deriva-react-app/example/#1                uses '*'
 *   /deriva-react-app/example/#1?config=short   uses 'short'
 * A string value is an alias to another config name.
 *
 * The catalog isn't part of the config. Like chaise, the app reads it from the URL (#1 above),
 * or uses defaultCatalog from chaise-config.js when the URL has none.
 */
var exampleConfigs = {
  '*': {
    // the table to list, as schema:table
    table: 'schema_name:table_name',
    // the number of rows to show
    pageSize: 25,
  },
  'short': {
    table: 'schema_name:table_name',
    pageSize: 5,
  },
};
