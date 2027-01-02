import React from 'react';
import ReactDOM from 'react-dom/client';
import { AuthProvider } from './context/AuthContext';
import { VoiceProvider } from './context/VoiceContext';
import { ToastProvider } from './context/ToastContext';
import { GamificationProvider } from './context/GamificationContext';
import AppShell from './components/AppShell';
import './index.css';
import { initBoot } from './lib/boot';

initBoot();

// Start fetching the 3D chunks right away (in parallel with React mounting)
// instead of waiting for the lazy boundaries to render. React.lazy reuses
// these same module promises.
void import('./components/hero/HeroScene');
void import('./components/SashaStage');

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find root element to mount to');
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ToastProvider>
      <AuthProvider>
        <VoiceProvider>
          <GamificationProvider>
            <AppShell />
          </GamificationProvider>
        </VoiceProvider>
      </AuthProvider>
    </ToastProvider>
  </React.StrictMode>,
);
