import { connection } from "next/server";
import { LearningPlatform } from "@/components/learning-platform";
import { assessmentConfig } from "@/lib/assessments/config";
import { getQuestionBank } from "@/lib/assessments/question-data";

export default async function Page() {
  const configured = Boolean(assessmentConfig());
  if (!configured) return <LearningPlatform />;
  await connection();
  const { changed } = await getQuestionBank();
  return <LearningPlatform showAssessments changes={changed.map(({ id, archived, entry }) => ({ id, archived, entry }))} />;
}
