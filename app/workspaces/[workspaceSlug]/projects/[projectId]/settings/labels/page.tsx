import { getLabels } from "@/features/labels/queries";

import { ProjectLabels } from "@/features/labels/components/project-labels";

export const metadata = {
  title: "Labels | Taskflow",
};

export default async function LabelsPage({
  params,
}: {
  params: Promise<{
    workspaceSlug: string;
    projectId: string;
  }>;
}) {

  const { workspaceSlug, projectId } = await params;

  const labels = await getLabels(
    workspaceSlug,
    projectId
  );

return (
  <ProjectLabels
    labels={labels}
    slug={workspaceSlug}
    projectId={projectId}
  />
);
}