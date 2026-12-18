import { type ICustomWindow } from '@isrd-isi-edu/chaise/src/utils/window-ref';

import { type ExampleConfigs } from '@app/src/models/example-config';

/**
 * chaise's window, plus the globals that the config/<app>-config.js files define
 */
interface AppWindow extends ICustomWindow {
  exampleConfigs?: ExampleConfigs;
}

declare let window: AppWindow;

export const windowRef = window;
