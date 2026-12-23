export type UserRole =
  | "SUPER_ADMIN"
  | "HOSPITAL_ADMIN"
  | "DOCTOR"
  | "NURSE"
  | "RECEPTIONIST"
  | "LAB_TECHNICIAN"
  | "PHARMACIST"
  | "ACCOUNTANT"
  | "PATIENT";

export interface RoleDefinition {
  label: string;
  description: string;
}
