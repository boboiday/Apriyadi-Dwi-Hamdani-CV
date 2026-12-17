import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// /job adalah aplikasi pribadi terpisah (PWA Lowongan HRGA).
// Halaman CV publik di / tidak menautkan ke /job sama sekali.
const JobApp = lazy(() => import('./job/JobApp.tsx'));
const isJobRoute = window.location.pathname === '/job'
  || window.location.pathname.startsWith('/job/');

createRoot(document.getElementById('root')!).render(
  isJobRoute ? (
    <Suspense fallback={null}>
      <JobApp />
    </Suspense>
  ) : (
    <App />
  ),
);
