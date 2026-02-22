import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Switch } from '@/app/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/app/components/ui/avatar';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Badge } from '@/app/components/ui/badge';
import {
  UserCircle, Mail, Phone, Lock, Bell, Fingerprint,
  Shield, Camera, Check, X, Clock, ScanFace,
  Globe, Moon, Sun, Laptop, Smartphone, Settings as SettingsIcon,
  MapPin
} from 'lucide-react';
import { AuthApi } from '@/lib/api';
import { useAuth } from '@/app/context/AuthContext';
import { toast } from 'sonner';


export function Settings({ user }) {
  const { refreshUser } = useAuth();
  // Navigation State
  const [activeTab, setActiveTab] = useState("profile");

  // Notifications State
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);

  // Theme State
  const [theme, setTheme] = useState('light');

  // --- Profile State ---
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    designation: user?.designation || '',
    department: user?.department || '',
    language: 'english',
    timezone: 'pst',
    avatar: null
  });

  // Password Change State
  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [passwordError, setPasswordError] = useState('');

  // --- Face ID & Security State ---
  // valid states: 'idle', 'requested', 'approved_waiting', 'otp_ready', 'face_scan', 'verification_pending', 'complete'
  const [faceIdState, setFaceIdState] = useState('idle');
  const [otpTimer, setOtpTimer] = useState(5);
  const [otpInput, setOtpInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  // Location State
  const [locationRequest, setLocationRequest] = useState(null);
  const [newLocation, setNewLocation] = useState('');
  const [locationReason, setLocationReason] = useState('');

  // --- Notification System State ---
  // (Removed: moved to Global Dashboard Layout)


  // Toast / Feedback State
  const [toast, setToast] = useState(null); // { message, type: 'success' | 'error' }

  // --- Effects ---

  // Load profile from API on mount
  useEffect(() => {
    const load = async () => {
      setProfileLoading(true);
      try {
        const res = await AuthApi.me();
        if (res?.success && res.data) {
          const d = res.data;
          setProfile(prev => ({
            ...prev,
            name: d.name || '',
            email: d.email || '',
            phone: d.phone || '',
            designation: d.designation || '',
            department: d.department || '',
            avatar: null,
          }));
        }
      } catch {
        if (user) setProfile(prev => ({ ...prev, name: user.name, email: user.email }));
      } finally {
        setProfileLoading(false);
      }
    };
    load();
  }, [user?.id]);

  // Load Initial States
  useEffect(() => {
    const storedFaceReq = localStorage.getItem('faceIdWorkflow');
    if (storedFaceReq) {
      const req = JSON.parse(storedFaceReq);
      setFaceIdState(req.state || 'idle');
    }

    const storedLocReq = localStorage.getItem('locationRequest');
    if (storedLocReq) {
      setLocationRequest(JSON.parse(storedLocReq));
    }
  }, []);

  // Timer Logic for 'approved_waiting'
  useEffect(() => {
    let interval;
    if (faceIdState === 'approved_waiting') {
      interval = setInterval(() => {
        setOtpTimer((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            updateFaceIdState('otp_ready');
            showToast("OTP Sent to your verified device", "success");
            return 5;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [faceIdState]);

  // Scan Logic
  useEffect(() => {
    let interval;
    if (isScanning) {
      interval = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsScanning(false);
            updateFaceIdState('verification_pending');
            showToast("Face Scan Complete. Sent for verification.", "success");
            return 100;
          }
          return prev + 2; // quick scan
        });
      }, 50);
    } else {
      setScanProgress(0);
    }
    return () => clearInterval(interval);
  }, [isScanning]);

  // Toast Timer
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Auto-Approve Face ID Requests (Demo Logic)
  useEffect(() => {
    if (faceIdState === 'requested') {
      const timer = setTimeout(() => {
        updateFaceIdState('approved_waiting');
        setToast({ message: "Admin approved request. Preparing OTP...", type: "success" });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [faceIdState]);

  // Auto-Approve Location Requests (Demo Logic)
  useEffect(() => {
    if (locationRequest?.status === 'pending') {
      const timer = setTimeout(() => {
        const approvedReq = { ...locationRequest, status: 'approved' };
        localStorage.setItem('locationRequest', JSON.stringify(approvedReq));
        setLocationRequest(approvedReq);

        // Update local profile mock
        setProfile(prev => ({ ...prev, location: locationRequest.newLocation }));

        setToast({ message: "Location request approved by Admin!", type: "success" });
      }, 3000); // Reduced to 3s
      return () => clearTimeout(timer);
    }
  }, [locationRequest]);

  // Auto-Reset Face ID from 'verification_pending' to 'idle'
  useEffect(() => {
    if (faceIdState === 'verification_pending') {
      const timer = setTimeout(() => {
        updateFaceIdState('idle');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [faceIdState]);

  // Auto-Reset Location from 'approved'
  useEffect(() => {
    if (locationRequest?.status === 'approved') {
      const timer = setTimeout(() => {
        localStorage.removeItem('locationRequest');
        setLocationRequest(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [locationRequest]);

  // --- Notification Simulation (Removed) ---


  // --- Helpers ---

  const getMockNotifications = (role) => {
    const now = new Date();
    const subMinutes = (m) => new Date(now.getTime() - m * 60000).toISOString();

    const common = [
      { id: 101, title: "System Maintenance", message: "Scheduled maintenance tonight at 2 AM.", timestamp: subMinutes(300), unread: false, type: 'info' }
    ];

    const specific = {
      user: [
        { id: 1, title: "Leave Approved", message: "Your leave request for Jan 31 is approved.", timestamp: subMinutes(10), unread: true, type: 'success' },
        { id: 2, title: "Attendance Marked", message: "You clocked in successfully at 09:00 AM.", timestamp: subMinutes(120), unread: false, type: 'clock' },
      ],
      manager: [
        { id: 3, title: "Team Summary", message: "Daily attendance report is ready for review.", timestamp: subMinutes(60), unread: true, type: 'file' },
        { id: 4, title: "Leave Request", message: "Sarah requested sick leave for tomorrow.", timestamp: subMinutes(180), unread: true, type: 'alert' },
      ],
      admin: [
        { id: 5, title: "New Registration", message: "New employee profile created: John Doe.", timestamp: subMinutes(5), unread: true, type: 'user' },
        { id: 6, title: "Anomaly Detected", message: "Unusual login pattern detected for Emp #402.", timestamp: subMinutes(400), unread: false, type: 'warning' },
      ]
    };

    // return mock data for role, falling back to 'user' if undefined role logic
    // We treat 'admin' 'manager' 'user' strictly
    let roleData = specific[role] || specific['user'];
    if (role === 'admin' || role === 'super_admin') roleData = specific['admin'];

    return [...roleData, ...common];
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const updateFaceIdState = (newState) => {
    const currentState = localStorage.getItem('faceIdWorkflow');
    const workflow = currentState ? JSON.parse(currentState) : {};

    const updatedWorkflow = {
      ...workflow,
      state: newState,
      lastUpdated: new Date().toISOString()
    };

    localStorage.setItem('faceIdWorkflow', JSON.stringify(updatedWorkflow));
    setFaceIdState(newState);
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  // --- Handlers ---

  const handleProfileSave = async () => {
    try {
      await AuthApi.updateProfile({
        name: profile.name,
        phone: profile.phone,
        department: profile.department,
        designation: profile.designation,
        language: profile.language,
        timezone: profile.timezone,
      });
      await refreshUser();
      setIsEditingProfile(false);
      toast.success('Profile updated successfully');
    } catch (e) {
      toast.error(e?.message || 'Profile update failed');
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.new !== passwordData.confirm) {
      setPasswordError('Passwords do not match');
      return;
    }
    if (passwordData.new.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }
    setPasswordError('');
    try {
      await AuthApi.changePassword(passwordData.current, passwordData.new);
      setPasswordData({ current: '', new: '', confirm: '' });
      toast.success('Password changed successfully');
    } catch (e) {
      setPasswordError(e?.message || 'Password change failed');
    }
  };

  const handleRequestFaceId = () => {
    setOtpInput(''); // Reset OTP
    updateFaceIdState('requested');
    showToast("Face ID update requested. Waiting for admin approval.", "info");
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otpInput === '1234') { // Dummy OTP
      updateFaceIdState('face_scan');
      showToast("OTP Verified. Ready for scan.", "success");
    } else {
      showToast("Invalid OTP. Try 1234.", "error");
    }
  };

  const startScan = () => {
    setIsScanning(true);
    showToast("Location change request submitted", "success");
  };



  const handleRequestLocationChange = () => {
    if (!newLocation || !locationReason) {
      showToast("Please fill in all fields", "error");
      return;
    }

    const request = {
      id: Date.now(),
      newLocation,
      reason: locationReason,
      status: 'pending',
      timestamp: new Date().toISOString()
    };

    setLocationRequest(request);
    localStorage.setItem('locationRequest', JSON.stringify(request));
    setNewLocation('');
    setLocationReason('');
    showToast("Location change request submitted", "success");
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 lg:p-10 font-sans text-slate-900 relative">

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 transition-all animate-in slide-in-from-bottom-5 fade-in ${toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-slate-900 text-white'
          }`}>
          {toast.type === 'success' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
          <span className="font-medium text-sm">{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="max-w-6xl mx-auto mb-10">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-2">Settings</h1>
        <p className="text-lg text-slate-500">Manage your profile, security preferences, and system configurations.</p>
      </div>

      <div className="max-w-6xl mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">

          {/* Tabs Navigation */}
          <TabsList className="bg-white p-1.5 rounded-full border border-slate-200 shadow-sm inline-flex h-auto gap-2">
            {[
              { id: 'profile', icon: UserCircle, label: 'Profile' },
              { id: 'security', icon: Shield, label: 'Security & Face ID' },
              { id: 'notifications', icon: Bell, label: 'Preferences' }
            ].map(tab => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="px-6 py-2.5 rounded-full text-slate-600 data-[state=active]:bg-yellow-400 data-[state=active]:text-slate-900 data-[state=active]:font-semibold data-[state=active]:shadow-sm transition-all duration-300 flex items-center gap-2"
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* ================= PROFILE TAB ================= */}
          <TabsContent value="profile" className="space-y-8 focus:outline-none animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid lg:grid-cols-12 gap-8">

              {/* Left Column: Avatar & Quick Stats */}
              <div className="lg:col-span-4 space-y-6">
                <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden">
                  <div className="h-24 bg-gradient-to-r from-yellow-300 to-yellow-500"></div>
                  <CardContent className="px-8 pb-8 -mt-12 flex flex-col items-center text-center relative">
                    <div className="relative group">
                      <Avatar className="w-32 h-32 border-4 border-white shadow-md cursor-pointer transition-transform hover:scale-105">
                        <AvatarImage src={profile.avatar} />
                        <AvatarFallback className="bg-slate-100 text-slate-900 text-3xl font-bold">
                          {getInitials(profile.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="absolute bottom-0 right-0 p-2 bg-slate-900 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-lg outline outline-2 outline-white">
                        <Camera className="w-4 h-4" />
                      </div>
                    </div>

                    <h2 className="mt-4 text-2xl font-bold text-slate-900">{profile.name}</h2>
                    <p className="text-slate-500 font-medium">{profile.designation}</p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <Badge variant="secondary" className="bg-slate-100 text-slate-600 hover:bg-slate-200">
                        {profile.department}
                      </Badge>
                      <Badge variant="outline" className="text-slate-500 border-slate-200">
                        {user?.employeeId || 'EMP-001'}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-white rounded-3xl p-2 hidden lg:block">
                  <div className="p-4 flex items-center justify-between border-b border-slate-50 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Clock className="w-4 h-4" /></div>
                      <span className="text-sm font-medium text-slate-600">Timezone</span>
                    </div>
                    <span className="text-sm font-bold text-slate-900 uppercase">{profile.timezone}</span>
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-50 text-green-600 rounded-lg"><Globe className="w-4 h-4" /></div>
                      <span className="text-sm font-medium text-slate-600">Status</span>
                    </div>
                    <span className="flex items-center gap-1.5 text-sm font-bold text-green-600">
                      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Active
                    </span>
                  </div>
                </Card>
              </div>

              {/* Right Column: Editable Forms */}
              <div className="lg:col-span-8 space-y-6">

                {/* Personal Info Card */}
                <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between px-8 py-6 border-b border-slate-50">
                    <div>
                      <CardTitle className="text-xl text-slate-900">Personal Information</CardTitle>
                      <CardDescription>Update your contact details and preferences</CardDescription>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setIsEditingProfile(!isEditingProfile)} className="text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50">
                      {isEditingProfile ? 'Cancel Editing' : 'Edit Profile'}
                    </Button>
                  </CardHeader>
                  <CardContent className="p-8 grid md:grid-cols-2 gap-x-8 gap-y-6">
                    <div className="space-y-2">
                      <Label>Full Name</Label>
                      <div className="relative">
                        <UserCircle className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                        <Input
                          value={profile.name}
                          disabled={!isEditingProfile}
                          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                        <Input
                          value={profile.email}
                          disabled
                          className="pl-10 bg-slate-50"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                        <Input
                          value={profile.phone}
                          disabled={!isEditingProfile}
                          onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Language</Label>
                      <Select
                        disabled={!isEditingProfile}
                        value={profile.language}
                        onValueChange={(v) => setProfile({ ...profile, language: v })}
                      >
                        <SelectTrigger><SelectValue placeholder="Select Language" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="english">English (US)</SelectItem>
                          <SelectItem value="spanish">Spanish</SelectItem>
                          <SelectItem value="french">French</SelectItem>
                          <SelectItem value="german">German</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label>Theme Preference</Label>
                      <div className="flex gap-4 pt-2">
                        <button
                          onClick={() => isEditingProfile && setTheme('light')}
                          className={`flex-1 p-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${theme === 'light' ? 'bg-yellow-50 border-yellow-400 ring-1 ring-yellow-400' : 'bg-white border-slate-200'} ${!isEditingProfile && 'opacity-50 cursor-not-allowed'}`}
                        >
                          <Sun className={`w-4 h-4 ${theme === 'light' ? 'text-yellow-600' : 'text-slate-400'}`} />
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-slate-900' : 'text-slate-500'}`}>Light Mode</span>
                        </button>
                        <button
                          onClick={() => isEditingProfile && setTheme('dark')}
                          className={`flex-1 p-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${theme === 'dark' ? 'bg-slate-800 border-slate-700 ring-1 ring-slate-700' : 'bg-white border-slate-200'} ${!isEditingProfile && 'opacity-50 cursor-not-allowed'}`}
                        >
                          <Moon className={`w-4 h-4 ${theme === 'dark' ? 'text-white' : 'text-slate-400'}`} />
                          <span className={`text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-slate-500'}`}>Dark Mode</span>
                        </button>
                      </div>
                    </div>

                  </CardContent>
                  {isEditingProfile && (
                    <CardFooter className="bg-slate-50 px-8 py-4 flex justify-end gap-3 border-t border-slate-100">
                      <Button variant="outline" onClick={() => setIsEditingProfile(false)}>Cancel</Button>
                      <Button className="bg-yellow-400 hover:bg-yellow-500 text-slate-900" onClick={handleProfileSave}>Save Changes</Button>
                    </CardFooter>
                  )}
                </Card>

                {/* Password Change */}
                <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden">
                  <CardHeader className="border-b border-slate-50 px-8 py-6">
                    <CardTitle className="text-xl text-slate-900">Change Password</CardTitle>
                  </CardHeader>
                  <CardContent className="p-8 space-y-4">
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <Label>Current Password</Label>
                        <Input type="password" value={passwordData.current} onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })} placeholder="••••••••" />
                      </div>
                      <div className="space-y-2">
                        <Label>New Password</Label>
                        <Input type="password" value={passwordData.new} onChange={(e) => setPasswordData({ ...passwordData, new: e.target.value })} placeholder="••••••••" />
                      </div>
                      <div className="space-y-2">
                        <Label>Confirm Password</Label>
                        <Input type="password" value={passwordData.confirm} onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })} placeholder="••••••••" />
                      </div>
                    </div>
                    {passwordError && <p className="text-sm text-red-500">{passwordError}</p>}
                    <div className="flex justify-end pt-2">
                      <Button onClick={handlePasswordChange} disabled={!passwordData.current || !passwordData.new} className="bg-slate-900 text-white">Update Password</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* ================= SECURITY TAB ================= */}
          <TabsContent value="security" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid lg:grid-cols-12 gap-8">

              <div className="lg:col-span-8 space-y-6">

                {/* Face ID Section */}
                <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden">
                  <CardHeader className="bg-slate-900 text-white px-8 py-6 flex flex-row items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-xl">
                      <Fingerprint className="w-8 h-8 text-yellow-400" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">Biometric & Face ID</CardTitle>
                      <CardDescription className="text-slate-400">Manage your face data used for attendance</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="p-8">
                    {/* State Machine UI */}

                    {/* 1. IDLE / ACTIVE */}
                    {(faceIdState === 'idle' || faceIdState === 'complete') && (
                      <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 bg-green-50/50 border border-green-100 rounded-2xl">
                        <div className="flex items-center gap-5">
                          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 shadow-sm">
                            <Check className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-slate-800">Face ID is Active</h3>
                            <p className="text-slate-500">Your biometric data is secure and up to date.</p>
                            {/* Display Last Updated if available */}
                            {localStorage.getItem('faceIdWorkflow') && JSON.parse(localStorage.getItem('faceIdWorkflow')).lastUpdated && (
                              <p className="text-xs text-slate-400 mt-1">
                                Last Updated: {new Date(JSON.parse(localStorage.getItem('faceIdWorkflow')).lastUpdated).toLocaleString()}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Button onClick={handleRequestFaceId} className="bg-white border text-slate-700 hover:bg-slate-50 shadow-sm">
                            {faceIdState === 'complete' ? 'Update Face ID Again' : 'Request Update'}
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* 2. REQUESTED */}
                    {faceIdState === 'requested' && (
                      <div className="text-center py-10 bg-amber-50/50 rounded-2xl border border-amber-100 border-dashed">
                        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                          <Clock className="w-8 h-8 text-amber-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800">Request Pending</h3>
                        <p className="text-slate-500 max-w-md mx-auto mt-2">
                          We've sent your request to the administrator. You will be notified once it is approved.
                        </p>
                        <Badge className="mt-4 bg-amber-200 text-amber-800 hover:bg-amber-200">Waiting for Approval</Badge>
                      </div>
                    )}

                    {/* 3. APPROVED / TIMER */}
                    {faceIdState === 'approved_waiting' && (
                      <div className="text-center py-12 bg-blue-50/30 rounded-2xl">
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">Request Approved!</h3>
                        <p className="text-slate-500 mb-8">Initializing secure connection...</p>
                        <div className="relative w-32 h-32 mx-auto">
                          <svg className="w-full h-full -rotate-90">
                            <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-200" />
                            <circle
                              cx="64" cy="64" r="60"
                              stroke="currentColor" strokeWidth="8"
                              fill="transparent"
                              strokeDasharray={377}
                              strokeDashoffset={377 - (377 * otpTimer) / 5}
                              className="text-blue-500 transition-all duration-1000 ease-linear"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-blue-600">
                            {otpTimer}s
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 4. OTP INPUT */}
                    {faceIdState === 'otp_ready' && (
                      <div className="max-w-sm mx-auto py-8">
                        <div className="text-center mb-8">
                          <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg rotate-3">
                            <Lock className="w-6 h-6 text-yellow-400" />
                          </div>
                          <h3 className="text-2xl font-bold text-slate-900">Security Check</h3>
                          <p className="text-slate-500 mt-2">Enter the 4-digit code sent to your device (Mock: 1234).</p>
                        </div>
                        <form onSubmit={handleVerifyOtp} className="space-y-6">
                          <div className="flex justify-center">
                            <Input
                              type="text"
                              maxLength={4}
                              value={otpInput}
                              onChange={(e) => setOtpInput(e.target.value.replace(/[^0-9]/g, ''))}
                              className="text-center text-3xl font-mono tracking-[0.5em] h-16 w-48 rounded-2xl border-2 focus:border-yellow-400 focus:ring-yellow-400/20"
                              placeholder="••••"
                              autoFocus
                            />
                          </div>
                          <Button type="submit" className="w-full h-12 text-lg bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-bold rounded-xl" disabled={otpInput.length < 4}>
                            Verify Code
                          </Button>
                        </form>
                      </div>
                    )}

                    {/* 5. SCANNING UI */}
                    {faceIdState === 'face_scan' && (
                      <div className="bg-slate-950 rounded-3xl p-8 relative overflow-hidden min-h-[400px] flex flex-col items-center justify-center text-center">

                        {/* Decorative Grid */}
                        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

                        {!isScanning ? (
                          <div className="relative z-10 space-y-6 animate-in zoom-in duration-500">
                            <div className="w-32 h-32 rounded-3xl border-2 border-slate-700 mx-auto flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
                              <ScanFace className="w-16 h-16 text-slate-400" />
                            </div>
                            <div>
                              <h3 className="text-2xl font-bold text-white mb-2">Ready to Scan</h3>
                              <p className="text-slate-400 max-w-xs mx-auto">Ensure you are in a well-lit environment and facing the camera directly.</p>
                            </div>
                            <Button onClick={startScan} size="lg" className="bg-blue-600 hover:bg-blue-500 text-white rounded-full px-8 h-12">
                              Start Verification
                            </Button>
                          </div>
                        ) : (
                          <div className="relative z-10 w-full max-w-md mx-auto">
                            <div className="relative w-64 h-64 mx-auto mb-8">
                              {/* Scanner Frame */}
                              <div className="absolute inset-0 border-4 border-blue-500/30 rounded-full"></div>
                              <div className="absolute inset-0 border-t-4 border-blue-500 rounded-full animate-spin"></div>
                              <div className="absolute inset-4 rounded-full overflow-hidden bg-slate-900 border-2 border-slate-700">
                                <img src={`https://ui-avatars.com/api/?name=${user?.name}&background=random`} alt="Face" className="w-full h-full object-cover opacity-50 blur-sm" />
                                <div className="absolute inset-0 bg-blue-500/20 animate-pulse"></div>

                                {/* Scanning Line */}
                                <div
                                  className="absolute h-1 w-full bg-blue-400 shadow-[0_0_20px_rgba(96,165,250,0.8)]"
                                  style={{ top: `${scanProgress}%`, transition: 'top 0.1s linear' }}
                                ></div>
                              </div>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Scanning Face Data...</h3>
                            <p className="text-blue-400 font-mono">{Math.round(scanProgress)}% Complete</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 6. VERIFICATION PENDING */}
                    {faceIdState === 'verification_pending' && (
                      <div className="text-center py-12 bg-purple-50/50 border border-purple-100 rounded-2xl">
                        <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                          <Shield className="w-10 h-10 text-purple-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">Verification Complete</h3>
                        <p className="text-slate-500 max-w-lg mx-auto">
                          Your new face data has been captured successfully. The system will now perform final validation.
                        </p>
                      </div>
                    )}

                  </CardContent>
                </Card>

                {/* Location Management */}
                <Card className="border-0 shadow-lg bg-white rounded-3xl overflow-hidden">
                  <CardHeader className="border-b border-slate-50">
                    <CardTitle className="flex items-center gap-2"><MapPin className="w-5 h-5 text-red-500" /> Location Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="p-8">
                    {locationRequest ? (
                      <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-bold text-slate-800">Change Request Pending</h4>
                            <p className="text-sm text-slate-500">Submitted on {new Date(locationRequest.timestamp).toLocaleDateString()}</p>
                          </div>
                          <Badge className={locationRequest.status === 'approved' ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}>
                            {locationRequest.status.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <div className="flex text-sm"><span className="w-24 text-slate-500">New Location:</span> <span className="font-medium">{locationRequest.newLocation}</span></div>
                          <div className="flex text-sm"><span className="w-24 text-slate-500">Reason:</span> <span>{locationRequest.reason}</span></div>
                        </div>
                        {locationRequest.status !== 'approved' && (
                          <Button size="sm" variant="outline" onClick={() => { localStorage.removeItem('locationRequest'); setLocationRequest(null); }} className="mt-4 text-red-600 border-red-100 hover:bg-red-50">
                            Cancel Request
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>New Location Name</Label>
                            <Input
                              placeholder="e.g. New York Office"
                              value={newLocation}
                              onChange={e => setNewLocation(e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Reason for Change</Label>
                            <Input
                              placeholder="e.g. Relocation"
                              value={locationReason}
                              onChange={e => setLocationReason(e.target.value)}
                            />
                          </div>
                        </div>
                        <Button onClick={handleRequestLocationChange} className="bg-slate-900 text-white">
                          Submit Location Change Request
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>

              </div>

              {/* Sidebar Info */}
              <div className="lg:col-span-4 space-y-6">
                <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0 shadow-lg rounded-3xl">
                  <CardContent className="p-8">
                    <Shield className="w-10 h-10 text-yellow-400 mb-4" />
                    <h3 className="text-xl font-bold mb-2">Security Tips</h3>
                    <ul className="space-y-3 text-slate-300 text-sm">
                      <li className="flex items-start gap-2"><Check className="w-4 h-4 mt-0.5 text-green-400" /> Update your face data every 3 months.</li>
                      <li className="flex items-start gap-2"><Check className="w-4 h-4 mt-0.5 text-green-400" /> Ensure good lighting when scanning.</li>
                      <li className="flex items-start gap-2"><Check className="w-4 h-4 mt-0.5 text-green-400" /> Keep your location services enabled.</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>

            </div>
          </TabsContent>

          {/* ================= NOTIFICATIONS/PREFERENCES TAB ================= */}
          <TabsContent value="notifications" className="animate-in fade-in slide-in-from-bottom-4 duration-500 focus:outline-none">
            <div className="max-w-4xl mx-auto space-y-6">
              <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden">
                <CardHeader className="border-b border-slate-50 px-8 py-6">
                  <CardTitle className="flex items-center gap-2 text-lg"><SettingsIcon className="w-5 h-5 text-slate-400" /> Notification Preferences</CardTitle>
                  <CardDescription>Manage how you receive alerts and reports.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">

                  <div className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors border-b border-slate-50">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Mail className="w-5 h-5" /></div>
                      <div>
                        <h4 className="font-semibold text-slate-900">Email Notifications</h4>
                        <p className="text-sm text-slate-500">Receive daily attendance reports via email.</p>
                      </div>
                    </div>
                    <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
                  </div>

                  <div className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors border-b border-slate-50">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-purple-50 text-purple-600 rounded-xl"><Smartphone className="w-5 h-5" /></div>
                      <div>
                        <h4 className="font-semibold text-slate-900">Push Notifications</h4>
                        <p className="text-sm text-slate-500">Instant alerts for check-in/out success.</p>
                      </div>
                    </div>
                    <Switch checked={pushNotifications} onCheckedChange={setPushNotifications} />
                  </div>

                  <div className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-orange-50 text-orange-600 rounded-xl"><Laptop className="w-5 h-5" /></div>
                      <div>
                        <h4 className="font-semibold text-slate-900">System Updates</h4>
                        <p className="text-sm text-slate-500">Get notified about new features and maintenance.</p>
                      </div>
                    </div>
                    <Switch checked={marketingEmails} onCheckedChange={setMarketingEmails} />
                  </div>

                </CardContent>
              </Card>
            </div>
          </TabsContent>

        </Tabs>
      </div>
    </div>
  );
}
