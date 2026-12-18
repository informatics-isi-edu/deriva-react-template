import { useEffect, useState, type JSX } from 'react';

// components
import ChaiseSpinner from '@isrd-isi-edu/chaise/src/components/spinner';
import DisplayValue from '@isrd-isi-edu/chaise/src/components/display-value';

// hooks
import useAuthn from '@isrd-isi-edu/chaise/src/hooks/authn';
import useError from '@isrd-isi-edu/chaise/src/hooks/error';

// models
import type { Page, Reference, Tuple } from '@isrd-isi-edu/ermrestjs/src/models/reference';
import { type ExampleConfig } from '@app/src/models/example-config';

// services
import { ConfigService } from '@isrd-isi-edu/chaise/src/services/config';

// utils
import { getUserDisplayName } from '@isrd-isi-edu/chaise/src/utils/authn-utils';
import { MESSAGE_MAP } from '@isrd-isi-edu/chaise/src/utils/message-map';
import { fixedEncodeURIComponent } from '@isrd-isi-edu/chaise/src/utils/uri-utils';

type ExampleRowsProps = {
  config: ExampleConfig;
};

/**
 * List the first rows of the configured table, each with a link to its chaise record page.
 *
 * Data goes through ermrestjs (resolve a reference, then read a page of it), which uses chaise's
 * session and shows chaise's login and error modals. Don't call ERMrest with fetch or axios directly.
 */
const ExampleRows = ({ config }: ExampleRowsProps): JSX.Element => {
  const { dispatchError } = useError();
  const { session } = useAuthn();
  const [tuples, setTuples] = useState<Tuple[] | null>(null);

  useEffect(() => {
    // the catalog comes from the URL (e.g. #1), or else chaise-config's defaultCatalog
    const catalogId = ConfigService.catalogID;
    if (!catalogId) {
      dispatchError({ error: new ConfigService.ERMrest.MalformedURIError(MESSAGE_MAP.catalogMissing) });
      return;
    }

    const [schemaName, tableName] = config.table.split(':');
    const uri = `${ConfigService.ERMrestLocation}/catalog/${catalogId}/entity/` +
      `${fixedEncodeURIComponent(schemaName)}:${fixedEncodeURIComponent(tableName)}`;

    ConfigService.ERMrest.resolve(uri, ConfigService.contextHeaderParams)
      .then((reference: Reference) => reference.contextualize.compact.read(config.pageSize))
      .then((page: Page) => setTuples(page.tuples))
      .catch((error: unknown) => dispatchError({ error }));
  }, [config, dispatchError]);

  if (!tuples) {
    return <ChaiseSpinner />;
  }

  return (
    <div className='example-rows'>
      <p>{session ? `Logged in as ${getUserDisplayName(session)}.` : 'Not logged in.'}</p>
      {tuples.length === 0 ? (
        <p>The table has no rows.</p>
      ) : (
        <ul>
          {tuples.map((tuple) => (
            <li key={tuple.uniqueId}>
              <DisplayValue value={tuple.displayname} />{' '}
              <a href={tuple.reference.contextualize.detailed.appLink}>(record page)</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ExampleRows;
