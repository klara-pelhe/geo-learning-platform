import { LearningPlatform } from "@/components/learning-platform";
import { assessmentConfig } from "@/lib/assessments/config";

export default function Page() {
  return <LearningPlatform showAssessments={Boolean(assessmentConfig())} />;
}
