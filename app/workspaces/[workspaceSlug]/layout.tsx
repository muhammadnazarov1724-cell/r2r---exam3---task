import { Suspense } from "react";

import { getProjects } from "@/features/projects/queries";

import { SidebarProjects } from "@/features/projects/components/project-navigation";

async function ProjectList({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;

  const projects = await getProjects(workspaceSlug);

  return (
    <SidebarProjects
      slug={workspaceSlug}
      projects={projects}
    />
  );
}

export default function WorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ workspaceSlug: string }>;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <ProjectList params={params} />
      </Suspense>

      {children}
    </>
  );
}