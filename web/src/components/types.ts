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

export const STATUS_LABEL: Record<ExpertRequest["status"], { text: string; cls: string }> = {
  open: { text: "Waiting for an expert", cls: "bg-accent-2/15 text-accent-2" },
  in_progress: { text: "Expert is on it", cls: "bg-accent-3/12 text-accent-3" },
  resolved: { text: "Done", cls: "bg-success/12 text-success" },
};
