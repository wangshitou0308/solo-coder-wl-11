import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import MainLayout from '@/components/layout/MainLayout';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import MembersPage from '@/pages/MembersPage';
import MemberDetailPage from '@/pages/MemberDetailPage';
import MembershipCardsPage from '@/pages/MembershipCardsPage';
import CheckInPage from '@/pages/CheckInPage';
import PTSchedulePage from '@/pages/PTSchedulePage';
import PTBookPage from '@/pages/PTBookPage';
import GroupClassesPage from '@/pages/GroupClassesPage';
import BodyTestPage from '@/pages/BodyTestPage';
import NotificationsPage from '@/pages/NotificationsPage';
import FinancePage from '@/pages/FinancePage';
import InventoryPage from '@/pages/InventoryPage';
import SettingsPage from '@/pages/SettingsPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/members" element={<MembersPage />} />
          <Route path="/members/:id" element={<MemberDetailPage />} />
          <Route path="/membership-cards" element={<MembershipCardsPage />} />
          <Route path="/check-in" element={<CheckInPage />} />
          <Route path="/trainers" element={<PTSchedulePage />} />
          <Route path="/pt-book" element={<PTBookPage />} />
          <Route path="/pt-schedule" element={<PTSchedulePage />} />
          <Route path="/group-classes" element={<GroupClassesPage />} />
          <Route path="/body-test/:memberId" element={<BodyTestPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/finance" element={<FinancePage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
