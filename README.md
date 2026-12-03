# RentMyRide — Full-Stack Vehicle Rental Management Platform
### MERN Stack Conversion of SmartFleet C++ Milestones (1–4)
*Developed as a high-performance College Micro-Project Demonstration*

---

## 🚗 Project Overview
**RentMyRide** is a full-stack commercial-grade vehicle rental management web platform built using the MERN stack (MongoDB, Express.js, React.js, Node.js). 

It converts the computational foundation and business logic of four C++ development milestones into a modern, responsive web application:
1. **Milestone 1 (Vehicle Inventory & Console Base):** Converted to rich Mongoose models, inventory indexing, and dynamic vehicle card listings.
2. **Milestone 2 (Dynamic Pricing & Rental Duration Logic):** Configurable category multipliers (SUV 1.25x, Sedan 1.10x, Luxury 1.50x), GST (18%) tax computation, refundable security deposits, and late return fees.
3. **Milestone 3 (File Persistence & Conflict Resolution):** Replaced flat text files with MongoDB Mongoose schemas + an embedded ACID JSON file persistence fallback (`server/data/db.json`) ensuring data persists across restarts.
4. **Milestone 4 (Smart Reservation Locking & Algorithmic Validation):** Complete backend date-overlap detection engine (`existingPickup < requestedReturn && existingReturn > requestedPickup`), atomic reservation locks, and 19 automated unit/integration/security tests.

---

## 🌟 Key Architecture & Capabilities

### 1. User Roles & Permission Matrix
- **Customer Portal**: Vehicle discovery with 6 category filters, price slider, transmission & fuel selectors, interactive date calendar, KYC verification submission (DL + Govt ID), date conflict detection, backend price calculator, simulated payment gateway with printable receipts, and trip review submission.
- **Vehicle Owner Portal**: Fleet inventory CRUD, vehicle photo uploads, daily rental pricing, booking request approval/rejection, return management with late return fee calculation, maintenance toggle (`Under Maintenance` blocks reservations), and monthly revenue analytics via Recharts.
- **Admin Command Center**: Platform-wide monitoring, user account suspension/activation, vehicle listing approvals, KYC document verification queue, global dynamic pricing & tax configuration, and financial reports calculated strictly from verified payments.

### 2. Smart Double-Booking Prevention Algorithm
```javascript
// Conflicting overlap algorithm (Server-side validation)
existingPickup < requestedReturn && existingReturn > requestedPickup
```
- Completely eliminates duplicate reservations on the same vehicle.
- Employs an in-memory reservation mutex lock to prevent race conditions during simultaneous checkout requests.
- Cancelled or rejected bookings automatically release dates back to the available pool.

### 3. Dual Database Persistence Layer
- **Real MongoDB Support**: Connects directly to local MongoDB (`mongodb://127.0.0.1:27017/rentmyride`) or MongoDB Atlas.
- **Embedded Resilient JSON Storage**: If MongoDB service is offline during evaluation, the server automatically boots in persistent embedded storage mode (`server/data/db.json`), guaranteeing **100% uptime, zero crashes, and full data persistence across restarts**.

---

## 🔑 Pre-Seeded Demonstration Accounts

For convenient evaluation, the platform includes one-click login buttons on the login screen, pre-seeded with realistic data:

| Role | Email | Password | Access Details |
| :--- | :--- | :--- | :--- |
| **Platform Admin** | `admin@rentmyride.com` | `admin123` | Full control, approvals, KYC audits, pricing configuration |
| **Vehicle Owner 1** | `owner1@rentmyride.com` | `owner123` | Mumbai Fleet (Swift, City, Creta, BMW 5 Series, Activa) |
| **Vehicle Owner 2** | `owner2@rentmyride.com` | `owner123` | Pune Fleet (Innova Crysta, Nexon EV, Classic 350, Duke 390) |
| **Verified Customer** | `rahul@gmail.com` | `customer123` | KYC Verified — Eligible to book any vehicle immediately |
| **Pending KYC Customer**| `priya@gmail.com` | `customer123` | KYC Pending — Test admin approval workflow |
| **Unverified Customer** | `amit@gmail.com` | `customer123` | No KYC — Demonstrates booking restriction |

---

## 🚀 Installation & Quick Start

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm**: v9.0.0 or higher

### Step 1: Open Project Directory
```powershell
cd C:\Users\ganot\.gemini\antigravity\scratch\rentmyride
```

### Step 2: Install Dependencies
```powershell
# Install root, server, and client dependencies
npm run install:all
```

### Step 3: Seed Database (Optional — Auto-seeds on first launch)
```powershell
npm run seed
```

### Step 4: Run Application
#### Option A: Run Full-Stack Simultaneously (Single Terminal)
```powershell
# Builds frontend and serves both React and API from port 5000
cd server
npm start
```
*Open [http://localhost:5000](http://localhost:5000) in your browser.*

#### Option B: Run in Development Mode (Two Terminals)
**Terminal 1 (Backend API):**
```powershell
cd server
npm start
# Server listens on http://localhost:5000
```

**Terminal 2 (Frontend with Vite HMR):**
```powershell
cd client
npm run dev
# Frontend runs on http://localhost:5173 with API proxy to 5000
```

---

## 🧪 Automated Testing Suite (Milestone 4)

Run all 19 automated tests covering unit, integration, and security constraints:

```powershell
cd server
npm test
```

### Test Suite Coverage:
```text
--- 1. UNIT TESTS ---
  ✓ PASS: Valid phone number accepted (at least 10 digits)
  ✓ PASS: Invalid phone number rejected (< 10 digits)
  ✓ PASS: Valid rental duration accepted (1 or more days)
  ✓ PASS: Invalid rental duration rejected (return before pickup throws error)
  ✓ PASS: Rental price calculated correctly (Base = Rate x Days)
  ✓ PASS: Tax calculation correct (18% on base rental)
  ✓ PASS: Dynamic pricing calculation correct (SUV 1.25x category multiplier)

--- 2. INTEGRATION TESTS ---
  ✓ PASS: Customer registration works and saves hashed user
  ✓ PASS: Login authentication matches bcrypt password
  ✓ PASS: KYC status verification workflow works
  ✓ PASS: Unverified customers cannot book (Business Rule Check)
  ✓ PASS: Available vehicles can be identified and checked
  ✓ PASS: Double booking is rejected for overlapping dates (SmartFleet Algorithm)
  ✓ PASS: Simulated payment status updates booking to Confirmed
  ✓ PASS: Vehicle return updates availability and records late fees

--- 3. SECURITY TESTS ---
  ✓ PASS: Passwords are never stored in plain text (Bcrypt hash validation)
  ✓ PASS: Invalid JWT token signature is rejected
  ✓ PASS: Role permissions are enforced (Customer cannot perform Owner/Admin actions)
  ✓ PASS: Users cannot modify or cancel another customer's booking

========================================================
TEST SUMMARY: 19 PASSED, 0 FAILED
========================================================
```

---

## 📋 Complete User Journey Demonstration Guide

Follow these steps for a complete practical evaluation or viva demonstration:

1. **Customer Registration & KYC Verification**:
   - Go to [http://localhost:5000/login](http://localhost:5000/login) and click **"Verified Renter"** (or register a new user).
   - Navigate to **KYC Verification** to view uploaded driving license and Aadhaar documentation.
2. **Explore & Date-Based Collision Check**:
   - Click **"Explore Vehicles"**, filter by **SUV** or **Luxury Car**.
   - Select dates (e.g. 10 Dec to 13 Dec for Honda City). Notice how the system flags existing reservations and prevents conflict.
   - Select non-overlapping dates. Notice how the live calculator automatically updates: Base Daily Rate × Category Multiplier (1.25x for SUV) + 18% GST + Security Deposit.
3. **Reservation & Simulated Payment**:
   - Click **"Proceed to Book Ride"** to review the reservation summary.
   - Click **"Confirm & Pay"** to open the clearly labelled **Simulated Payment Gateway**.
   - Test both states: **Simulate Failed Payment** (verifies decline handling) and **Simulate Successful Payment** (confirms reservation).
   - Click **"View & Print Official Receipt"** to inspect or print the formatted invoice.
4. **Owner Management & Vehicle Return**:
   - Log out and click **"Owner Demo"** on the login page.
   - View fleet metrics, fleet utilization %, and monthly revenue chart via Recharts.
   - Open **"Booking Requests"** and click **"Record Return"** on a completed booking to calculate late fees and optionally flag the vehicle for maintenance.
5. **Admin Platform Audits & Pricing Configuration**:
   - Log out and click **"Admin Demo"**.
   - View real-time revenue analytics, user suspension toggles, and pending KYC verification requests.
   - Modify **Dynamic Pricing Multipliers** (e.g. adjust SUV multiplier from 1.25x to 1.30x) and save changes instantly across the platform.

---

## 📁 Repository Structure
```text
rentmyride/
├── package.json               # Root scripts
├── README.md                  # Project documentation & viva guide
├── .env.example               # Environment template
│
├── server/                    # Node.js + Express REST API
│   ├── config/                # Database connection & persistence engine
│   ├── controllers/           # Auth, Vehicle, Booking, Payment, KYC, Pricing controllers
│   ├── middleware/            # JWT authentication, role guards, multer upload, errors
│   ├── models/                # 9 Mongoose schemas (User, Vehicle, Booking, Payment, KYC, etc.)
│   ├── routes/                # Express REST endpoints
│   ├── utils/                 # Pricing calculator, overlap engine, seeder
│   ├── tests/                 # Automated test runner (19 tests)
│   ├── uploads/               # Stored documents & vehicle photographs
│   ├── data/                  # db.json ACID local backup
│   └── server.js              # Express app entry & static frontend server
│
└── client/                    # React 18 + Vite Frontend
    ├── src/
    │   ├── context/           # AuthContext (state, login, register, token)
    │   ├── services/          # Axios HTTP client with JWT interceptor
    │   ├── components/        # Reusable UI cards, Navbar, Footer, Badges
    │   ├── pages/             # Home, Browse, Details, Checkout, Simulated Payment, Receipt, KYC
    │   └── dashboards/        # Customer, Owner, and Admin dashboards (Recharts)
    ├── tailwind.config.js     # Tailwind CSS automotive theme configuration
    └── vite.config.js         # Vite configuration with API proxy
```

---

## ⚖️ Project License & Academic Integrity
Developed as a Full-Stack MERN College Micro-Project based on SmartFleet Milestones. All payment gateways and KYC verification channels are operating in safe, simulated demonstration mode.
