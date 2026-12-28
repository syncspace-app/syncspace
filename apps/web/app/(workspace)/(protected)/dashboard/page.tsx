import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/components/auth/dashboard-placeholder";

export const metadata: Metadata = {
  title: "Dashboard · SyncSpace",
  description: "Your SyncSpace workspace.",
};

export default function DashboardPage() {
  return <DashboardPlaceholder />;
}
