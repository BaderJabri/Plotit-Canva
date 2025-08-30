import { AppUiProvider } from '@canva/app-ui-kit';
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app';
import '@canva/app-ui-kit/styles.css';
import 'styles/custom.css';

/*Context*/
import { UserProvider, ImagesProvider, TabsProvider } from './context';

import * as Sentry from '@sentry/react';
import { AppStateProvider } from './createTab/hooks/AppContextProvider';

const root = createRoot(document.getElementById('root')!);

function render() {
  const sentrySecretKey = process.env.REACT_APP_SENTRY_KEY;

  Sentry.init({
    dsn: sentrySecretKey,
    tracesSampleRate: 1.0,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  });

  root.render(
    <AppStateProvider>
      <TabsProvider>
        <UserProvider>
          <ImagesProvider>
            <AppUiProvider>
              <App />
            </AppUiProvider>
          </ImagesProvider>
        </UserProvider>
      </TabsProvider>
    </AppStateProvider>
  );
}

render();

if (module.hot) {
  module.hot.accept('./app', render);
}
