import { AdminDashboard } from "../../admin-dashboard";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { getInvite } from "@/lib/assessments/data";
import { isId } from "@/lib/assessments/shared";
import { AssessmentResult } from "../../../assessments/result";

export default async function AdminResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const settings = assessmentConfig();
  if (!settings) return null;
  const { id } = await params;
  if (!isId(id)) notFound();
  const account = await requireAdmin("/admin/results/" + id);
  return (
    <AdminDashboard view="Submissions" home={settings.origin} email={account.email}>
      <AssessmentResult invite={await getInvite(id)} back="/admin" />
    </AdminDashboard>
  );
}
