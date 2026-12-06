import { Avatar } from "@base-ui/react/avatar";
import Link from "next/link";
import { connection } from "next/server";
import { LearningPlatform } from "@/components/learning-platform";
import { getAccount } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { getQuestionBank } from "@/lib/assessments/question-data";

export default async function Page() {
  const configured = Boolean(assessmentConfig());
  if (!configured) return <LearningPlatform />;
  await connection();
  const [account, { changed }] = await Promise.all([getAccount(), getQuestionBank()]);

  return (
    <LearningPlatform
      showAssessments
      changes={changed.map(({ id, archived, entry }) => ({ id, archived, entry }))}
      accountControl={account ? (
        <Link href="/assessments" className="topbar-account topbar-avatar" aria-label="My account">
          <Avatar.Root aria-hidden="true">
            {account.avatarUrl && <Avatar.Image src={account.avatarUrl} alt="" referrerPolicy="no-referrer" />}
            <Avatar.Fallback>{Array.from(account.email)[0].toUpperCase()}</Avatar.Fallback>
          </Avatar.Root>
        </Link>
      ) : (
        <Link href="/assessments/sign-in" className="topbar-account topbar-sign-in">Sign in</Link>
      )}
    />
  );
}
