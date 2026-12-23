import type { Metadata } from "next";
import { HospitalAnalytics } from "@/features/analytics/hospital-analytics";

export const metadata: Metadata = {
  title: "Hospital Analytics",
};

export default function AnalyticsPage() {
  return <HospitalAnalytics />;
}
