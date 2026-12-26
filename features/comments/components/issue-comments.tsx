"use client";

import { useRef, useState, useTransition } from "react";
import { MessageSquare, Loader2, ArrowDownWideNarrow, ArrowUpNarrowWide, X, Reply } from "lucide-react";

import { createComment } from "../actions";
import type { Comment } from "../schema";
import { CommentItem } from "./comment-item";
import { Activity } from "@/features/activity/schema";
import { ActivityItem } from "@/features/activity/components/activity-item";

type Tab = "All" | "Activity" | "Comments";

const tabs: Tab[] = [
  "All",
  "Activity",
  "Comments",
];

type Props = {
  slug: string;
  projectId: string;
  issueId: string;
  comments: Comment[];
  currentUserId?: string;
  activities: Activity[];
};

export function IssueComments({
  slug,
  projectId,
  issueId,
  comments,
  currentUserId,
  activities
}: Props) {
  const [body, setBody] = useState("");
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState<Tab>("All");

const [replyTo, setReplyTo] = useState<Comment | null>(null);

const [newestFirst, setNewestFirst] = useState(true);

const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [pending, startTransition] = useTransition();

  function handleCreate() {
    if (!body.trim() || pending) return;

    setError("");

    startTransition(async () => {
      const result = await createComment(slug, projectId, issueId, body,  replyTo?.id);

      if (result.error) {
        setError(result.error);
        return;
      }

      setBody("");
    });
  }

  const visibleComments = comments.filter((comment) => !comment.deleted_at);

  const feed = [
  ...visibleComments.map((comment) => ({
    type: "comment" as const,
    id: comment.id,
    createdAt: comment.created_at,
    data: comment,
  })),

  ...activities.map((activity) => ({
    type: "activity" as const,
    id: activity.id,
    createdAt: activity.created_at,
    data: activity,
  })),
]
  .filter((item) => {
    if (activeTab === "Comments") {
      return item.type === "comment";
    }

    if (activeTab === "Activity") {
      return item.type === "activity";
    }

    return true;
  })
  .sort((a, b) => {
    const first = new Date(a.createdAt).getTime();

    const second = new Date(b.createdAt).getTime();

    return newestFirst
      ? second - first
      : first - second;
  });

  return (
    <section className="mt-16 pb-8">
      {/* Header */}

{/* Tabs */}

<div className="flex items-center justify-between border-b border-white/10">
  <div className="flex items-center gap-2">
    {tabs.map((tab) => (
      <button
        key={tab}
        type="button"
        onClick={() => setActiveTab(tab)}
        className={`relative px-3 py-3 text-sm font-medium transition ${
          activeTab === tab
            ? "text-white"
            : "text-zinc-400 hover:text-zinc-200"
        }`}
      >
        {tab}

        {activeTab === tab && (
          <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-white" />
        )}
      </button>
    ))}
  </div>

  <button
    type="button"
    title="Sort activities"
    onClick={() => setNewestFirst(!newestFirst)}
    className="rounded-md border border-white/10 p-2 text-zinc-300 hover:bg-white/10"
  >
    {newestFirst ? (
      <ArrowDownWideNarrow size={16} />
    ) : (
      <ArrowUpNarrowWide size={16} />
    )}
  </button>
</div>

      {/* Comment editor */}

      <div className="mt-4 rounded-xl border border-white/10 bg-[#1e1f20] p-3 focus-within:border-white/20">
      {replyTo && (
  <div className="mb-3 flex items-center justify-between rounded-md border-l-2 border-sky-500 bg-white/5 px-3 py-2">
    <div className="min-w-0">
      <p className="text-xs font-medium text-sky-400">
        Replying to {replyTo.author?.display_name || "Unknown user"}
      </p>

      <p className="mt-1 truncate text-xs text-zinc-400">
        {replyTo.body}
      </p>
    </div>

    <button
      type="button"
      aria-label="Cancel reply"
      disabled={pending}
      onClick={() => setReplyTo(null)}
      className="rounded p-1 text-zinc-400 hover:bg-white/10"
    >
      <X size={15} />
    </button>
  </div>
)}
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder={replyTo ? "Write a reply..." : "Add comment"}
          disabled={pending}
          maxLength={50000}
          rows={3}
          ref={textareaRef}
          className="w-full resize-none bg-transparent px-1 text-sm text-zinc-200 outline-none placeholder:text-zinc-500"
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
              event.preventDefault();
              handleCreate();
            }
          }}
        />

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={handleCreate}
            disabled={!body.trim() || pending}
            className="flex items-center gap-2 rounded-md bg-sky-500 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
          >
            {pending && <Loader2 size={14} className="animate-spin" />}
            {replyTo ? "Reply" : "Comment"}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-400">
          {error}
        </p>
      )}


{/* Feed */}

<div className="mt-5 space-y-4">
  {feed.map((item) => {
    if (item.type === "activity") {
      return (
        <ActivityItem
          key={`activity-${item.id}`}
          activity={item.data}
        />
      );
    }

    const comment = item.data;

    const parent = visibleComments.find(
      (c) => c.id === comment.parent_comment_id
    );

    return (
      <div
        key={`comment-${comment.id}`}
        className={
          comment.parent_comment_id
            ? "ml-8 border-l border-white/10 pl-4"
            : ""
        }
      >
        {comment.parent_comment_id && (
          <div className="mb-2 rounded-md bg-white/5 px-3 py-2">
            <p className="text-xs text-sky-400">
              {parent?.author?.display_name || "Original comment"}
            </p>

            <p className="truncate text-xs text-zinc-500">
              {parent?.body || "Comment unavailable"}
            </p>
          </div>
        )}

        <CommentItem
          slug={slug}
          projectId={projectId}
          issueId={issueId}
          comment={comment}
          currentUserId={currentUserId}
        />

        <button
          type="button"
          disabled={pending}
          onClick={() => {
            setReplyTo(comment);

            textareaRef.current?.focus();

            textareaRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
          }}
          className="mt-2 ml-11 flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-200"
        >
          <Reply size={13} />
          Reply
        </button>
      </div>
    );
  })}

  {feed.length === 0 && (
    <p className="py-8 text-center text-sm text-zinc-500">
      {activeTab === "Comments"
        ? "No comments yet"
        : "No activity yet"}
    </p>
  )}
</div>
    </section>
  );
}
