import "server-only";

import { createClient } from "@supabase/supabase-js";
import { assessmentConfig } from "./config";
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

export type Assessment = {
  id: string;
  mentor_email: string;
  kind: AssessmentKind;
  title: string;
  questions: AssessmentQuestion[];
};

export type Invitation = {
  id: string;
  assessment_id: string;
  mentor_email: string;
  candidate_email: string;
  candidate_name: string | null;
  candidate_id: string | null;
  expires_at: string;
  revoked_at: string | null;
  submitted_at: string | null;
  answers: Record<string, string> | null;
  score: number | null;
};

export const inviteSummary = "id,assessment_id,mentor_email,candidate_email,candidate_name,candidate_id,expires_at,revoked_at,submitted_at";
export type InvitationSummary = Omit<Invitation, "answers" | "score">;

export async function mentorStatus(email: string) {
  const { data, error } = await database().from("assessment_mentors").select("status").eq("email", email).maybeSingle();
  if (error) throw new Error("Could not load mentor status");
  return (data?.status as Mentor["status"] | undefined) ?? null;
}

export async function getInvite(id: string) {
  const { data, error } = await database().from("assessment_invites")
    .select(inviteSummary + ",answers,score").eq("id", id).maybeSingle();
  if (error) throw new Error("Could not load invitation");
  return data as Invitation | null;
}

export async function getAssessment(id: string) {
  const { data, error } = await database().from("assessments")
    .select("id,mentor_email,kind,title,questions").eq("id", id).single();
  if (error) throw new Error("Could not load assessment");
  return data as Assessment;
}
