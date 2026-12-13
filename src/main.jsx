
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { TripProvider } from './context/TripProvider.jsx';
import './styles.css';

async function enableMocks() {
  if (import.meta.env.DEV && import.meta.env.VITE_ENABLE_MSW === 'true') {
    const { worker } = await import('./mocks/browser.js');
    await worker.start({ onUnhandledRequest: 'bypass' });
  }
}

enableMocks().then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <TripProvider>
        <App />
      </TripProvider>
    </React.StrictMode>,
  );
});
