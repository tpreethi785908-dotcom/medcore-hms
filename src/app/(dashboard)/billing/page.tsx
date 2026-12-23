import type { Metadata } from "next";
import { BillingManagement } from "@/features/billing/billing-management";

export const metadata: Metadata = {
  title: "Billing and Payments",
};

export default function BillingPage() {
  return <BillingManagement />;
}
