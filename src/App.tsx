import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { MyPlanPage } from './pages/MyPlanPage';
import { OpportunityDetailPage } from './pages/OpportunityDetailPage';
import { PitchPage } from './pages/PitchPage';
import { ProfilePage } from './pages/ProfilePage';
import { TrustPage } from './pages/TrustPage';
import { SubmitOpportunityPage } from './pages/SubmitOpportunityPage';
import { AdminReviewPage } from './pages/AdminReviewPage';
import { useEffect } from 'react';
import { useAppStore } from './store/useAppStore';

export default function App() {
  const loadOpportunities = useAppStore((state) => state.loadOpportunities);
  useEffect(() => { void loadOpportunities(); }, [loadOpportunities]);
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/opportunity/:id" element={<OpportunityDetailPage />} />
          <Route path="/plan" element={<MyPlanPage />} />
          <Route path="/trust" element={<TrustPage />} />
          <Route path="/pitch" element={<PitchPage />} />
          <Route path="/submit" element={<SubmitOpportunityPage />} />
          <Route path="/admin" element={<AdminReviewPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
