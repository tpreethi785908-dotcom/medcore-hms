# MedCore HMS - Functional Requirements

## 1. Project Overview

Project: MedCore HMS
Type: Cloud-Based Hospital Management Platform
Difficulty: Advanced
Development: Individual Project
Architecture: Multi-tenant SaaS

## 2. Development Scope

The official PRD describes a full-stack platform.
The internship domain is frontend development.
Final submission scope is pending mentor clarification.

Frontend development will be prioritized.
Backend integration will follow the confirmed scope.

## 3. Functional Modules

| ID | Module | Functionality |
|---|---|---|
| FR01 | Authentication | Login, registration, OTP, sessions |
| FR02 | Role-Based Access | Role-specific access and permissions |
| FR03 | Hospital Management | Hospital onboarding and configuration |
| FR04 | Department Management | Departments and staff management |
| FR05 | Doctor Management | Doctor profiles and availability |
| FR06 | Patient Management | Registration and patient records |
| FR07 | Appointments | Booking, scheduling and conflict detection |
| FR08 | Medical Records | Vitals, diagnosis and treatment plans |
| FR09 | Prescriptions | Medicines, dosage and PDF export |
| FR10 | Laboratory | Test orders, results and approvals |
| FR11 | Pharmacy | Inventory, expiry and dispensing |
| FR12 | Billing | Invoices and payment management |
| FR13 | Notifications | In-app, email and SMS notifications |
| FR14 | Patient Portal | Records, appointments and payments |
| FR15 | Analytics | Dashboards, charts and search |

## 4. User Roles

- Super Admin
- Hospital Admin
- Doctor
- Nurse
- Receptionist
- Lab Technician
- Pharmacist
- Accountant
- Patient

## 5. Frontend Requirements

- Responsive professional clinical interface
- Role-specific navigation
- Accessible reusable UI components
- Form validation
- Search, filters and pagination
- Loading, empty and error states
- API-ready service architecture

## 6. Security Requirements

- Authentication and authorization
- Hospital-level tenant isolation
- Patient record access restrictions
- Input validation
- Secure handling of environment variables
- Audit logging in the full-stack implementation
- Synthetic demonstration data only

Frontend restrictions alone do not enforce security.
Real authorization must be enforced by the backend.

## 7. Out of Scope

- AI or ML diagnostics
- DICOM image rendering
- Video consultations
- Native mobile applications
- HL7/FHIR connectors

## 8. Development Constraints

- Preserve the separate StrokeInsight AI project.
- Avoid unnecessary global software installations.
- Use isolated project dependencies.
- Use local development port 3100.
- Verify each development stage before proceeding.
- Do not claim clinical readiness or HIPAA compliance.

## 9. Implementation Status

All functional modules are currently planned.
The starter application and environment setup are verified.
Functional implementation has not yet started.
