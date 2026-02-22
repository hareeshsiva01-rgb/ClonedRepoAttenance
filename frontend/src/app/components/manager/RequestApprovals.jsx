import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Avatar, AvatarFallback } from '@/app/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/app/components/ui/dialog';
import { Textarea } from '@/app/components/ui/textarea';
import { Label } from '@/app/components/ui/label';
import {
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Clock,
  Briefcase,
  Fingerprint,
  AlertCircle,
  Calendar,
  ChevronRight,
  FileText,
  Loader2
} from 'lucide-react';
import { LeaveApi, AttendanceApi, AuthApi } from '@/lib/api';
import { useAuth } from '@/app/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

function toRequest(leave) {
  return {
    id: leave.id,
    type: 'leave',
    employee: { name: leave.employeeId || 'Employee', avatar: (leave.employeeId || 'E').slice(0, 2).toUpperCase(), designation: '' },
    details: {
      leaveType: (leave.type || 'CASUAL').replace(/_/g, ' '),
      startDate: leave.startDate,
      endDate: leave.endDate,
      days: leave.days ?? 0,
      reason: leave.reason || '',
    },
    appliedOn: leave.appliedOn || leave.startDate,
    status: (leave.status || 'PENDING').toLowerCase(),
  };
}

function toRegRequest(reg) {
  return {
    id: reg.id,
    type: 'attendance',
    employee: { name: reg.employeeId || 'Employee', avatar: (reg.employeeId || 'E').slice(0, 2).toUpperCase(), designation: '' },
    details: {
      date: reg.date,
      requestType: 'Attendance Regularization',
      reason: reg.reason || '',
    },
    appliedOn: reg.createdAt || reg.date,
    status: (reg.status || 'PENDING').toLowerCase(),
    _isReg: true,
  };
}

function toFaceIdRequest(faceUser) {
  return {
    id: faceUser.id,
    type: 'faceid',
    employee: { name: faceUser.name || 'Employee', avatar: (faceUser.name || 'E').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(), designation: faceUser.designation || '' },
    details: {
      requestType: 'Face ID Registration',
      reason: `Employee ID: ${faceUser.employeeId || '-'}`,
    },
    appliedOn: faceUser.faceIdRequestedAt || new Date().toISOString(),
    status: 'pending',
    _isFaceId: true,
  };
}

export function RequestApprovals({ user }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [action, setAction] = useState(null);
  const [comments, setComments] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [requests, setRequests] = useState([]);

  const loadPending = async () => {
    setIsLoading(true);
    try {
      const [leavesRes, regRes, faceIdRes] = await Promise.all([
        LeaveApi.managerPending('PENDING'),
        AttendanceApi.regularizationRequests('PENDING'),
        AuthApi.listPendingFaceId().catch(() => ({ success: false })),
      ]);
      const leaves = (leavesRes?.success && leavesRes.data) ? leavesRes.data : [];
      const regs = (regRes?.success && regRes.data) ? regRes.data : [];
      const faceIds = (faceIdRes?.success && faceIdRes.data) ? faceIdRes.data : [];
      const combined = [...leaves.map(toRequest), ...regs.map(toRegRequest), ...faceIds.map(toFaceIdRequest)];
      setRequests(combined);
    } catch (e) {
      if (e?.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      toast.error(e?.message || 'Failed to load requests');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPending();
  }, []);


  const handleAction = (requestId, actionType) => {
    const request = requests.find(r => r.id === requestId);
    if (request) {
      setSelectedRequest(request);
      setAction(actionType);
    }
  };

  const confirmAction = async () => {
    if (!selectedRequest || !action) return;
    if (action === 'reject' && !comments.trim() && !selectedRequest._isFaceId) return;
    try {
      if (selectedRequest._isFaceId) {
        if (action === 'approve') await AuthApi.approveFaceId(selectedRequest.id);
        else await AuthApi.rejectFaceId(selectedRequest.id);
        toast.success(action === 'approve' ? 'Face ID approved' : 'Face ID rejected');
      } else if (selectedRequest._isReg) {
        if (action === 'approve') await AttendanceApi.approveRegularization(selectedRequest.id, comments);
        else await AttendanceApi.rejectRegularization(selectedRequest.id, comments);
        toast.success(action === 'approve' ? 'Regularization approved' : 'Regularization rejected');
      } else {
        if (action === 'approve') await LeaveApi.approve(selectedRequest.id, comments);
        else await LeaveApi.reject(selectedRequest.id, comments);
        toast.success(action === 'approve' ? 'Leave approved' : 'Leave rejected');
      }
      await loadPending();
      setSelectedRequest(null);
      setAction(null);
      setComments('');
    } catch (err) {
      if (err?.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      toast.error(err?.message || 'Action failed');
    }
  };


  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getRequestIcon = (type) => {
    switch (type) {
      case 'leave': return <Briefcase className="w-5 h-5 text-blue-600" />;
      case 'attendance': return <Clock className="w-5 h-5 text-purple-600" />;
      case 'faceid': return <Fingerprint className="w-5 h-5 text-emerald-600" />;
      default: return <FileText className="w-5 h-5 text-slate-600" />;
    }
  };

  const RequestCard = ({ request }) => (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group bg-card border border-border/50 hover:border-border rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 mb-4 overflow-hidden relative"
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start space-x-4">
            <div className={`p-2.5 rounded-xl bg-secondary/50 group-hover:scale-110 transition-transform duration-300`}>
              {getRequestIcon(request.type)}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-bold text-foreground">{request.employee.name}</h3>
                <Badge variant="outline" className="text-xs bg-muted/50 font-normal">{request.employee.designation}</Badge>
              </div>
              <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                {request.status === 'approved' ? <CheckCircle className="w-3.5 h-3.5 text-green-500" /> : request.status === 'rejected' ? <XCircle className="w-3.5 h-3.5 text-red-500" /> : <Clock className="w-3.5 h-3.5" />}
                Applied on {formatDate(request.appliedOn)}
              </p>
            </div>
          </div>
          {request.status === 'pending' ? (
            <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200">Reviewing</Badge>
          ) : (
            <Badge className={`${request.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
            </Badge>
          )}
        </div>

        <div className="bg-secondary/20 rounded-lg p-4 mb-4 border border-border/40">
          <div className="flex flex-col sm:flex-row gap-4 mb-3">
            <div className="flex-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold mb-1">Request Type</p>
              <p className="text-sm font-medium text-foreground">
                {request.type === 'leave' ? request.details.leaveType : request.type === 'attendance' ? request.details.requestType : 'Face ID Setup'}
              </p>
            </div>
            {(request.details.startDate || request.details.date) && (
              <div className="flex-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold mb-1">Date(s)</p>
                <div className="flex items-center gap-1.5 text-sm text-foreground">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  {request.details.date ? formatDate(request.details.date) : `${formatDate(request.details.startDate)} - ${formatDate(request.details.endDate)}`}
                  {request.details.days && <span className="text-muted-foreground ml-1">({request.details.days} days)</span>}
                </div>
              </div>
            )}
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold mb-1">Reason</p>
            <p className="text-sm text-foreground italic">"{request.details.reason}"</p>
          </div>
        </div>

        {request.status === 'pending' && (
          <div className="flex gap-3">
            <Button
              variant="ghost"
              className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
              onClick={() => handleAction(request.id, 'reject')}
            >
              Reject
            </Button>
            <Button
              className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-md shadow-green-500/20"
              onClick={() => handleAction(request.id, 'approve')}
            >
              Approve Request
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const leaveRequests = requests.filter(r => r.type === 'leave');
  const attendanceRequests = requests.filter(r => r.type === 'attendance');
  const faceIdRequests = requests.filter(r => r.type === 'faceid');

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
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1">Request Approvals</h1>
          <p className="text-muted-foreground">Review and take action on team requests</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="h-8 px-3 text-sm gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
            {pendingRequests.length} Pending
          </Badge>
        </div>
      </div>

      <motion.div className="grid md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Pending Total", count: pendingRequests.length, icon: AlertCircle, color: "text-amber-500", bg: "bg-amber-500/10" },
          { label: "Leave Requests", count: leaveRequests.filter(r => r.status === 'pending').length, icon: Briefcase, color: "text-blue-500", bg: "bg-blue-500/10" },
          { label: "Attendance Fixes", count: attendanceRequests.filter(r => r.status === 'pending').length, icon: Clock, color: "text-purple-500", bg: "bg-purple-500/10" },
          { label: "Biometric Setup", count: faceIdRequests.filter(r => r.status === 'pending').length, icon: Fingerprint, color: "text-emerald-500", bg: "bg-emerald-500/10" }
        ].map((stat, i) => (
          <Card key={i} className={`border border-border/50 shadow-sm transition-all ${stat.count > 0 ? 'bg-card' : 'bg-background/50 opacity-80'}`}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-foreground">{stat.count}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-6 bg-secondary/50 p-1 w-full max-w-xl grid grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="leave">Leaves</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="faceid">Face ID</TabsTrigger>
        </TabsList>

        <AnimatePresence mode="wait">
          {['all', 'leave', 'attendance', 'faceid'].map((tab) => (
            <TabsContent key={tab} value={tab} className="mt-0">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">Loading...</p>
                </div>
              ) : requests.filter(r => (tab === 'all' && r.status === 'pending') || (r.type === tab && r.status === 'pending')).length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="py-16 text-center border-2 border-dashed border-border rounded-xl bg-card/30"
                >
                  <div className="w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ClipboardCheck className="w-8 h-8 text-muted-foreground/30" />
                  </div>
                  <h3 className="text-lg font-medium text-foreground">All caught up!</h3>
                  <p className="text-muted-foreground">No pending requests in this category.</p>
                </motion.div>
              ) : (
                <div className="space-y-4">
                  {requests
                    .filter(r => (tab === 'all' && r.status === 'pending') || (r.type === tab && r.status === 'pending'))
                    .map(request => (
                      <RequestCard key={request.id} request={request} />
                    ))
                  }
                </div>
              )}
            </TabsContent>
          ))}
        </AnimatePresence>
      </Tabs>

      <Dialog open={!!selectedRequest && !!action} onOpenChange={() => {
        setSelectedRequest(null);
        setAction(null);
        setComments('');
      }}>
        <DialogContent className="sm:max-w-[500px] border-0 shadow-2xl overflow-hidden p-0">
          <div className={`h-2 w-full ${action === 'approve' ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="text-xl flex items-center gap-2">
              {action === 'approve' ? <CheckCircle className="w-5 h-5 text-green-500" /> : <XCircle className="w-5 h-5 text-red-500" />}
              {action === 'approve' ? 'Approve Request' : 'Reject Request'}
            </DialogTitle>
            <DialogDescription>
              This action will notify {selectedRequest?.employee.name} immediately.
            </DialogDescription>
          </DialogHeader>

          <div className="px-6 py-4 space-y-4">
            {selectedRequest && (
              <div className="bg-secondary/30 p-3 rounded-lg flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  <AvatarFallback className="bg-background text-foreground text-xs">{selectedRequest.employee.avatar}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-semibold text-foreground">{selectedRequest.employee.name}</p>
                  <p className="text-xs text-muted-foreground">{selectedRequest.type === 'leave' ? selectedRequest.details.leaveType : selectedRequest.details.requestType}</p>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="comments">Additional Comments {action === 'reject' && <span className="text-red-500">*</span>}</Label>
              <Textarea
                id="comments"
                placeholder={action === 'approve' ? 'Optional note...' : 'Please specify the reason for rejection...'}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={3}
                className="resize-none"
              />
            </div>
          </div>

          <DialogFooter className="p-6 pt-2 bg-secondary/10">
            <Button variant="outline" onClick={() => {
              setSelectedRequest(null);
              setAction(null);
              setComments('');
            }}>
              Cancel
            </Button>
            <Button
              className={action === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
              onClick={confirmAction}
              disabled={action === 'reject' && !comments.trim()}
            >
              {action === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
