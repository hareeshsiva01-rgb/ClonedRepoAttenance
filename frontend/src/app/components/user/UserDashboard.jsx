import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/app/components/layout/DashboardLayout';
import { UserHome } from '@/app/components/user/UserHome';
import { AttendanceCalendar } from '@/app/components/user/AttendanceCalendar';
import { LeaveManagement } from '@/app/components/user/LeaveManagement';
import { Settings } from '@/app/components/shared/Settings';
import { FaceRegistration } from '@/app/components/auth/FaceRegistration';
import { LayoutDashboard, Calendar, Briefcase, Settings as SettingsIcon } from 'lucide-react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/app/context/AuthContext';
import { AuthApi } from '@/lib/api';

export function UserDashboard({ user, onLogout }) {
  const [showFaceRegistration, setShowFaceRegistration] = useState(false);
  const { refreshUser } = useAuth();

  useEffect(() => {
    // Check if face needs to be registered
    const checkFaceRegistration = async () => {
      try {
        const res = await AuthApi.me();
        if (res?.success && res.data) {
          const faceRegistered = res.data.faceRegistered || false;
          if (!faceRegistered) {
            setShowFaceRegistration(true);
          }
        }
      } catch {
        // Silent fail
      }
    };
    checkFaceRegistration();
  }, []);

  const handleFaceRegistrationSuccess = async () => {
    await refreshUser();
    setShowFaceRegistration(false);
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/dashboard/attendance', label: 'Attendance', icon: Calendar },
    { path: '/dashboard/leave', label: 'Leave', icon: Briefcase },
    { path: '/dashboard/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <>
      <FaceRegistration open={showFaceRegistration} onSuccess={handleFaceRegistrationSuccess} />
      <DashboardLayout
        user={user}
        navItems={navItems}
        onLogout={onLogout}
      >
        <Routes>
          <Route path="/" element={<UserHome user={user} />} />
          <Route path="attendance" element={<AttendanceCalendar user={user} />} />
          <Route path="leave" element={<LeaveManagement user={user} />} />
          <Route path="settings" element={<Settings user={user} />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </DashboardLayout>
    </>
  );
}
