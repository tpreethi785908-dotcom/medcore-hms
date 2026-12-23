import type { Metadata } from "next";
import { DepartmentManagement } from "@/features/departments/department-management";

export const metadata: Metadata = {
  title: "Department Management",
};

export default function DepartmentsPage() {
  return <DepartmentManagement />;
}
