import type { Metadata } from "next";
import { PatientManagement } from "@/features/patients/patient-management";

export const metadata: Metadata = {
  title: "Patient Management",
};

export default function PatientsPage() {
  return <PatientManagement />;
}
