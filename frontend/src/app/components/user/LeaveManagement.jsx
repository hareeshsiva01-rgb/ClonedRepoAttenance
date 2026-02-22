import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Textarea } from '@/app/components/ui/textarea';
import { Badge } from '@/app/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/app/components/ui/dialog';
import { Briefcase, Plus, Upload, CheckCircle, Clock, XCircle, Calendar, FileText, ChevronRight, Loader2 } from 'lucide-react';
import { LeaveApi } from '@/lib/api';
import { useAuth } from '@/app/context/AuthContext';
import { useNavigate } from 'react-router-dom';

export function LeaveManagement({ user }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [leaveType, setLeaveType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [document, setDocument] = useState(null);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    loadLeaves('ALL');
  }, []);

  const loadLeaves = async (status) => {
    try {
      setIsLoading(true);
      const res = await LeaveApi.myLeaves(status);
      if (res && res.success && res.data) {
        const mapped = res.data.map(req => ({
          id: req.id,
          type: req.type === 'CASUAL' ? 'Casual' : req.type === 'SICK' ? 'Sick' : 'Privilege',
          startDate: req.startDate,
          endDate: req.endDate,
          days: req.days,
          reason: req.reason,
          status: req.status === 'APPROVED' ? 'Approved' : req.status === 'REJECTED' ? 'Rejected' : 'Pending',
          appliedOn: req.appliedOn ? new Date(req.appliedOn).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        }));
        setLeaveRequests(mapped);
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      console.error('Failed to load leaves:', err);
      setErrorMessage('Failed to load leave requests');
      setTimeout(() => setErrorMessage(null), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setErrorMessage(null);
      const typeUpper = leaveType.toUpperCase();
      const res = await LeaveApi.applyLeave({
        type: typeUpper,
        startDate,
        endDate,
        reason,
      });
      if (res && res.success) {
        setIsDialogOpen(false);
        setLeaveType('');
        setStartDate('');
        setEndDate('');
        setReason('');
        setDocument(null);
        await loadLeaves('ALL');
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      const message = err.message || 'Failed to submit leave request';
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-green-200"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'Pending':
        return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-200 border-amber-200"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'Rejected':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-200 border-red-200"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      default: return null;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const LeaveRequestCard = ({ request }) => (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group relative bg-card hover:bg-secondary/20 border border-border/50 hover:border-border rounded-xl p-5 mb-3 transition-all duration-300 shadow-sm hover:shadow-md overflow-hidden"
    >
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-amber-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              {request.type} Leave
              {getStatusBadge(request.status)}
            </h3>
          </div>
          <div className="flex items-center text-sm text-muted-foreground gap-4">
            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {formatDate(request.startDate)} - {formatDate(request.endDate)}</span>
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Applied: {formatDate(request.appliedOn)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-6 md:min-w-[200px]">
          <div className="text-right">
            <span className="block text-2xl font-bold text-foreground">{request.days}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">{request.days === 1 ? 'Day' : 'Days'}</span>
          </div>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Reason Preview on Hover (optional) */}
      <div className="max-h-0 overflow-hidden group-hover:max-h-20 transition-all duration-500 ease-in-out">
        <p className="mt-4 text-sm text-muted-foreground border-t border-border pt-3">
          <span className="font-medium text-foreground">Reason:</span> {request.reason}
        </p>
      </div>
    </motion.div>
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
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
          <h1 className="text-3xl font-bold text-foreground mb-2">Leave Management</h1>
          <p className="text-muted-foreground">Keep track of your time off and requests</p>
          {errorMessage && (
            <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-sm text-red-700 dark:text-red-400">
              {errorMessage}
            </div>
          )}
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="h-11 px-6 bg-gradient-to-r from-primary to-amber-600 hover:shadow-lg hover:shadow-primary/25 transition-all">
              <Plus className="w-4 h-4 mr-2" />
              New Request
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[550px] overflow-hidden border-0 shadow-2xl">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-amber-600"></div>
            <DialogHeader className="pt-6 px-6">
              <DialogTitle className="text-2xl">Apply for Leave</DialogTitle>
              <DialogDescription>
                Submit your leave request details below.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="leave-type">Leave Type</Label>
                <Select value={leaveType} onValueChange={setLeaveType} required>
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Casual">Casual Leave</SelectItem>
                    <SelectItem value="Sick">Sick Leave</SelectItem>
                    <SelectItem value="Privilege">Privilege Leave</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start-date">Start Date</Label>
                  <Input id="start-date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date</Label>
                  <Input id="end-date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} min={startDate} required className="h-11" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Reason</Label>
                <Textarea id="reason" placeholder="Briefly explain the reason..." value={reason} onChange={(e) => setReason(e.target.value)} rows={3} required className="resize-none" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="document" className="flex items-center justify-between">
                  Supporting Document
                  <span className="text-xs text-muted-foreground font-normal">(Optional)</span>
                </Label>
                <div className="border border-dashed border-input rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-muted/50 transition-colors cursor-pointer relative">
                  <Input id="document" type="file" onChange={(e) => setDocument(e.target.files?.[0] || null)} className="absolute inset-0 opacity-0 cursor-pointer" />
                  <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                  <p className="text-sm font-medium text-foreground">Click to upload or drag and drop</p>
                  <p className="text-xs text-muted-foreground mt-1">PDF, JPG or PNG (max. 5MB)</p>
                </div>
                {document && (
                  <div className="flex items-center text-xs text-green-600 font-medium">
                    <CheckCircle className="w-3 h-3 mr-1" /> {document.name}
                  </div>
                )}
              </div>

              <div className="flex space-x-3 pt-4">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button type="submit" className="flex-1">Submit Request</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {[
          { label: "Casual Leave", total: 10, used: 2, color: "text-blue-500", bg: "bg-blue-500/10" },
          { label: "Sick Leave", total: 7, used: 1, color: "text-rose-500", bg: "bg-rose-500/10" },
          { label: "Privilege Leave", total: 5, used: 0, color: "text-amber-500", bg: "bg-amber-500/10" }
        ].map((leave, i) => (
          <Card key={i} className="border border-border/50 shadow-sm overflow-hidden relative group">
            {/* Decorative circle */}
            <div className={`absolute top-0 right-0 w-24 h-24 rounded-full ${leave.bg} blur-2xl -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-500`}></div>

            <CardContent className="p-6 relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2 rounded-lg ${leave.bg}`}>
                  <Briefcase className={`w-5 h-5 ${leave.color}`} />
                </div>
                <Badge variant="outline" className="font-mono bg-background text-foreground border-border">{leave.total} Total</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-bold text-foreground">{leave.total - leave.used}</p>
                <p className="text-sm text-muted-foreground">Available {leave.label}</p>
              </div>
              <div className="w-full bg-secondary h-1.5 rounded-full mt-4 overflow-hidden">
                <div className={`h-full ${leave.color.replace('text-', 'bg-')}`} style={{ width: `${((leave.total - leave.used) / leave.total) * 100}%` }}></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground">Request History</h2>
          <div className="flex space-x-2">
            {/* Filters could go here */}
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(val) => { setActiveTab(val); loadLeaves(val === 'all' ? 'ALL' : val.toUpperCase()); }} className="w-full">
          <TabsList className="mb-6 bg-secondary/50 p-1">
            <TabsTrigger value="all" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">All</TabsTrigger>
            <TabsTrigger value="pending" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Pending</TabsTrigger>
            <TabsTrigger value="approved" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Approved</TabsTrigger>
            <TabsTrigger value="rejected" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Rejected</TabsTrigger>
          </TabsList>

          <AnimatePresence mode="sync">
            {['all', 'pending', 'approved', 'rejected'].map((tabValue) => (
              <TabsContent key={tabValue} value={tabValue} className="mt-0">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">Loading...</p>
                  </div>
                ) : leaveRequests.filter(r => tabValue === 'all' || r.status.toLowerCase() === tabValue).length === 0 ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-border rounded-xl bg-card/50">
                    <FileText className="w-12 h-12 text-muted-foreground/30 mb-4" />
                    <h3 className="text-lg font-medium text-foreground">No requests found</h3>
                    <p className="text-muted-foreground">There are no {tabValue !== 'all' ? tabValue : ''} leave requests to display.</p>
                  </motion.div>
                ) : (
                  <div className="space-y-1">
                    {leaveRequests
                      .filter(r => tabValue === 'all' || r.status.toLowerCase() === tabValue)
                      .map(request => (
                        <LeaveRequestCard key={request.id} request={request} />
                      ))
                    }
                  </div>
                )}
              </TabsContent>
            ))}
          </AnimatePresence>
        </Tabs>
      </div>
    </motion.div>
  );
}
