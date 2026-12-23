import type { AdministrationStatus } from "@/types/administration";

export type PatientGender =
  | "Male"
  | "Female"
  | "Other"
  | "Not specified";

export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-"
  | "O+"
  | "O-"
  | "Unknown";

export interface Patient {
  id: string;
  hospitalId: string;
  name: string;
  dateOfBirth: string;
  gender: PatientGender;
  bloodGroup: BloodGroup;
  phone: string;
  email: string;
  address: string;
  emergencyContact: string;
  registeredOn: string;
  status: AdministrationStatus;
}

export interface Doctor {
  id: string;
  hospitalId: string;
  departmentId: string;
  name: string;
  specialization: string;
  qualification: string;
  experienceYears: number;
  email: string;
  phone: string;
  consultationFee: number;
  status: AdministrationStatus;
}

export type Weekday =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export interface DoctorAvailability {
  id: string;
  doctorId: string;
  day: Weekday;
  startTime: string;
  endTime: string;
  slotMinutes: number;
  active: boolean;
}
