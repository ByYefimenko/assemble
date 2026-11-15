import React from 'react';
import ReactDOM from 'react-dom/client';
import { TonConnectUIProvider, THEME } from '@tonconnect/ui-react';
import App from './App';
import './index.css';

const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  if (typeof (tg as any).setHeaderColor === 'function') (tg as any).setHeaderColor('#ffffff');
  if (typeof (tg as any).setBackgroundColor === 'function') (tg as any).setBackgroundColor('#ffffff');
}

// Use current origin so manifest and icon load from same domain (fixes Wallet manifest error when domain changes)
const baseUrl = typeof window !== 'undefined' ? window.location.origin : (import.meta.env.VITE_API_URL || '');
const manifestUrl = `${baseUrl}/tonconnect-manifest.json`;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <TonConnectUIProvider
      manifestUrl={manifestUrl}
      uiPreferences={{
        theme: THEME.LIGHT,
        borderRadius: 'none',
        colorsSet: {
          [THEME.LIGHT]: {
            connectButton: { background: '#000000', foreground: '#ffffff' },
            accent: '#000000',
            background: { primary: '#ffffff', secondary: '#f1f1f1', segment: '#ffffff', tint: '#f1f1f1', qr: '#ffffff' },
            text: { primary: '#000000', secondary: '#4a4a4a' },
          },
        },
      }}
    >
      <App />
    </TonConnectUIProvider>
  </React.StrictMode>
);
