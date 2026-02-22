import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '@/app/context/AuthContext';
import { Login } from '@/app/components/auth/Login';
import { Signup } from '@/app/components/auth/Signup';
import { ForgotPassword } from '@/app/components/auth/ForgotPassword';
import { ResetPassword } from '@/app/components/auth/ResetPassword';
import { UserDashboard } from '@/app/components/user/UserDashboard';
import { ManagerDashboard } from '@/app/components/manager/ManagerDashboard';
import { AdminDashboard } from '@/app/components/admin/AdminDashboard';
import { LandingPage } from '@/app/components/landing/LandingPage';


function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}


function RedirectIfAuthenticated({ children }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function DashboardRouter() {
  const { user, logout } = useAuth();

  if (!user) return null;

  if (user.role === 'admin') {
    return <AdminDashboard user={user} onLogout={logout} />;
  }

  if (user.role === 'manager') {
    return <ManagerDashboard user={user} onLogout={logout} />;
  }

  return <UserDashboard user={user} onLogout={logout} />;
}



function AppContent() {
  const location = useLocation();

  return (
    <Routes>
      <Route path="/login" element={
        <RedirectIfAuthenticated>
          <Login />
        </RedirectIfAuthenticated>
      } />
      <Route path="/signup" element={
        <RedirectIfAuthenticated>
          <Signup />
        </RedirectIfAuthenticated>
      } />
      <Route path="/forgot-password" element={
        <RedirectIfAuthenticated>
          <ForgotPassword />
        </RedirectIfAuthenticated>
      } />
      <Route path="/reset-password" element={
        <RedirectIfAuthenticated>
          <ResetPassword />
        </RedirectIfAuthenticated>
      } />

      <Route path="/dashboard/*" element={
        <RequireAuth>
          <DashboardRouter />
        </RequireAuth>
      } />

      <Route path="/" element={<LandingPage />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
        <Toaster position="bottom-right" richColors />
      </BrowserRouter>
    </AuthProvider>
  );
}
