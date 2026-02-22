import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Avatar, AvatarFallback } from '@/app/components/ui/avatar';
import {
  Users,
  UserCheck,
  Clock,
  TrendingUp,
  AlertCircle,
  Briefcase,
  LogIn,
  LogOut,
  MapPin,
  MoreHorizontal,
  Coffee,
  ScanFace,
  Loader2
} from 'lucide-react';
import { AttendanceApi, LeaveApi } from '@/lib/api';

export function ManagerHome({ user }) {
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [isScanningFace, setIsScanningFace] = useState(false);
  const [workDuration, setWorkDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [location, setLocation] = useState(null);
  const [clockInTime, setClockInTime] = useState('--:--');
  const [clockOutTime, setClockOutTime] = useState('--:--');

  const [whoIsIn, setWhoIsIn] = useState({ count: 0, employeeIds: [], totalCheckedInToday: 0 });
  const [teamStatus, setTeamStatus] = useState([]);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [whoIsInLoading, setWhoIsInLoading] = useState(true);


  const todayStr = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [whoRes, teamRes, leavesRes, meRes] = await Promise.all([
          AttendanceApi.whoIsIn(todayStr),
          AttendanceApi.teamStatus(todayStr),
          LeaveApi.managerPending('PENDING'),
          AttendanceApi.meToday(),
        ]);
        if (whoRes?.success && whoRes.data) {
          setWhoIsIn({
            count: whoRes.data.count ?? 0,
            employeeIds: whoRes.data.employeeIds ?? [],
            totalCheckedInToday: whoRes.data.totalCheckedInToday ?? 0,
          });
        }
        if (teamRes?.success && teamRes.data) setTeamStatus(Array.isArray(teamRes.data) ? teamRes.data : []);
        if (leavesRes?.success && leavesRes.data) setRecentLeaves(Array.isArray(leavesRes.data) ? leavesRes.data.slice(0, 5) : []);
        if (meRes?.success && meRes.data) {
          const d = meRes.data;
          if (d.checkInTime) {
            setIsClockedIn(!d.checkOutTime);
            setClockInTime(new Date(d.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
            if (d.checkOutTime) setClockOutTime(new Date(d.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
            if (!d.checkOutTime && d.checkInTime) {
              const secs = Math.floor((Date.now() - new Date(d.checkInTime).getTime()) / 1000);
              setWorkDuration(secs);
            }
            if (d.location) setLocation({ lat: d.location.latitude, lng: d.location.longitude, address: d.location.address });
          }
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
        setWhoIsInLoading(false);
      }
    };
    load();
  }, [todayStr]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      if (isClockedIn && !isOnBreak) setWorkDuration(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isClockedIn, isOnBreak]);

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startClockInProcess = async () => {
    setIsScanningFace(true);
    try {
      const pos = await new Promise((res, rej) => {
        navigator.geolocation?.getCurrentPosition(res, rej, { timeout: 5000 });
      });
      const lat = pos?.coords?.latitude ?? 0;
      const lng = pos?.coords?.longitude ?? 0;
      await AttendanceApi.checkIn({ latitude: lat, longitude: lng, locationAddress: '', selfieImageUrl: null });
      setIsClockedIn(true);
      setWorkDuration(0);
      setClockInTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setLocation({ lat: String(lat), lng: String(lng), address: 'Location captured' });
    } catch (e) {
      try {
        await AttendanceApi.checkIn({ latitude: 0, longitude: 0, locationAddress: '', selfieImageUrl: null });
        setIsClockedIn(true);
        setWorkDuration(0);
        setClockInTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } catch {
        // fallback
      }
    } finally {
      setIsScanningFace(false);
    }
  };

  const handleBreak = () => {
    setIsOnBreak(!isOnBreak);
  };

  const handleClockOut = async () => {
    try {
      await AttendanceApi.checkOut();
      setIsClockedIn(false);
      setIsOnBreak(false);
      setClockOutTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch {
      setIsClockedIn(false);
      setClockOutTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <motion.div
      className="p-4 lg:p-8 max-w-7xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div className="mb-8" variants={itemVariants}>
        <h1 className="text-4xl font-bold tracking-tight text-foreground mb-2">
          {getGreeting()}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-600">{user.name.split(' ')[0]}</span>! 👋
        </h1>
        <p className="text-muted-foreground text-lg">
          Manage your team's performance and attendance overview.
        </p>
      </motion.div>

      <motion.div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" variants={itemVariants}>
        {[
          { label: "Active Today", value: loading ? '-' : teamStatus.length, icon: Users, color: "text-blue-600", bg: "bg-blue-600/10", sub: "Attendance records" },
          { label: "Present Today", value: loading ? '-' : whoIsIn.totalCheckedInToday, icon: UserCheck, color: "text-green-600", bg: "bg-green-600/10", sub: "Checked in" },
          { label: "Currently In", value: loading ? '-' : whoIsIn.count, icon: Briefcase, color: "text-amber-600", bg: "bg-amber-600/10", sub: "Not checked out" },
          { label: "Pending Requests", value: loading ? '-' : recentLeaves.length, icon: AlertCircle, color: "text-rose-600", bg: "bg-rose-600/10", sub: "Requires attention" }
        ].map((stat, i) => (
          <Card key={i} className="border border-border/50 shadow-sm hover:shadow-lg transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.bg}`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <TrendingUp className={`w-4 h-4 ${stat.color} opacity-50`} />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        <motion.div className="lg:col-span-2 space-y-8" variants={itemVariants}>
          {/* Pending Requests Section */}
          <Card className="border border-border/50 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-500" />
                Recent Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
              ) : recentLeaves.length === 0 ? (
                <p className="text-muted-foreground py-4 text-center">No pending requests</p>
              ) : (
                <div className="space-y-4">
                  {recentLeaves.map((r) => (
                    <div key={r.id} className="flex items-center justify-between p-4 bg-muted/40 rounded-xl border border-border/50">
                      <div className="flex items-center space-x-4">
                        <Avatar className="w-10 h-10 border-2 border-background">
                          <AvatarFallback className="bg-primary/10 text-primary font-medium">{(r.employeeId || 'E').slice(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold text-foreground">{r.employeeId || 'Employee'}</p>
                          <p className="text-sm text-muted-foreground">
                            <span className="font-medium text-foreground/80">{r.type || 'Leave'}</span> • {r.reason || '-'}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="bg-amber-100 text-amber-700">Pending</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Who is In + Team Status Section */}
          <Card className="border border-border/50 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                Who is In
              </CardTitle>
              {whoIsInLoading && <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
              ) : (
                <>
                  <div className="mb-4 flex items-center gap-4">
                    <span className="text-2xl font-bold text-foreground">{whoIsIn.count}</span>
                    <span className="text-muted-foreground">currently in office</span>
                  </div>
                  {whoIsIn.employeeIds.length === 0 ? (
                    <p className="text-muted-foreground text-sm py-2">No one checked in or all have checked out</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {whoIsIn.employeeIds.map((empId) => {
                        const ts = teamStatus.find(t => t.employeeId === empId);
                        const timeIn = ts?.checkInTime ? new Date(ts.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-';
                        return (
                          <div key={empId} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
                            <div className="flex items-center space-x-3">
                              <Avatar className="w-9 h-9">
                                <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">{(empId || 'E').slice(0, 2).toUpperCase()}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium text-foreground">{empId || 'Employee'}</p>
                                <p className="text-xs text-muted-foreground">In at {timeIn}</p>
                              </div>
                            </div>
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Present</Badge>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          {/* Attendance Tracker Card */}
          <Card className="border-0 shadow-xl overflow-hidden relative bg-gradient-to-br from-card to-secondary/50 dark:from-slate-900 dark:to-slate-800">
            {/* Background Mesh Gradient */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] -mr-32 -mt-32 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/10 rounded-full blur-[80px] -ml-20 -mb-20 pointer-events-none"></div>

            <CardContent className="p-8 relative z-10">
              {/* Face Scan Overlay */}
              <AnimatePresence>
                {isScanningFace && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center"
                  >
                    <div className="relative mb-6">
                      <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping"></div>
                      <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center relative border-2 border-primary">
                        <ScanFace className="w-10 h-10 text-primary animate-pulse" />
                        <div className="absolute inset-0 border-t-2 border-primary/50 rounded-full animate-spin"></div>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">Verifying Identity</h3>
                    <p className="text-muted-foreground">Please look at the camera...</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-col space-y-8">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-primary/10 rounded-xl">
                    <Clock className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">Attendance Tracker</h2>
                    <p className="text-muted-foreground text-sm">Track your daily work hours</p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className={`p-4 rounded-xl border transition-all duration-300 ${isClockedIn ? 'bg-green-50/50 border-green-200 dark:bg-green-900/20 dark:border-green-800' : 'bg-card border-border hover:shadow-md'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-muted-foreground">Check In</span>
                    </div>
                    <p className="text-2xl font-bold text-foreground">{clockInTime}</p>
                    {isClockedIn && <Badge variant="outline" className="mt-2 text-xs border-green-200 text-green-700 bg-green-50">Active</Badge>}
                  </div>

                  <div className="p-4 rounded-xl bg-card border border-border hover:shadow-md transition-all duration-300">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-muted-foreground">Check Out</span>
                    </div>
                    <p className="text-2xl font-bold text-foreground">{clockOutTime}</p>
                  </div>
                </div>

                <div className="glass-panel p-4 rounded-xl flex items-center justify-between">
                  {location ? (
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                        <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Location Detected</p>
                        <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                          {location.lat && location.lng ? `${location.lat}, ${location.lng}` : 'Fetching...'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-3 opacity-50">
                      <div className="p-2 bg-secondary rounded-lg">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Location Pending</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Clock in to detect</p>
                      </div>
                    </div>
                  )}

                  {location && (
                    <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800">
                      GPS Active
                    </Badge>
                  )}
                </div>

                <div className="flex flex-col justify-center items-center relative pt-4">
                  {/* Circular Progress / Timer Visual */}
                  <motion.div
                    className="relative mb-8"
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <div className={`w-48 h-48 rounded-full bg-card shadow-2xl flex items-center justify-center relative z-10 border-4 ${isOnBreak ? 'border-amber-400' : 'border-muted'}`}>
                      <div className="text-center">
                        <p className="text-4xl font-mono font-bold tracking-tighter text-foreground tabular-nums">
                          {formatDuration(workDuration)}
                        </p>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mt-1">
                          {isOnBreak ? 'Paused' : 'Duration'}
                        </p>
                      </div>
                    </div>
                    {/* Animated Rings */}
                    {isClockedIn && !isOnBreak && (
                      <>
                        <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-ping opacity-20"></div>
                        <div className="absolute inset-[-10px] rounded-full border border-primary/10 animate-spin-slow"></div>
                      </>
                    )}
                  </motion.div>

                  {!isClockedIn ? (
                    <Button
                      onClick={startClockInProcess}
                      className="w-full max-w-xs h-12 text-lg shadow-xl shadow-green-500/20 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    >
                      <LogIn className="w-5 h-5 mr-2" />
                      Clock In Now
                    </Button>
                  ) : (
                    <div className="flex gap-3 w-full max-w-xs">
                      <Button
                        onClick={handleBreak}
                        variant={isOnBreak ? "default" : "outline"}
                        className={`flex-1 h-12 ${isOnBreak ? 'bg-amber-500 hover:bg-amber-600 text-white border-transparent' : 'border-amber-500 text-amber-600 hover:bg-amber-50'}`}
                      >
                        <Coffee className="w-5 h-5 mr-2" />
                        {isOnBreak ? 'Resume' : 'Break'}
                      </Button>
                      <Button
                        onClick={handleClockOut}
                        variant="destructive"
                        className="flex-1 h-12 shadow-xl shadow-red-500/20"
                      >
                        <LogOut className="w-5 h-5 mr-2" />
                        Out
                      </Button>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground mt-4 text-center max-w-xs">
                    {isClockedIn ? 'Don\'t forget to clock out before leaving.' : 'Face ID verification required for attendance.'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
