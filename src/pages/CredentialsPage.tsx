import { motion } from 'framer-motion';
import { Lock, Award, ChevronRight, Sparkles } from 'lucide-react';
import { industries, getIndustryProgress } from '@/lib/content';
import { useProgressContext } from '@/lib/useProgress';
import { useNavigate } from 'react-router-dom';

export default function CredentialsPage() {
  const { state } = useProgressContext();
  const navigate = useNavigate();
  const earned = industries.filter((i) => state.earnedCredentials.includes(i.id));
  const locked = industries.filter((i) => !state.earnedCredentials.includes(i.id));

  return (
    <>
      <div className="page-header">
        <div>
          <p className="section-kicker">{earned.length} earned</p>
          <h2>Micro-Credentials</h2>
        </div>
      </div>

      {earned.length > 0 && (
        <>
          <h3 className="profile-section-title">Earned</h3>
          <div className="credentials-grid">
            {earned.map((ind, i) => (
              <motion.div
                key={ind.id}
                className="credential-badge earned"
                style={{ '--accent': ind.accentHex } as React.CSSProperties}
                initial={{ opacity: 0, scale: 0.7, rotateY: -30 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                transition={{ delay: i * 0.1, type: 'spring', stiffness: 200 }}
              >
                <div className="credential-glow" style={{ background: ind.accentHex }} />
                <Award size={32} />
                <strong>{ind.name}</strong>
                <small>Master Communicator</small>
              </motion.div>
            ))}
          </div>
        </>
      )}

      <h3 className="profile-section-title">In progress</h3>
      <div className="credentials-grid">
        {locked.filter((i) => getIndustryProgress(i.id, state) > 0).map((ind, i) => {
          const pct = getIndustryProgress(ind.id, state);
          return (
            <motion.div
              key={ind.id}
              className="credential-badge progress"
              style={{ '--accent': ind.accentHex } as React.CSSProperties}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              onClick={() => navigate(`/simulations/${ind.id}`)}
            >
              <Award size={28} style={{ opacity: 0.4 }} />
              <strong>{ind.name}</strong>
              <div className="cred-bar"><span style={{ width: `${pct}%`, background: ind.accentHex }} /></div>
              <small>{pct}% to unlock</small>
            </motion.div>
          );
        })}
        {locked.filter((i) => getIndustryProgress(i.id, state) === 0).length > 0 && (
          <>
            <h3 className="profile-section-title" style={{ gridColumn: '1/-1' }}>Locked</h3>
            {locked.filter((i) => getIndustryProgress(i.id, state) === 0).map((ind, i) => (
              <motion.div
                key={ind.id}
                className="credential-badge locked"
                style={{ '--accent': ind.accentHex } as React.CSSProperties}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                onClick={() => navigate(`/simulations/${ind.id}`)}
              >
                <Lock size={26} />
                <strong>{ind.name}</strong>
                <small>Complete pathway</small>
              </motion.div>
            ))}
          </>
        )}
      </div>

      <div className="upgrade-strip" onClick={() => navigate('/upgrade')} style={{ marginTop: 24 }}>
        <Sparkles size={15} /> Unlock all credential tracks <ChevronRight size={14} />
      </div>
    </>
  );
}
