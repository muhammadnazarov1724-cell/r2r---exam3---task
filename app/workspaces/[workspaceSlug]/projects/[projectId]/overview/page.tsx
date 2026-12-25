import { ProjectOverview } from "@/features/projects/components/project-overview";

import { getProjectById } from "@/features/projects/queries";

import { getMembers } from "@/features/workspaces/queries";

export const metadata = {
  title: "Project overview | Taskflow",
};

export default async function OverviewPage({
  params,
}: {
  params: Promise<{
    workspaceSlug: string;
    projectId: string;
  }>;
}) {

  const { workspaceSlug, projectId } = await params;

  const project = await getProjectById(
    workspaceSlug,
    projectId
  );

  const members = project.lead_id
    ? await getMembers(workspaceSlug)
    : [];

  const lead = members.find(
    (member) => member.user_id === project.lead_id
  );

  return (
    <ProjectOverview
      slug={workspaceSlug}
      project={project}
      lead={lead?.user.display_name}
    />
  );
}