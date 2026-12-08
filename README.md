# MediSlot — Clinic Appointment Booking System

**Course:** ITUE301 · Open-Book Practical Examination (Set B)  
**Repository:** `itue301-exam-24dit061-B`

MediSlot is a full-stack clinic appointment booking platform built with **React (Vite)**, **Express.js**, and **MongoDB with Mongoose**. Patients can register, log in, book in-person or video consultations with automatic fee calculation, filter and cancel bookings, and doctors can manage availability while frequently read doctor listings are served via in-memory caching and appointment reminders run asynchronously via a Node.js `EventEmitter`.

---

## Folder Structure

```text
itue301-exam-24dit061-B/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── seed.js
│   ├── config/
│   │   ├── constants.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   └── utils/
│       ├── cache.js
│       └── dateUtils.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── config.js
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        └── pages/
            ├── BookAppointmentPage.jsx
            ├── DoctorPanel.jsx
            ├── LoginPage.jsx
            └── MyAppointmentsPage.jsx
```

---

## MongoDB Setup

1. Ensure MongoDB Community Server is installed and running locally (on Windows, verify the `MongoDB` service is `RUNNING`, or start `mongod` on `127.0.0.1:27017`).
2. Configure `MONGO_URI` in `backend/.env` (default local URI: `mongodb://127.0.0.1:27017/medislot`).
3. Seed the database with 4 doctors (including 1 unavailable doctor) plus sample doctor and patient accounts:
   ```bash
   cd backend
   npm run seed
   ```
   Seeded test credentials (password for both: `Password@123`):
   - **Doctor:** `doctor@medislot.in` (`role: "doctor"`)
   - **Patient:** `patient@medislot.in` (`role: "patient"`)

---

## Running the Backend

1. Navigate to `backend/` and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=replace_with_a_strong_jwt_secret
   ```
3. Seed initial data (if not already done):
   ```bash
   npm run seed
   ```
4. Start the backend server using either:
   ```bash
   node server.js
   ```
   or
   ```bash
   npm start
   ```

---

## Running the Frontend

1. Navigate to `frontend/` and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Create `frontend/.env` from `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Create a production build:
   ```bash
   npm run build
   ```

---

## Task 2: Lazy Loading Bundle Size Measurement

Production builds (`npm run build` via Vite) were measured before and after converting `DoctorPanel` to `React.lazy(() => import('./pages/DoctorPanel'))` with `Suspense`:

| Build State | Main JS Bundle | Main JS (gzip) | Separate `DoctorPanel` Chunk |
| :--- | :--- | :--- | :--- |
| **Before lazy loading** (`index-DL3rDA_U.js`) | `277.33 kB` | `87.53 kB` | None (bundled in main JS) |
| **After lazy loading** (`index-CNjE9LNL.js`) | `277.54 kB` | `87.76 kB` | `DoctorPanel-DwPxMkJh.js` (`1.17 kB`, gzip `0.62 kB`) |

`DoctorPanel` is emitted into its own chunk (`DoctorPanel-DwPxMkJh.js`), so the browser downloads doctor-only code on demand only when a doctor navigates to `/doctor`.

---

## Task 3: Richardson Maturity Model Level

This API reaches **Level 2** of the Richardson Maturity Model.  
It exposes distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) paired with appropriate HTTP methods (`GET`, `POST`, `PATCH`) and standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links.

---

## Task 5: Caching, Asynchronous Events & Scaling Analysis

### (b) `GET /api/v1/doctors` Cache Response-Time Evidence

Measured server response times (`requestLogger` duration in ms) across 3 cache `MISS` requests (after `PATCH /api/v1/doctors/:id` invalidation) and 3 cache `HIT` requests:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| 1 | `12.43 ms` | `0.65 ms` |
| 2 | `3.95 ms` | `0.83 ms` |
| 3 | `2.48 ms` | `1.11 ms` |
| **Average** | **`6.29 ms`** | **`0.86 ms`** |

Serving `GET /api/v1/doctors` from `node-cache` (`HIT`, avg `0.86 ms`) is over 7× faster than querying MongoDB (`MISS`, avg `6.29 ms`) because it avoids database network round-trips and BSON deserialization.

### (c) Non-Blocking EventEmitter Console Evidence

`POST /api/v1/appointments` emits `appointment-booked` and immediately sends `201 Created`, while `listeners/reminderListener.js` completes the 2-second simulated SMS reminder in the background:

```text
[REMINDER] start [2026-12-08T08:13:44.438Z] Sending SMS reminder for MS1796717624426823 (Dr. Ananya Sharma, 2026-12-20 10:00)
[POST] [/api/v1/appointments] [201] [22.79 ms]
...
[REMINDER] done [2026-12-08T08:13:46.447Z] SMS reminder sent for MS1796717624426823
```

### (d) Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 instances breaks **stateless service design** because `node-cache` and the in-process `EventEmitter` keep state local to each Node process: invalidating `'doctors:all'` on Instance A leaves stale cache entries on Instances B and C, and an `EventEmitter` crash/restart drops pending reminders while overloading individual API pods instead of a shared worker pool. Additionally, the `findOne` + `create` slot-clash check has a race condition across concurrent requests on different instances, allowing double bookings. To scale cleanly, replace `node-cache` with a shared **Redis** cache, replace the in-process `EventEmitter` with a durable **message queue/broker** (e.g., BullMQ/Redis or RabbitMQ) consumed by worker processes, and enforce clash prevention atomically in MongoDB using a **unique partial index** (`{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }`) or transactions.
