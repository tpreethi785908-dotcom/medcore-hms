import type { UserRole, RoleDefinition } from "@/types/roles";

export const ROLE_DEFINITIONS: Record<UserRole, RoleDefinition> = {
  SUPER_ADMIN: {
    label: "Super Admin",
    description: "Manage hospital organizations and platform settings.",
  },
  HOSPITAL_ADMIN: {
    label: "Hospital Admin",
    description: "Manage hospital operations and administration.",
  },
  DOCTOR: {
    label: "Doctor",
    description: "Manage consultations and clinical records.",
  },
  NURSE: {
    label: "Nurse",
    description: "Coordinate patient care and clinical activities.",
  },
  RECEPTIONIST: {
    label: "Receptionist",
    description: "Manage patient registration and appointments.",
  },
  LAB_TECHNICIAN: {
    label: "Lab Technician",
    description: "Manage laboratory orders and test results.",
  },
  PHARMACIST: {
    label: "Pharmacist",
    description: "Manage prescriptions and pharmacy inventory.",
  },
  ACCOUNTANT: {
    label: "Accountant",
    description: "Manage billing and financial records.",
  },
  PATIENT: {
    label: "Patient",
    description: "Access personal appointments and demonstration records.",
  },
};
