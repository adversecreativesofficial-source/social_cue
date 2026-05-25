import { BrowserRouter, Route, Routes } from 'react-router';
import { AuthProvider } from '@/auth/AuthProvider';
import { RequireAuth } from '@/routes/RequireAuth';
import { RequireAdmin } from '@/routes/RequireAdmin';
import { PageLayout } from '@/components/layout';
import { LoginPage } from '@/pages/LoginPage';
import { FloorPage } from '@/pages/FloorPage';
import { GuestsPage } from '@/pages/GuestsPage';
import { PricingPage } from '@/pages/PricingPage';
import { SessionLogPage } from '@/pages/SessionLogPage';
import { AccountsPage } from '@/pages/AccountsPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { NotFound } from '@/pages/NotFound';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<RequireAuth />}>
            <Route element={<PageLayout />}>
              <Route path="/" element={<FloorPage />} />
              <Route path="/guests" element={<GuestsPage />} />
              <Route path="/session-log" element={<SessionLogPage />} />
              <Route path="/pricing" element={<PricingPage />} />

              <Route element={<RequireAdmin />}>
                <Route path="/accounts" element={<AccountsPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/admin" element={<PlaceholderPage title="Admin" />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

function PlaceholderPage({ title }: { title: string }) {
  return (
    <section>
      <h1>{title}</h1>
      <p>Coming up in a later phase.</p>
    </section>
  );
}
