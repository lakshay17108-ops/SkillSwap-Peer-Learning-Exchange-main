import { Navigate, Route, Routes } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DiscoverPage from '../pages/DiscoverPage';
import PerfectMatchesPage from '../pages/PerfectMatchesPage';
import MySwapsPage from '../pages/MySwapsPage';
import MyProfilePage from '../pages/MyProfilePage';
import UserProfilePage from '../pages/UserProfilePage';
import AdminPage from '../pages/AdminPage';
import InfoPage from '../pages/InfoPage';
import AppLayout from '../layouts/AppLayout';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminRoute from '../components/AdminRoute';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/info/:topic" element={<InfoPage />} />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/matches" element={<PerfectMatchesPage />} />
        <Route path="/swaps" element={<MySwapsPage />} />
        <Route path="/profile" element={<MyProfilePage />} />
        <Route path="/users/:id" element={<UserProfilePage />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPage />
            </AdminRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
