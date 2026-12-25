import { getMe } from "@/features/auth/queries";

import { getWorkspaceBySlug } from "@/features/workspaces/queries";

import {
  updateWorkspace,
  deleteWorkspace,
} from "@/features/workspaces/actions";

import { WorkspaceSettings } from "@/features/workspaces/components/workspace-settings";

export const metadata = {
  title: "Workspace settings | Taskflow",
};

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {

  const { workspaceSlug } = await params;

  const [user, workspace] = await Promise.all([
    getMe(),
    getWorkspaceBySlug(workspaceSlug),
  ]);

  return (
    <WorkspaceSettings
      key={workspace.id + workspace.slug}
      workspace={workspace}
      isOwner={user.id === workspace.owner_id}
      updateAction={updateWorkspace}
      deleteAction={deleteWorkspace}
    />
  );
}