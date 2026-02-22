# Presentia – Attendance Record System

Full-stack attendance management with JWT auth, RBAC, geofencing, and reports.

## Architecture

- **Frontend**: React + Vite (port 5173)
- **Gateway**: Spring Cloud Gateway (port 8080)
- **Backend services**: Auth, Attendance, Leave, Geofence, Report (via Eureka)
- **Discovery**: Eureka (port 8761)
- **Database**: MongoDB (port 27017)

## Prerequisites

- Node.js 18+
- Java 17+
- Docker & Docker Compose (recommended for backend)
- MongoDB (if running backend without Docker)

---

## Quick Start (Docker)

### Backend

```bash
cd JavaMainProjectBackend/backend
docker-compose up -d
```

This starts: MongoDB, Discovery, Gateway, Auth, Attendance, Geofence, Leave, Report.

### Frontend

```bash
cd JavaMainProjectFrontend
cp .env.example .env
npm install
npm run dev
```

Frontend: http://localhost:5173  
Gateway API: http://localhost:8080

---

## Environment Variables

### Frontend (`JavaMainProjectFrontend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | API gateway base URL | `http://localhost:8080` |

See `JavaMainProjectFrontend/.env.example`.

### Backend

For local (non-Docker) runs:

- `EUREKA_CLIENT_SERVICEURL_DEFAULTZONE=http://localhost:8761/eureka/`
- `SPRING_DATA_MONGODB_URI=mongodb://localhost:27017/presentia_<service>`
- `SECURITY_JWT_SECRET` (must match across services)

---

## Ports

| Service | Port |
|---------|------|
| Gateway | 8080 |
| Auth | 8081 |
| Attendance | 8082 |
| Geofence | 8083 |
| Leave | 8084 |
| Report | 8085 |
| Discovery | 8761 |
| MongoDB | 27017 |
| Frontend | 5173 |

---

## Smoke Test Flows

1. **Signup / Login**
   - Go to http://localhost:5173
   - Sign up (or log in with existing user)
   - Dashboard should load for User / Manager / Admin

2. **Clock In / Clock Out (User)**
   - User dashboard → Clock In (optional selfie)
   - Check in/out times appear
   - Clock Out when done

3. **Apply Leave (User)**
   - Leave Management → Apply leave
   - Submit type, dates, reason
   - Leave balance updates

4. **Approve Leave (Manager)**
   - Manager dashboard → Request Approvals
   - Pending leaves and regularizations
   - Approve / Reject with optional comments

5. **Generate Report & Export (Admin)**
   - Admin dashboard → Reports
   - Select month and type
   - Export as Excel or PDF

6. **Admin Setup**
   - Admin → Employee Management: list, add, edit users
   - Admin → System Settings: Shifts, Holidays, Geofence areas

---

## Project Structure

```
ProjectFinal-SpringBoot/
├── JavaMainProjectFrontend/   # React + Vite app
│   ├── src/
│   │   ├── app/              # Pages, components
│   │   └── lib/api.js        # API client (JWT, base URL)
│   └── .env.example
└── JavaMainProjectBackend/
    └── backend/
        ├── docker-compose.yml
        ├── gateway-service/
        ├── auth-service/
        ├── attendance-service/
        ├── leave-service/
        ├── geofence-service/
        ├── report-service/
        └── discovery-server/
```

---

## Roles

- **User**: Clock in/out, apply leave, view own attendance
- **Manager**: Who is in, regularizations, team status, approve leave
- **Admin**: Users, shifts, holidays, geofence, reports

---

## Troubleshooting

- **CORS errors**: Ensure frontend uses `VITE_API_BASE_URL=http://localhost:8080` and gateway CORS allows `http://localhost:5173`
- **401 on API calls**: Token may be expired; log out and log in again
- **Services unreachable**: With Docker, ensure discovery-server is up; wait ~30s for services to register
