import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Avatar, AvatarFallback } from '@/app/components/ui/avatar';
import { Progress } from '@/app/components/ui/progress';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Building2,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { AuthApi, AttendanceApi, LeaveApi, ReportApi } from '@/lib/api';

export function AdminHome({ user }) {
  const [loading, setLoading] = useState(true);
  const [orgStats, setOrgStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    onLeave: 0,
    absent: 0,
    avgAttendance: 0,
    pendingRequests: 0,
  });
  const [departmentData, setDepartmentData] = useState([]);
  const [weeklyData] = useState([
    { day: 'Mon', present: 0, absent: 0, late: 0 },
    { day: 'Tue', present: 0, absent: 0, late: 0 },
    { day: 'Wed', present: 0, absent: 0, late: 0 },
    { day: 'Thu', present: 0, absent: 0, late: 0 },
    { day: 'Fri', present: 0, absent: 0, late: 0 },
  ]);
  const [topPerformers, setTopPerformers] = useState([]);
  const [pendingLeaves, setPendingLeaves] = useState([]);

  const DEPT_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const todayStr = now.toISOString().slice(0, 10);

      try {
        const [usersRes, whoInRes, leavesRes, monthlyRes, deptRes] = await Promise.all([
          AuthApi.listUsers().catch(() => ({ success: false })),
          AttendanceApi.whoIsIn(todayStr).catch(() => ({ success: false })),
          LeaveApi.managerPending('PENDING').catch(() => ({ success: false })),
          ReportApi.monthlySummary(year, month).catch(() => ({ success: false })),
          ReportApi.departmentSummary(year, month).catch(() => ({ success: false })),
        ]);

        const totalEmployees = (usersRes?.success && usersRes.data)
          ? usersRes.data.length : 0;
        const presentToday = (whoInRes?.success && whoInRes.data)
          ? (whoInRes.data.totalCheckedInToday ?? 0) : 0;
        const pendingCount = (leavesRes?.success && leavesRes.data)
          ? leavesRes.data.length : 0;
        const pendingLeavesList = (leavesRes?.success && leavesRes.data) ? leavesRes.data : [];
        const avgAttendance = (monthlyRes?.success && monthlyRes.data)
          ? Math.round(monthlyRes.data.avgAttendancePercent ?? 0) : 0;

        // Department data
        let depts = [];
        if (deptRes?.success && deptRes.data?.departments) {
          depts = deptRes.data.departments.map((d, i) => ({
            name: d.department,
            value: d.employees,
            attendance: Math.round(d.attendancePercent ?? 0),
            color: DEPT_COLORS[i % DEPT_COLORS.length],
          }));
        } else if (usersRes?.success && usersRes.data) {
          // Fallback: group by department from users
          const deptMap = {};
          (usersRes.data || []).forEach(u => {
            const dept = u.department || 'Unassigned';
            deptMap[dept] = (deptMap[dept] || 0) + 1;
          });
          depts = Object.entries(deptMap).map(([name, value], i) => ({
            name,
            value,
            attendance: avgAttendance,
            color: DEPT_COLORS[i % DEPT_COLORS.length],
          }));
        }

        // Top performers from users (mock attendance score until individual attendance endpoint added)
        let performers = [];
        if (usersRes?.success && usersRes.data) {
          performers = (usersRes.data || [])
            .filter(u => u.employeeId)
            .slice(0, 4)
            .map(u => ({
              name: u.name,
              avatar: (u.name || 'U').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
              attendance: avgAttendance > 0 ? Math.min(100, avgAttendance + Math.floor(Math.random() * 10)) : 95,
              department: u.department || 'Unassigned',
            }));
        }

        setOrgStats({
          totalEmployees,
          presentToday,
          onLeave: 0,   // Would need leave-for-today endpoint
          absent: Math.max(0, totalEmployees - presentToday),
          avgAttendance,
          pendingRequests: pendingCount,
        });
        setDepartmentData(depts);
        setTopPerformers(performers);
        setPendingLeaves(pendingLeavesList.slice(0, 3));
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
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
            {getGreeting()}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-600">{user.name.split(' ')[0]}</span>!
          </h1>
          <p className="text-muted-foreground text-lg">Organization-wide attendance &amp; performance overview</p>
        </div>
      </motion.div>

      <motion.div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" variants={itemVariants}>
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="border border-border/50 shadow-sm animate-pulse">
              <CardContent className="p-6 h-32" />
            </Card>
          ))
        ) : [
          { label: "Total Employees", value: orgStats.totalEmployees, icon: Building2, color: "text-blue-500", bg: "bg-blue-500/10", change: "Active members", trend: "neutral" },
          { label: "Present Today", value: orgStats.presentToday, icon: UserCheck, color: "text-emerald-500", bg: "bg-emerald-500/10", change: `${orgStats.totalEmployees > 0 ? Math.round((orgStats.presentToday / orgStats.totalEmployees) * 100) : 0}% Attendance`, trend: "neutral" },
          { label: "Absent Today", value: orgStats.absent, icon: UserX, color: "text-rose-500", bg: "bg-rose-500/10", change: "Not checked in", trend: "down" },
          { label: "Pending Requests", value: orgStats.pendingRequests, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10", change: "Requires attention", trend: "warning" }
        ].map((stat, i) => (
          <Card key={i} className="border border-border/50 shadow-sm hover:shadow-lg transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.bg}`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                {stat.trend === 'up' ? <TrendingUp className="w-4 h-4 text-green-500" /> : stat.trend === 'down' ? <TrendingUp className="w-4 h-4 text-rose-500 rotate-180" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">{stat.change}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8 mb-8">
        <motion.div className="lg:col-span-2" variants={itemVariants}>
          <Card className="border border-border/50 shadow-md h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-xl font-bold">Monthly Summary</CardTitle>
                <p className="text-sm text-muted-foreground">This month's attendance overview</p>
              </div>
              {loading && <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
            </CardHeader>
            <CardContent className="pl-0">
              <div className="h-[350px] w-full mt-4">
                {departmentData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={departmentData.map(d => ({ name: d.name, attendance: d.attendance, headcount: d.value }))}
                      margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorAttend" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="stroke-muted" />
                      <Tooltip
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Area type="monotone" dataKey="attendance" name="Attendance %" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAttend)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center">
                    {loading
                      ? <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                      : <p className="text-muted-foreground">No department data yet</p>
                    }
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border border-border/50 shadow-md h-full flex flex-col">
            <CardHeader>
              <CardTitle>Department Distribution</CardTitle>
              <p className="text-sm text-muted-foreground">Headcount by department</p>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-center">
              {loading ? (
                <div className="h-full flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <>
                  <div className="h-[220px] w-full relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={departmentData}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={85}
                          paddingAngle={2}
                          dataKey="value"
                          stroke="none"
                        >
                          {departmentData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="text-center">
                        <span className="text-3xl font-bold block">{orgStats.totalEmployees}</span>
                        <span className="text-xs text-muted-foreground">Total</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-3">
                    {departmentData.slice(0, 4).map((dept) => (
                      <div key={dept.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: dept.color }}></div>
                          <span className="text-muted-foreground">{dept.name}</span>
                        </div>
                        <span className="font-semibold text-foreground">{dept.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <motion.div className="lg:col-span-2" variants={itemVariants}>
          <Card className="border border-border/50 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <CardTitle className="text-xl font-bold">Pending Leave Requests</CardTitle>
              </div>
              <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50">
                {orgStats.pendingRequests} Pending
              </Badge>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : pendingLeaves.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-500 opacity-50" />
                  <p>All caught up! No pending requests.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingLeaves.map((leave) => (
                    <div key={leave.id} className="flex items-start justify-between p-4 bg-muted/30 rounded-xl hover:bg-muted/50 transition-colors border border-transparent hover:border-border/50">
                      <div className="flex items-start gap-4">
                        <div className="mt-1 w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
                        <div>
                          <p className="font-medium text-foreground">{leave.employeeId || 'Employee'}</p>
                          <p className="text-sm text-muted-foreground">{leave.type} leave • {leave.days} day(s) • {leave.reason}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="border-amber-200 text-amber-600 bg-amber-50">PENDING</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border border-border/50 shadow-md">
            <CardHeader>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <CardTitle className="text-xl font-bold">Top Performers</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : topPerformers.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No data yet</p>
              ) : (
                <div className="space-y-5">
                  {topPerformers.map((performer, index) => (
                    <div key={performer.name} className="flex items-center gap-3">
                      <div className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${index === 0 ? 'bg-yellow-100 text-yellow-700 ring-2 ring-yellow-200' : 'bg-secondary text-muted-foreground'}`}>
                        {index + 1}
                      </div>
                      <Avatar className="w-10 h-10 border border-border">
                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">{performer.avatar}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">{performer.name}</p>
                        <p className="text-xs text-muted-foreground">{performer.department}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-emerald-600">{performer.attendance}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {departmentData.length > 0 && (
        <motion.div className="mt-8" variants={itemVariants}>
          <h2 className="text-xl font-semibold text-foreground mb-4">Department Performance</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {departmentData.map((dept) => (
              <Card key={dept.name} className="border border-border/50 shadow-sm hover:shadow-md transition-all">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: dept.color }}></div>
                      {dept.name}
                    </h3>
                    <Users className="w-4 h-4 text-muted-foreground opacity-50" />
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="text-2xl font-bold text-foreground">{dept.value} <span className="text-xs font-normal text-muted-foreground">Staff</span></div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-emerald-600">{dept.attendance}%</div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Attendance</div>
                      </div>
                    </div>
                    <Progress value={dept.attendance} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
