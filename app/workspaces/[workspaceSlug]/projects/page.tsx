import { ProjectsView } from "@/features/projects/components/projects-view";

import { getProjects } from "@/features/projects/queries";

import { createProject } from "@/features/projects/actions";

import { getMembers } from "@/features/workspaces/queries";

export const metadata = {
  title: "Projects | Taskflow",
};

export default async function ProjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceSlug: string }>;

  searchParams: Promise<{
    q?: string;
    sort?: string;
  }>;
}) {

  const { workspaceSlug } = await params;

  const filters = await searchParams;

  const [projects, members] = await Promise.all([
    getProjects(workspaceSlug),
    getMembers(workspaceSlug),
  ]);

  return (
    <ProjectsView
      slug={workspaceSlug}
      projects={projects}
      createAction={createProject}
      leads={members.map((member) => ({
        id: member.user_id,
        name: member.user.display_name,
      }))}
      query={filters.q}
      sort={filters.sort}
    />
  );
}