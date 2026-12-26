import { getProjectById } from "@/features/projects/queries";

import { getStates } from "@/features/states/queries";

import { manageState } from "@/features/states/actions";

import { ProjectStates } from "@/features/states/components/project-states";

export const metadata = {
  title: "States | Taskflow",
};

export default async function StatesPage({
  params,
}: {
  params: Promise<{
    workspaceSlug: string;
    projectId: string;
  }>;
}) {

  const { workspaceSlug, projectId } = await params;

  const [project, states] = await Promise.all([
    getProjectById(workspaceSlug, projectId),
    getStates(workspaceSlug, projectId),
  ]);

  return (
    <ProjectStates
      key={projectId}
      slug={workspaceSlug}
      project={project}
      states={states}
      stateAction={manageState}
    />
  );
}