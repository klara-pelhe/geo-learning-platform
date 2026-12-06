import type { RoleInterview } from "@/lib/interviews";
import type { Question } from "@/lib/quiz-schema";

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
  entry: QuestionDraft;
  mentor_email: string;
  status: "pending" | "approved" | "rejected";
};
