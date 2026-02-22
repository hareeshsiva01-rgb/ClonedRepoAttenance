const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000';

function getAuthToken() {
  try {
    return localStorage.getItem('token');
  } catch {
    return null;
  }
}

export async function apiRequest(path, options = {}) {
  const token = getAuthToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('Content-Type') || '';
  let body = null;

  try {
    if (contentType.includes('application/json')) {
      body = await response.json();
    } else {
      body = await response.text();
    }
  } catch (e) {
    console.error("Failed to parse response body", e);
  }

  if (!response.ok || (body && body.success === false)) {
    console.error("API Error Details:", {
      status: response.status,
      path,
      tokenPresent: !!token,
      body
    });

    const message = body && body.message ? body.message : (response.status === 401 ? 'Authentication failed' : 'Request failed');
    const code = body && body.code ? body.code : 'HTTP_' + response.status;
    const error = new Error(message);
    error.code = code;
    error.status = response.status;
    throw error;
  }

  return body;
}

export const AuthApi = {
  async login(email, password) {
    return apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
  async register(name, email, password) {
    return apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },
  async me() {
    return apiRequest('/api/auth/me', { method: 'GET' });
  },
  async updateProfile(profile) {
    return apiRequest('/api/auth/me', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
  },
  async changePassword(currentPassword, newPassword) {
    return apiRequest('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },
  async listUsers() {
    return apiRequest('/api/auth/users', { method: 'GET' });
  },
  async createUser({ name, email, password }) {
    return apiRequest('/api/auth/users', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },
  async updateUser(id, profile) {
    return apiRequest(`/api/auth/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
  },
  async deleteUser(id) {
    return apiRequest(`/api/auth/users/${id}`, { method: 'DELETE' });
  },
  // Face-ID endpoints
  async registerFaceId(faceIdData) {
    return apiRequest('/api/auth/me/face-id/register', {
      method: 'POST',
      body: JSON.stringify({ faceIdData }),
    });
  },
  async getFaceIdStatus() {
    return apiRequest('/api/auth/me/face-id/status', { method: 'GET' });
  },
  async listPendingFaceId() {
    return apiRequest('/api/auth/admin/face-id/pending', { method: 'GET' });
  },
  async approveFaceId(userId) {
    return apiRequest(`/api/auth/admin/face-id/${userId}/approve`, { method: 'POST' });
  },
  async rejectFaceId(userId) {
    return apiRequest(`/api/auth/admin/face-id/${userId}/reject`, { method: 'POST' });
  },
};

export const AttendanceApi = {
  async meToday() {
    return apiRequest('/api/attendance/me/today', { method: 'GET' });
  },
  async calendar(year, month) {
    return apiRequest(`/api/attendance/calendar?year=${year}&month=${month}`, { method: 'GET' });
  },
  async registerFace(faceImageBase64) {
    return apiRequest('/api/attendance/face/register', {
      method: 'POST',
      body: JSON.stringify({ faceImageBase64 }),
    });
  },
  async checkIn({ latitude, longitude, locationAddress, faceImageBase64 }) {
    return apiRequest('/api/attendance/check-in', {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude, locationAddress, faceImageBase64 }),
    });
  },
  async checkOut() {
    return apiRequest('/api/attendance/check-out', {
      method: 'POST',
    });
  },
  async history() {
    return apiRequest('/api/attendance/history', { method: 'GET' });
  },
  async summary(year, month) {
    // keeping legacy summary for other parts if needed, but history is primary now
    return apiRequest(`/api/attendance/me/summary?year=${year}&month=${month}`, { method: 'GET' });
  },
  async whoIsIn(date) {
    const params = date ? `?date=${date}` : '';
    return apiRequest(`/api/attendance/manager/who-is-in${params}`, { method: 'GET' });
  },
  async teamStatus(date) {
    const params = date ? `?date=${date}` : '';
    return apiRequest(`/api/attendance/manager/team/status${params}`, { method: 'GET' });
  },
  async regularizationRequests(status = 'PENDING') {
    return apiRequest(`/api/attendance/manager/regularization-requests?status=${status}`, { method: 'GET' });
  },
  async approveRegularization(id, comments) {
    return apiRequest(`/api/attendance/manager/regularization-requests/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ comments: comments || '' }),
    });
  },
  async rejectRegularization(id, comments) {
    return apiRequest(`/api/attendance/manager/regularization-requests/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ comments: comments || '' }),
    });
  },
  async listShifts() {
    return apiRequest('/api/attendance/shifts', { method: 'GET' });
  },
  async createShift(shift) {
    return apiRequest('/api/attendance/shifts', {
      method: 'POST',
      body: JSON.stringify(shift),
    });
  },
  async updateShift(id, shift) {
    return apiRequest(`/api/attendance/shifts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(shift),
    });
  },
  async deleteShift(id) {
    return apiRequest(`/api/attendance/shifts/${id}`, { method: 'DELETE' });
  },
  async listHolidays() {
    return apiRequest('/api/attendance/holidays', { method: 'GET' });
  },
  async createHoliday(holiday) {
    return apiRequest('/api/attendance/holidays', {
      method: 'POST',
      body: JSON.stringify(holiday),
    });
  },
  async updateHoliday(id, holiday) {
    return apiRequest(`/api/attendance/holidays/${id}`, {
      method: 'PUT',
      body: JSON.stringify(holiday),
    });
  },
  async deleteHoliday(id) {
    return apiRequest(`/api/attendance/holidays/${id}`, { method: 'DELETE' });
  },
};

export const LeaveApi = {
  async applyLeave({ type, startDate, endDate, reason }) {
    return apiRequest('/api/leaves', {
      method: 'POST',
      body: JSON.stringify({ type, startDate, endDate, reason }),
    });
  },
  async myLeaves(status = 'ALL') {
    return apiRequest(`/api/leaves/me?status=${status}`, { method: 'GET' });
  },
  async managerPending(status = 'PENDING') {
    return apiRequest(`/api/leaves/manager/requests?status=${status}`, { method: 'GET' });
  },
  async approve(id, comments) {
    return apiRequest(`/api/leaves/manager/requests/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ comments: comments || '' }),
    });
  },
  async reject(id, comments) {
    return apiRequest(`/api/leaves/manager/requests/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ comments }),
    });
  },
  async bulkApprove(ids, comments) {
    return apiRequest('/api/leaves/manager/requests/bulk-approve', {
      method: 'POST',
      body: JSON.stringify({ ids, comments: comments || '' }),
    });
  },
  async bulkReject(ids, comments) {
    return apiRequest('/api/leaves/manager/requests/bulk-reject', {
      method: 'POST',
      body: JSON.stringify({ ids, comments: comments || '' }),
    });
  },
  async balance() {
    return apiRequest('/api/leaves/me/balance', { method: 'GET' });
  },
  async adminAllLeaves(year, month) {
    return apiRequest(`/api/leaves/admin/all?year=${year}&month=${month}`, { method: 'GET' });
  },
};

export const GeofenceApi = {
  async listAreas() {
    return apiRequest('/api/geofence/areas', { method: 'GET' });
  },
  async createArea(area) {
    return apiRequest('/api/geofence/areas', {
      method: 'POST',
      body: JSON.stringify(area),
    });
  },
  async updateArea(id, area) {
    return apiRequest(`/api/geofence/areas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(area),
    });
  },
  async deleteArea(id) {
    return apiRequest(`/api/geofence/areas/${id}`, { method: 'DELETE' });
  },
};

export const ReportApi = {
  async monthlySummary(year, month) {
    return apiRequest(`/api/reports/admin/monthly-summary?year=${year}&month=${month}`, { method: 'GET' });
  },
  async departmentSummary(year, month) {
    return apiRequest(`/api/reports/admin/department-summary?year=${year}&month=${month}`, { method: 'GET' });
  },
  async lop(year, month) {
    return apiRequest(`/api/reports/admin/lop?year=${year}&month=${month}`, { method: 'GET' });
  },
  async exportReport(type, year, month, format = 'excel') {
    const url = `${BASE_URL}/api/reports/export?type=${type}&format=${format}&year=${year}&month=${month}`;
    const token = getAuthToken();
    const headers = { Authorization: `Bearer ${token}` };
    const response = await fetch(url, { headers });
    if (!response.ok) throw new Error('Export failed');
    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = downloadUrl;
    const ext = format === 'pdf' ? 'pdf' : 'xlsx';
    a.download = `${type}-report-${year}-${month}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(downloadUrl);
  },
  exportExcel(type, year, month) {
    return this.exportReport(type, year, month, 'excel');
  },
  exportPdf(type, year, month) {
    return this.exportReport(type, year, month, 'pdf');
  },
};
