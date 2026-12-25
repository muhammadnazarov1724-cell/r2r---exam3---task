import { ProjectSettings } from "@/features/projects/components/project-settings";

import { getProjectById } from "@/features/projects/queries";

import { getMembers } from "@/features/workspaces/queries";

import {
  updateProject,
  deleteProject,
} from "@/features/projects/actions";

export const metadata = {
  title: "Project settings | Taskflow",
};

export default async function ProjectSettingsPage({
  params,
}: {
  params: Promise<{
    workspaceSlug: string;
    projectId: string;
  }>;
}) {

  const { workspaceSlug, projectId } = await params;

  const [project, members] = await Promise.all([
    getProjectById(workspaceSlug, projectId),
    getMembers(workspaceSlug),
  ]);

  return (
    <ProjectSettings
      key={project.id}
      slug={workspaceSlug}
      project={project}
      updateAction={updateProject}
      deleteAction={deleteProject}
      leads={members.map((member) => ({
        id: member.user_id,
        name: member.user.display_name,
      }))}
    />
  );
}