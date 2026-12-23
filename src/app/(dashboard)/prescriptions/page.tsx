import type { Metadata } from "next";
import { PrescriptionManagement } from "@/features/prescriptions/prescription-management";

export const metadata: Metadata = {
  title: "Prescription Management",
};

export default function PrescriptionsPage() {
  return <PrescriptionManagement />;
}
