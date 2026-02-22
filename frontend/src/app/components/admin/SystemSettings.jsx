import { useState, useEffect } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Switch } from '@/app/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
import { Clock, Calendar, Building, MapPin, Fingerprint, Shield, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { AttendanceApi, GeofenceApi, AuthApi } from '@/lib/api';
import { toast } from 'sonner';


export function SystemSettings({ user }) {
  const [shifts, setShifts] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [geofenceAreas, setGeofenceAreas] = useState([]);
  const [faceIdRequests, setFaceIdRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newShift, setNewShift] = useState({ name: 'Day Shift', startTime: '09:00', endTime: '18:00', graceMinutes: 15, timezone: 'UTC', active: true });
  const [newHoliday, setNewHoliday] = useState({ date: '', name: '', type: 'PUBLIC', isWorking: false });
  const [newGeofence, setNewGeofence] = useState({ name: '', latitude: 0, longitude: 0, radiusMeters: 100, shiftId: '', active: true });

  const [settings, setSettings] = useState({
    geofencing: true,
    biometric: true,
    autoClockOut: true,
    overtimeTracking: true,
    weeklyOff: ['Saturday', 'Sunday'],
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [sRes, hRes, gRes, fRes] = await Promise.all([
          AttendanceApi.listShifts(),
          AttendanceApi.listHolidays(),
          GeofenceApi.listAreas(),
          AuthApi.listPendingFaceId().catch(() => ({ success: false })),
        ]);
        if (sRes?.success && sRes.data) setShifts(Array.isArray(sRes.data) ? sRes.data : []);
        if (hRes?.success && hRes.data) setHolidays(Array.isArray(hRes.data) ? hRes.data : []);
        if (gRes?.success && gRes.data) setGeofenceAreas(Array.isArray(gRes.data) ? gRes.data : []);
        if (fRes?.success && fRes.data) setFaceIdRequests(Array.isArray(fRes.data) ? fRes.data : []);
      } catch {
        toast.error('Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleAddShift = async () => {
    if (!newShift.name?.trim()) { toast.error('Shift name required'); return; }
    try {
      const res = await AttendanceApi.createShift({
        name: newShift.name,
        startTime: newShift.startTime + ':00',
        endTime: newShift.endTime + ':00',
        graceMinutes: newShift.graceMinutes ?? 15,
        timezone: newShift.timezone || 'UTC',
        active: newShift.active !== false,
      });
      if (res?.success && res.data) {
        toast.success('Shift created');
        setShifts([...shifts, res.data]);
        setNewShift({ name: '', startTime: '09:00', endTime: '18:00', graceMinutes: 15, timezone: 'UTC', active: true });
      }
    } catch (e) { toast.error(e?.message || 'Failed'); }
  };

  const handleDeleteShift = async (id) => {
    if (!confirm('Delete this shift?')) return;
    try {
      await AttendanceApi.deleteShift(id);
      toast.success('Shift removed');
      setShifts(shifts.filter(s => s.id !== id));
    } catch (e) { toast.error(e?.message || 'Failed'); }
  };

  const handleAddHoliday = async () => {
    if (!newHoliday.date || !newHoliday.name?.trim()) { toast.error('Date and name required'); return; }
    try {
      const res = await AttendanceApi.createHoliday({
        date: newHoliday.date,
        name: newHoliday.name,
        type: newHoliday.type || 'PUBLIC',
        isWorking: newHoliday.isWorking || false,
      });
      if (res?.success && res.data) {
        toast.success('Holiday added');
        setHolidays([...holidays, res.data]);
        setNewHoliday({ date: '', name: '', type: 'PUBLIC', isWorking: false });
      }
    } catch (e) { toast.error(e?.message || 'Failed'); }
  };

  const handleDeleteHoliday = async (id) => {
    if (!confirm('Remove this holiday?')) return;
    try {
      await AttendanceApi.deleteHoliday(id);
      toast.success('Holiday removed');
      setHolidays(holidays.filter(h => h.id !== id));
    } catch (e) { toast.error(e?.message || 'Failed'); }
  };

  const handleAddGeofence = async () => {
    if (!newGeofence.name?.trim()) { toast.error('Name required'); return; }
    const lat = parseFloat(newGeofence.latitude) || 0;
    const lng = parseFloat(newGeofence.longitude) || 0;
    const radius = parseInt(newGeofence.radiusMeters, 10) || 100;
    try {
      const res = await GeofenceApi.createArea({
        name: newGeofence.name,
        latitude: lat,
        longitude: lng,
        radiusMeters: radius,
        shiftId: newGeofence.shiftId || null,
        active: newGeofence.active !== false,
      });
      if (res?.success && res.data) {
        toast.success('Geofence area added');
        setGeofenceAreas([...geofenceAreas, res.data]);
        setNewGeofence({ name: '', latitude: 0, longitude: 0, radiusMeters: 100, shiftId: '', active: true });
      }
    } catch (e) { toast.error(e?.message || 'Failed'); }
  };

  const handleDeleteGeofence = async (id) => {
    if (!confirm('Remove this geofence area?')) return;
    try {
      await GeofenceApi.deleteArea(id);
      toast.success('Geofence removed');
      setGeofenceAreas(geofenceAreas.filter(g => g.id !== id));
    } catch (e) { toast.error(e?.message || 'Failed'); }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">System Setup</h1>
        <p className="text-slate-600">Configure shifts, holidays, and system preferences</p>
      </div>

      <Tabs defaultValue="shifts" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="shifts">Shifts & Hours</TabsTrigger>
          <TabsTrigger value="holidays">Holidays</TabsTrigger>
          <TabsTrigger value="location">Location & Geofencing</TabsTrigger>
          <TabsTrigger value="faceid">Face ID {faceIdRequests.length > 0 && <span className="ml-1 bg-amber-100 text-amber-700 text-[10px] px-1.5 rounded-full font-bold">{faceIdRequests.length}</span>}</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
        </TabsList>

        <TabsContent value="shifts">
          <div className="max-w-3xl space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <span>Shift Templates</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input value={newShift.name} onChange={(e) => setNewShift({ ...newShift, name: e.target.value })} placeholder="Day Shift" />
                  </div>
                  <div className="space-y-2">
                    <Label>Start</Label>
                    <Input type="time" value={newShift.startTime} onChange={(e) => setNewShift({ ...newShift, startTime: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>End</Label>
                    <Input type="time" value={newShift.endTime} onChange={(e) => setNewShift({ ...newShift, endTime: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Grace (min)</Label>
                    <Input type="number" value={newShift.graceMinutes} onChange={(e) => setNewShift({ ...newShift, graceMinutes: parseInt(e.target.value, 10) || 15 })} />
                  </div>
                </div>
                <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddShift}>Add Shift</Button>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Configured Shifts</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? <div className="py-8 text-center text-slate-500 flex items-center justify-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Loading...</div> : shifts.length === 0 ? (
                  <p className="text-center py-8 text-slate-500">No shifts configured</p>
                ) : (
                  <div className="space-y-3">
                    {shifts.map((s) => (
                      <div key={s.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div>
                          <p className="font-medium text-slate-900">{s.name}</p>
                          <p className="text-sm text-slate-600">
                            {(s.startTime || '').slice(0, 5)} - {(s.endTime || '').slice(0, 5)} • Grace: {s.graceMinutes ?? 0}m
                          </p>
                        </div>
                        <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDeleteShift(s.id)}>Remove</Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="holidays">
          <div className="max-w-3xl space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Add Holiday</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <div className="flex-1 min-w-[140px] space-y-2">
                    <Label>Date</Label>
                    <Input type="date" value={newHoliday.date} onChange={(e) => setNewHoliday({ ...newHoliday, date: e.target.value })} />
                  </div>
                  <div className="flex-1 min-w-[140px] space-y-2">
                    <Label>Name</Label>
                    <Input placeholder="e.g., New Year's Day" value={newHoliday.name} onChange={(e) => setNewHoliday({ ...newHoliday, name: e.target.value })} />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={handleAddHoliday} className="bg-blue-600 hover:bg-blue-700">Add</Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Scheduled Holidays</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? <div className="py-8 text-center text-slate-500 flex items-center justify-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Loading...</div> : holidays.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <Calendar className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No holidays scheduled</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {holidays.map((holiday) => (
                      <div key={holiday.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div>
                          <p className="font-medium text-slate-900">{holiday.name}</p>
                          <p className="text-sm text-slate-600">
                            {new Date(holiday.date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                        <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDeleteHoliday(holiday.id)}>Remove</Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="location">
          <div className="max-w-3xl space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <span>Geofence Areas</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input value={newGeofence.name} onChange={(e) => setNewGeofence({ ...newGeofence, name: e.target.value })} placeholder="Head Office" />
                  </div>
                  <div className="space-y-2">
                    <Label>Radius (m)</Label>
                    <Input type="number" value={newGeofence.radiusMeters} onChange={(e) => setNewGeofence({ ...newGeofence, radiusMeters: e.target.value })} placeholder="100" />
                  </div>
                  <div className="space-y-2">
                    <Label>Latitude</Label>
                    <Input value={newGeofence.latitude} onChange={(e) => setNewGeofence({ ...newGeofence, latitude: e.target.value })} placeholder="37.7749" />
                  </div>
                  <div className="space-y-2">
                    <Label>Longitude</Label>
                    <Input value={newGeofence.longitude} onChange={(e) => setNewGeofence({ ...newGeofence, longitude: e.target.value })} placeholder="-122.4194" />
                  </div>
                </div>
                <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddGeofence}>Add Area</Button>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Configured Geofence Areas</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? <div className="py-8 text-center text-slate-500 flex items-center justify-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Loading...</div> : geofenceAreas.length === 0 ? (
                  <p className="text-center py-8 text-slate-500">No geofence areas configured</p>
                ) : (
                  <div className="space-y-3">
                    {geofenceAreas.map((g) => (
                      <div key={g.id} className="p-4 bg-slate-50 rounded-lg flex items-start justify-between">
                        <div>
                          <p className="font-medium text-slate-900">{g.name}</p>
                          <div className="flex items-center space-x-4 text-xs text-slate-600 mt-1">
                            <span>Radius: {g.radiusMeters}m</span>
                            <span>•</span>
                            <span>{g.latitude}, {g.longitude}</span>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDeleteGeofence(g.id)}>Remove</Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="preferences">
          <div className="max-w-3xl space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Fingerprint className="w-5 h-5 text-blue-600" />
                  <span>Attendance Settings</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium text-slate-900">Geofencing</p>
                    <p className="text-sm text-slate-600">
                      Require employees to be at office location
                    </p>
                  </div>
                  <Switch
                    checked={settings.geofencing}
                    onCheckedChange={(checked) => setSettings({ ...settings, geofencing: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium text-slate-900">Biometric Verification</p>
                    <p className="text-sm text-slate-600">
                      Enable Face ID for attendance
                    </p>
                  </div>
                  <Switch
                    checked={settings.biometric}
                    onCheckedChange={(checked) => setSettings({ ...settings, biometric: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium text-slate-900">Auto Clock Out</p>
                    <p className="text-sm text-slate-600">
                      Automatically clock out at end of shift
                    </p>
                  </div>
                  <Switch
                    checked={settings.autoClockOut}
                    onCheckedChange={(checked) => setSettings({ ...settings, autoClockOut: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium text-slate-900">Overtime Tracking</p>
                    <p className="text-sm text-slate-600">
                      Track and record overtime hours
                    </p>
                  </div>
                  <Switch
                    checked={settings.overtimeTracking}
                    onCheckedChange={(checked) => setSettings({ ...settings, overtimeTracking: checked })}
                  />
                </div>

                {settings.biometric && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <Shield className="w-5 h-5 text-blue-700 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-blue-900 mb-1">Biometric Privacy</p>
                        <p className="text-xs text-blue-700">
                          All biometric data is encrypted and stored securely in compliance with privacy regulations.
                          Data is used solely for attendance verification.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <Button className="bg-blue-600 hover:bg-blue-700">
                  Save Preferences
                </Button>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Building className="w-5 h-5 text-blue-600" />
                  <span>Organization Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="org-name">Organization Name</Label>
                  <Input id="org-name" defaultValue="Acme Corporation" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select defaultValue="pst">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pst">Pacific Standard Time (PST)</SelectItem>
                      <SelectItem value="est">Eastern Standard Time (EST)</SelectItem>
                      <SelectItem value="cst">Central Standard Time (CST)</SelectItem>
                      <SelectItem value="mst">Mountain Standard Time (MST)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date-format">Date Format</Label>
                  <Select defaultValue="mdy">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mdy">MM/DD/YYYY</SelectItem>
                      <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
                      <SelectItem value="ymd">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Update Organization
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="faceid">
          <div className="max-w-3xl space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Fingerprint className="w-5 h-5 text-blue-600" />
                  <span>Face ID Registration Requests</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="py-8 text-center text-slate-500 flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" /> Loading...
                  </div>
                ) : faceIdRequests.length === 0 ? (
                  <div className="py-12 text-center">
                    <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3 opacity-50" />
                    <p className="text-slate-500 font-medium">No pending Face ID requests</p>
                    <p className="text-slate-400 text-sm mt-1">All employee Face ID registrations have been processed</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {faceIdRequests.map((emp) => (
                      <div key={emp.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <div>
                          <p className="font-semibold text-slate-800">{emp.name}</p>
                          <p className="text-sm text-slate-500">{emp.email} • {emp.employeeId || 'No ID'}</p>
                          {emp.faceIdRequestedAt && (
                            <p className="text-xs text-slate-400 mt-1">
                              Requested: {new Date(emp.faceIdRequestedAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                            onClick={async () => {
                              try {
                                await AuthApi.approveFaceId(emp.id);
                                toast.success(`Face ID approved for ${emp.name}`);
                                setFaceIdRequests(prev => prev.filter(r => r.id !== emp.id));
                              } catch (e) { toast.error(e?.message || 'Failed'); }
                            }}
                          >
                            <CheckCircle className="w-4 h-4" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="gap-1"
                            onClick={async () => {
                              try {
                                await AuthApi.rejectFaceId(emp.id);
                                toast.success(`Face ID rejected for ${emp.name}`);
                                setFaceIdRequests(prev => prev.filter(r => r.id !== emp.id));
                              } catch (e) { toast.error(e?.message || 'Failed'); }
                            }}
                          >
                            <XCircle className="w-4 h-4" /> Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

      </Tabs>
    </div>
  );
}
