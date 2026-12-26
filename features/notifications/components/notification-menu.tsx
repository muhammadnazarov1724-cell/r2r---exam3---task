"use client";

import * as Popover from "@radix-ui/react-popover";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { Bell, CheckCheck, RefreshCw } from "lucide-react";
import { createContext, useContext, useState, useTransition } from "react";
import { markRead } from "../actions";
import type { NotificationPage } from "../schema";

const descriptions = {
  issue_assigned: "assigned you to a work item",
  comment_added: "added a comment",
  mentioned: "mentioned you",
};

// TopBar sits above the layout that has the workspace slug.
const NotificationSlot = createContext<HTMLDivElement | null>(null);
const SetSlot = createContext<(node: HTMLDivElement | null) => void>(() => {});

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  return (
    <SetSlot value={setSlot}>
      <NotificationSlot value={slot}>{children}</NotificationSlot>
    </SetSlot>
  );
}

export function NotificationTarget() {
  const setSlot = useContext(SetSlot);
  return <div ref={setSlot} className="empty:hidden" />;
}

export function NotificationMenu({ slug, page }: { slug: string; page: NotificationPage | null }) {
  const slot = useContext(NotificationSlot);
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [limit, setLimit] = useState(20);

  function read(id: string) {
    setError("");
    startTransition(async () => {
      try {
        const result = await markRead(slug, id);
        if (!result.success) setError("Could not mark as read. Try again.");
      } catch {
        setError("Connection lost. Try again.");
      }
    });
  }

  function reload() {
    setError("");
    startTransition(() => router.refresh());
  }

  if (!slot) return null;
  const unread = page?.unread_count ?? 0;
  return createPortal(
    <Popover.Root onOpenChange={(open) => { if (open) reload(); }}>
      <Popover.Trigger aria-label={`Notifications, ${unread} unread`}
        className="relative rounded p-1 hover:bg-white/10 data-[state=open]:bg-white/10">
        <Bell size={18} />
        {unread > 0 && <span className="absolute -top-1 -right-2 rounded-full bg-sky-500 px-1 text-[10px] font-bold text-black">
          {unread > 99 ? "99+" : unread}
        </span>}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={9} collisionPadding={8} aria-label="Notifications"
          className="z-[80] w-[min(370px,94vw)] rounded-xl border border-white/10 bg-[#1e1f20] text-sm text-zinc-200 shadow-xl">
          <div className="flex items-center gap-2 border-b border-white/10 p-3">
            <h2 className="mr-auto font-semibold">Notifications</h2>
            <button disabled={busy || !unread} onClick={() => read("all")}
              className="flex items-center gap-1 text-xs text-sky-400 disabled:text-zinc-500">
              <CheckCheck size={15} /> Mark all as read
            </button>
            <button aria-label="Refresh notifications" disabled={busy} onClick={reload}>
              <RefreshCw size={14} className={busy ? "animate-spin" : ""} />
            </button>
          </div>
          {error && <p role="alert" className="p-3 text-red-400">{error}</p>}
          <div className="max-h-[65vh] overflow-auto">
            {!error && !page?.data.length && <p className="p-7 text-center text-zinc-400">
              {busy ? "Loading…" : page ? "No notifications yet" : "Could not load notifications."}
            </p>}
            {page?.data.slice(0, limit).map((item) => (
              <button key={item.id} disabled={busy || item.is_read} onClick={() => read(item.id)}
                title={item.is_read ? "Read" : "Mark as read"}
                className="flex w-full items-start gap-3 border-b border-white/5 p-3 text-left enabled:hover:bg-white/5">
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${item.is_read ? "bg-zinc-600" : "bg-sky-400"}`} />
                <span className={item.is_read ? "text-zinc-400" : ""}>
                  <strong>{item.actor?.display_name || "Someone"}</strong> {descriptions[item.type]}
                  <time className="mt-1 block text-xs text-zinc-500" dateTime={item.created_at}>
                    {new Date(item.created_at).toLocaleString()}
                  </time>
                </span>
              </button>
            ))}
            {page && page.data.length > limit && <button disabled={busy} className="w-full p-3 text-sky-400"
              onClick={() => setLimit(limit + 20)}>Load more</button>}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>, slot
  );
}
