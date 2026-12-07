export type MentorEvent = { action: string; date: string; context: string; forAccess?: boolean };

export type Mentor = {
  name: string;
  email: string;
  status: "Active" | "Invited";
  events: MentorEvent[];
};

export const previewDate = "2026-12-07";

export const sampleMentors: Mentor[] = [
  { name: "Nora Kovács", email: "nora@example.com", status: "Active", events: [
    { action: "Submitted a question proposal", date: "2026-12-07", context: "Technical SEO · Pending review" },
    { action: "Created an assessment", date: "2026-12-03", context: "Technical SEO fundamentals" },
    { action: "Joined as a mentor", date: "2026-11-14", context: "Mentor access activated" },
  ] },
  { name: "Daniel Reed", email: "daniel@example.com", status: "Active", events: [
    { action: "Invited a candidate", date: "2026-12-06", context: "GEO diagnostic" },
    { action: "Created an assessment", date: "2026-12-02", context: "GEO diagnostic" },
  ] },
  { name: "Maya Chen", email: "maya@example.com", status: "Active", events: [
    { action: "Submitted a question proposal", date: "2026-12-05", context: "AI visibility measurement · Pending review" },
    { action: "Created an assessment", date: "2026-12-01", context: "AI visibility check-in" },
  ] },
  { name: "Sofia Patel", email: "sofia@example.com", status: "Active", events: [
    { action: "Joined as a mentor", date: "2026-10-28", context: "Mentor access activated" },
  ] },
  { name: "Leo Martin", email: "leo@example.com", status: "Invited", events: [
    { action: "Invitation sent", date: "2026-12-04", context: "Awaiting acceptance", forAccess: true },
  ] },
];

export type Review = {
  id: number;
  kind: "Mentor application" | "Question proposal";
  name: string;
  email: string;
  topic?: string;
  date: string;
};

export const sampleReviews: Review[] = [
  { id: 1, kind: "Mentor application", name: "Júlia Varga", email: "julia@example.com", date: "2026-12-04" },
  { id: 2, kind: "Question proposal", name: "Maya Chen", email: "maya@example.com", topic: "AI visibility measurement", date: "2026-12-05" },
  { id: 3, kind: "Question proposal", name: "Nora Kovács", email: "nora@example.com", topic: "Technical SEO", date: "2026-12-07" },
];

export type Submission = {
  candidate: string;
  assessment: string;
  mentor: string;
  date: string;
  correct: number;
  total: number;
  test?: boolean;
};

export const sampleSubmissions: Submission[] = [
  { candidate: "Alex Morgan", assessment: "Technical SEO fundamentals", mentor: "nora@example.com", date: "2026-12-07", correct: 13, total: 15 },
  { candidate: "Samira Rahman", assessment: "GEO diagnostic", mentor: "daniel@example.com", date: "2026-12-06", correct: 16, total: 20 },
  { candidate: "Taylor Brooks", assessment: "AI visibility check-in", mentor: "maya@example.com", date: "2026-12-05", correct: 11, total: 15 },
  { candidate: "Preview candidate", assessment: "Email delivery test", mentor: "nora@example.com", date: "2026-12-04", correct: 5, total: 5, test: true },
];

export const sampleCoverage = [
  { topic: "AI in Practice", count: 300 },
  { topic: "SEO content", count: 60 },
  { topic: "Technical SEO", count: 60 },
  { topic: "Answer engine optimization", count: 60 },
  { topic: "Generative engine optimization", count: 60 },
  { topic: "AI visibility measurement", count: 60 },
];
