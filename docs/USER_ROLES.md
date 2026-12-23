# MedCore HMS - User Roles

## 1. Purpose

Define role-specific responsibilities and access boundaries
for the hospital management platform.

## 2. System Roles

| Role ID | Role | Primary Responsibilities |
|---|---|---|
| SUPER_ADMIN | Super Admin | Platform management, hospital onboarding, subscription billing, global analytics |
| HOSPITAL_ADMIN | Hospital Admin | Departments, staff, beds, hospital analytics, billing configuration |
| DOCTOR | Doctor | Patient encounters, EMR, prescriptions, lab and radiology orders, availability |
| NURSE | Nurse | Vitals recording, medication administration notes, ward management |
| RECEPTIONIST | Receptionist | Patient registration, appointment scheduling, invoice generation |
| LAB_TECHNICIAN | Lab Technician | Test orders, result uploads, report approvals |
| PHARMACIST | Pharmacist | Prescription verification, medicine dispensing, inventory |
| ACCOUNTANT | Accountant | Financial reports, insurance claims, payment reconciliation |
| PATIENT | Patient | Own records, appointments, reports and payments |

## 3. Access Boundaries

- Super Admin operates across hospital tenants for authorized platform tasks.
- Other roles are restricted to their authorized hospital.
- Patient access is restricted to their own records.
- Clinical access must follow assigned responsibilities.
- Unauthorized access must be denied by default.
- Administrative privileges do not automatically grant unrestricted clinical access.

## 4. Frontend Responsibilities

- Role-specific dashboards.
- Role-specific sidebar navigation.
- Permission-aware interface controls.
- Unauthorized access pages.
- Authentication and session interface.
- Loading, empty and error states.

## 5. Backend Security Requirements

- Server-side authentication.
- Server-side authorization.
- Hospital tenant isolation.
- Patient ownership validation.
- Record-level access validation.
- Audit logging.

Frontend navigation restrictions are not security enforcement.

## 6. Implementation Status

Role definitions: Planned.
Detailed permission matrix: Pending.
Frontend implementation: Pending.
Backend enforcement: Pending.

Final submission scope requires mentor clarification.
