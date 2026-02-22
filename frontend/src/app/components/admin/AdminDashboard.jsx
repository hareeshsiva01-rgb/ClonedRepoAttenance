
import { DashboardLayout } from '@/app/components/layout/DashboardLayout';
import { Settings } from '@/app/components/shared/Settings';
import { AdminHome } from '@/app/components/admin/AdminHome';
import { EmployeeManagement } from '@/app/components/admin/EmployeeManagement';
import { OrganizationAttendance } from '@/app/components/admin/OrganizationAttendance';
import { SystemSettings } from '@/app/components/admin/SystemSettings';
import { Reports } from '@/app/components/admin/Reports';
import { LayoutDashboard, Users, Calendar, FileText, Settings as SettingsIcon, Cog } from 'lucide-react';
import { Routes, Route, Navigate } from 'react-router-dom';

export function AdminDashboard({ user, onLogout }) {
  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/dashboard/employees', label: 'Employees', icon: Users },
    { path: '/dashboard/attendance', label: 'Attendance', icon: Calendar },
    { path: '/dashboard/reports', label: 'Reports', icon: FileText },
    { path: '/dashboard/system', label: 'System Setup', icon: Cog },
    { path: '/dashboard/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <DashboardLayout
      user={user}
      navItems={navItems}
      onLogout={onLogout}
    >
      <Routes>
        <Route path="/" element={<AdminHome user={user} />} />
        <Route path="employees" element={<EmployeeManagement user={user} />} />
        <Route path="attendance" element={<OrganizationAttendance user={user} />} />
        <Route path="reports" element={<Reports user={user} />} />
        <Route path="system" element={<SystemSettings user={user} />} />
        <Route path="settings" element={<Settings user={user} />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </DashboardLayout>
  );
}
