import type { Metadata } from "next";
import { MedicalRecordManagement } from "@/features/medical-records/medical-record-management";

export const metadata: Metadata = {
  title: "Electronic Medical Records",
};

export default function MedicalRecordsPage() {
  return <MedicalRecordManagement />;
}
