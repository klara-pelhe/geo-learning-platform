import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashboardPreview } from "./dashboard-preview";
import "../admin/dashboard.css";

export const metadata: Metadata = {
  title: "Admin dashboard preview | Happy Chameleon",
  robots: { index: false, follow: false },
};

export default function AdminPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  return <DashboardPreview />;
}
