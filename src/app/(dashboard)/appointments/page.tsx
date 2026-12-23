import type { Metadata } from "next";
import { AppointmentManagement } from "@/features/appointments/appointment-management";

export const metadata: Metadata = {
  title: "Appointment Management",
};

export default function AppointmentsPage() {
  return <AppointmentManagement />;
}
