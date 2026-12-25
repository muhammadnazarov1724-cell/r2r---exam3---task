"use client";

import { createContext, useContext } from "react";
import { useParams } from "next/navigation";
import type { Workspace } from "../schema";

type WorkspaceOption = Pick<Workspace, "id" | "name" | "slug" | "owner_id">;

export const WorkspaceContext = createContext<WorkspaceOption[]>([]);

export function useWorkspace() {
  const workspaces = useContext(WorkspaceContext);
  const { workspaceSlug } = useParams<{ workspaceSlug?: string }>();
  const active = workspaceSlug
    ? workspaces.find((item) => item.slug === workspaceSlug)
    : workspaces[0];

  const base = active ? "/workspaces/" + encodeURIComponent(active.slug) : "/workspaces";
  return {
    active,
    workspaces,
    missing: Boolean(workspaceSlug && !active),
    home: active ? base + "/home" : base,
    settings: base + "/settings",
  };
}
