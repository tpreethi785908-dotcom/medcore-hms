# MedCore HMS - Page Routing Plan

## 1. Routing Architecture

Framework: Next.js 15 App Router.

Route groups:

- (auth): Authentication pages
- (dashboard): Authorized staff pages
- (portal): Patient self-service pages

Route groups organize layouts without appearing in URLs.

## 2. Public Routes

| Route | Purpose |
|---|---|
| / | Application entry |
| /login | User login |
| /register | Authorized registration |
| /verify-otp | OTP verification |
| /forgot-password | Password recovery |
| /reset-password | Password reset |
| /unauthorized | Access denied |

Public registration must not grant privileged staff roles.

## 3. Role Dashboard Routes

| Route | Role |
|---|---|
| /dashboard/super-admin | Super Admin |
| /dashboard/hospital-admin | Hospital Admin |
| /dashboard/doctor | Doctor |
| /dashboard/nurse | Nurse |
| /dashboard/receptionist | Receptionist |
| /dashboard/lab-technician | Lab Technician |
| /dashboard/pharmacist | Pharmacist |
| /dashboard/accountant | Accountant |
| /portal | Patient |

## 4. Hospital Management Routes

- /hospitals
- /hospitals/[id]
- /departments
- /staff
- /doctors
- /doctors/[id]
- /wards
- /beds

## 5. Clinical Management Routes

- /patients
- /patients/new
- /patients/[id]
- /appointments
- /appointments/new
- /appointments/[id]
- /medical-records
- /medical-records/[id]
- /prescriptions
- /prescriptions/[id]
- /laboratory
- /laboratory/[id]

## 6. Operational Management Routes

- /pharmacy
- /pharmacy/inventory
- /pharmacy/dispensing
- /billing
- /billing/invoices
- /billing/invoices/[id]
- /analytics
- /notifications
- /settings
- /profile

## 7. Patient Portal Routes

- /portal
- /portal/appointments
- /portal/appointments/new
- /portal/medical-records
- /portal/prescriptions
- /portal/lab-reports
- /portal/billing
- /portal/notifications
- /portal/profile

## 8. Navigation Components

- Sidebar
- Header
- Breadcrumbs
- Mobile navigation
- User profile menu
- Notification menu
- Permission-aware navigation items

## 9. Page States

Each applicable page should support:

- Loading state
- Empty state
- Error state
- Success state
- Unauthorized state
- Record not found state

## 10. Routing Security

- Validate authenticated sessions.
- Restrict staff pages by authorized permissions.
- Restrict patient pages to authorized patient records.
- Validate hospital tenant boundaries.
- Validate dynamic record identifiers.
- Deny unauthorized access by default.
- Do not rely on hidden navigation items for security.
- Backend authorization is required for protected data.

## 11. Implementation Strategy

Create shared layouts and reusable components first.

Implement role-specific dashboards and module pages
using synthetic demonstration data where necessary.

Connect service interfaces to the backend when available.

## 12. Implementation Status

Route planning: Drafted.
Route folders: Pending.
Page components: Pending.
Navigation implementation: Pending.
Authentication integration: Pending.
Security enforcement: Pending.
Mentor scope confirmation: Pending.
