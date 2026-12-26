"use client";

import { useState, useTransition } from "react";

import Link from "next/link";

import * as Popover from "@radix-ui/react-popover";

import {
  Ellipsis,
  Pencil,
  Copy,
  ExternalLink,
  Link2,
  Archive,
  Trash2,
  Check,
} from "lucide-react";

import {
  createIssue,
  deleteIssue,
} from "../actions";

import type { Issue } from "../schema";

type Props = {
  slug: string;
  projectId: string;
  issue: Issue;
};

const menuItem =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] text-zinc-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50";

export function IssueMenu({
  slug,
  projectId,
  issue,
}: Props) {
  const [open, setOpen] = useState(false);

  const [copied, setCopied] = useState(false);

  const [error, setError] = useState("");

  const [pending, startTransition] =
    useTransition();

  const issueUrl =
    `/workspaces/${encodeURIComponent(slug)}/projects/${projectId}/issues?workItem=${issue.id}`;

      async function handleCopyLink() {
    try {
      const url = new URL(
        issueUrl,
        window.location.origin
      );

      await navigator.clipboard.writeText(
        url.toString()
      );

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 1200);
    } catch {
      setError("Не удалось скопировать ссылку");
    }
  }


    function handleDuplicate() {
    setError("");

    startTransition(async () => {
      try {
        const result = await createIssue(slug, {
          project_id: projectId,

          title:
            `${issue.title.slice(0, 493)} (Copy)`,

          description: issue.description ?? "",

          state_id: issue.state_id,

          priority: issue.priority,

          start_date:
            issue.start_date?.slice(0, 10) ?? "",

          due_date:
            issue.due_date?.slice(0, 10) ?? "",

          parent_id: issue.parent_id ?? "",

          assignee_ids: issue.assignees.flatMap(
            (item) =>
              item.user_id ??
              item.user?.id ??
              item.id ??
              []
          ),

          label_ids: issue.labels.flatMap(
            (item) =>
              item.label_id ??
              item.id ??
              []
          ),
        });

        if ("message" in result) {
          setError(
            result.message ??
              "Не удалось скопировать задачу"
          );

          return;
        }

        setOpen(false);
      } catch {
        setError("Ошибка копирования задачи");
      }
    });
  }


    function handleDelete() {
    const confirmed = window.confirm(
      `Удалить задачу "${issue.title}"?`
    );

    if (!confirmed) return;

    setError("");

    startTransition(async () => {
      const result = await deleteIssue(
        slug,
        projectId,
        issue.id
      );

      if (result?.message) {
        setError(result.message);
      }
    });
  }

    return (
    <Popover.Root
      open={open}
      onOpenChange={(value) => {
        setOpen(value);

        if (!value) {
          setCopied(false);
          setError("");
        }
      }}
    >
      {/* THREE DOTS */}

      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label="Work item actions"
          onClick={(event) =>
            event.stopPropagation()
          }
          className={`flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition hover:bg-white/10 hover:text-white ${
            open ? "bg-[#292929] text-white" : ""
          }`}
        >
          <Ellipsis size={17} />
        </button>
      </Popover.Trigger>

      {/* DROPDOWN */}

      <Popover.Portal>
        <Popover.Content
          align="end"
          side="bottom"
          sideOffset={6}
          collisionPadding={12}
          onClick={(event) =>
            event.stopPropagation()
          }
          className="z-[100] w-[370px] max-w-[calc(100vw-24px)] rounded-lg border border-white/10 bg-[#1f2021] p-1.5 shadow-2xl outline-none"
        >
          {/* EDIT */}

          <Link
            href={issueUrl}
            scroll={false}
            prefetch={false}
            onClick={() => setOpen(false)}
            className={menuItem}
          >
            <Pencil size={15} />

            Edit
          </Link>

          {/* MAKE A COPY */}

          <button
            type="button"
            disabled={pending}
            onClick={handleDuplicate}
            className={menuItem}
          >
            <Copy size={15} />

            Make a copy
          </button>

          {/* OPEN IN NEW TAB */}

          <a
            href={issueUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className={menuItem}
          >
            <ExternalLink size={15} />

            Open in new tab
          </a>

          {/* COPY LINK */}

          <button
            type="button"
            onClick={handleCopyLink}
            className={menuItem}
          >
            {copied ? (
              <Check
                size={15}
                className="text-green-500"
              />
            ) : (
              <Link2 size={15} />
            )}

            {copied ? "Copied!" : "Copy link"}
          </button>

          {/* DIVIDER */}

          <div className="my-1 border-t border-white/5" />

          {/* ARCHIVE */}

          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-start gap-2.5 rounded-md px-3 py-2 text-left text-zinc-500"
          >
            <Archive
              size={15}
              className="mt-0.5 shrink-0"
            />

            <div>
              <p className="text-[13px]">
                Archive
              </p>

              <p className="mt-1 text-xs">
                Archiving is not available yet
              </p>
            </div>
          </button>

          {/* DELETE */}

          <button
            type="button"
            disabled={pending}
            onClick={handleDelete}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-[13px] text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
          >
            <Trash2 size={15} />

            Move to trash
          </button>

          {/* ERROR */}

          {error && (
            <div className="mx-2 my-1 rounded-md bg-red-500/10 p-2 text-xs text-red-400">
              {error}
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}