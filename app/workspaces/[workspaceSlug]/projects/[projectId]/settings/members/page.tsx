import { getMe } from "@/features/auth/queries";

import { getMembers } from "@/features/workspaces/queries";

import {
  getProjectById,
  getProjectMembers,
} from "@/features/projects/queries";

import { manageProjectMember } from "@/features/projects/actions";

import { ProjectMembers } from "@/features/projects/components/project-members";

export const metadata = {
  title: "Project members | Taskflow",
};

export default async function ProjectMembersPage({
  params,
}: {
  params: Promise<{
    workspaceSlug: string;
    projectId: string;
  }>;
}) {

  const { workspaceSlug, projectId } = await params;

  const [user, project, workspaceMembers, members] =
    await Promise.all([
      getMe(),
      getProjectById(workspaceSlug, projectId),
      getMembers(workspaceSlug),
      getProjectMembers(workspaceSlug, projectId),
    ]);

  return (
    <ProjectMembers
      key={project.id}
      slug={workspaceSlug}
      project={project}
      userId={user.id}
      workspaceMembers={workspaceMembers}
      members={members}
      memberAction={manageProjectMember}
    />
  );
}