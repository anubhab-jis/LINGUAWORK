import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Box, BookOpen, MessageSquare } from 'lucide-react';

const items = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/simulations', label: 'Simulations', icon: Box },
  { to: '/vocabulary', label: 'Vocabulary', detail: 'Credentials', icon: BookOpen },
  { to: '/mentor', label: 'AI Mentor', detail: 'Chat', icon: MessageSquare },
];

export default function BottomNav() {
  const loc = useLocation();
  return (
    <footer className="bottom-nav">
      <nav aria-label="Main navigation">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = loc.pathname.startsWith(item.to);
          return (
            <NavLink key={item.to} to={item.to} className="nav-item" aria-current={isActive ? 'page' : undefined}>
              <span className="nav-icon">
                {isActive && (
                  <motion.span
                    layoutId="nav-glow"
                    className="nav-glow-pill"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <Icon size={21} strokeWidth={isActive ? 2.5 : 1.8} />
              </span>
              <span>{item.label}{item.detail && <><br />{item.detail}</>}</span>
            </NavLink>
          );
        })}
      </nav>
    </footer>
  );
}
