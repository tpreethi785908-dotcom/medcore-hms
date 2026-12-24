
# MedCore HMS

### Connected Care. Smarter Management.

MedCore HMS is an advanced hospital management frontend developed
as part of the Internmo Frontend Development Internship.

The platform demonstrates connected hospital administration,
clinical workflows, patient services and operational analytics
through a responsive, role-oriented web application.

## Project Overview

- Project: MedCore HMS - Hospital Management Platform
- Level: Advanced
- Internship: Internmo Frontend Development
- Version: 0.1.0
- Implementation: Frontend demonstration
- Framework: Next.js App Router

## Key Features

| Module | Functionality |
|---|---|
| Dashboard | Hospital overview and role-oriented workspaces |
| Authentication | Simulated login, registration and logout |
| Hospital management | Hospital and branch management |
| Departments | Department organization and management |
| Staff | Staff profiles and department associations |
| Wards and beds | Ward capacity and occupancy management |
| Doctors | Doctor profiles and weekly availability |
| Patients | Patient registration, search and profile management |
| Appointments | Slot booking and appointment lifecycle |
| Medical records | Clinical notes, vitals and record finalization |
| Prescriptions | Drafting, issuing and printable prescriptions |
| Laboratory | Test orders, results and approval workflow |
| Pharmacy | Inventory, expiry tracking and dispensing |
| Billing | Invoices, simulated payments and printable bills |
| Patient portal | Patient-specific demonstration history |
| Notifications | Role-oriented workflow notifications |
| Analytics | Hospital and financial summaries |
| Settings | Demonstration profile and workspace information |

## Supported User Roles

1. Super Admin
2. Hospital Admin
3. Doctor
4. Nurse
5. Receptionist
6. Lab Technician
7. Pharmacist
8. Accountant
9. Patient

Role-based navigation and interface restrictions are simulated
on the frontend. They are not server-enforced authorization.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 15.5.31 | Application framework and routing |
| React 19.1.0 | Interactive user interfaces |
| TypeScript 5 | Type-safe application development |
| Tailwind CSS 4 | Responsive styling |
| Lucide React | Interface icons |
| Class Variance Authority | Reusable component variants |
| clsx and tailwind-merge | Conditional class composition |
| Browser storage | Local demonstration data |
| ESLint 9 | Static code quality checks |
| pnpm 9.15.9 | Dependency management |
| Git | Version control |

## Getting Started

### Prerequisites

- A compatible Node.js installation
- pnpm 9.15.9
- A modern web browser
- Internet access for initial dependency installation

The project specification recommends Node.js 20 LTS.
Local development and the verified build used Node.js 26.13.1.
Other runtime versions require independent verification.

### Install Dependencies

```bash
pnpm install --frozen-lockfile
```

### Run the Development Server

```bash
pnpm dev --hostname 127.0.0.1 --port 3100
```

Open http://127.0.0.1:3100 in your browser.

### Create a Production Build

```bash
pnpm exec next build
```

### Start the Production Server

```bash
pnpm start --hostname 127.0.0.1 --port 3100
```

### Code Quality Checks

```bash
pnpm exec tsc --noEmit --incremental false
pnpm exec eslint src --max-warnings 0
pnpm audit
pnpm audit --prod
```
## 🌐 Live Demo

Experience the MedCore HMS – Hospital Management System online.

🔗 [Launch MedCore HMS](https://medcore-hms-sigma.vercel.app/)

## Demonstration Instructions

1. Open the application.
2. Navigate to /login.
3. Enter a fictional demonstration name.
4. Select the desired user role.
5. Confirm the demonstration session.
6. Explore the role-specific dashboard and available modules.
7. Sign out and select another role to explore its workflow.

No real account, password or payment information is required.

## Project Structure

```text
medcore-hms/
  public/
    branding/
  src/
    app/
    components/
    constants/
    data/
    features/
    hooks/
    lib/
    types/
  docs/
  package.json
  pnpm-lock.yaml
  README.md
```

## Architecture

The application uses the Next.js App Router with reusable
React components and feature-oriented modules.

TypeScript interfaces define the demonstration data structures.
Browser storage supports local workflow persistence.
Shared hooks connect interface modules to demonstration data.

The frontend does not require a running backend server,
external database or paid API service.

## Verified Quality Checkpoint

Verification date: December 23, 2026.

- TypeScript: passed
- ESLint: passed with zero warnings
- Production build: passed
- Expected application routes: 21/21 compiled
- Static page generation: 24/24
- Shared first-load JavaScript: approximately 103 kB
- Dependency audits: no known vulnerabilities reported
- Git repository integrity: passed

Selected manual browser workflows were demonstrated.
These results do not constitute exhaustive testing,
accessibility certification or production security approval.

## Project Scope and Limitations

This project implements the frontend-only internship scope.

- All patient and clinical information must be fictional.
- Authentication and role permissions are simulated.
- Browser storage is not a secure medical records database.
- No real payment processing or messaging services are connected.
- No backend API or cloud database is implemented.
- Notifications are generated from demonstration workflows.
- Some dashboard metrics are illustrative.
- Charts use lightweight CSS-based visualizations.
- UI components are custom reusable React components.
- Some negative runtime tests remain deferred.
- Full automated end-to-end testing is not implemented.
- Accessibility and security compliance are not certified.
- The application is not intended for real clinical use.

## Documentation

Additional planning documents are available in the docs directory.

- FRONTEND_SCOPE.md
- FUNCTIONAL_REQUIREMENTS.md
- USER_ROLES.md
- PERMISSIONS_MATRIX.md
- SYSTEM_ARCHITECTURE.md
- PAGE_ROUTING.md
- UI_DESIGN_SYSTEM.md

The frontend scope takes precedence over earlier full-stack
planning assumptions.

## Deployment

The application is designed for deployment to a
Next.js-compatible hosting platform.

A public deployment URL will be added after successful
deployment and verification.

## Developer

Developed by Preethi T as part of the Internmo
Frontend Development Internship.

---

MedCore HMS - A frontend demonstration of connected
hospital management workflows.

## Enhanced Doctor Dashboard

The Doctor workspace includes demonstration doctor selection,
daily appointment metrics, appointment timeline, patient lookup,
pending laboratory approvals, upcoming follow-ups and recent
prescriptions using synthetic browser data.

Doctor selection is not secure identity verification.



## 📸 Application Screenshots – Mobile Responsive View


### 1. Home Page – MedCore HMS

<img width="300" alt="Home Page" src="https://github.com/user-attachments/assets/41536b22-4822-4129-aa5d-ed808ba6224b" />

### 2. Hospital Administration Dashboard

<img width="300" alt="Admin Dashboard" src="https://github.com/user-attachments/assets/8292bdf5-4c01-4e3c-b5ca-9cd9827e8aae" />

### 3. User Login and Authentication Interface

<img width="300" alt="Login Page" src="https://github.com/user-attachments/assets/08994487-7afb-4212-bac8-2b7ba0111556" />

### 4. Doctor Dashboard and Clinical Workspace

<img width="300" alt="Doctor Dashboard" src="https://github.com/user-attachments/assets/6faa3c2f-2a69-4060-8657-8be4511d0cb3" />

### 5. Navigation Menu and Hospital Management Modules

<img width="300" alt="Navigation Menu" src="https://github.com/user-attachments/assets/789054ab-dd35-4ffe-bfdb-9be88b5d45f1" />

### 6. Workspace Settings and System Configuration

<img width="300" alt="Workspace Settings" src="https://github.com/user-attachments/assets/f687eb77-1c00-484f-8167-01d75b2cac46" />

---

## 🌐 Live Demo

Explore the MedCore HMS – Hospital Management System online.

🔗 [Launch MedCore HMS](https://medcore-hms-sigma.vercel.app/)

## 📱 Responsive Design

- Desktop-friendly interface
- Mobile-responsive layout
- Role-based dashboard interfaces
- Professional healthcare-themed design
- User-friendly navigation

## 📌 Project Status

Frontend demonstration developed for educational,
internship and portfolio purposes.
## 📱 Responsive Design

MedCore HMS provides a responsive hospital management
interface designed for desktop, tablet and mobile devices.

## 📌 Project Status

Frontend demonstration for educational and portfolio purposes.
