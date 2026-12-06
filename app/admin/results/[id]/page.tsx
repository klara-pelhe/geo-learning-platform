import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { getInvite } from "@/lib/assessments/data";
import { isId } from "@/lib/assessments/shared";
import { AssessmentResult } from "../../../assessments/result";

export default async function AdminResultsPage({ params }: { params: Promise<{ id: string }> }) {
  if (!assessmentConfig()) return null;
  const { id } = await params;
  if (!isId(id)) notFound();
  await requireAdmin("/admin/results/" + id);
  return <AssessmentResult invite={await getInvite(id)} back="/admin" />;
}
