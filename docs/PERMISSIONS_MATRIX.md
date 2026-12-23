# MedCore HMS - Permissions Matrix

## 1. Purpose

Define preliminary role-based module permissions.

This matrix is a design specification, not implemented
security enforcement.

## 2. Role Abbreviations

- SA: Super Admin
- HA: Hospital Admin
- DR: Doctor
- NU: Nurse
- RE: Receptionist
- LT: Lab Technician
- PH: Pharmacist
- AC: Accountant
- PA: Patient

## 3. Permission Definitions

- M: Manage authorized module operations
- S: Perform specific assigned tasks
- R: Restricted read-only access
- O: Access own authorized records and actions
- N: No access

## 4. Module Permissions

| Module | SA | HA | DR | NU | RE | LT | PH | AC | PA |
|---|---|---|---|---|---|---|---|---|---|
| Hospital | M | M | N | N | N | N | N | N | N |
| Departments | N | M | R | R | R | N | N | N | N |
| Staff | N | M | N | N | N | N | N | N | N |
| Patients | N | N | S | S | M | N | N | N | O |
| Appointments | N | R | S | S | M | N | N | N | O |
| Medical Records | N | N | S | S | N | N | N | N | O |
| Prescriptions | N | N | S | R | N | N | S | N | O |
| Laboratory | N | N | S | R | N | M | N | N | O |
| Pharmacy | N | N | N | N | N | N | M | N | N |
| Billing | N | M | N | N | S | N | N | M | O |
| Analytics | M | M | S | N | N | N | N | S | N |
| Notifications | O | O | O | O | O | O | O | O | O |

## 5. Access Control Rules

- Deny access by default.
- Enforce hospital tenant isolation.
- Restrict patients to their own records.
- Restrict clinical staff to authorized care workflows.
- Nurses can record vitals and medication administration.
- Nurses cannot independently modify diagnoses.
- Receptionists cannot modify clinical records.
- Lab technicians cannot modify doctor diagnoses.
- Pharmacists can verify and fulfil prescriptions.
- Accountants cannot modify clinical records.
- Administrative access does not imply clinical access.
- Module management does not imply unrestricted deletion.
- Patients may view released records and perform approved
  self-service actions, not edit clinical findings.
- Laboratory and pharmacy workflows expose only necessary
  patient identifiers and authorized clinical information.

## 6. Frontend Requirements

- Role-specific dashboards.
- Permission-aware navigation.
- Protected page interfaces.
- Permission-aware action buttons.
- Unauthorized access screens.

## 7. Backend Requirements

- Verify authenticated identity.
- Validate permissions on every protected request.
- Validate hospital and record ownership.
- Apply action-level and record-level restrictions.
- Record authorized audit events.
- Never trust frontend role checks alone.

## 8. Verification Scenarios

- Reject cross-hospital record access.
- Reject access to another patient's records.
- Reject unauthorized clinical modifications.
- Reject unauthorized billing operations.
- Reject unauthorized direct API requests.

## 9. Implementation Status

Module permissions: Drafted.
Endpoint-level permissions: Pending.
Frontend enforcement: Pending.
Backend enforcement: Pending.
Security testing: Pending.
Mentor scope confirmation: Pending.
