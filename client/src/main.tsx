import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { BootReady } from './components/BootReady';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BootReady><App /></BootReady>
  </StrictMode>
);

