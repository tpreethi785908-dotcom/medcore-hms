import type { Metadata } from "next";
import { WardManagement } from "@/features/wards/ward-management";

export const metadata: Metadata = {
  title: "Ward and Bed Management",
};

export default function WardsPage() {
  return <WardManagement />;
}
