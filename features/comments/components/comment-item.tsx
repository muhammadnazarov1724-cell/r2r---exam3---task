"use client";

import { useState, useTransition } from "react";

import {
  Ellipsis,
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react";

import {
  updateComment,
  deleteComment,
} from "../actions";

import type { Comment } from "../schema";

type Props = {
  slug: string;
  projectId: string;
  issueId: string;
  comment: Comment;
  currentUserId?: string;
};

export function CommentItem({
  slug,
  projectId,
  issueId,
  comment,
  currentUserId,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  const [editing, setEditing] = useState(false);

  const [body, setBody] = useState(comment.body);

  const [error, setError] = useState("");

  const [pending, startTransition] = useTransition();

  const isAuthor = currentUserId === comment.author_id;

    function handleUpdate() {
    if (!body.trim() || pending) return;

    setError("");

    startTransition(async () => {
      const result = await updateComment(
        slug,
        projectId,
        issueId,
        comment.id,
        body
      );

      if (result.error) {
        setError(result.error);
        return;
      }

      setEditing(false);
    });
  }

    function handleDelete() {
    if (pending) return;

    setMenuOpen(false);

    const confirmed = window.confirm(
      "Delete this comment?"
    );

    if (!confirmed) return;

    setError("");

    startTransition(async () => {
      const result = await deleteComment(
        slug,
        projectId,
        issueId,
        comment.id
      );

      if (result.error) {
        setError(result.error);
      }
    });
  }

    return (
    <div className="group flex gap-3">
      {/* Avatar */}

      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green-700 text-xs font-medium text-white">
        {comment.author?.display_name
          ?.charAt(0)
          .toUpperCase() || "?"}
      </div>

      <div className="min-w-0 flex-1">
        {/* Header */}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-zinc-200">
              {comment.author?.display_name || "Unknown user"}
            </span>

            <span className="text-xs text-zinc-500">
              {comment.created_at.slice(0, 10)}
            </span>

            {comment.updated_at !== comment.created_at && (
              <span className="text-xs text-zinc-500">
                (edited)
              </span>
            )}
          </div>

          {/* Three dots */}

          {isAuthor && !editing && (
            <div
              className="relative"
              onBlur={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget
                  )
                ) {
                  setMenuOpen(false);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape" && menuOpen) {
                  event.stopPropagation();
                  setMenuOpen(false);
                }
              }}
            >
              <button
                type="button"
                aria-label="Comment actions"
                aria-expanded={menuOpen}
                disabled={pending}
                onClick={() => setMenuOpen(!menuOpen)}
                className="rounded-md p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <Ellipsis size={17} />
              </button>

              {menuOpen && (
                <div className="absolute right-0 bottom-full z-50 mb-1 w-40 rounded-lg border border-white/10 bg-[#1e1f20] p-1 shadow-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setBody(comment.body);
                      setEditing(true);
                      setMenuOpen(false);
                      setError("");
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-zinc-200 hover:bg-white/10"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={handleDelete}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Edit mode */}

        {editing ? (
          <div className="mt-2 rounded-lg border border-white/10 bg-[#1e1f20] p-3">
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              rows={3}
              maxLength={50000}
              disabled={pending}
              className="w-full resize-none bg-transparent text-sm text-zinc-200 outline-none"
            />

            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  setEditing(false);
                  setBody(comment.body);
                  setError("");
                }}
                className="rounded-md border border-white/10 px-3 py-1.5 text-sm text-zinc-300 hover:bg-white/10"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={
                  pending ||
                  !body.trim() ||
                  body.trim() === comment.body
                }
                onClick={handleUpdate}
                className="flex items-center gap-2 rounded-md bg-sky-500 px-3 py-1.5 text-sm text-white disabled:opacity-40"
              >
                {pending && (
                  <Loader2 size={14} className="animate-spin" />
                )}

                Save
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-sm whitespace-pre-wrap break-words text-zinc-300">
            {comment.body}
          </p>
        )}

        {error && (
          <p role="alert" className="mt-2 text-sm text-red-400">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}