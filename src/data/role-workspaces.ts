import type { UserRole } from "@/types/roles";

export interface WorkspaceMetric {
  label: string;
  value: string;
  description: string;
}

export interface WorkspaceTask {
  title: string;
  description: string;
  status: "Pending" | "In progress" | "Completed";
}

export interface WorkspaceDefinition {
  title: string;
  description: string;
  metrics: WorkspaceMetric[];
  tasks: WorkspaceTask[];
  modules: string[];
}

export const ROLE_WORKSPACES: Record<UserRole, WorkspaceDefinition> = {
  SUPER_ADMIN: {
    title: "Platform administration",
    description: "Monitor hospital organizations and platform operations.",
    metrics: [
      { label: "Hospitals", value: "12", description: "Demo organizations" },
      { label: "Active users", value: "846", description: "Across hospitals" },
      { label: "Branches", value: "24", description: "Registered branches" },
      { label: "Pending requests", value: "5", description: "Awaiting review" },
    ],
    tasks: [
      { title: "Hospital onboarding", description: "Review demo organization request", status: "Pending" },
      { title: "Platform review", description: "Review organization activity", status: "In progress" },
      { title: "Branch registration", description: "Sample branch approved", status: "Completed" },
    ],
    modules: ["Hospital organizations", "Branch management", "User administration", "Platform analytics"],
  },

  HOSPITAL_ADMIN: {
    title: "Hospital administration",
    description: "Coordinate hospital operations and clinical services.",
    metrics: [
      { label: "Patients", value: "2,480", description: "Registered patients" },
      { label: "Doctors", value: "86", description: "Active doctors" },
      { label: "Appointments", value: "124", description: "Scheduled today" },
      { label: "Bed occupancy", value: "78%", description: "156 of 200 beds" },
    ],
    tasks: [
      { title: "Department review", description: "Review department operations", status: "Pending" },
      { title: "Staff coordination", description: "Review demonstration staffing", status: "In progress" },
      { title: "Daily report", description: "Sample operations report", status: "Completed" },
    ],
    modules: ["Departments", "Doctors", "Patients", "Hospital analytics"],
  },

  DOCTOR: {
    title: "Doctor workspace",
    description: "Manage consultations and review demonstration clinical records.",
    metrics: [
      { label: "Appointments today", value: "18", description: "Scheduled consultations" },
      { label: "Consultations completed", value: "7", description: "Demo consultations" },
      { label: "Lab results", value: "4", description: "Awaiting review" },
      { label: "Follow-ups", value: "6", description: "Upcoming visits" },
    ],
    tasks: [
      { title: "Patient DEMO-001", description: "General consultation", status: "Pending" },
      { title: "Patient DEMO-002", description: "Follow-up consultation", status: "In progress" },
      { title: "Patient DEMO-003", description: "Sample consultation", status: "Completed" },
    ],
    modules: ["Appointments", "Medical records", "Prescriptions", "Laboratory results"],
  },

  NURSE: {
    title: "Nursing workspace",
    description: "Coordinate assigned patient care and nursing activities.",
    metrics: [
      { label: "Assigned patients", value: "12", description: "Demo ward allocation" },
      { label: "Vitals pending", value: "5", description: "Sample observations" },
      { label: "Care tasks", value: "8", description: "Scheduled activities" },
      { label: "Completed tasks", value: "14", description: "Today's activities" },
    ],
    tasks: [
      { title: "Vitals observation", description: "Patient DEMO-004", status: "Pending" },
      { title: "Ward coordination", description: "Sample ward activity", status: "In progress" },
      { title: "Care documentation", description: "Patient DEMO-005", status: "Completed" },
    ],
    modules: ["Assigned patients", "Vitals", "Ward coordination", "Care records"],
  },

  RECEPTIONIST: {
    title: "Reception workspace",
    description: "Coordinate patient registration and appointment scheduling.",
    metrics: [
      { label: "New registrations", value: "24", description: "Today's demo patients" },
      { label: "Appointments", value: "42", description: "Scheduled visits" },
      { label: "Waiting patients", value: "8", description: "Sample waiting queue" },
      { label: "Check-ins", value: "31", description: "Completed arrivals" },
    ],
    tasks: [
      { title: "New registration", description: "Patient DEMO-006", status: "Pending" },
      { title: "Appointment scheduling", description: "General Medicine", status: "In progress" },
      { title: "Patient check-in", description: "Patient DEMO-007", status: "Completed" },
    ],
    modules: ["Patient registration", "Appointments", "Patient directory", "Check-in"],
  },

  LAB_TECHNICIAN: {
    title: "Laboratory workspace",
    description: "Coordinate demonstration laboratory orders and results.",
    metrics: [
      { label: "Lab orders", value: "36", description: "Today's sample orders" },
      { label: "Pending samples", value: "9", description: "Awaiting collection" },
      { label: "Processing", value: "7", description: "Sample tests" },
      { label: "Completed tests", value: "20", description: "Demo results" },
    ],
    tasks: [
      { title: "LAB-DEMO-001", description: "Sample blood test order", status: "Pending" },
      { title: "LAB-DEMO-002", description: "Sample processing", status: "In progress" },
      { title: "LAB-DEMO-003", description: "Demonstration result ready", status: "Completed" },
    ],
    modules: ["Laboratory orders", "Sample tracking", "Test results", "Result review"],
  },

  PHARMACIST: {
    title: "Pharmacy workspace",
    description: "Review prescriptions and demonstration medicine inventory.",
    metrics: [
      { label: "Inventory items", value: "240", description: "Sample products" },
      { label: "Pending prescriptions", value: "16", description: "Awaiting fulfilment" },
      { label: "Low-stock items", value: "8", description: "Inventory alerts" },
      { label: "Completed orders", value: "32", description: "Demo orders" },
    ],
    tasks: [
      { title: "Prescription RX-DEMO-001", description: "Awaiting review", status: "Pending" },
      { title: "Inventory review", description: "Sample stock verification", status: "In progress" },
      { title: "Prescription RX-DEMO-002", description: "Demo order fulfilled", status: "Completed" },
    ],
    modules: ["Medicine inventory", "Prescriptions", "Stock alerts", "Order history"],
  },

  ACCOUNTANT: {
    title: "Finance workspace",
    description: "Monitor demonstration invoices and hospital financial activity.",
    metrics: [
      { label: "Revenue today", value: "INR 1,24,500", description: "Simulated revenue" },
      { label: "Pending invoices", value: "18", description: "Sample invoices" },
      { label: "Paid invoices", value: "46", description: "Simulated payments" },
      { label: "Refund requests", value: "3", description: "Awaiting review" },
    ],
    tasks: [
      { title: "Invoice INV-DEMO-001", description: "Awaiting review", status: "Pending" },
      { title: "Daily reconciliation", description: "Sample financial activity", status: "In progress" },
      { title: "Invoice INV-DEMO-002", description: "Simulated payment recorded", status: "Completed" },
    ],
    modules: ["Billing", "Invoices", "Payment history", "Financial reports"],
  },

  PATIENT: {
    title: "Patient workspace",
    description: "Explore fictional personal appointments and healthcare records.",
    metrics: [
      { label: "Upcoming visits", value: "2", description: "Demo appointments" },
      { label: "Prescriptions", value: "3", description: "Sample records" },
      { label: "Lab reports", value: "4", description: "Demonstration reports" },
      { label: "Pending invoices", value: "1", description: "Sample billing" },
    ],
    tasks: [
      { title: "Upcoming consultation", description: "General Medicine demo visit", status: "Pending" },
      { title: "Laboratory request", description: "Sample test order", status: "In progress" },
      { title: "Previous consultation", description: "Fictional visit record", status: "Completed" },
    ],
    modules: ["My appointments", "My prescriptions", "My reports", "My invoices"],
  },
};