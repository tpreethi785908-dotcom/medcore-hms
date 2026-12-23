import type { Metadata } from "next";
import { PatientPortal } from "@/features/patient-portal/patient-portal";

export const metadata: Metadata = {
  title: "Patient Portal",
};

export default function PatientPortalPage() {
  return <PatientPortal />;
}
