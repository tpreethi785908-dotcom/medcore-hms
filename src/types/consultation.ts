export type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type AppointmentType =
  | "New consultation"
  | "Follow-up"
  | "Routine checkup";

export interface Appointment {
  id: string;
  hospitalId: string;
  patientId: string;
  doctorId: string;
  availabilityId: string;
  date: string;
  startTime: string;
  endTime: string;
  type: AppointmentType;
  reason: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface VitalSigns {
  temperatureC: number | null;
  pulseBpm: number | null;
  systolicBp: number | null;
  diastolicBp: number | null;
  oxygenSaturation: number | null;
  weightKg: number | null;
}

export interface MedicalRecord {
  id: string;
  appointmentId: string;
  hospitalId: string;
  patientId: string;
  doctorId: string;
  recordedAt: string;
  chiefComplaint: string;
  vitals: VitalSigns;
  clinicalNotes: string;
  diagnosis: string;
  allergies: string;
  treatmentPlan: string;
  followUpDate: string;
  status: "Draft" | "Finalized";
}

export interface PrescriptionItem {
  id: string;
  medicine: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface Prescription {
  id: string;
  medicalRecordId: string;
  hospitalId: string;
  patientId: string;
  doctorId: string;
  issuedAt: string;
  items: PrescriptionItem[];
  notes: string;
  status: "Draft" | "Issued" | "Cancelled";
}
