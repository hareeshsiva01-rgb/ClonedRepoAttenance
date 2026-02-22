import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Progress } from '@/app/components/ui/progress';
import {
  Clock,
  LogIn,
  LogOut,
  MapPin,
  Calendar,
  Briefcase,
  TrendingUp,
  Fingerprint,
  Check,
  AlertCircle,
  Coffee,
  ScanFace,
  Loader2
} from 'lucide-react';
import { AttendanceApi, LeaveApi } from '@/lib/api';
import { useAuth } from '@/app/context/AuthContext';
import { useNavigate } from 'react-router-dom';

export function UserHome({ user }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [isScanningFace, setIsScanningFace] = useState(false);
  const [workDuration, setWorkDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  // New state for location
  const [location, setLocation] = useState(null);
  const [clockInTime, setClockInTime] = useState('--:--');
  const [clockOutTime, setClockOutTime] = useState('--:--');

  const [showSelfieCapture, setShowSelfieCapture] = useState(false);
  const [selfieStream, setSelfieStream] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [attendancePercentage, setAttendancePercentage] = useState(0);
  const [casualLeave, setCasualLeave] = useState({ used: 0, total: 10 });
  const [sickLeave, setSickLeave] = useState({ used: 0, total: 7 });
  const [privilegeLeave, setPrivilegeLeave] = useState({ used: 0, total: 5 });
  const [totalWorkHours, setTotalWorkHours] = useState('0h');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      if (isClockedIn && !isOnBreak) {
        setWorkDuration(prev => prev + 1);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isClockedIn, isOnBreak]);

  useEffect(() => {
    loadTodayStatus();
    loadHistory();
    loadLeaveBalance();
  }, []);

  const loadLeaveBalance = async () => {
    try {
      const res = await LeaveApi.balance();
      if (res?.success && res.data) {
        const d = res.data;
        setCasualLeave({ used: d.casualUsed ?? 0, total: d.casualTotal ?? 10 });
        setSickLeave({ used: d.sickUsed ?? 0, total: d.sickTotal ?? 7 });
        setPrivilegeLeave({ used: d.privilegeUsed ?? 0, total: d.privilegeTotal ?? 5 });
      }
    } catch (err) {
      console.error('Failed to load leave balance:', err);
    }
  };

  const loadTodayStatus = async () => {
    try {
      setIsLoading(true);
      const res = await AttendanceApi.meToday();
      if (res && res.success && res.data) {
        const data = res.data;
        if (data.checkInTime) {
          setIsClockedIn(true);
          const checkIn = new Date(data.checkInTime);
          setClockInTime(checkIn.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

          if (data.status === 'IN_PROGRESS') {
            setIsClockedIn(true);
            // Sync timer: calculate seconds since check-in
            const now = new Date();
            const elapsed = Math.floor((now.getTime() - checkIn.getTime()) / 1000);
            setWorkDuration(Math.max(0, elapsed));
          } else {
            setIsClockedIn(false);
            if (data.checkOutTime) {
              const checkOut = new Date(data.checkOutTime);
              setClockOutTime(checkOut.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
              setWorkDuration(data.workDurationMinutes ? data.workDurationMinutes * 60 : 0);
            }
          }

          if (data.latitude) {
            setLocation({
              lat: data.latitude.toString(),
              lng: data.longitude?.toString() || '',
              address: data.locationAddress || 'Office'
            });
          }
        }
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      console.error('Failed to load today status:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadHistory = async () => {
    try {
      const res = await AttendanceApi.history();
      if (res && res.success && res.data) {
        const d = res.data;
        setAttendancePercentage(Math.round(d.attendancePercentage || 0));

        // Calculate total hours from all records (simple sum for display)
        const totalMinutes = d.records.reduce((acc, rec) => acc + (rec.workDurationMinutes || 0), 0);
        const hours = Math.floor(totalMinutes / 60);
        setTotalWorkHours(`${hours}h`);

        // We could also store more stats here if needed
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  };

  const formatDuration = (seconds) => {
    const s = seconds || 0;
    const hours = Math.floor(s / 3600);
    const minutes = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const doCheckIn = async (faceImageBase64) => {
    setIsScanningFace(true);
    setErrorMessage(null);
    try {
      if (!faceImageBase64) {
        throw new Error('Face image is required for check-in');
      }

      let latitude = 12.9716; // Default Bangalore
      let longitude = 77.5946;
      let locationAddress = 'Office HQ';

      if (navigator.geolocation) {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
          });
          latitude = position.coords.latitude;
          longitude = position.coords.longitude;
          locationAddress = 'Current Location';
        } catch (e) {
          console.warn('Geolocation failed, hitting default', e);
        }
      }

      const res = await AttendanceApi.checkIn({
        latitude,
        longitude,
        locationAddress,
        faceImageBase64
      });

      if (res && res.success && res.data) {
        setIsClockedIn(true);
        setWorkDuration(0);
        const checkIn = new Date(res.data.checkInTime);
        setClockInTime(checkIn.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        setLocation({
          lat: latitude.toString(),
          lng: longitude.toString(),
          address: locationAddress
        });
        await loadTodayStatus();
        await loadHistory();
      }
    } catch (err) {
      const message = err.message || 'Check-in failed';
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(null), 5000);
    } finally {
      setIsScanningFace(false);
      setShowSelfieCapture(false);
      if (selfieStream) {
        selfieStream.getTracks().forEach(t => t.stop());
        setSelfieStream(null);
      }
    }
  };

  const startClockInProcess = async () => {
    setErrorMessage(null);
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        setSelfieStream(stream);
        setShowSelfieCapture(true);
        setTimeout(() => {
          if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
          }
        }, 100);
      } else {
        await doCheckIn('');
      }
    } catch {
      await doCheckIn('');
    }
  };

  const captureAndCheckIn = () => {
    if (!videoRef.current || !canvasRef.current) {
      setErrorMessage('Camera not ready. Please try again.');
      return;
    }
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx || video.readyState < 2) {
      setErrorMessage('Camera not ready. Please try again.');
      return;
    }
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    const faceImageBase64 = canvas.toDataURL('image/jpeg', 0.8);
    doCheckIn(faceImageBase64);
  };

  const skipSelfieAndCheckIn = () => {
    doCheckIn('');
  };

  const handleClockIn = () => {
    // Legacy function - now handled by startClockInProcess
  };

  const handleBreak = () => {
    setIsOnBreak(!isOnBreak);
  };

  const handleClockOut = async () => {
    try {
      setErrorMessage(null);
      const res = await AttendanceApi.checkOut();
      if (res && res.success && res.data) {
        setIsClockedIn(false);
        setIsOnBreak(false);
        if (res.data.checkOutTime) {
          const checkOut = new Date(res.data.checkOutTime);
          setClockOutTime(checkOut.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        }
        await loadTodayStatus();
        await loadHistory();
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      const message = err.message || 'Check-out failed';
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(null), 5000);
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
      <motion.div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4" variants={itemVariants}>
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground mb-2">
            {getGreeting()}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-600">{user.name.split(' ')[0]}</span>! 👋
          </h1>
          <p className="text-muted-foreground text-lg">
            It's {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          {errorMessage && (
            <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-sm text-red-700 dark:text-red-400">
              {errorMessage}
            </div>
          )}
        </div>
        <div className="hidden md:block">
          <div className="glass-panel px-4 py-2 rounded-full flex items-center space-x-2 bg-white/50 dark:bg-slate-800/50">
            <div className={`w-2 h-2 rounded-full ${isClockedIn ? isOnBreak ? 'bg-amber-500 animate-pulse' : 'bg-green-500 animate-pulse' : 'bg-slate-400'}`}></div>
            <span className="text-sm font-medium">
              {isClockedIn ? isOnBreak ? 'On Break' : 'Currently Working' : 'Not Clocked In'}
            </span>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="mb-8">
        <Card className="border-0 shadow-xl overflow-hidden relative bg-gradient-to-br from-card to-secondary/50 dark:from-slate-900 dark:to-slate-800">
          {/* Background Mesh Gradient */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] -mr-32 -mt-32 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/10 rounded-full blur-[80px] -ml-20 -mb-20 pointer-events-none"></div>

          <CardContent className="p-8 relative z-10">
            {/* Selfie Capture Overlay */}
            <AnimatePresence>
              {showSelfieCapture && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col items-center justify-center p-6"
                >
                  <h3 className="text-xl font-bold text-foreground mb-2">Capture Selfie (Optional)</h3>
                  <p className="text-muted-foreground text-sm mb-4">Look at the camera and click Capture, or skip to clock in without selfie.</p>
                  <div className="relative w-64 h-48 rounded-xl overflow-hidden bg-muted border-2 border-primary/30 mb-4">
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                  </div>
                  <canvas ref={canvasRef} className="hidden" />
                  <div className="flex gap-3">
                    <Button variant="outline" onClick={skipSelfieAndCheckIn}>Skip (no selfie)</Button>
                    <Button className="bg-green-600 hover:bg-green-700" onClick={captureAndCheckIn}>
                      Capture & Clock In
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {/* Loading Overlay */}
            <AnimatePresence>
              {isScanningFace && !showSelfieCapture && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center"
                >
                  <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
                  <h3 className="text-xl font-bold text-foreground mb-2">Processing...</h3>
                  <p className="text-muted-foreground">Please wait...</p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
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
                      {/* Removed LogIn icon */}
                    </div>
                    <p className="text-2xl font-bold text-foreground">{clockInTime}</p>
                    {isClockedIn && <Badge variant="outline" className="mt-2 text-xs border-green-200 text-green-700 bg-green-50">Active</Badge>}
                  </div>

                  <div className="p-4 rounded-xl bg-card border border-border hover:shadow-md transition-all duration-300">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-muted-foreground">Check Out</span>
                      {/* Removed LogOut icon */}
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
              </div>

              <div className="flex flex-col justify-center items-center relative">
                {/* Circular Progress / Timer Visual */}
                <motion.div
                  className="relative mb-8"
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <div className={`w-48 h-48 rounded-full bg-card shadow-2xl flex items-center justify-center relative z-10 border-4 ${isOnBreak ? 'border-amber-400' : 'border-muted'}`}>
                    <div className="text-center">
                      <p className="text-4xl font-mono font-bold tracking-tighter text-foreground tabular-nums">
                        {typeof formatDuration === 'function' ? formatDuration(workDuration) : '00:00:00'}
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

      <motion.div className="grid md:grid-cols-3 gap-6 mb-8" variants={itemVariants}>
        {[
          {
            title: "Attendance Rate",
            value: `${attendancePercentage}%`,
            subtext: "21/22 days present",
            icon: Calendar,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
            gradient: "group-hover:from-blue-500/5 group-hover:to-transparent"
          },
          {
            title: "Leave Balance",
            value: casualLeave.total - casualLeave.used + sickLeave.total - sickLeave.used + privilegeLeave.total - privilegeLeave.used,
            subtext: "Total remaining leaves",
            icon: Briefcase,
            color: "text-green-500",
            bg: "bg-green-500/10",
            gradient: "group-hover:from-green-500/5 group-hover:to-transparent"
          },
          {
            title: "Work Hours",
            value: totalWorkHours,
            subtext: "Total hours this month",
            icon: TrendingUp,
            color: "text-purple-500",
            bg: "bg-purple-500/10",
            gradient: "group-hover:from-purple-500/5 group-hover:to-transparent"
          }
        ].map((stat, i) => (
          <Card key={i} className="border border-border/50 shadow-sm hover:shadow-xl transition-all duration-300 group overflow-hidden relative">
            <div className={`absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-500 ${stat.gradient}`}></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${stat.bg}`}>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-foreground mb-1">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.subtext}</p>
              {stat.title === "Attendance Rate" && <Progress value={attendancePercentage} className="h-1.5 mt-3 bg-muted" />}
            </CardContent>
          </Card>
        ))}
      </motion.div>

      <motion.h3 className="text-lg font-bold text-foreground mb-4" variants={itemVariants}>Leave Breakdown</motion.h3>
      <motion.div className="grid md:grid-cols-3 gap-6" variants={itemVariants}>
        {[
          { label: "Casual Leave", data: casualLeave, color: "bg-blue-500" },
          { label: "Sick Leave", data: sickLeave, color: "bg-rose-500" },
          { label: "Privilege Leave", data: privilegeLeave, color: "bg-amber-500" }
        ].map((leave, i) => (
          <Card key={i} className="border border-border/50 shadow-sm hover:shadow-md transition-all">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="font-semibold text-foreground">{leave.label}</span>
                <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                  {leave.data.total} Total
                </Badge>
              </div>
              <div className="flex items-end justify-between mb-2">
                <div>
                  <span className="text-3xl font-bold text-foreground">{leave.data.total - leave.data.used}</span>
                  <span className="text-xs text-muted-foreground ml-1">remaining</span>
                </div>
                <span className="text-xs font-medium text-muted-foreground">{leave.data.used} used</span>
              </div>
              <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${leave.color}`}
                  style={{ width: `${((leave.data.total - leave.data.used) / leave.data.total) * 100}%` }}
                ></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>
    </motion.div>
  );
}
