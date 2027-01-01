export type Post = {
  id: string;
  platform: string;
  caption: string;
  hashtags: string[];
  visualIdea: string;
  imagePrompt: string;
  scheduledFor?: string;
  status: "draft" | "expert_review" | "pending_approval" | "scheduled" | "published";
  expertNote?: string;
  createdAt: string;
};

export type ExpertRequest = {
  id: string;
  request: string;
  context?: string;
  from: "owner" | "agent";
  status: "open" | "in_progress" | "resolved";
  response?: string;
  createdAt: string;
  updatedAt: string;
};

export const when = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "No time set";

export const STATUS_LABEL: Record<ExpertRequest["status"], string> = {
  open: "🕐 Waiting for an expert",
  in_progress: "🛠️ Expert is on it",
  resolved: "✅ Done",
};
