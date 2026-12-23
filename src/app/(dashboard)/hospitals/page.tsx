import type { Metadata } from "next";
import { HospitalManagement } from "@/features/hospitals/hospital-management";

export const metadata: Metadata = {
  title: "Hospital Management",
};

export default function HospitalsPage() {
  return <HospitalManagement />;
}
