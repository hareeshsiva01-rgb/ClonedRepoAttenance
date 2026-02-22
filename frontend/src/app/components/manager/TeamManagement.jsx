import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Avatar, AvatarFallback } from '@/app/components/ui/avatar';
import { Input } from '@/app/components/ui/input';
import { Progress } from '@/app/components/ui/progress';
import { AttendanceApi } from '@/lib/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog';
import {
  Users,
  Search,
  Filter,
  Calendar,
  TrendingUp,
  Clock,
  Briefcase,
  Printer,
  MoreVertical,
  CheckCircle2,
  XCircle,
  MapPin
} from 'lucide-react';

export function TeamManagement({ user }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [teamStatus, setTeamStatus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewDate, setViewDate] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await AttendanceApi.teamStatus(viewDate);
        if (res?.success && res.data) setTeamStatus(Array.isArray(res.data) ? res.data : []);
        else setTeamStatus([]);
      } catch {
        setTeamStatus([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [viewDate]);

  const employees = teamStatus.map((t) => ({
    id: t.employeeId,
    name: t.employeeId || 'Employee',
    avatar: (t.employeeId || 'E').slice(0, 2).toUpperCase(),
    status: t.currentlyIn ? 'present' : (t.status === 'ABSENT' ? 'absent' : t.checkOutTime ? 'present' : 'present'),
    lastClockIn: t.checkInTime ? new Date(t.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null,
    present: t.checkInTime ? 1 : 0,
    total: 1,
    attendance: t.checkInTime ? 100 : 0,
    leaves: { used: 0, total: 22 },
  }));

  const filteredEmployees = employees.filter(emp =>
    (emp.name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case 'present':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border border-green-200 shadow-sm gap-1"><CheckCircle2 className="w-3 h-3" /> Present</Badge>;
      case 'leave':
        return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-200 border border-amber-200 shadow-sm gap-1"><Briefcase className="w-3 h-3" /> On Leave</Badge>;
      case 'absent':
        return <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-200 border border-rose-200 shadow-sm gap-1"><XCircle className="w-3 h-3" /> Absent</Badge>;
      default:
        return null;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <motion.div
      className="p-4 lg:p-8 max-w-7xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4" variants={itemVariants}>
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1">My Team</h1>
          <p className="text-muted-foreground">Manage and monitor team performance</p>
        </div>
        <div className="flex items-center space-x-3 w-full md:w-auto flex-wrap gap-2">
          <input
            type="date"
            value={viewDate}
            onChange={(e) => setViewDate(e.target.value)}
            className="h-10 px-3 rounded-md border border-input bg-background text-sm"
          />
          <Button onClick={() => window.print()} variant="outline" className="no-print gap-2 hidden md:flex">
            <Printer className="w-4 h-4" />
            Print Report
          </Button>
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search employees..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-background/50 border-border focus:ring-primary h-10"
            />
          </div>
          <Button variant="outline" size="icon" className="h-10 w-10">
            <Filter className="w-4 h-4" />
          </Button>
        </div>
      </motion.div>

      <motion.div className="grid md:grid-cols-4 gap-4 mb-8" variants={itemVariants}>
        {[
          { label: "Total Members", value: employees.length, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
          { label: "Present Today", value: employees.filter(e => e.status === 'present').length, icon: TrendingUp, color: "text-green-500", bg: "bg-green-500/10" },
          { label: "On Leave", value: employees.filter(e => e.status === 'leave').length, icon: Briefcase, color: "text-amber-500", bg: "bg-amber-500/10" },
          { label: "Avg Attendance", value: `${Math.round(employees.reduce((acc, e) => acc + e.attendance, 0) / employees.length)}%`, icon: Calendar, color: "text-purple-500", bg: "bg-purple-500/10" }
        ].map((stat, i) => (
          <Card key={i} className="border border-border/50 shadow-sm hover:shadow-md transition-all">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      <motion.div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" variants={itemVariants}>
        {loading ? (
          <div className="col-span-full flex justify-center py-12 text-muted-foreground">Loading...</div>
        ) : (
        <AnimatePresence>
          {filteredEmployees.map((employee) => (
            <motion.div
              layout
              key={employee.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
            >
              <Card
                className="group border border-border/50 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden relative"
                onClick={() => setSelectedEmployee(employee)}
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center space-x-4">
                      <div className="relative">
                        <Avatar className="w-14 h-14 border-2 border-background shadow-sm">
                          <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                            {employee.avatar}
                          </AvatarFallback>
                        </Avatar>
                        <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-background ${employee.status === 'present' ? 'bg-green-500' : employee.status === 'leave' ? 'bg-amber-500' : 'bg-red-500'}`}></div>
                      </div>
                      <div>
                        <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{employee.name}</h3>
                        <p className="text-sm text-muted-foreground">ID: {employee.id}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-muted-foreground/50">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground font-medium">Monthly Attendance</span>
                        <span className="font-bold text-foreground">{employee.attendance}%</span>
                      </div>
                      <Progress value={employee.attendance} className="h-1.5 bg-secondary" indicatorClassName={employee.attendance >= 90 ? 'bg-green-500' : employee.attendance >= 75 ? 'bg-amber-500' : 'bg-red-500'} />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <div className="bg-secondary/30 rounded-lg p-2 text-center border border-border/50">
                        <p className="text-xs text-muted-foreground">Present</p>
                        <p className="text-lg font-bold text-foreground">{employee.present}/{employee.total}</p>
                      </div>
                      <div className="bg-secondary/30 rounded-lg p-2 text-center border border-border/50">
                        <p className="text-xs text-muted-foreground">Leaves</p>
                        <p className="text-lg font-bold text-foreground">{employee.leaves.used}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-border/50">
                      {getStatusBadge(employee.status)}
                      {employee.status === 'present' && employee.lastClockIn && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {employee.lastClockIn}
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
        )}
      </motion.div>

      <Dialog open={!!selectedEmployee} onOpenChange={() => setSelectedEmployee(null)}>
        <DialogContent className="sm:max-w-[650px] p-0 overflow-hidden border-0 shadow-2xl">
          {selectedEmployee && (
            <>
              <div className="bg-gradient-to-br from-primary/90 to-amber-600/90 p-6 text-primary-foreground relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                <div className="flex items-start gap-5 relative z-10">
                  <Avatar className="w-20 h-20 border-4 border-white/20 shadow-xl">
                    <AvatarFallback className="bg-white text-primary text-2xl font-bold">{selectedEmployee.avatar}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-2xl font-bold">{selectedEmployee.name}</h2>
                        <p className="opacity-90">Employee ID: {selectedEmployee.id}</p>
                      </div>
                      <Badge className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-md">
                        ID: {selectedEmployee.id}
                      </Badge>
                    </div>
                    <div className="flex gap-4 mt-4 text-sm opacity-90">
                      <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> Clock-in: {selectedEmployee.lastClockIn || '-'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-6 bg-background">
                <div className="grid grid-cols-3 gap-4">
                  <Card className="border border-border/50 shadow-sm">
                    <CardContent className="p-4 text-center">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Attendance</p>
                      <p className="text-3xl font-bold text-primary">{selectedEmployee.attendance}%</p>
                    </CardContent>
                  </Card>
                  <Card className="border border-border/50 shadow-sm">
                    <CardContent className="p-4 text-center">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Days Present</p>
                      <p className="text-3xl font-bold text-green-600">{selectedEmployee.present}</p>
                    </CardContent>
                  </Card>
                  <Card className="border border-border/50 shadow-sm">
                    <CardContent className="p-4 text-center">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Leaves Taken</p>
                      <p className="text-3xl font-bold text-amber-600">{selectedEmployee.leaves.used}</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {selectedEmployee.status === 'present' ? (
                    <div className="p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3">
                      <div className="p-2 bg-green-100 dark:bg-green-800 rounded-full text-green-700 dark:text-green-300">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-green-900 dark:text-green-300">Currently Working</p>
                        <p className="text-xs text-green-700 dark:text-green-400">Clocked in at {selectedEmployee.lastClockIn}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl flex items-center gap-3">
                      <div className="p-2 bg-amber-100 dark:bg-amber-800 rounded-full text-amber-700 dark:text-amber-300">
                        <Briefcase className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-amber-900 dark:text-amber-300">On Leave</p>
                        <p className="text-xs text-amber-700 dark:text-amber-400">Approved for today</p>
                      </div>
                    </div>
                  )}

                  <div className="p-4 bg-secondary/30 border border-border/50 rounded-xl flex items-center gap-3">
                    <div className="p-2 bg-background rounded-full text-muted-foreground shadow-sm">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Location</p>
                      <p className="text-xs text-muted-foreground">Headquarters, Floor 4</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => window.print()}>
                    <Printer className="w-4 h-4 mr-2" /> Print Profile
                  </Button>
                  <Button className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground">
                    View Full Profile
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
