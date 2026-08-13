import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/lib/auth';
import { ProgressProvider } from '@/lib/useProgress';
import RequireAuth from '@/components/RequireAuth';
import AppLayout from '@/components/AppLayout';
import SplashScreen from '@/components/SplashScreen';
import AuthPage from '@/pages/AuthPage';
import DashboardPage from '@/pages/DashboardPage';
import SimulationsPage from '@/pages/SimulationsPage';
import SimulationRunPage from '@/pages/SimulationRunPage';
import VocabularyPage from '@/pages/VocabularyPage';
import CredentialsPage from '@/pages/CredentialsPage';
import MentorPage from '@/pages/MentorPage';
import ProfilePage from '@/pages/ProfilePage';
import UpgradePage from '@/pages/UpgradePage';

function AuthCallback() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="auth-page">
        <div className="auth-loading-text">Completing sign-in…</div>
      </div>
    );
  }
  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
}

function ProtectedRoutes() {
  return (
    <RequireAuth>
      <ProgressProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/simulations" element={<SimulationsPage />} />
            <Route path="/simulations/:industry" element={<SimulationsPage />} />
            <Route path="/simulation/:id/run" element={<SimulationRunPage />} />
            <Route path="/vocabulary" element={<VocabularyPage />} />
            <Route path="/vocabulary/:industry" element={<VocabularyPage />} />
            <Route path="/credentials" element={<CredentialsPage />} />
            <Route path="/mentor" element={<MentorPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/upgrade" element={<UpgradePage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </ProgressProvider>
    </RequireAuth>
  );
}

function App() {
  const [splashDone, setSplashDone] = useState(false);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route
            path="/*"
            element={
              <>
                {!splashDone && <SplashScreen onDone={() => setSplashDone(true)} />}
                <ProtectedRoutes />
              </>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
