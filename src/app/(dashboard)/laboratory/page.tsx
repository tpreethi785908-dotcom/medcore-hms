import type { Metadata } from "next";
import { LaboratoryManagement } from "@/features/laboratory/laboratory-management";

export const metadata: Metadata = {
  title: "Laboratory Management",
};

export default function LaboratoryPage() {
  return <LaboratoryManagement />;
}
