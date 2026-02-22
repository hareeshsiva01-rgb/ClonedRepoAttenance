import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Badge } from '@/app/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
import { FileText, Download, Calendar, DollarSign, TrendingUp, Users, Filter, Printer, Loader2 } from 'lucide-react';
import { ReportApi } from '@/lib/api';
import { useAuth } from '@/app/context/AuthContext';
import { useNavigate } from 'react-router-dom';

export function Reports({ user }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [selectedMonth, setSelectedMonth] = useState('January 2026');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [monthlyReport, setMonthlyReport] = useState({
    totalEmployees: 0,
    totalPresent: 0,
    totalAbsent: 0,
    totalLeave: 0,
    avgAttendance: 0,
    totalLOP: 0,
    workingDays: 22,
    totalManHours: 0,
  });
  const [departmentReports, setDepartmentReports] = useState([]);
  const [lopReport, setLopReport] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const parseMonthYear = (monthYearStr) => {
    const parts = monthYearStr.split(' ');
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const month = monthNames.indexOf(parts[0]) + 1;
    const year = parseInt(parts[1]);
    return { year, month };
  };

  useEffect(() => {
    loadReports();
  }, [selectedMonth]);

  const loadReports = async () => {
    try {
      setIsLoading(true);
      const { year, month } = parseMonthYear(selectedMonth);

      const [monthlyRes, deptRes, lopRes] = await Promise.all([
        ReportApi.monthlySummary(year, month).catch(() => ({ success: false })),
        ReportApi.departmentSummary(year, month).catch(() => ({ success: false })),
        ReportApi.lop(year, month).catch(() => ({ success: false })),
      ]);

      if (monthlyRes.success && monthlyRes.data) {
        const d = monthlyRes.data;
        setMonthlyReport({
          totalEmployees: d.totalEmployees ?? 0,
          totalPresent: d.totalPresent ?? d.totalPresentDays ?? 0,
          totalAbsent: d.totalAbsent ?? d.totalAbsentDays ?? 0,
          totalLeave: d.totalLeave ?? d.totalLeaveDays ?? 0,
          avgAttendance: d.avgAttendance ?? d.avgAttendancePercent ?? 0,
          totalLOP: d.totalLOP ?? d.totalLopDays ?? 0,
          workingDays: d.workingDays ?? 22,
          totalManHours: d.totalManHours ?? 0,
        });
      }

      if (deptRes.success && deptRes.data) {
        setDepartmentReports(deptRes.data.departments || deptRes.data || []);
      }

      if (lopRes.success && lopRes.data) {
        setLopReport(lopRes.data.employees || lopRes.data || []);
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      console.error('Failed to load reports:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async (type, format = 'excel') => {
    try {
      const { year, month } = parseMonthYear(selectedMonth);
      if (format === 'pdf') {
        await ReportApi.exportPdf(type, year, month);
      } else {
        await ReportApi.exportExcel(type, year, month);
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      alert(err.message || 'Export failed');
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
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1">Reports & Analytics</h1>
          <p className="text-muted-foreground">Comprehensive insights and downloadables</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-[180px] bg-background">
              <Calendar className="w-4 h-4 mr-2 opacity-50" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="January 2026">January 2026</SelectItem>
              <SelectItem value="December 2025">December 2025</SelectItem>
              <SelectItem value="November 2025">November 2025</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" className="hidden md:flex">
            <Filter className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={() => window.print()} className="hidden md:flex no-print">
            <Printer className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Tabs defaultValue="monthly" className="w-full">
        <TabsList className="mb-8 w-full max-w-2xl grid grid-cols-3 bg-secondary/50 p-1">
          <TabsTrigger value="monthly">Monthly Summary</TabsTrigger>
          <TabsTrigger value="lop">LOP Report</TabsTrigger>
          <TabsTrigger value="department">Department Wise</TabsTrigger>
        </TabsList>

        <AnimatePresence mode="wait">
          <TabsContent value="monthly" className="space-y-6 mt-0">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-2" />
                <p className="text-muted-foreground">Loading monthly report...</p>
              </div>
            ) : (
              <>
                <motion.div variants={itemVariants} className="grid md:grid-cols-3 gap-6">
                  {[
                    { label: "Total Present Days", value: monthlyReport.totalPresent, sub: `${monthlyReport.avgAttendance}% Average`, icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
                    { label: "Total Absent Days", value: monthlyReport.totalAbsent, sub: `Including ${monthlyReport.totalLeave} Leaves`, icon: Users, color: "text-rose-500", bg: "bg-rose-500/10" },
                    { label: "LOP Deductions", value: monthlyReport.totalLOP, sub: "Loss of Pay Days", icon: DollarSign, color: "text-amber-500", bg: "bg-amber-500/10" }
                  ].map((stat, i) => (
                    <Card key={i} className="border border-border/50 shadow-sm hover:shadow-md transition-all">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className={`p-3 rounded-xl ${stat.bg}`}>
                            <stat.icon className={`w-6 h-6 ${stat.color}`} />
                          </div>
                        </div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">{stat.label}</p>
                        <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                        <p className="text-xs text-muted-foreground mt-2">{stat.sub}</p>
                      </CardContent>
                    </Card>
                  ))}
                </motion.div>

                <motion.div variants={itemVariants}>
                  <Card className="border border-border/50 shadow-lg">
                    <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-primary/10 p-2 rounded-lg">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">Monthly Attendance Summary</CardTitle>
                          <p className="text-sm text-muted-foreground">Detailed breakdown for {selectedMonth}</p>
                        </div>
                      </div>
                      <Button onClick={() => handleExport('monthly')} className="bg-primary hover:bg-primary/90 shadow-md">
                        <Download className="w-4 h-4 mr-2" />
                        Export CSV
                      </Button>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="space-y-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {[
                            { label: "Total Employees", value: monthlyReport.totalEmployees, bg: "bg-secondary/30" },
                            { label: "Working Days", value: monthlyReport.workingDays ?? 22, bg: "bg-secondary/30" },
                            { label: "Total Man Hours", value: (monthlyReport.totalManHours ?? 0).toLocaleString(), bg: "bg-secondary/30" },
                            { label: "Avg Attendance", value: `${monthlyReport.avgAttendance}%`, bg: "bg-emerald-500/10", text: "text-emerald-600" }
                          ].map((item, i) => (
                            <div key={i} className={`p-4 rounded-xl border border-transparent hover:border-border/50 transition-colors ${item.bg}`}>
                              <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold mb-1">{item.label}</p>
                              <p className={`text-2xl font-bold ${item.text || 'text-foreground'}`}>{item.value}</p>
                            </div>
                          ))}
                        </div>

                        <div className="p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-xl flex items-start gap-4">
                          <div className="w-1.5 h-full min-h-[40px] bg-blue-500 rounded-full"></div>
                          <div>
                            <p className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-1">
                              Report Context: {selectedMonth}
                            </p>
                            <p className="text-xs text-blue-700 dark:text-blue-400 leading-relaxed">
                              This report encompasses all logged attendance data, including biometric scans, manual corrections, leave requests, and loss of pay computation. Ensure all pending requests are approved before finalizing payroll.
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </>
            )}
          </TabsContent>

          <TabsContent value="lop" className="mt-0">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-2" />
                <p className="text-muted-foreground">Loading LOP report...</p>
              </div>
            ) : (
              <motion.div variants={itemVariants} className="space-y-6">
                <Card className="border border-border/50 shadow-lg">
                  <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-amber-500/10 p-2 rounded-lg">
                        <DollarSign className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Loss of Pay Summary</CardTitle>
                        <p className="text-sm text-muted-foreground">Deductions for {selectedMonth}</p>
                      </div>
                    </div>
                    <Button onClick={() => handleExport('lop', 'pdf')} variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Export PDF
                    </Button>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="p-6 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border-b border-border/50">
                      <div className="grid grid-cols-3 gap-8">
                        <div>
                          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-1">Affected Employees</p>
                          <p className="text-3xl font-bold text-amber-900 dark:text-amber-300">{lopReport.length}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-1">Total LOP Days</p>
                          <p className="text-3xl font-bold text-amber-900 dark:text-amber-300">
                            {lopReport.reduce((acc, emp) => acc + emp.lopDays, 0)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-1">Total Deduction</p>
                          <p className="text-3xl font-bold text-amber-900 dark:text-amber-300">$1,500</p>
                        </div>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-secondary/30">
                            <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground first:rounded-tl-lg last:rounded-tr-lg">Employee</th>
                            <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">ID</th>
                            <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Department</th>
                            <th className="text-center py-4 px-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">LOP Days</th>
                            <th className="text-right py-4 px-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                          {lopReport.map((employee) => (
                            <tr key={employee.employeeId} className="group hover:bg-muted/30 transition-colors">
                              <td className="py-4 px-6">
                                <p className="font-semibold text-foreground">{employee.name}</p>
                              </td>
                              <td className="py-4 px-6">
                                <Badge variant="outline" className="font-mono text-xs font-normal">{employee.employeeId}</Badge>
                              </td>
                              <td className="py-4 px-6">
                                <span className="text-sm text-foreground">{employee.department}</span>
                              </td>
                              <td className="py-4 px-6 text-center">
                                <Badge variant="secondary" className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 hover:bg-amber-200 border-0">
                                  {employee.lopDays} Days
                                </Badge>
                              </td>
                              <td className="py-4 px-6 text-right">
                                <span className="font-bold text-foreground">{employee.amount}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </TabsContent>

          <TabsContent value="department" className="mt-0">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-2" />
                <p className="text-muted-foreground">Loading department report...</p>
              </div>
            ) : (
              <motion.div variants={itemVariants}>
                <Card className="border border-border/50 shadow-lg">
                  <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-purple-500/10 p-2 rounded-lg">
                        <Users className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Department Wise Report</CardTitle>
                        <p className="text-sm text-muted-foreground">Performance metrics by team</p>
                      </div>
                    </div>
                    <Button onClick={() => handleExport('department')} variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Export XLS
                    </Button>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-secondary/30">
                            <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Department</th>
                            <th className="text-center py-4 px-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Headcount</th>
                            <th className="text-center py-4 px-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Attendance %</th>
                            <th className="text-center py-4 px-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">LOP Impact</th>
                            <th className="text-center py-4 px-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Rating</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                          {departmentReports.map((dept) => (
                            <tr key={dept.department} className="group hover:bg-muted/30 transition-colors">
                              <td className="py-4 px-6">
                                <p className="font-semibold text-foreground">{dept.department}</p>
                              </td>
                              <td className="py-4 px-6 text-center">
                                <span className="text-sm font-medium text-muted-foreground">{dept.employees}</span>
                              </td>
                              <td className="py-4 px-6 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  <span className={`font-bold ${dept.attendance >= 90 ? 'text-emerald-600' : dept.attendance >= 80 ? 'text-amber-600' : 'text-rose-600'}`}>
                                    {dept.attendance}%
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-6 text-center">
                                <span className="text-sm text-muted-foreground">{dept.lop} Days</span>
                              </td>
                              <td className="py-4 px-6 text-center">
                                <Badge variant="outline" className={`
                                ${dept.attendance >= 95 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                    dept.attendance >= 90 ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                      dept.attendance >= 85 ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                        'bg-rose-50 text-rose-700 border-rose-200'}
                            `}>
                                  {dept.attendance >= 95 ? 'Excellent' :
                                    dept.attendance >= 90 ? 'Good' :
                                      dept.attendance >= 85 ? 'Fair' :
                                        'Needs Improvement'}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </TabsContent>
        </AnimatePresence>
      </Tabs>
    </motion.div>
  );
}
