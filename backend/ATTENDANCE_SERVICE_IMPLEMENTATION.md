# Attendance Service - Complete Implementation

## Summary

Full business logic implementation for `attendance-service` with:
- ✅ Load-balanced WebClient for geofence-service calls
- ✅ 4 Mongo entities with proper indexes
- ✅ 4 repositories with custom queries
- ✅ Complete check-in/check-out logic with geofence validation
- ✅ User endpoints (today, calendar, summary)
- ✅ Manager endpoints (team status, regularization)
- ✅ Admin endpoints (organization stats, shifts CRUD, holidays CRUD)
- ✅ RBAC security with JWT
- ✅ Standard ApiResponse envelope

---

## A) Fixed Load-Balanced WebClient

**File:** `AttendanceServiceApplication.java`

- Added `@LoadBalanced` annotation to `WebClient.Builder` bean
- Added `spring-boot-starter-webflux` dependency to `pom.xml`
- WebClient now resolves `http://GEOFENCE-SERVICE` via Eureka

---

## B) Mongo Entities Created

### 1. AttendanceRecord
- **Collection:** `attendance_records`
- **Unique Index:** `(employeeId, date)`
- **Fields:** id, employeeId, date, checkInTime, checkOutTime, workDurationMinutes, status (enum), isLate, latitude, longitude, locationAddress, createdAt, updatedAt
- **Status Enum:** PRESENT, LATE, ABSENT, LEAVE, HOLIDAY

### 2. Shift
- **Collection:** `shifts`
- **Fields:** id, name, startTime, endTime, graceMinutes, timezone, active

### 3. Holiday
- **Collection:** `holidays`
- **Fields:** id, date, name, type, isWorking

### 4. RegularizationRequest
- **Collection:** `regularization_requests`
- **Fields:** id, employeeId, date, reason, status (enum), managerComments, createdAt
- **Status Enum:** PENDING, APPROVED, REJECTED

---

## C) Repositories Created

### AttendanceRecordRepository
- `findByEmployeeIdAndDate(String, LocalDate)` → Optional
- `findByEmployeeIdAndDateBetween(String, LocalDate, LocalDate)` → List
- `findByDate(LocalDate)` → List
- `findByDateAndCheckInTimeIsNotNullAndCheckOutTimeIsNull(LocalDate)` → List (for "who is in")

### ShiftRepository
- `findByActiveTrue()` → Optional

### HolidayRepository
- `findByDate(LocalDate)` → Optional

### RegularizationRequestRepository
- `findByStatus(RequestStatus)` → List

---

## D) Check-In Logic

**Endpoint:** `POST /api/attendance/check-in`

**Steps:**
1. Extract `employeeId` from JWT token
2. Get today's date
3. Check if already checked in → return error if yes
4. **Call geofence-service** via `http://GEOFENCE-SERVICE/internal/geofence/validate`
5. If `allowed=false` → return `ApiResponse` with `code="GEOFENCE_VIOLATION"`
6. Load active shift (or use defaults: 9:00 AM, 15 min grace)
7. Determine late: `checkInTime > shift.startTime + graceMinutes` → `isLate=true`, `status=LATE`
8. Check if holiday → set `status=HOLIDAY` if non-working holiday
9. Save `AttendanceRecord`
10. Return `ApiResponse<CheckInResponse>`

---

## E) Check-Out Logic

**Endpoint:** `POST /api/attendance/check-out`

**Steps:**
1. Extract `employeeId` from JWT
2. Load today's record
3. Validate check-in exists → error if not
4. Validate not already checked out → error if yes
5. Compute duration: `Duration.between(checkInTime, now).toMinutes()`
6. Save `checkOutTime` + `workDurationMinutes`
7. Return `ApiResponse<CheckOutResponse>`

---

## F) User Read Endpoints

### GET /api/attendance/me/today
- Returns today's record or `status=ABSENT` if none
- Includes location info if available

### GET /api/attendance/me/calendar?year=&month=
- Builds month range
- Fetches records in range
- Fills missing days as `ABSENT`
- Marks `HOLIDAY` if holiday exists
- Returns `CalendarResponse` with:
  - `days[]` (date, status, checkInTime, checkOutTime, workDurationMinutes, isLate)
  - `summary` (present, late, leave, absent counts)

### GET /api/attendance/me/summary?year=&month=
- Returns:
  - `attendanceRate` (percentage)
  - `workingDays`
  - `presentDays`
  - `totalWorkedMinutes`

---

## G) Manager Endpoints

### GET /api/attendance/manager/team/status?date=
- Returns all employees with attendance records on date
- Includes `currentlyIn` flag: `checkInTime != null && checkOutTime == null`

### Regularization Requests
- `GET /api/attendance/manager/regularization-requests?status=PENDING`
- `POST /api/attendance/manager/regularization-requests/{id}/approve`
- `POST /api/attendance/manager/regularization-requests/{id}/reject`

---

## H) Admin Endpoints

### GET /api/attendance/admin/organization/today
- Returns: `totalPresent`, `totalLate`, `totalAbsent`, `total`

### Shifts CRUD
- `GET /api/attendance/shifts`
- `POST /api/attendance/shifts`
- `PUT /api/attendance/shifts/{id}`
- `DELETE /api/attendance/shifts/{id}`

### Holidays CRUD
- `GET /api/attendance/holidays`
- `POST /api/attendance/holidays`
- `PUT /api/attendance/holidays/{id}`
- `DELETE /api/attendance/holidays/{id}`

---

## I) Security Rules

- **ROLE_USER:** check-in, check-out, me endpoints
- **ROLE_MANAGER:** team/status, regularization approvals
- **ROLE_ADMIN:** shifts CRUD, holidays CRUD, organization today

All endpoints use `@PreAuthorize` annotations.

---

## J) Response Format

All endpoints return:
```json
{
  "success": true/false,
  "data": ...,
  "message": "...",
  "code": "...",
  "timestamp": "..."
}
```

Using `ApiResponse<T>` class.

---

## Sample cURL Commands (via Gateway)

### 1. Check-In (USER)
```bash
curl -X POST http://localhost:8080/api/attendance/check-in \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 37.7749,
    "longitude": -122.4194,
    "locationAddress": "San Francisco HQ"
  }'
```

### 2. Check-Out (USER)
```bash
curl -X POST http://localhost:8080/api/attendance/check-out \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### 3. Get Today (USER)
```bash
curl http://localhost:8080/api/attendance/me/today \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### 4. Get Calendar (USER)
```bash
curl "http://localhost:8080/api/attendance/me/calendar?year=2026&month=2" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### 5. Get Summary (USER)
```bash
curl "http://localhost:8080/api/attendance/me/summary?year=2026&month=2" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### 6. Team Status (MANAGER/ADMIN)
```bash
curl "http://localhost:8080/api/attendance/manager/team/status?date=2026-02-17" \
  -H "Authorization: Bearer <MANAGER_JWT_TOKEN>"
```

### 7. Organization Today (ADMIN)
```bash
curl http://localhost:8080/api/attendance/admin/organization/today \
  -H "Authorization: Bearer <ADMIN_JWT_TOKEN>"
```

### 8. Create Shift (ADMIN)
```bash
curl -X POST http://localhost:8080/api/attendance/shifts \
  -H "Authorization: Bearer <ADMIN_JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "General Shift",
    "startTime": "09:00",
    "endTime": "18:00",
    "graceMinutes": 15,
    "timezone": "UTC",
    "active": true
  }'
```

### 9. Create Holiday (ADMIN)
```bash
curl -X POST http://localhost:8080/api/attendance/holidays \
  -H "Authorization: Bearer <ADMIN_JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2026-01-26",
    "name": "Republic Day",
    "type": "NATIONAL",
    "isWorking": false
  }'
```

---

## Validation Checklist

- ✅ Service starts without errors
- ✅ Registers with Eureka
- ✅ Swagger available at `http://localhost:8082/swagger-ui.html`
- ✅ Check-in calls geofence-service via Eureka (not hardcoded localhost)
- ✅ All endpoints return `ApiResponse` envelope
- ✅ RBAC enforced via `@PreAuthorize`
- ✅ No Docker required

---

## Next Steps

1. Test check-in with valid geofence coordinates
2. Test check-in with invalid geofence → should return `GEOFENCE_VIOLATION`
3. Test calendar endpoint for month view
4. Test manager team status endpoint
5. Test admin shifts/holidays CRUD
