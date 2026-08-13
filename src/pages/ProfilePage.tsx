import { motion } from 'framer-motion';
import { Lock, Award, Flame, TrendingUp, LogOut } from 'lucide-react';
import { industries, getIndustryProgress } from '@/lib/content';
import { useProgressContext } from '@/lib/useProgress';
import { useAuth } from '@/lib/auth';

export default function ProfilePage() {
  const { state } = useProgressContext();
  const { user, signOut } = useAuth();

  const earned = industries.filter((i) => state.earnedCredentials.includes(i.id));
  const totalProgress = Math.round(industries.reduce((s, i) => s + getIndustryProgress(i.id, state), 0) / industries.length);

  return (
    <>
      <div className="page-header">
        <div>
          <p className="section-kicker">Your journey</p>
          <h2>Profile & Progress</h2>
        </div>
      </div>

      <div className="profile-user-bar">
        <div>
          <p className="profile-user-email">{user?.email ?? 'Guest user'}</p>
          <small>Signed in with Google</small>
        </div>
        <button className="signout-btn" onClick={async () => { await signOut(); }}>
          <LogOut size={16} /> Sign out
        </button>
      </div>

      <div className="profile-stats">
        <motion.div className="stat-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <Flame size={22} className="stat-icon" style={{ color: '#f59e0b' }} />
          <strong>{state.streak}</strong>
          <small>day streak</small>
        </motion.div>
        <motion.div className="stat-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <Award size={22} className="stat-icon" style={{ color: '#22d3ee' }} />
          <strong>{earned.length}</strong>
          <small>credentials</small>
        </motion.div>
        <motion.div className="stat-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}>
          <TrendingUp size={22} className="stat-icon" style={{ color: '#38bdf8' }} />
          <strong>{totalProgress}%</strong>
          <small>overall</small>
        </motion.div>
      </div>

      <h3 className="profile-section-title">Pathway completion</h3>
      <div className="profile-pathways">
        {industries.map((ind, i) => {
          const pct = getIndustryProgress(ind.id, state);
          const isEarned = state.earnedCredentials.includes(ind.id);
          return (
            <motion.div
              key={ind.id}
              className="profile-pathway"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <img src={ind.image} alt="" />
              <div className="profile-pathway-body">
                <div className="profile-pathway-top">
                  <strong>{ind.name}</strong>
                  {isEarned && <Award size={15} style={{ color: ind.accentHex }} />}
                </div>
                <div className="profile-bar"><motion.span initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} style={{ background: ind.accentHex }} /></div>
                <small>{pct}%</small>
              </div>
            </motion.div>
          );
        })}
      </div>

      <h3 className="profile-section-title">Credentials</h3>
      <div className="credentials-grid">
        {industries.map((ind) => {
          const isEarned = state.earnedCredentials.includes(ind.id);
          return (
            <div key={ind.id} className={`credential-badge ${isEarned ? 'earned' : 'locked'}`} style={{ '--accent': ind.accentHex } as React.CSSProperties}>
              {isEarned ? <Award size={28} /> : <Lock size={24} />}
              <strong>{ind.name}</strong>
              <small>{isEarned ? 'Earned' : 'Locked'}</small>
            </div>
          );
        })}
      </div>
    </>
  );
}
