import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { lazy, Suspense } from 'react';
import { Sparkles } from 'lucide-react';

const Splash3D = lazy(() => import('./three/Splash3D'));

const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function SplashScreen({ onDone }: { onDone: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setVisible(false);
      window.setTimeout(onDone, reducedMotion ? 100 : 500);
    }, reducedMotion ? 400 : 3500);
    return () => window.clearTimeout(t);
  }, [onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="splash-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: 'blur(8px)' }}
          transition={{ duration: 0.5 }}
          aria-label="LinguaWork loading"
        >
          <div className="splash-3d-layer">
            <Suspense fallback={null}>
              <Splash3D />
            </Suspense>
          </div>
          <div className="splash-content">
            <motion.div
              className="splash-mark"
              initial={{ scale: 0.6, opacity: 0, rotate: -15 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <Sparkles size={22} strokeWidth={1.7} />
            </motion.div>
            <motion.p
              initial={{ opacity: 0, filter: 'blur(4px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              transition={{ delay: 0.2, duration: 0.7 }}
            >LINGUAWORK</motion.p>
            <motion.h1
              initial={{ opacity: 0, scale: 0.95, filter: 'blur(4px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ delay: 0.28, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >Elite Mastery Hub</motion.h1>
            <div className="splash-line"><span /></div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
