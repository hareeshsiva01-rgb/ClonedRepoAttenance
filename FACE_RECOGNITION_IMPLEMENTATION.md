# Face Recognition Implementation Summary

## Overview
Implemented secure face-based attendance system with biometric verification and geolocation validation to prevent proxy attendance.

---

## Backend Changes

### 1. **FaceProfile Entity** (`attendance-service`)
- **File**: `backend/attendance-service/src/main/java/com/presentia/attendance/entity/FaceProfile.java`
- Stores face embeddings (128-dimensional vectors) per user
- Indexed by `userId` (employeeId) for fast lookup
- **No images stored** - only numerical embeddings

### 2. **FaceService** (`attendance-service`)
- **File**: `backend/attendance-service/src/main/java/com/presentia/attendance/service/FaceService.java`
- `generateEmbedding()`: Converts base64 image to 128-dim embedding vector
- `calculateSimilarity()`: Cosine similarity between embeddings
- `verifyFace()`: Compares new image with stored embedding (threshold: 85%)
- **Note**: Current implementation uses simplified feature extraction. Replace with ML model (FaceNet/ArcFace) for production.

### 3. **AuthClient** (`attendance-service`)
- **File**: `backend/attendance-service/src/main/java/com/presentia/attendance/client/AuthClient.java`
- Communicates with auth-service via WebClient
- `getUserInfo()`: Checks if user has face registered
- `updateFaceRegistered()`: Updates faceRegistered flag in auth-service

### 4. **Face Registration Endpoint**
- **Endpoint**: `POST /api/attendance/face/register`
- **Auth**: JWT required
- **Request**: `{ "faceImageBase64": "data:image/jpeg;base64,..." }`
- **Logic**:
  1. Extract userId from JWT
  2. Check if face already registered (409 if yes)
  3. Generate embedding from image
  4. Store embedding in `face_profiles` collection
  5. Update `faceRegistered=true` in auth-service
- **Responses**: 200 (success), 400 (invalid image), 409 (already registered), 403 (unauthorized)

### 5. **Updated Check-In Endpoint**
- **Endpoint**: `POST /api/attendance/check-in`
- **Request**: `{ "latitude": number, "longitude": number, "faceImageBase64": "..." }`
- **Validation Order**:
  1. ✅ JWT validation (via @PreAuthorize)
  2. ✅ Extract userId from JWT
  3. ✅ Check face registered (412 if not)
  4. ✅ Check duplicate attendance (409 if exists)
  5. ✅ Face verification (422 if mismatch)
  6. ✅ Location verification (422 if outside geofence)
- **Responses**: 
  - 200: Success
  - 400: Invalid payload
  - 403: Authentication failure
  - 409: Already checked in
  - 412: Face not registered
  - 422: Face or location verification failed

### 6. **Updated AttendanceRecord**
- Removed `selfieImageUrl` field
- Added `verifiedBy: List<String>` field (e.g., `["FACE", "LOCATION"]`)
- Tracks verification methods for audit

### 7. **Auth-Service Updates**
- Added `faceRegistered: Boolean` field to `UserEntity`
- Added `PUT /api/auth/face-registered` endpoint
- Updated `UserResponse` DTO to include `faceRegistered`

---

## Frontend Changes

### 1. **FaceRegistration Component**
- **File**: `frontend/src/app/components/auth/FaceRegistration.jsx`
- Modal dialog for one-time face registration
- Webcam capture with preview
- Converts image to base64 and sends to backend
- Blocks UI until registration complete

### 2. **UserDashboard Integration**
- **File**: `frontend/src/app/components/user/UserDashboard.jsx`
- Checks `faceRegistered` flag after login
- Shows `FaceRegistration` modal if `faceRegistered === false`
- Blocks access to attendance features until registered

### 3. **Updated Check-In Flow** (`UserHome.jsx`)
- Captures face image via webcam before check-in
- Sends `faceImageBase64` (not `selfieImageUrl`) to backend
- Handles error codes:
  - 403: Redirect to login
  - 409: Show "Already checked in"
  - 412: Prompt face registration
  - 422: Show verification failure message

### 4. **API Updates** (`api.js`)
- Added `AttendanceApi.registerFace(faceImageBase64)`
- Updated `AttendanceApi.checkIn()` to use `faceImageBase64` instead of `selfieImageUrl`

### 5. **AuthContext Updates**
- Stores `faceRegistered` flag in user object
- Refreshes user after face registration

---

## Database Schema

### `attendance-service` database:
```javascript
// face_profiles collection
{
  "_id": ObjectId,
  "userId": "EMP001",  // employeeId from JWT
  "faceEmbedding": [0.123, 0.456, ...],  // 128 numbers
  "registeredAt": ISODate
}

// attendance_records collection (updated)
{
  "_id": ObjectId,
  "userId": "EMP001",
  "date": ISODate,
  "checkInTime": ISODateTime,
  "verifiedBy": ["FACE", "LOCATION"],  // NEW
  "latitude": 37.7749,
  "longitude": -122.4194,
  ...
}
```

### `auth-service` database:
```javascript
// users collection (updated)
{
  "_id": ObjectId,
  "email": "user@example.com",
  "employeeId": "EMP001",
  "faceRegistered": true,  // NEW
  ...
}
```

---

## Security Features

✅ **JWT-only identity**: User identity extracted exclusively from JWT token  
✅ **No image storage**: Only embeddings stored (privacy-compliant)  
✅ **Face verification**: 85% similarity threshold required  
✅ **Location verification**: Geofence validation enforced  
✅ **One-time registration**: Face can only be registered once  
✅ **Proxy prevention**: Requires both face match AND location match  

---

## Error Handling

| Code | Meaning | Frontend Action |
|------|---------|----------------|
| 400 | Invalid image/payload | Show error message |
| 403 | Unauthorized | Redirect to login |
| 409 | Already registered/checked in | Show appropriate message |
| 412 | Face not registered | Show registration prompt |
| 422 | Verification failed | Show retry message |

---

## Testing Checklist

- [ ] Register face (first time) → Success
- [ ] Try to register face again → 409 Conflict
- [ ] Check-in with valid face + location → Success
- [ ] Check-in without face registration → 412 Precondition Failed
- [ ] Check-in with wrong face → 422 Unprocessable Entity
- [ ] Check-in outside geofence → 422 Unprocessable Entity
- [ ] Check-in twice same day → 409 Conflict
- [ ] Check-in without JWT → 403 Forbidden

---

## Production Considerations

1. **Face Recognition Model**: Replace `FaceService.generateEmbedding()` with:
   - FaceNet (Google)
   - ArcFace (InsightFace)
   - AWS Rekognition API
   - Azure Face API

2. **Embedding Storage**: Consider encryption at rest for embeddings

3. **Similarity Threshold**: Tune threshold (currently 85%) based on false acceptance/rejection rates

4. **Image Quality**: Add validation for minimum resolution, lighting conditions

5. **Rate Limiting**: Add rate limits to face registration endpoint

6. **Audit Logging**: Log all face verification attempts

---

## Key Files Modified

### Backend:
- `backend/attendance-service/src/main/java/com/presentia/attendance/entity/FaceProfile.java` (NEW)
- `backend/attendance-service/src/main/java/com/presentia/attendance/repository/FaceProfileRepository.java` (NEW)
- `backend/attendance-service/src/main/java/com/presentia/attendance/service/FaceService.java` (NEW)
- `backend/attendance-service/src/main/java/com/presentia/attendance/client/AuthClient.java` (NEW)
- `backend/attendance-service/src/main/java/com/presentia/attendance/controller/AttendanceController.java` (UPDATED)
- `backend/attendance-service/src/main/java/com/presentia/attendance/entity/AttendanceRecord.java` (UPDATED)
- `backend/auth-service/src/main/java/com/presentia/auth/entity/UserEntity.java` (UPDATED)
- `backend/auth-service/src/main/java/com/presentia/auth/controller/AuthController.java` (UPDATED)
- `backend/auth-service/src/main/java/com/presentia/auth/model/dto/AuthDtos.java` (UPDATED)

### Frontend:
- `frontend/src/app/components/auth/FaceRegistration.jsx` (NEW)
- `frontend/src/app/components/user/UserDashboard.jsx` (UPDATED)
- `frontend/src/app/components/user/UserHome.jsx` (UPDATED)
- `frontend/src/lib/api.js` (UPDATED)
- `frontend/src/app/context/AuthContext.jsx` (UPDATED)

---

## Next Steps

1. Test face registration flow end-to-end
2. Test check-in with face verification
3. Replace simplified embedding generation with ML model
4. Add image quality validation
5. Implement audit logging
6. Performance testing with concurrent requests
