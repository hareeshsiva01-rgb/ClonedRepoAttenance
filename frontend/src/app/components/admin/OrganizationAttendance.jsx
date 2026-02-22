import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Avatar, AvatarFallback } from '@/app/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Calendar, ChevronLeft, ChevronRight, Clock, TrendingDown, AlertCircle, FileText, Download } from 'lucide-react';

export function OrganizationAttendance({ user }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().getDate());

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const todayStats = {
    present: 142,
    late: 8,
    absent: 6,
    onLeave: 8,
    total: 156,
  };

  const lateArrivals = [
    { name: 'John Smith', time: '09:35 AM', avatar: 'JS', department: 'Engineering' },
    { name: 'Mary Wilson', time: '09:40 AM', avatar: 'MW', department: 'Sales' },
    { name: 'Robert Brown', time: '09:45 AM', avatar: 'RB', department: 'Marketing' },
  ];

  const absentees = [
    { name: 'David Lee', avatar: 'DL', department: 'Engineering', days: 1 },
    { name: 'Susan Davis', avatar: 'SD', department: 'Operations', days: 1 },
    { name: 'Tom Harris', avatar: 'TH', department: 'Finance', days: 2 },
  ];

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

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
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1">Organization Attendance</h1>
          <p className="text-muted-foreground">Live monitoring and historical records</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="hidden sm:flex">
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
        </div>
      </div>

      <motion.div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8" variants={itemVariants}>
        {[
          { label: "Present", value: todayStats.present, sub: `${((todayStats.present / todayStats.total) * 100).toFixed(0)}% Rate`, color: "text-emerald-500", bg: "bg-emerald-500/10", border: 'border-emerald-200' },
          { label: "Late", value: todayStats.late, sub: "After 9:15 AM", color: "text-amber-500", bg: "bg-amber-500/10", border: 'border-amber-200' },
          { label: "On Leave", value: todayStats.onLeave, sub: "Approved", color: "text-blue-500", bg: "bg-blue-500/10", border: 'border-blue-200' },
          { label: "Absent", value: todayStats.absent, sub: "Unauthorized", color: "text-rose-500", bg: "bg-rose-500/10", border: 'border-rose-200' },
          { label: "Total", value: todayStats.total, sub: "Employees", color: "text-slate-500", bg: "bg-slate-500/10", border: 'border-slate-200' },
        ].map((stat, i) => (
          <Card key={i} className={`border ${stat.border} shadow-sm hover:shadow-md transition-all ${i === 4 ? 'col-span-2 md:col-span-1' : ''}`}>
            <CardContent className="p-4 flex flex-col items-center text-center justify-center h-full">
              <p className="text-xs uppercase font-bold text-muted-foreground mb-1 tracking-wider">{stat.label}</p>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
              <Badge variant="outline" className={`mt-2 text-xs font-normal border-0 bg-secondary/50`}>{stat.sub}</Badge>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      <Tabs defaultValue="calendar" className="w-full">
        <TabsList className="mb-6 bg-secondary/50 p-1">
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="late">Late Arrivals ({lateArrivals.length})</TabsTrigger>
          <TabsTrigger value="absent">Absentees ({absentees.length})</TabsTrigger>
        </TabsList>

        <AnimatePresence mode="wait">
          <TabsContent value="calendar" className="mt-0">
            <motion.div variants={itemVariants} className="grid lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-2 border border-border/50 shadow-lg">
                <CardHeader className="border-b border-border/50 pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-primary" />
                      <CardTitle className="text-lg">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</CardTitle>
                    </div>
                    <div className="flex items-center bg-secondary rounded-lg p-1">
                      <Button variant="ghost" size="icon" onClick={previousMonth} className="h-8 w-8 hover:bg-background rounded-md"><ChevronLeft className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={nextMonth} className="h-8 w-8 hover:bg-background rounded-md"><ChevronRight className="w-4 h-4" /></Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-7 mb-4">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className="text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {day}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-3">
                    {Array.from({ length: firstDayOfMonth }).map((_, index) => (
                      <div key={`empty-${index}`} className="aspect-square" />
                    ))}

                    {Array.from({ length: daysInMonth }).map((_, index) => {
                      const day = index + 1;
                      const isToday = day === new Date().getDate() &&
                        currentDate.getMonth() === new Date().getMonth() &&
                        currentDate.getFullYear() === new Date().getFullYear();
                      const attendance = Math.floor(Math.random() * 15) + 85;

                      return (
                        <motion.button
                          layout
                          key={day}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedDate(day)}
                          className={`
                          aspect-square rounded-xl p-1 flex flex-col items-center justify-center relative overflow-hidden transition-all
                          border 
                          ${isToday ? 'border-primary bg-primary/5 ring-2 ring-primary/20' : 'border-transparent bg-secondary/30 hover:bg-secondary hover:border-border'}
                          ${selectedDate === day ? 'ring-2 ring-primary ring-offset-2' : ''}
                        `}
                        >
                          <span className={`text-sm font-semibold z-10 ${isToday ? 'text-primary' : 'text-foreground'}`}>{day}</span>
                          <div className={`mt-1 h-1.5 w-1.5 rounded-full ${attendance >= 95 ? 'bg-emerald-500' : attendance >= 85 ? 'bg-amber-500' : 'bg-rose-500'}`}></div>
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="mt-8 flex items-center justify-center gap-6 pt-6 border-t border-border/50">
                    {[
                      { label: "Excellent (95%+)", color: "bg-emerald-500" },
                      { label: "Good (85-94%)", color: "bg-amber-500" },
                      { label: "Needs Attention (<85%)", color: "bg-rose-500" },
                    ].map((legend, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className={`w-2.5 h-2.5 rounded-full ${legend.color}`}></div>
                        <span className="text-xs text-muted-foreground">{legend.label}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <AnimatePresence mode="wait">
                {selectedDate && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="h-full"
                  >
                    <Card className="h-full border border-border/50 shadow-lg bg-card/50 backdrop-blur-sm">
                      <CardHeader className="border-b border-border/50 pb-4">
                        <CardTitle className="text-lg">Daily Insights</CardTitle>
                        <p className="text-sm text-muted-foreground">{monthNames[currentDate.getMonth()]} {selectedDate}, {currentDate.getFullYear()}</p>
                      </CardHeader>
                      <CardContent className="p-6 space-y-6">
                        <div className="space-y-4">
                          <h4 className="text-sm font-semibold text-foreground uppercase tracking-wide opacity-80">Overview</h4>
                          <div className="space-y-3">
                            {[
                              { label: "Present", count: 145, pct: 93, color: "bg-emerald-500", text: "text-emerald-600" },
                              { label: "Late", count: 5, pct: 3, color: "bg-amber-500", text: "text-amber-600" },
                              { label: "Absent", count: 6, pct: 4, color: "bg-rose-500", text: "text-rose-600" },
                            ].map((stat, i) => (
                              <div key={i}>
                                <div className="flex justify-between text-sm mb-1">
                                  <span className="text-muted-foreground">{stat.label}</span>
                                  <span className={`font-bold ${stat.text}`}>{stat.count} ({stat.pct}%)</span>
                                </div>
                                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                  <div className={`h-full ${stat.color} rounded-full`} style={{ width: `${stat.pct}%` }}></div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-border/50">
                          <h4 className="text-sm font-semibold text-foreground uppercase tracking-wide opacity-80">Exceptions</h4>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-rose-50 dark:bg-rose-900/10 rounded-xl border border-rose-100 dark:border-rose-900/30">
                              <div className="flex items-center gap-3">
                                <Avatar className="w-8 h-8 border border-rose-200">
                                  <AvatarFallback className="text-xs bg-rose-100 text-rose-700">DL</AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="text-sm font-semibold text-foreground">David Lee</p>
                                  <p className="text-[10px] text-muted-foreground">Engineering</p>
                                </div>
                              </div>
                              <Badge variant="outline" className="text-[10px] bg-white dark:bg-transparent border-rose-200 text-rose-700">Absent</Badge>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-100 dark:border-amber-900/30">
                              <div className="flex items-center gap-3">
                                <Avatar className="w-8 h-8 border border-amber-200">
                                  <AvatarFallback className="text-xs bg-amber-100 text-amber-700">JS</AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="text-sm font-semibold text-foreground">John Smith</p>
                                  <p className="text-[10px] text-muted-foreground">Sales</p>
                                </div>
                              </div>
                              <Badge variant="outline" className="text-[10px] bg-white dark:bg-transparent border-amber-200 text-amber-700">Late (9:35 AM)</Badge>
                            </div>
                          </div>
                        </div>

                        <Button className="w-full mt-2" variant="outline">
                          <FileText className="w-4 h-4 mr-2" /> View Full Report
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </TabsContent>

          <TabsContent value="late" className="mt-0">
            <motion.div variants={itemVariants}>
              <Card className="border border-border/50 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="bg-amber-500/10 p-2 rounded-lg">
                      <Clock className="w-5 h-5 text-amber-600" />
                    </div>
                    Late Arrivals Today
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {lateArrivals.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <Clock className="w-12 h-12 mx-auto mb-3 opacity-20" />
                      <p className="text-sm">No late arrivals today</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {lateArrivals.map((employee) => (
                        <div key={employee.name} className="flex items-center justify-between p-4 bg-amber-50/50 dark:bg-amber-950/10 border border-amber-100 dark:border-amber-900/30 rounded-xl hover:bg-amber-100/50 transition-colors">
                          <div className="flex items-center space-x-4">
                            <Avatar className="w-10 h-10 border border-amber-200">
                              <AvatarFallback className="bg-amber-100 text-amber-700 font-bold">
                                {employee.avatar}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-semibold text-foreground">{employee.name}</p>
                              <p className="text-sm text-muted-foreground">{employee.department}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline" className="bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-200 mb-1">
                              <Clock className="w-3 h-3 mr-1" />
                              Late
                            </Badge>
                            <p className="text-sm font-bold text-foreground">{employee.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="absent" className="mt-0">
            <motion.div variants={itemVariants}>
              <Card className="border border-border/50 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="bg-rose-500/10 p-2 rounded-lg">
                      <AlertCircle className="w-5 h-5 text-rose-600" />
                    </div>
                    Absent Employees
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {absentees.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
                      <p className="text-sm">No absentees today</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {absentees.map((employee) => (
                        <div key={employee.name} className="flex items-center justify-between p-4 bg-rose-50/50 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-900/30 rounded-xl hover:bg-rose-100/50 transition-colors">
                          <div className="flex items-center space-x-4">
                            <Avatar className="w-10 h-10 border border-rose-200">
                              <AvatarFallback className="bg-rose-100 text-rose-700 font-bold">
                                {employee.avatar}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-semibold text-foreground">{employee.name}</p>
                              <p className="text-sm text-muted-foreground">{employee.department}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline" className="bg-rose-100 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border-rose-200 mb-1">
                              <TrendingDown className="w-3 h-3 mr-1" />
                              Absent
                            </Badge>
                            <p className="text-sm text-foreground">{employee.days} {employee.days === 1 ? 'day' : 'days'}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </AnimatePresence>
      </Tabs >
    </motion.div>
  );
}
