import "@fontsource-variable/figtree";
import "@fontsource-variable/plus-jakarta-sans";
import "./learning.css";
import { Avatar } from "@base-ui/react/avatar";
import Link from "next/link";
import { connection } from "next/server";
import { LearningPlatform } from "@/components/learning-platform";
import { getAccount } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { mentorStatus } from "@/lib/assessments/data";
import { getQuestionBank } from "@/lib/assessments/question-data";

export default async function Page() {
  const configured = assessmentConfig();
  if (!configured) return <LearningPlatform />;
  await connection();
  const [account, { changed }] = await Promise.all([getAccount(), getQuestionBank()]);
  const mentor = account && account.email !== configured.admin && await mentorStatus(account.email) === "approved" ? account : null;

  return (
    <LearningPlatform
      changes={changed.map(({ id, archived, entry }) => ({ id, archived, entry }))}
      accountControl={mentor ? (
        <Link href="/assessments" className="topbar-account topbar-avatar" aria-label="Mentor dashboard" title="Mentor dashboard">
          <Avatar.Root aria-hidden="true">
            {mentor.avatarUrl && <Avatar.Image src={mentor.avatarUrl} alt="" referrerPolicy="no-referrer" />}
            <Avatar.Fallback>{Array.from(mentor.email)[0].toUpperCase()}</Avatar.Fallback>
          </Avatar.Root>
        </Link>
      ) : (
        <Link href="/assessments" className="topbar-account topbar-mentor">Become a mentor</Link>
      )}
    />
  );
}
