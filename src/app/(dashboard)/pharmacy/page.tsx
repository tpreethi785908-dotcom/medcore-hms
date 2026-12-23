import type { Metadata } from "next";

import { PharmacyManagement } from "@/features/pharmacy/pharmacy-management";
import { PrescriptionFulfilment } from "@/features/pharmacy/prescription-fulfilment";

export const metadata: Metadata = {
  title: "Pharmacy Management",
};

export default function PharmacyPage() {
  return (
    <div className="space-y-6">
      <PharmacyManagement />
      <PrescriptionFulfilment />
    </div>
  );
}
