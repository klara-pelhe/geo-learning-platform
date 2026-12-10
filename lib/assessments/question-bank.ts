import type { RoleInterview } from "@/lib/interviews";
import type { Question } from "@/lib/quiz-schema";
import type { AssessmentKind } from "./shared";

export type QuestionDraft =
  | (Omit<Question, "id" | "revision"> & { kind: "quiz" })
  | { kind: "interview"; roleId: RoleInterview["id"]; topic: string; prompt: string; hint?: string; notes: string };

export type BankQuestion = {
  id: string;
  entry: QuestionDraft;
  archived: boolean;
  version: number;
};

export type QuestionProposal = {
  id: string;
  entry: QuestionDraft | { kind: AssessmentKind; prompt: string; request: true };
  mentor_email: string;
  status: "pending" | "approved" | "rejected";
};

export const proposalLabels = { pending: "Awaiting review", approved: "Approved", rejected: "Declined" };

export type QuestionRequestSummary = Pick<QuestionProposal, "id" | "status"> & { prompt: string };
