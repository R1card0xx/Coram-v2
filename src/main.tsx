import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import App from './App.tsx';
import { sanitizeAnalyticsEvent } from './utils/analytics';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <Analytics
      mode={import.meta.env.PROD ? 'production' : 'development'}
      debug={false}
      beforeSend={sanitizeAnalyticsEvent}
    />
  </>
);
