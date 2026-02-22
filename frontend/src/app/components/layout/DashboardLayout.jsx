import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback } from '../ui/avatar';
import {
  Building2, LogOut, ChevronDown, Menu, Link as LinkIcon,
  Bell, Check, X, Trash2, Info, CheckCircle2, AlertTriangle, Clock
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../ui/utils';
import { Badge } from '../ui/badge';

// Replaced Popover with simple state-based dropdown to prevent crashes
// if Radix UI dependencies are missing.

export function DashboardLayout({
  user,
  navItems,
  onLogout,
  children
}) {
  const location = useLocation();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Notification State
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const unreadCount = notifications.filter(n => n.unread).length;

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  const getRoleLabel = (role) => {
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  // --- Notification System Logic (Safe Mode) ---
  useEffect(() => {
    const role = user?.role || 'user';
    const now = new Date();
    const subMinutes = (m) => new Date(now.getTime() - m * 60000).toISOString();

    // Mock Data
    const mockData = [
      { id: 101, title: "System Maintenance", message: "Scheduled maintenance tonight at 2 AM.", timestamp: subMinutes(300), unread: false, type: 'info', role: 'all' }
    ];

    // Role specific mocks
    if (role === 'user') {
      mockData.push({ id: 1, title: "Leave Approved", message: "Your leave request is approved.", timestamp: subMinutes(10), unread: true, type: 'success' });
    }

    setNotifications(mockData);

    // Simulation
    const timer = setTimeout(() => {
      const newNotif = {
        id: Date.now(),
        title: "Security Alert",
        message: "New login detected.",
        timestamp: new Date().toISOString(),
        unread: true,
        type: 'warning'
      };
      setNotifications(prev => [newNotif, ...prev]);
    }, 5000);

    return () => clearTimeout(timer);
  }, [user]);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const markAsRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
  };

  // Toggle Notification Dropdown
  const toggleNotifications = () => {
    setIsNotifOpen(!isNotifOpen);
    if (isDropdownOpen) setIsDropdownOpen(false);
  };

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`
            fixed lg:static inset-y-0 left-0 z-50 w-72 bg-sidebar text-sidebar-foreground flex flex-col shadow-2xl transition-transform duration-300 ease-in-out
            ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-sidebar-primary to-amber-600 shadow-lg shadow-sidebar-primary/20">
              <span className="text-sidebar-primary-foreground font-bold text-xl">P</span>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-sidebar-foreground">Presentia</h1>
              <p className="text-xs text-sidebar-foreground/60">Enterprise Edition</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
          <div className="text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider mb-4 px-4 pt-2">
            Menu
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path ||
              (item.path !== '/dashboard' && location.pathname.startsWith(item.path));

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`
                  relative group flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
                  ${isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-md'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                  }
                `}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute left-0 w-1 h-6 bg-sidebar-primary rounded-r-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                  />
                )}
                <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-sidebar-primary' : 'text-sidebar-foreground/50 group-hover:text-sidebar-primary'}`} />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border bg-sidebar-accent/10">
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full flex items-center space-x-3 px-3 py-2 rounded-xl hover:bg-sidebar-accent/50 transition-all border border-transparent hover:border-sidebar-border"
            >
              <Avatar className="w-10 h-10 ring-2 ring-sidebar-border">
                <AvatarFallback className="bg-gradient-to-br from-sidebar-primary to-amber-600 text-sidebar-primary-foreground font-bold">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 text-left min-w-0">
                <p className="text-sm font-medium text-sidebar-foreground truncate">{user.name}</p>
                <p className="text-xs text-sidebar-foreground/50 truncate max-w-[120px]">{getRoleLabel(user.role)}</p>
              </div>
              <ChevronDown className={`w-4 h-4 text-sidebar-foreground/50 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Profile Dropdown */}
            <AnimatePresence>
              {isDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute bottom-full left-0 w-full mb-3 bg-sidebar border border-sidebar-border text-sidebar-foreground rounded-xl shadow-xl z-20 overflow-hidden"
                  >
                    <div className="p-1">
                      <button
                        onClick={onLogout}
                        className="w-full flex cursor-pointer select-none items-center rounded-lg px-2 py-2 text-sm outline-none transition-colors hover:bg-destructive/10 text-destructive hover:text-destructive focus:bg-destructive/10"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign out
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background relative">
        {/* Header */}
        <header className="flex h-16 items-center justify-between px-6 border-b bg-background/50 backdrop-blur-sm sticky top-0 z-30">
          <div className="flex items-center gap-3 lg:hidden">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-amber-600 flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="font-bold text-lg">Presentia</span>
          </div>

          <h2 className="hidden lg:block text-lg font-semibold capitalize text-foreground/80">
            {location.pathname.split('/').filter(Boolean).pop() || 'Dashboard'}
          </h2>

          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <div className="relative">
              <Button variant="ghost" size="icon" onClick={toggleNotifications}>
                <Bell className="w-5 h-5 text-foreground/70" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-background"></span>
                )}
              </Button>

              {/* Custom Notification Dropdown */}
              <AnimatePresence>
                {isNotifOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsNotifOpen(false)} />
                    <motion.div
                      className="absolute right-0 top-full mt-2 w-80 bg-popover border text-popover-foreground shadow-lg rounded-xl z-50 overflow-hidden"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                    >
                      <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/40">
                        <h4 className="font-semibold text-sm">Notifications</h4>
                        {unreadCount > 0 && (
                          <Button variant="ghost" size="sm" onClick={markAllRead} className="h-auto px-2 text-xs">
                            Mark all read
                          </Button>
                        )}
                      </div>
                      <div className="max-h-[300px] overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-8 text-center text-muted-foreground text-sm">No notifications</div>
                        ) : (
                          <div className="divide-y">
                            {notifications.map((notif) => (
                              <div
                                key={notif.id}
                                className={`p-4 hover:bg-muted/50 transition-colors cursor-pointer flex gap-3 ${notif.unread ? 'bg-muted/20' : ''}`}
                                onClick={() => markAsRead(notif.id)}
                              >
                                <div className={`mt-0.5 p-1.5 rounded-full shrink-0 h-fit ${notif.type === 'warning' ? 'bg-red-100 text-red-600' :
                                    notif.type === 'success' ? 'bg-green-100 text-green-600' :
                                      'bg-blue-100 text-blue-600'
                                  }`}>
                                  <Info className="w-3 h-3" />
                                </div>
                                <div className="flex-1 space-y-1">
                                  <div className="flex justify-between">
                                    <p className={`text-sm ${notif.unread ? 'font-semibold' : 'font-medium'}`}>{notif.title}</p>
                                    <span className="text-[10px] text-muted-foreground">{new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                  </div>
                                  <p className="text-xs text-muted-foreground line-clamp-2">{notif.message}</p>
                                </div>
                                {notif.unread && <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <div className="lg:hidden">
              <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(true)}>
                <Menu className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar relative z-0">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
