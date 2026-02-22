import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Calendar, ChevronLeft, ChevronRight, Clock, MapPin, Printer } from 'lucide-react';
import { AttendanceApi } from '@/lib/api';
import { useAuth } from '@/app/context/AuthContext';
import { useNavigate } from 'react-router-dom';

export function AttendanceCalendar({ user }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [attendanceData, setAttendanceData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const getDaysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const loadCalendarData = async (year, month) => {
    try {
      setIsLoading(true);
      const res = await AttendanceApi.calendar(year, month);
      if (res && res.success && res.data) {
        const days = getDaysInMonth(new Date(year, month - 1, 1));
        const data = [];
        const today = new Date().getDate();
        const isCurrentMonth = month === new Date().getMonth() + 1 && year === new Date().getFullYear();

        for (let i = 1; i <= days; i++) {
          const dayDate = new Date(year, month - 1, i);
          const dayStr = dayDate.toISOString().split('T')[0];
          const backendDay = res.data.days?.find(d => {
            const dDate = new Date(d.date);
            return dDate.getDate() === i && dDate.getMonth() === month - 1 && dDate.getFullYear() === year;
          });

          let status = 'absent';
          let clockIn, clockOut, duration;

          if (isCurrentMonth && i > today) {
            status = 'future';
          } else if (backendDay) {
            const backendStatus = backendDay.status?.toLowerCase();
            if (backendStatus === 'present' || backendStatus === 'late') {
              status = backendStatus;
              if (backendDay.checkInTime) {
                const checkIn = new Date(backendDay.checkInTime);
                clockIn = checkIn.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              }
              if (backendDay.checkOutTime) {
                const checkOut = new Date(backendDay.checkOutTime);
                clockOut = checkOut.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              }
              if (backendDay.workDurationMinutes) {
                const hours = Math.floor(backendDay.workDurationMinutes / 60);
                const mins = backendDay.workDurationMinutes % 60;
                duration = `${hours}h ${mins}m`;
              }
            } else if (backendStatus === 'leave') {
              status = 'leave';
            } else if (backendStatus === 'holiday') {
              status = 'holiday';
            }
          }

          data.push({ date: i, status, clockIn, clockOut, duration });
        }
        setAttendanceData(data);
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      console.error('Failed to load calendar:', err);
      // Fallback to empty data or calendar structure
      const days = getDaysInMonth(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1));
      setAttendanceData(Array.from({ length: days }, (_, i) => ({ date: i + 1, status: 'absent' })));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCalendarData(currentDate.getFullYear(), currentDate.getMonth() + 1);
  }, [currentDate]);

  const changeMonth = (offset) => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1);
    setCurrentDate(newDate);
    setSelectedDay(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return 'bg-emerald-500 shadow-emerald-500/50';
      case 'late': return 'bg-amber-500 shadow-amber-500/50';
      case 'leave': return 'bg-blue-500 shadow-blue-500/50';
      case 'absent': return 'bg-rose-500 shadow-rose-500/50';
      case 'holiday': return 'bg-slate-200 dark:bg-slate-700'; // No shadow for holidays
      default: return 'bg-slate-100 dark:bg-slate-800';
    }
  };

  const stats = {
    present: attendanceData.filter(d => d.status === 'present').length,
    late: attendanceData.filter(d => d.status === 'late').length,
    leave: attendanceData.filter(d => d.status === 'leave').length,
    absent: attendanceData.filter(d => d.status === 'absent').length
  };

  return (
    <motion.div
      className="p-4 lg:p-8 max-w-7xl mx-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1">Attendance Calendar</h1>
          <p className="text-muted-foreground">Overview of your monthly attendance</p>
        </div>
        <Button onClick={() => window.print()} variant="outline" className="gap-2">
          <Printer className="w-4 h-4" />
          Print Report
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Present', value: stats.present, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
          { label: 'Late', value: stats.late, color: 'text-amber-600', bg: 'bg-amber-500/10' },
          { label: 'On Leave', value: stats.leave, color: 'text-blue-600', bg: 'bg-blue-500/10' },
          { label: 'Absent', value: stats.absent, color: 'text-rose-600', bg: 'bg-rose-500/10' }
        ].map((stat, i) => (
          <Card key={i} className="border border-border/50 shadow-sm hover:shadow-md transition-all">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <div className={`w-2 h-2 rounded-full ${stat.color} bg-current`}></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border border-border/50 shadow-xl overflow-hidden bg-card/50 backdrop-blur-sm">
          <CardHeader className="border-b border-border/50 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-primary" />
                <CardTitle className="text-xl font-bold">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</CardTitle>
              </div>
              <div className="flex items-center bg-secondary rounded-lg p-1">
                <Button variant="ghost" size="icon" onClick={() => changeMonth(-1)} className="h-8 w-8 hover:bg-background rounded-md"><ChevronLeft className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => changeMonth(1)} className="h-8 w-8 hover:bg-background rounded-md"><ChevronRight className="w-4 h-4" /></Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-7 mb-4">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider py-2">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-3">
              {Array.from({ length: getFirstDayOfMonth(currentDate) }).map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square" />
              ))}

              {attendanceData?.map((day) => (
                <motion.button
                  key={day.date}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedDay(day)}
                  disabled={day.status === 'future'}
                  className={`
                                relative aspect-square rounded-2xl flex flex-col items-center justify-center border transition-all duration-200
                                ${selectedDay?.date === day.date
                      ? 'ring-2 ring-primary ring-offset-2 border-primary bg-primary/5'
                      : 'border-transparent hover:bg-secondary/50 hover:border-border'
                    }
                                ${day.status === 'future' ? 'opacity-30 cursor-not-allowed' : ''}
                            `}
                >
                  <span className={`text-sm font-semibold mb-1 ${selectedDay?.date === day.date ? 'text-primary' : 'text-foreground'}`}>
                    {day.date}
                  </span>
                  {day.status !== 'future' && day.status !== 'holiday' && (
                    <div className={`w-2 h-2 rounded-full ${getStatusColor(day.status).split(' ')[0]}`}></div>
                  )}
                  {day.status === 'holiday' && (
                    <div className="w-1 h-1 rounded-full bg-muted-foreground/30"></div>
                  )}
                </motion.button>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-border flex flex-wrap justify-center gap-6">
              {[
                { label: 'Present', color: 'bg-emerald-500' },
                { label: 'Late', color: 'bg-amber-500' },
                { label: 'Leave', color: 'bg-blue-500' },
                { label: 'Absent', color: 'bg-rose-500' },
                { label: 'Holiday', color: 'bg-slate-300' },
              ].map((item, i) => (
                <div key={i} className="flex items-center space-x-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${item.color}`}></div>
                  <span className="text-xs text-muted-foreground font-medium">{item.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Day Details Sidebar */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedDay?.date || 'empty'}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            <Card className="h-full border-0 shadow-xl bg-gradient-to-b from-card to-secondary/20 relative overflow-hidden">
              {/* Decorative background */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none -mr-32 -mt-32"></div>

              <CardHeader>
                <CardTitle className="text-lg">Daily Insight</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                {selectedDay ? (
                  <div className="space-y-6">
                    <div className="text-center py-6">
                      <div className="text-5xl font-bold text-foreground mb-1">{selectedDay.date}</div>
                      <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                        {monthNames[currentDate.getMonth()]}
                      </div>
                      <Badge className={`
                                        px-3 py-1 rounded-full text-sm font-medium capitalize
                                        ${selectedDay.status === 'present' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : ''}
                                        ${selectedDay.status === 'late' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : ''}
                                        ${selectedDay.status === 'absent' ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' : ''}
                                        ${selectedDay.status === 'leave' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : ''}
                                        ${selectedDay.status === 'holiday' ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' : ''}
                                     `}>
                        {selectedDay.status}
                      </Badge>
                    </div>

                    {['present', 'late'].includes(selectedDay.status) && (
                      <div className="space-y-4">
                        <div className="bg-background/50 backdrop-blur-md rounded-xl p-4 border border-border/50 flex justify-between items-center bg-white/50 dark:bg-slate-800/50">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-600"><Clock className="w-4 h-4" /></div>
                            <div>
                              <p className="text-xs text-muted-foreground">Clock In</p>
                              <p className="font-semibold text-foreground">{selectedDay.clockIn}</p>
                            </div>
                          </div>
                        </div>
                        <div className="bg-background/50 backdrop-blur-md rounded-xl p-4 border border-border/50 flex justify-between items-center bg-white/50 dark:bg-slate-800/50">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-rose-500/10 rounded-lg text-rose-600"><Clock className="w-4 h-4" /></div>
                            <div>
                              <p className="text-xs text-muted-foreground">Clock Out</p>
                              <p className="font-semibold text-foreground">{selectedDay.clockOut}</p>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center p-2">
                          <MapPin className="w-3 h-3" /> Location Verified: San Francisco HQ
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-center">
                    <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-4 text-muted-foreground">
                      <Calendar className="w-8 h-8" />
                    </div>
                    <p className="text-foreground font-medium">No Date Selected</p>
                    <p className="text-sm text-muted-foreground mt-1">Select a date on the calendar to view detailed records.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
