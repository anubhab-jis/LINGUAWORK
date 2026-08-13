import { useParams, useNavigate } from 'react-router-dom';
import { useState, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronRight, Lock, Play, CheckCircle2, Gauge } from 'lucide-react';
import { industries, getIndustry, getScenariosForIndustry, getIndustryProgress } from '@/lib/content';
import { useProgressContext } from '@/lib/useProgress';
import type { Scenario } from '@/lib/types';

const IndustryTransition3D = lazy(() => import('@/components/three/IndustryTransition3D'));

export default function SimulationsPage() {
  const { industry } = useParams<{ industry: string }>();
  const navigate = useNavigate();
  const { state } = useProgressContext();
  const [showTransition, setShowTransition] = useState(false);

  if (!industry) {
    return <IndustryPicker />;
  }

  const ind = getIndustry(industry);
  if (!ind) {
    return <IndustryPicker />;
  }

  const list = getScenariosForIndustry(ind.id);
  const indPct = getIndustryProgress(ind.id, state);
  const freeLimit = ind.freeUnlocked ? list.length : 3;

  const handleBack = () => {
    setShowTransition(true);
    setTimeout(() => navigate('/dashboard'), 1200);
  };

  return (
    <>
      <AnimatePresence>
        {showTransition && (
          <motion.div
            className="industry-transition-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Suspense fallback={null}>
              <IndustryTransition3D industryId={ind.id} color={ind.accentHex} />
            </Suspense>
            <div className="industry-transition-label">
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                style={{ color: ind.accentHex }}
              >
                {ind.name.toUpperCase()}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button className="back-btn" onClick={handleBack}><ArrowLeft size={16} /> Dashboard</button>
      <div className="page-header">
        <div className="page-header-accent" style={{ background: ind.accentHex }} />
        <div>
          <p className="section-kicker">{ind.description}</p>
          <h2>{ind.name} Simulations</h2>
        </div>
        <div className="page-progress">
          <Gauge size={15} style={{ color: ind.accentHex }} />
          <span>{indPct}% complete</span>
        </div>
      </div>

      <div className="scenario-list">
        {list.map((sc: Scenario, i) => {
          const pct = state.scenarios[sc.id] ?? 0;
          const isLocked = i >= freeLimit || sc.locked;
          const isDone = pct >= 100;
          return (
            <motion.button
              key={sc.id}
              className={`scenario-card ${isLocked ? 'locked' : ''} ${isDone ? 'done' : ''}`}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => !isLocked && navigate(`/simulation/${sc.id}/run`)}
              disabled={isLocked}
            >
              <span className="scenario-status">
                {isDone ? <CheckCircle2 size={20} style={{ color: ind.accentHex }} /> : isLocked ? <Lock size={18} /> : <Play size={18} style={{ color: ind.accentHex }} />}
              </span>
              <span className="scenario-body">
                <strong>{sc.title}</strong>
                <small>As {sc.role} • {sc.setting}</small>
                {pct > 0 && pct < 100 && <span className="scenario-pct-bar"><span style={{ width: `${pct}%`, background: ind.accentHex }} /></span>}
              </span>
              <ChevronRight size={18} className="scenario-chev" />
            </motion.button>
          );
        })}
      </div>
      {!ind.freeUnlocked && (
        <div className="upgrade-strip" onClick={() => navigate('/upgrade')}>
          <Lock size={15} /> Unlock all {ind.name} scenarios with a free trial <ChevronRight size={14} />
        </div>
      )}
    </>
  );
}

function IndustryPicker() {
  const navigate = useNavigate();
  const { state } = useProgressContext();

  const handleEnter = (id: string) => {
    navigate(`/simulations/${id}`);
  };

  return (
    <>
      <div className="page-header">
        <p className="section-kicker">Pick a pathway</p>
        <h2>Simulations</h2>
      </div>
      <div className="industry-grid">
        {industries.map((ind, i) => {
          const pct = getIndustryProgress(ind.id, state);
          return (
            <motion.button
              key={ind.id}
              className="picker-card"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => handleEnter(ind.id)}
            >
              <img src={ind.image} alt="" />
              <strong>{ind.name}</strong>
              <span className="picker-pct" style={{ color: ind.accentHex }}>{pct}%</span>
            </motion.button>
          );
        })}
      </div>
    </>
  );
}
