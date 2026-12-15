import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { restoreSession } from '@/entities/session';
import { App } from './App';
import './styles/index.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

// Check the refresh cookie once at startup; the router shows a skeleton until it answers.
void restoreSession();

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
