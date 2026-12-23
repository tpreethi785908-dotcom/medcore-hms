import type { Metadata } from "next";
import { StaffManagement } from "@/features/staff/staff-management";

export const metadata: Metadata = {
  title: "Staff Administration",
};

export default function StaffPage() {
  return <StaffManagement />;
}
