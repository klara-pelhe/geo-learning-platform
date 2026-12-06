import { notFound } from "next/navigation";
import { requireAccount } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { getInvite, mentorStatus } from "@/lib/assessments/data";
import { isId } from "@/lib/assessments/shared";
import { AssessmentResult } from "../../result";

export default async function MentorResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const settings = assessmentConfig();
  if (!settings) return null;
  const { id } = await params;
  if (!isId(id)) notFound();
  const account = await requireAccount("/assessments/results/" + id);
  if (account.email === settings.admin || await mentorStatus(account.email) !== "approved") notFound();
  const invite = await getInvite(id);
  if (invite?.mentor_email !== account.email) notFound();
  return <AssessmentResult invite={invite} back="/assessments" />;
}
