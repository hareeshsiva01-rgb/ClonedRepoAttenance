// MongoDB Initialization Script
// This script runs when the MongoDB container starts for the first time.
// It creates all required databases and collections for the Presentia project.

// Auth Service Database
db = db.getSiblingDB('presentia_auth');
db.createCollection('users');
print('Created presentia_auth database and users collection');

// Attendance Service Database
db = db.getSiblingDB('presentia_attendance');
db.createCollection('attendance_records');
print('Created presentia_attendance database and attendance_records collection');

// Geofence Service Database
db = db.getSiblingDB('presentia_geofence');
db.createCollection('geofences');
print('Created presentia_geofence database and geofences collection');

// Leave Service Database
db = db.getSiblingDB('presentia_leave');
db.createCollection('leave_requests');
print('Created presentia_leave database and leave_requests collection');

// Report Service Database
db = db.getSiblingDB('presentia_report');
db.createCollection('reports');
print('Created presentia_report database and reports collection');

print('============================================');
print('Presentia MongoDB initialization complete!');
print('============================================');
