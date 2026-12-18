/**
 * One config of the example app, from the `exampleConfigs` object in config/example-config.js.
 */
export type ExampleConfig = {
  /**
   * the table to list, as `schema:table`
   */
  table: string;
  /**
   * the number of rows to show
   */
  pageSize: number;
};

/**
 * The `exampleConfigs` object: config name to config, or to the name of another config (an alias).
 * `*` is the config used when the URL has no `config` query parameter.
 */
export type ExampleConfigs = {
  [configName: string]: ExampleConfig | string;
};
