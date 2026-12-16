import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/600.css';
import '@fontsource/instrument-sans/700.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { restoreSession } from '@/entities/session';
import { initTheme } from '@/shared/lib';
import { App } from './App';
import './styles/index.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

initTheme();

// Check the refresh cookie once at startup; the router shows a skeleton until it answers.
void restoreSession();

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
