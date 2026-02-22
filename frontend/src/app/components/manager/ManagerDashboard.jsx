
import { DashboardLayout } from '@/app/components/layout/DashboardLayout';
import { UserHome } from '@/app/components/user/UserHome';
import { AttendanceCalendar } from '@/app/components/user/AttendanceCalendar';
import { LeaveManagement } from '@/app/components/user/LeaveManagement';
import { Settings } from '@/app/components/shared/Settings';
import { ManagerHome } from '@/app/components/manager/ManagerHome';
import { TeamManagement } from '@/app/components/manager/TeamManagement';
import { RequestApprovals } from '@/app/components/manager/RequestApprovals';
import { LayoutDashboard, Calendar, Briefcase, Settings as SettingsIcon, Users, ClipboardCheck } from 'lucide-react';
import { Routes, Route, Navigate } from 'react-router-dom';

export function ManagerDashboard({ user, onLogout }) {
  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/dashboard/team', label: 'My Team', icon: Users },
    { path: '/dashboard/approvals', label: 'Approvals', icon: ClipboardCheck },
    { path: '/dashboard/attendance', label: 'My Attendance', icon: Calendar },
    { path: '/dashboard/leave', label: 'My Leave', icon: Briefcase },
    { path: '/dashboard/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <DashboardLayout
      user={user}
      navItems={navItems}
      onLogout={onLogout}
    >
      <Routes>
        <Route path="/" element={<ManagerHome user={user} />} />
        <Route path="team" element={<TeamManagement user={user} />} />
        <Route path="approvals" element={<RequestApprovals user={user} />} />
        <Route path="attendance" element={<AttendanceCalendar user={user} />} />
        <Route path="leave" element={<LeaveManagement user={user} />} />
        <Route path="settings" element={<Settings user={user} />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </DashboardLayout>
  );
}
