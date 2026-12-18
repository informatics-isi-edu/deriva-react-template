import '@app/src/assets/scss/example.scss';

import { createRoot } from 'react-dom/client';
import { useState, type JSX } from 'react';

// components
import AppWrapper from '@isrd-isi-edu/chaise/src/components/app-wrapper';
import ExampleRows from '@app/src/components/example-rows';

// services
import { type ConfigServiceSettings } from '@isrd-isi-edu/chaise/src/services/config';

// utils
import { ID_NAMES } from '@isrd-isi-edu/chaise/src/utils/constants';
import { getExampleConfig } from '@app/src/utils/example-config';

/**
 * `appName` identifies the app in the request logs. ConfigServiceSettings lists the other settings.
 */
const exampleSettings: ConfigServiceSettings = {
  appName: 'app/example',
};

const ExampleApp = (): JSX.Element => {
  /*
   * the config file is loaded before the app, so read it once. an error thrown here reaches
   * AppWrapper's error boundary, which shows chaise's error modal.
   */
  const [config] = useState(getExampleConfig);

  return (
    <div className='example-app-container'>
      <h1>Example</h1>
      <ExampleRows config={config} />
    </div>
  );
};

const root = createRoot(document.getElementById(ID_NAMES.APP_ROOT) as HTMLElement);

// without ignoreHashChange, a new hash (e.g. another catalog) reloads the page
root.render(
  <AppWrapper appSettings={exampleSettings} includeNavbar displaySpinner>
    <ExampleApp />
  </AppWrapper>
);
