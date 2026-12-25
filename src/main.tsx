import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { WebWorkspace } from './components/WebWorkspace';
import './styles.css';

const DesktopApp = import.meta.env.MODE === 'web' ? null : lazy(() => import('./App'));
const isDesktop = Boolean(window.studio && DesktopApp);
if (!isDesktop) document.body.classList.add('browser-workspace');

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isDesktop && DesktopApp ? <Suspense fallback={<div className="boot-screen"><strong>DARKI Code Studio</strong><small>Loading workspace…</small></div>}><DesktopApp /></Suspense> : <WebWorkspace />}
  </React.StrictMode>
);
