import type { Metadata } from "next";
import { DoctorManagement } from "@/features/doctors/doctor-management";
import { DoctorAvailabilityManagement } from "@/features/doctors/doctor-availability";

export const metadata: Metadata = {
  title: "Doctor Management",
};

export default function DoctorsPage() {
  return (
    <div className="space-y-6">
      <DoctorManagement />
      <DoctorAvailabilityManagement />
    </div>
  );
}
