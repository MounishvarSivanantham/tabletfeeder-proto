# MediRotary AI — Master Product & Technical Specification

> **Precision in Every Dose: An Autonomous 10-Slot Rotary Tablet Dispensing Appliance featuring Physical Device QR Pairing, AI Prescription Analysis, Automated Meal-Time Scheduling, and 3D Mechatronic Digital Twin Simulation.**

---

## 1. Executive Summary & Product Vision

The **MediRotary AI** appliance is a connected medical robotics and digital twin platform that automates pharmacological dispensing for home patients, eldercare facilities, and clinical environments. It eliminates medication errors through a closed-loop workflow:
1. **Physical Hardware QR Onboarding**: Every physical dispenser chassis is stamped with a unique QR code and serial unit code. Scanning the QR code binds the device 1-to-1 with a secure user credential.
2. **Dual-Mode Setup (Auto vs. Manual)**:
   - **Auto Mode (AI Prescription Engine)**: Users take a photograph of their doctor's paper prescription. An AI vision model extracts medicine names, dosages, frequencies, and meal timings (*Before Food* vs. *After Food* across *Morning*, *Afternoon*, and *Night*). The system automatically assigns optimal radial chambers (Slots 1–10), calculates the total 30-day monthly tablet requirement (including multi-period consumption), and presents an interactive verification card for explicit user authorization.
   - **Manual Mode**: Complete granular control for manual drug cataloging, slot allocation, dosing times, and refill quantities.
3. **Mechatronic Digital Twin & 17-Step Safe Dispensing**: A sub-degree NEMA 17 stepper motor rotates a 120mm 10-slot radial carousel via the shortest angular path. Closed-loop infrared beam-break optical sensors verify that tablets physically drop into the collection tray before recording 21 CFR Part 11 compliant audit logs.

---

## 2. End-to-End System Journey

```mermaid
flowchart TD
    Start([Unbox Smart Tablet Feeder]) --> Connect{Connect Device}
    Connect -->|Scan Chassis QR| QRScan[Camera Scans QR Code]
    Connect -->|Manual Input| UnitCode[Enter Unique Device ID e.g. STF-8820]
    
    QRScan --> DevicePair[Pair Device 1-to-1]
    UnitCode --> DevicePair
    
    DevicePair --> AuthCheck{Existing Account?}
    AuthCheck -->|No| Register[Create Device Login Credentials]
    AuthCheck -->|Yes| Login[Sign In with Email / Password]
    Login -->|Forgot?| ForgotPass[Forgot Password Recovery Flow]
    ForgotPass --> Login
    Register --> Dashboard[Device Ready / Dashboard]
    Login --> Dashboard

    Dashboard --> ModeSelect{Select Configuration Mode}
    
    %% AUTO MODE
    ModeSelect -->|Auto Mode| RxUpload[Upload Doctor's Prescription Photo]
    RxUpload --> AIParser[AI Vision OCR & Pharmacological Extraction]
    AIParser --> ExtractData["Extracted Data:
    • Tablet Name & Dosage
    • Meal Timing: Before / After Food
    • Periods: Morning, Afternoon, Night"]
    ExtractData --> SlotOptimizer[Auto-Recommend Slot Assignment 1-10]
    SlotOptimizer --> MonthCalc["Monthly Dosage Calculation:
    e.g. 2 Doses/Day × 30 Days = 60 Tablets"]
    MonthCalc --> UserVerify["User Verification & Safety Review:
    Confirm Drug, Slot Order & Quantity"]
    UserVerify -->|Approved| Authorize["User Authorizes Schedule & Fills Carousel"]
    UserVerify -->|Edit| AdjustPlan[Manually Adjust Extracted Details]
    AdjustPlan --> Authorize

    %% MANUAL MODE
    ModeSelect -->|Manual Mode| ManualEntry["Manual Configuration:
    • Select Chamber Slot 1-10
    • Input Drug Name & Strength
    • Set Schedule & Meal Timings
    • Enter Stock Count"]
    ManualEntry --> Authorize

    %% DISPENSING
    Authorize --> SystemReady[System Armed & Active]
    SystemReady --> RTCClock{Scheduled Time Reached?}
    RTCClock -->|Yes| DispenseSeq[Execute 17-Step Dispensing Sequence]
    DispenseSeq --> OpticalVerify{Optical Drop Verified?}
    OpticalVerify -->|Yes| SuccessLog[Log Event & Decrement Stock]
    OpticalVerify -->|No| JamAlert[Trigger Jam / Missed Drop Alert]
```

---

## 3. Hardware Device Pairing & Authentication Architecture

### 3.1 QR Code & Unique Device Code Onboarding
- **Physical Chassis QR Code**: Every hardware unit features a laser-etched QR code on the feeder housing containing a signed onboarding payload:
  ```json
  {
    "deviceUid": "STF-7740-921A",
    "model": "STF-10X-REV2",
    "macAddress": "70:04:1B:A2:4E:90",
    "pairingNonce": "e8d91f2c90ab"
  }
  ```
- **Manual Device Code Fallback**: If the camera is unavailable, the user types the 10-character alphanumeric **Unit Code** printed beneath the QR code (e.g., `STF-7740-921A`).

### 3.2 1-Device to 1-Login Account Binding
- To enforce clinical accountability and prevent unauthorized cross-dispensing, **one physical device binds strictly to one primary user credential** in the database.
- Attempting to pair an already-registered device requires factory unlinking or primary account authorization.

### 3.3 Authentication Capabilities
- **Registration**: Email, Password (hashed via bcrypt/Argon2), Full Name, Emergency Contact Phone.
- **Login**: Device UID verification + Password authentication with JWT session token.
- **Forgot Password Recovery**: Secure token-based password reset via email/SMS link with a 15-minute expiry.

---

## 4. Operating Modes: Auto (AI-Powered) vs. Manual

### 4.1 Auto Mode — AI Prescription Analysis & Scheduling

```
┌────────────────────────────────────────────────────────────────────────┐
│                        PRESCRIPTION PHOTO UPLOAD                       │
│                       [ Captured via Camera / File ]                   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   AI MULTIMODAL EXTRACTION ENGINE                      │
│   • OCR Text Parsing & Clinical NER (Named Entity Recognition)         │
│   • Drug Identification: Name, Strength, Unit                         │
│   • Meal Context: [BEFORE FOOD] or [AFTER FOOD]                       │
│   • Daily Dosing Periods: [MORNING (08:00)] [NOON (13:00)] [NIGHT (20:00)]│
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│              AUTO-RECOMMENDED RADIAL CABINET FILL PLAN                 │
│   Chamber 1 ──> Metformin 500mg (Slot 1)                               │
│   Chamber 2 ──> Atorvastatin 20mg (Slot 2)                             │
│   Chamber 3 ──> Lisinopril 10mg (Slot 3)                               │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                MONTHLY CONSUMPTION & REFILL CALCULATOR                 │
│   Formula: (Doses per Day) × 30 Days = Total Monthly Count             │
│   • Metformin: Morning (1) + Night (1) = 2/day × 30 = 60 Tablets       │
│   • Chamber Capacity = 10 tablets -> Suggests 6 fill batches / refill  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│               USER VERIFICATION & AUTHORIZATION GATE                   │
│   [✓] Review Extracted Schedule & Warnings                             │
│   [✓] Confirm Physical Loading into Designated Slots                   │
│   [ BUTTON: "AUTHORIZE & ACTIVATE DISPENSER" ]                         │
└────────────────────────────────────────────────────────────────────────┘
```

#### Detailed Auto Mode Steps:
1. **Prescription Capture**: The user uploads an image (JPG/PNG/HEIC) of a handwritten or printed prescription.
2. **AI Clinical Extraction**:
   - Analyzes Rx entities and extracts:
     - `medicineName`: e.g., "Metformin Hydrochloride"
     - `dosage`: e.g., 500, `unit`: "mg"
     - `mealTiming`: `BEFORE_FOOD` or `AFTER_FOOD`
     - `periods`: Binary indicators across:
       - **Morning (`MRNG`)**: Standardized to `08:00 AM`
       - **Afternoon (`AFTERNOON`)**: Standardized to `01:00 PM`
       - **Night (`NIGHT`)**: Standardized to `08:00 PM`
3. **Optimal Slot Allocation**:
   - The algorithm assigns unassigned radial chambers ($1 \dots 10$) in sequential order.
   - Prevents mixing different drugs within the same chamber.
4. **Monthly Dosage Calculator**:
   - Automatically computes monthly needs:
     $$\text{Daily Total} = \sum (\text{Qty}_{\text{morning}} + \text{Qty}_{\text{afternoon}} + \text{Qty}_{\text{night}})$$
     $$\text{Monthly Requirement} = \text{Daily Total} \times 30 \text{ Days}$$
   - *Example Scenario*: If Metformin is prescribed 1 tablet in the Morning (After Food) and 1 tablet at Night (After Food):
     - Daily count: $1 + 1 = 2 \text{ tablets/day}$.
     - 30-day monthly requirement: $2 \times 30 = 60 \text{ tablets}$.
     - Since slot capacity is 10 tablets, the system creates an initial load instruction (10 tablets) and schedules automatic low-stock refill reminders when remaining inventory drops $\le 3$.
5. **Interactive Verification & User Authorization**:
   - The parsed schedule is presented in a high-clarity clinical verification modal.
   - The user inspects the drug names, assigned slot numbers, meal instructions, and monthly tablet estimates.
   - The user must explicitly click **"Confirm & Authorize Schedule"** to lock the parameters and write them to the feeder's database.

---

### 4.2 Manual Mode — Direct Operator Control
For over-the-counter vitamins, non-prescription supplements, or manual overrides:
- Direct selection of any radial slot (1 to 10).
- Manual input of tablet title, active dosage, form factor (round/oval/capsule), and color tag.
- Independent schedule creator: custom hours/minutes, frequency (`ONCE`, `DAILY`, `MULTIPLE_DAILY`), and meal timing tags.
- Manual inventory stock adjustments and refill logging.

---

## 5. Mechatronic Digital Twin & Kinematics Specification

```
                          Slot 1 (0° - Home)
                                 ▲
                        10       │       2
                    (324°) ╲     │     ╱ (36°)
                            ╲    │    ╱
                      9 ─────●─────── 3 (72°)
                    (288°)  ╱ 120mm  ╲
                           ╱  Rotor   ╲
                       8  ╱      │     ╲ 4 (144°)
                     (252°)      ▼
                               6 (180°)
```

### 5.1 Physical Geometry & Stepper Kinematics
- **Rotor Disc**: Ø120mm carousel with 10 cylindrical chambers positioned at $36.0^\circ$ increments:
  $$\theta_n = (n - 1) \times 36^\circ \quad \text{for slot } n \in \{1, \dots, 10\}$$
- **Actuator**: NEMA 17 Stepper Motor ($1.8^\circ$ step angle = 200 full steps/rev).
- **Driver**: TMC2209 silent stepper driver operating at 1/16 microstepping ($3,200 \text{ microsteps/rev} \implies 0.1125^\circ/\text{microstep}$).
- **Shortest-Path Rotation**:
  $$\Delta\theta = (\theta_{\text{target}} - \theta_{\text{current}}) \pmod{360^\circ}$$
  - If $\Delta\theta \le 180^\circ$: Stepper turns **Clockwise (CW)**.
  - If $\Delta\theta > 180^\circ$: Stepper turns **Counter-Clockwise (CCW)** by $(360^\circ - \Delta\theta)$.

### 5.2 Sensor Systems
| Sensor | Technology | Placement | Purpose |
| :--- | :--- | :--- | :--- |
| **Home Sensor** | Hall-Effect Switch | Rotor Hub (0° Index) | Closed-loop zero-reference calibration |
| **Drop Sensor** | Infrared Optical Beam-Break | Discharge Chute Funnel | Confirms physical tablet drop ($<5\text{ms}$ response) |
| **Slot Switch** | Microswitch / Proximity | Under Chamber Disc | Verifies presence of tablets in active chamber |
| **Current / Jam**| TMC2209 StallGuard (EMF) | Motor Power Line | Instant halt upon mechanical jam or torque spike |

### 5.3 17-Step Deterministic Dispensing Sequence
```mermaid
sequenceDiagram
    autonumber
    participant Engine as Dispense Controller
    participant Motor as Stepper Motor
    participant Chute as Optical Sensor
    participant DB as MongoDB Atlas
    participant User as Patient / User

    Engine->>Engine: 1. Validate System State == READY & E-Stop Clear
    Engine->>DB: 2. Query Slot Inventory > 0
    Engine->>Engine: 3. Compute Shortest Angle to Target Slot
    Engine->>Motor: 4. Actuate Stepper CW/CCW
    Motor-->>Engine: 5. Target Angle Reached (±0.5° Tolerance)
    Engine->>Engine: 6. Check Chamber Microswitch Occupied
    Engine->>Engine: 7. Settle Vibration (200ms Dwell)
    Engine->>Engine: 8. Trigger Solenoid Drop Gate
    Engine->>Chute: 9. Start Optical Detection Window (2500ms)
    Chute-->>Engine: 10. Beam-Break Triggered (Tablet Passed)
    Engine->>Engine: 11. Confirm Successful Fall
    Engine->>DB: 12. Decrement Slot Inventory (Qty - 1)
    Engine->>DB: 13. Write Dispense Event Audit Log
    Engine->>Motor: 14. Rotate Rotor Back to Home (0°)
    Motor-->>Engine: 15. Home Sensor Confirmed
    Engine->>Engine: 16. Return Status to STANDBY / READY
    Engine->>User: 17. Alert User: Dose Ready in Tray (Audio/Visual)
```

---

## 6. Database Schema (Prisma + MongoDB Atlas)

Configured for MongoDB replica sets using native ObjectIds mapped from UUIDs and auto-integers.

```prisma
datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// 1-to-1 Device Pairing & Authentication
model Device {
  id              String        @id @default(uuid()) @map("_id")
  deviceUid       String        @unique // e.g. "STF-7740-921A"
  model           String        @default("STF-10X-REV2")
  macAddress      String?
  registeredAt    DateTime      @default(now())
  user            User?         @relation(fields: [userId], references: [id])
  userId          String?       @unique
}

model User {
  id              String        @id @default(uuid()) @map("_id")
  email           String        @unique
  passwordHash    String
  fullName        String
  phone           String?
  resetToken      String?
  resetExpires    DateTime?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
  device          Device?
  prescriptions   Prescription[]
}

// AI-Processed Prescription Records
model Prescription {
  id              String        @id @default(uuid()) @map("_id")
  userId          String
  imageUrl        String
  rawOcrText      String?
  verified        Boolean       @default(false)
  authorizedAt    DateTime?
  createdAt       DateTime      @default(now())
  user            User          @relation(fields: [userId], references: [id])
  medicines       Medicine[]
}

// Pharmaceutical Catalogue
model Medicine {
  id                String             @id @default(uuid()) @map("_id")
  prescriptionId    String?
  name              String
  dosage            Float
  unit              String             @default("mg") // "mg" | "mcg" | "tablet"
  tabletType        String             @default("round") // "round" | "oval" | "capsule"
  color             String             @default("#4ade80")
  lowStockThreshold Int                @default(3)
  active            Boolean            @default(true)
  createdAt         DateTime           @default(now())
  updatedAt         DateTime           @updatedAt
  prescription      Prescription?      @relation(fields: [prescriptionId], references: [id])
  slots             Slot[]
  schedules         DoseSchedule[]
  dispensingEvents  DispensingEvent[]
}

// 10 Radial Feeder Chambers
model Slot {
  id               Int              @id @map("_id") // 1 through 10
  medicineId       String?
  quantity         Int              @default(0)
  capacity         Int              @default(10)
  medicine         Medicine?        @relation(fields: [medicineId], references: [id])
  dispensingEvents DispensingEvent[]
}

// Dosing Schedules with Meal & Period Timing
model DoseSchedule {
  id                 String           @id @default(uuid()) @map("_id")
  medicineId         String
  slotId             Int
  time               String           // "08:00", "13:00", "20:00"
  period             String           @default("MORNING") // "MORNING" | "AFTERNOON" | "NIGHT"
  mealTiming         String           @default("AFTER_FOOD") // "BEFORE_FOOD" | "AFTER_FOOD" | "WITH_FOOD"
  quantity           Int              @default(1)
  monthlyRequirement Int              @default(30) // Calculated: Doses/day * 30
  frequency          String           @default("DAILY") // "DAILY" | "ONCE"
  enabled            Boolean          @default(true)
  lastDispensed      DateTime?
  createdAt          DateTime         @default(now())
  updatedAt          DateTime         @updatedAt
  medicine           Medicine         @relation(fields: [medicineId], references: [id])
  dispensingEvents   DispensingEvent[]
}

// Historical Dispensing Audit Record
model DispensingEvent {
  id             String        @id @default(uuid()) @map("_id")
  timestamp      DateTime      @default(now())
  scheduleId     String?
  medicineId     String
  slotId         Int
  quantity       Int
  successful     Boolean
  failureReason  String?
  medicine       Medicine      @relation(fields: [medicineId], references: [id])
  slot           Slot          @relation(fields: [slotId], references: [id])
  schedule       DoseSchedule? @relation(fields: [scheduleId], references: [id])
}

// System-wide Event & Fault Audit Trail
model SystemEvent {
  id          String   @id @default(uuid()) @map("_id")
  timestamp   DateTime @default(now())
  type        String   // "QR_PAIRED", "RX_ANALYZED", "DOSE_DISPENSED", "JAM", "E_STOP"
  description String
  severity    String   @default("INFO") // "INFO" | "WARNING" | "ERROR" | "CRITICAL"
  status      String   @default("OK")   // "OK" | "FAILED"
  slotId      Int?
  medicineId  String?
}
```

---

## 7. REST API Reference

Backend server operates on `http://localhost:3001` with CORS enabled for `http://localhost:5173`.

### 7.1 Device Onboarding & Authentication
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/verify-device` | Validates QR code or manual unit code (`deviceUid`). |
| `POST` | `/api/auth/register` | Creates 1-to-1 account credentials linked to verified `deviceUid`. |
| `POST` | `/api/auth/login` | Authenticates device account and returns JWT token. |
| `POST` | `/api/auth/forgot-password` | Initiates password recovery email with reset token. |
| `POST` | `/api/auth/reset-password` | Resets password using verification token. |

### 7.2 AI Prescription Engine
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/prescriptions/upload` | Uploads doctor's prescription image. |
| `POST` | `/api/prescriptions/analyze` | AI analysis extracting medicine, dosage, periods, and meal timing. |
| `POST` | `/api/prescriptions/calculate-monthly`| Calculates 30-day tablet demand and suggests chamber allocation. |
| `POST` | `/api/prescriptions/authorize` | User authorizes extracted schedule, automatically populating slots. |

### 7.3 Medicines & Schedule Management
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/medicines` | Retrieves registered medicines catalog. |
| `POST` | `/api/medicines` | Creates new manual medicine profile. |
| `GET` | `/api/schedules` | Retrieves all dosing schedules with meal relations. |
| `POST` | `/api/schedules` | Creates scheduled dose (time, period, meal timing, slot). |
| `PUT` | `/api/schedules/:id` | Toggles or edits schedule properties. |

### 7.4 Inventory, Sensors & Simulation
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/inventory` | Returns current state of all 10 radial chambers. |
| `POST` | `/api/inventory/refill` | Batch refills chamber tablets: `{ slotId, medicineId, quantity }`. |
| `POST` | `/api/simulation/dispense` | Records real-time dispensing execution and decrements inventory. |
| `POST` | `/api/simulation/emergency-stop` | Signals immediate emergency halt across backend and logs critical event. |
| `GET` | `/api/simulation/analytics` | Returns aggregated dispensing metrics, adherence %, and failure breakdown. |
| `GET` | `/api/events` | Fetches filtered 21 CFR Part 11 audit records. |

---

## 8. Frontend Structure & Key Components

```
frontend/src/
├── components/
│   ├── 3d/
│   │   ├── DispenserAssembly3D.tsx    # Complete Three.js assembly, exploded view, cutaways
│   │   ├── RotaryDisc3D.tsx           # 10-slot rotor disc with pill geometries
│   │   ├── MotorBase.tsx              # NEMA 17 stepper body & shaft mount
│   │   └── DiscScene.tsx              # R3F canvas, lights, shadows & orbit controls
│   ├── cards/
│   │   ├── StatusCard.tsx             # Telemetry summary cards
│   │   ├── SensorCard.tsx             # Live optical, home & jam sensor badges
│   │   └── CadSpecsCard.tsx           # Mechanical specs (120mm rotor, 36° index)
│   ├── controls/
│   │   ├── SimulationControls.tsx     # Start, pause, step, speed selector (1×-600×)
│   │   ├── EmergencyStop.tsx          # Industrial E-stop switch
│   │   ├── FaultInjector.tsx          # Inject jam, sensor fail, empty slot
│   │   └── CadControlToolbar.tsx      # Exploded view & cutaway toggles
│   └── layout/
│       ├── AppLayout.tsx              # Master responsive frame
│       ├── Header.tsx                 # Command masthead, RTC clock & ledger toggle
│       ├── Sidebar.tsx                # 10-stage operator navigation pipeline
│       └── StatusPanel.tsx            # Telemetry ledger right drawer
├── pages/
│   ├── LandingPage.tsx                # Front overview & radial chamber inspector
│   ├── DashboardPage.tsx              # System metrics & rapid manual dispensing
│   ├── SimulatorPage.tsx              # 17-step workflow monitor & controls
│   ├── MechanismPage.tsx              # Real-time 3D Digital Twin inspection
│   ├── MedicinesPage.tsx              # Drug catalogue manager
│   ├── SchedulePage.tsx               # Dosing schedules with meal & period tags
│   ├── InventoryPage.tsx              # 10-chamber radial stock manager
│   ├── SensorsPage.tsx                # Sensor diagnostics & fault status
│   ├── EventsPage.tsx                 # 21 CFR Part 11 event audit log
│   ├── AnalyticsPage.tsx              # Recharts adherence & throughput charts
│   └── SettingsPage.tsx               # Kinematic RPM, microsteps & acceleration
├── simulation/
│   ├── SimulationEngine.ts            # Master simulation loop and schedule trigger
│   ├── RotaryDisc.ts                  # Shortest-path rotational kinematics (CW/CCW)
│   ├── MotorSimulator.ts              # Stepper motor velocity profiling
│   ├── SensorSimulator.ts             # Optical beam-break, home & jam models
│   └── DispensingSequencer.ts         # 17-step state machine with safety interlocks
└── stores/
    └── simulationStore.ts             # Zustand reactive telemetry store
```

---

## 9. Setup, Configuration & Running Guide

### 9.1 Environment Variables
Create or verify `.env` in the root workspace and `backend/.env`:
```env
# Server & API
VITE_API_URL=http://localhost:3001
PORT=3001
NODE_ENV=development

# MongoDB Atlas Connection String
DATABASE_URL="mongodb+srv://<username>:<password>@tabletfeeder.prtdzcr.mongodb.net/tabletfeeder?retryWrites=true&w=majority&compressors=zlib"
```

### 9.2 Commands
```bash
# 1. Install root, frontend, and backend dependencies
npm install

# 2. Generate Prisma Client for MongoDB
npm run db:generate --workspace=backend

# 3. Push schema to MongoDB Atlas
npm run db:push --workspace=backend

# 4. Seed initial demonstration medicines, slots, and schedules
npm run db:seed --workspace=backend

# 5. Start both Frontend and Backend development servers
npm run dev

# 6. Execute unit tests
npm test

# 7. Production build validation
npm run build
```

---

## 10. Summary Matrix: Auto vs. Manual Workflow

| Attribute | Auto Mode (AI Rx Workflow) | Manual Mode |
| :--- | :--- | :--- |
| **Input Source** | Photo of Doctor's Paper Prescription | Direct Manual Form Input |
| **Parsing Method**| Multimodal AI Vision OCR & NER Extraction | Operator Keyboard Entry |
| **Timing Class** | Automated (`BEFORE_FOOD`, `AFTER_FOOD`) | Manual selection from dropdown |
| **Daily Periods** | Automated (`MORNING`, `AFTERNOON`, `NIGHT`) | Custom specific clock timestamps |
| **Chamber Assign**| Auto-allocated to available slots (1–10) | Operator selects specific slot |
| **Monthly Estimate**| Automatic calculation: $\text{Daily} \times 30$ | Operator calculates replenishment |
| **Verification Gate**| Interactive Verification Card + Authorization | Direct Save |
| **Target User** | Everyday Patient, Eldercare Nurse | Biomedical Engineer, System Admin |

---

*Smart Tablet Feeder — Precision Biomedical Simulation, Autonomous AI Prescription Scheduling & 3D Mechatronic Prototype.*
