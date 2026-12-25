import { getMe } from "@/features/auth/queries";

import { getMembers } from "@/features/workspaces/queries";

import { manageAccess, manageMember } from "@/features/workspaces/actions";

import { WorkspaceMembers } from "@/features/workspaces/components/workspace-members";

export const metadata = {
  title: "Members | Taskflow",
};

export default async function MembersPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceSlug: string }>;
  searchParams: Promise<{ invite?: string }>;
}) {

  const { workspaceSlug } = await params;

  const { invite } = await searchParams;

  const [user, members] = await Promise.all([
    getMe(),
    getMembers(workspaceSlug),
  ]);

  return (
    <WorkspaceMembers
      key={workspaceSlug + (invite === "1" ? ":invite" : "")}
      slug={workspaceSlug}
      userId={user.id}
      members={members}
      memberAction={manageMember}
      accessAction={manageAccess}
      invite={invite === "1"}
    />
  );
}