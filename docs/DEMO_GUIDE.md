# MedCore HMS - Demonstration Guide

## Purpose

This guide helps reviewers explore the frontend application
using fictional patient and hospital information.

## Start the Application

Install dependencies:

    pnpm install --frozen-lockfile

Start the development server:

    pnpm dev --hostname 127.0.0.1 --port 3100

Open:

    http://127.0.0.1:3100

For a production demonstration:

    pnpm exec next build
    pnpm start --hostname 127.0.0.1 --port 3100

## Important Instructions

- Use fictional names and contact details only.
- Do not enter real patient information.
- Use the same browser and origin throughout the demonstration.
- Local demonstration records are stored in the browser.
- Sign out and select another role to continue connected workflows.
- No real password or payment credentials are required.

## Demonstration 1 - Hospital Administration

1. Navigate to /login.
2. Enter a fictional demonstration name.
3. Select Hospital Admin.
4. Confirm the demonstration session.
5. Explore the dashboard.
6. Open Hospitals, Departments, Staff and Wards.
7. Demonstrate search, filters and available management forms.

## Demonstration 2 - Patient and Doctor Management

1. Open Patients.
2. Explore existing fictional patient profiles.
3. Add a fictional patient if needed.
4. Open Doctors.
5. Explore doctor profiles and weekly availability.
6. Ensure the selected patient and doctor belong to the same hospital.

## Demonstration 3 - Appointment and Consultation

1. Open Appointments as Hospital Admin or Receptionist.
2. Select an eligible patient and doctor.
3. Choose an available future date and time slot.
4. Create the appointment.
5. Confirm the appointment.
6. Switch to Doctor when required.
7. Start the consultation using the available status controls.

The demonstration lifecycle is simplified and is not a real
clinical scheduling or authorization system.

## Demonstration 4 - Medical Records and Prescriptions

1. Sign in as Doctor.
2. Open Medical Records.
3. Select an eligible appointment.
4. Enter fictional clinical information.
5. Finalize the demonstration record.
6. Open Prescriptions.
7. Create and issue a fictional prescription.
8. Preview the printable prescription.

## Demonstration 5 - Laboratory

1. As Doctor, create a laboratory order for a finalized record.
2. Switch to Lab Technician.
3. Record sample collection and processing.
4. Enter a fictional result.
5. Switch back to Doctor.
6. Approve the laboratory result.

## Demonstration 6 - Pharmacy

1. Sign in as Pharmacist.
2. Open Pharmacy.
3. Review stock, expiry dates and low-stock indicators.
4. Ensure a matching fictional medicine batch is available
   in the correct hospital.
5. Select an issued prescription.
6. Enter a valid dispensing quantity.
7. Confirm dispensing and observe the stock update.

## Demonstration 7 - Billing

1. Ensure the associated appointment is completed.
2. Sign in as Accountant.
3. Open Billing.
4. Select the appropriate hospital and patient.
5. Add eligible consultation, laboratory or pharmacy charges.
6. Create an invoice.
7. Record a simulated payment.
8. Review the balance and print preview.

No real financial transaction takes place.

## Demonstration 8 - Patient Portal

1. Sign in as Patient.
2. Open Patient Portal.
3. Select the relevant fictional patient.
4. Review appointment history, finalized records, issued
   prescriptions, approved results and invoices.

## Demonstration 9 - Notifications and Analytics

1. Sign in as Hospital Admin.
2. Open Notifications.
3. Review generated workflow notifications.
4. Mark notifications as read.
5. Open Analytics.
6. Select the hospital used during the demonstration.
7. Review clinical, operational and financial summaries.

## Demonstration 10 - Responsive Interface

1. Resize the browser to a narrow mobile viewport.
2. Open the navigation menu.
3. Explore the responsive dashboard and module layouts.
4. Open Settings and review the demonstration profile.

## Recommended Presentation

- Project overview and objectives
- Technology stack and frontend architecture
- Role-based interface demonstration
- Connected hospital workflow
- Responsive design
- Verified testing results
- Limitations and future enhancements

## Closing Statement

MedCore HMS is an advanced frontend demonstration developed
for the Internmo Frontend Development Internship.
It is not a production clinical information system.
