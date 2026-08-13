import { useNavigate } from 'react-router-dom';
import { useState, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Gauge, Lock, Sparkles } from 'lucide-react';
import { industries, getIndustryProgress } from '@/lib/content';
import { useProgressContext } from '@/lib/useProgress';
import type { Industry } from '@/lib/types';
import TiltCard from '@/components/TiltCard';

const IndustryTransition3D = lazy(() => import('@/components/three/IndustryTransition3D'));

function ProgressRing({ pct, color }: { pct: number; color: string }) {
  const radius = 18;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" className="progress-ring">
      <circle cx="22" cy="22" r={radius} fill="none" stroke="rgba(148,163,184,0.18)" strokeWidth="3" />
      <motion.circle
        cx="22" cy="22" r={radius} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1, ease: 'easeOut' }}
        transform="rotate(-90 22 22)"
      />
      <text x="22" y="25" textAnchor="middle" fontSize="10" fill={color} fontWeight="600">{pct}%</text>
    </svg>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { state } = useProgressContext();
  const [transitioning, setTransitioning] = useState<Industry | null>(null);
  const activeCount = industries.filter((i) => getIndustryProgress(i.id, state) > 0).length;

  const handleEnter = (industry: Industry) => {
    setTransitioning(industry);
    setTimeout(() => navigate(`/simulations/${industry.id}`), 1500);
  };

  return (
    <>
      <AnimatePresence>
        {transitioning && (
          <motion.div
            className="industry-transition-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Suspense fallback={null}>
              <IndustryTransition3D industryId={transitioning.id} color={transitioning.accentHex} />
            </Suspense>
            <div className="industry-transition-label">
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                style={{ color: transitioning.accentHex }}
              >
                {transitioning.name.toUpperCase()}
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.45 }}
              >
                Entering {transitioning.name}
              </motion.h1>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="section-heading">
        <div>
          <p className="section-kicker">Choose your arena</p>
          <h2>Build confidence where it counts.</h2>
        </div>
        <div className="progress-chip"><Gauge size={15} /> {activeCount} of {industries.length} pathways active</div>
      </section>

      <section className="industry-grid" aria-label="Industry pathways">
        {industries.map((industry: Industry, index) => {
          const pct = getIndustryProgress(industry.id, state);
          const isLocked = !industry.freeUnlocked && pct === 0;
          return (
            <motion.div
              key={industry.id}
              initial={{ opacity: 0, y: 22, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: index * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="industry-cell"
            >
              <TiltCard
                className={`accent-${industry.accent}`}
                glowColor={industry.accentHex}
                onClick={() => handleEnter(industry)}
              >
                <div className="card-topline">
                  <span className="card-badge" style={{ color: industry.accentHex, borderColor: `${industry.accentHex}55`, background: `${industry.accentHex}1a` }}>
                    {isLocked ? <Lock size={12} /> : <Sparkles size={12} />} {industry.name}
                  </span>
                  <ProgressRing pct={pct} color={industry.accentHex} />
                </div>
                <span className="image-frame">
                  <img src={industry.image} alt="" />
                </span>
                <span className="card-copy">
                  <strong>{industry.name}</strong>
                  <small>{industry.description}</small>
                </span>
                <span className="card-arrow"><ChevronRight size={16} /></span>
                {isLocked && <span className="lock-overlay"><Lock size={20} /><span>Free preview</span></span>}
              </TiltCard>
            </motion.div>
          );
        })}
      </section>
    </>
  );
}
