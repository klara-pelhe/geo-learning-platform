import "server-only";

import { createClient } from "@supabase/supabase-js";
import { assessmentConfig } from "./config";
import type { QuestionRequestSummary } from "./question-bank";
import type { AssessmentKind, AssessmentQuestion } from "./shared";

export function database() {
  const config = assessmentConfig();
  if (!config) throw new Error("Assessments are not configured");
  return createClient(config.url, config.secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export type Mentor = {
  email: string;
  status: "pending" | "approved" | "rejected" | "revoked";
  application: string | null;
};

type AssessmentSnapshot = {
  kind: AssessmentKind;
  title: string;
  questions: AssessmentQuestion[];
};

type Assessment = AssessmentSnapshot & { id: string; version: number };

export type Invitation = {
  id: string;
  mentor_email: string;
  candidate_email: string;
  candidate_name: string | null;
  candidate_id: string | null;
  expires_at: string;
  revoked_at: string | null;
  submitted_at: string | null;
  answers: Record<string, string> | null;
  score: number | null;
  assessment_snapshot: AssessmentSnapshot;
};

const inviteFields = "id,mentor_email,candidate_email,candidate_name,candidate_id,expires_at,revoked_at,submitted_at";
export const inviteSummary = inviteFields + ",title:assessment_snapshot->>title";
export type InvitationSummary = Omit<Invitation, "answers" | "score" | "assessment_snapshot"> & { title: string };

export async function mentorStatus(email: string) {
  const { data, error } = await database().from("assessment_mentors").select("status").eq("email", email).maybeSingle();
  if (error) throw new Error("Could not load mentor status");
  return (data?.status as Mentor["status"] | undefined) ?? null;
}

export async function getInvite(id: string) {
  const { data, error } = await database().from("assessment_invites")
    .select(inviteFields + ",answers,score,assessment_snapshot").eq("id", id).maybeSingle();
  if (error) throw new Error("Could not load invitation");
  return data as Invitation | null;
}

export async function getMentorAssessment(id: string, email: string) {
  const { data, error } = await database().from("assessments")
    .select("id,kind,title,questions,version").eq("id", id).eq("mentor_email", email).maybeSingle();
  if (error) throw new Error("Could not load assessment");
  return data as Assessment | null;
}

export async function getAssessmentRequests(id: string, email: string) {
  const { data, error } = await database().from("assessment_question_proposals")
    .select("id,status,prompt:entry->>prompt").eq("assessment_id", id).eq("mentor_email", email)
    .order("created_at").order("id").returns<QuestionRequestSummary[]>();
  if (error) throw new Error("Could not load assessment requests", { cause: error });
  return data;
}
