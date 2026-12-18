// models
import { CustomError } from '@isrd-isi-edu/chaise/src/models/errors';
import { type ExampleConfig } from '@app/src/models/example-config';

// utils
import { getConfigObject } from '@isrd-isi-edu/chaise/src/utils/config';
import { windowRef } from '@app/src/utils/window-ref';

const ERROR_HEADER = 'Invalid Config';

/**
 * Return the example app's config: the entry of `exampleConfigs` (config/example-config.js) that the
 * `config` query parameter names, or `*` without one.
 *
 * @throws {CustomError} if the config file is missing or the config is invalid
 */
export const getExampleConfig = (): ExampleConfig => {
  if (!windowRef.exampleConfigs) {
    throw new CustomError(ERROR_HEADER, 'config/example-config.js is missing or does not define exampleConfigs.');
  }

  const config = getConfigObject(windowRef.exampleConfigs) as ExampleConfig;

  if (typeof config.table !== 'string' || !/^[^:]+:[^:]+$/.test(config.table)) {
    throw new CustomError(ERROR_HEADER, '`table` must be in the `schema:table` format.');
  }
  if (!Number.isInteger(config.pageSize) || config.pageSize < 1) {
    throw new CustomError(ERROR_HEADER, '`pageSize` must be a positive integer.');
  }

  return config;
};
