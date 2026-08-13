import { type ReactNode } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { lazy, Suspense } from 'react';
import BottomNav from './BottomNav';

const StarfieldBackground = lazy(() => import('./three/StarfieldBackground'));

export default function AppLayout({ children }: { children?: ReactNode }) {
  const loc = useLocation();

  return (
    <div className="app-shell">
      <Suspense fallback={null}>
        <StarfieldBackground />
      </Suspense>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <div className="brand-block">
          <div className="eyebrow"><span className="status-dot" /> Learning command center</div>
          <h1>Elite Mastery Hub <span>Dashboard</span></h1>
          <p>LinguaWork Master Hub</p>
        </div>

      </header>

      <main className="content">
        <AnimatePresence mode="wait">
          <motion.div
            key={loc.pathname}
            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {children ?? <Outlet />}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomNav />

    </div>
  );
}
