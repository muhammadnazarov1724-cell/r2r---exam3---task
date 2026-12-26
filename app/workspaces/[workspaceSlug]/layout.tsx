import { getNotifications } from "@/features/notifications/queries";
import { NotificationMenu } from "@/features/notifications/components/notification-menu";
import { Suspense } from "react";

import { getProjects } from "@/features/projects/queries";

import { SidebarProjects } from "@/features/projects/components/project-navigation";

async function Notifications({ params }: { params: Promise<{ workspaceSlug: string }> }) {
  const { workspaceSlug } = await params;
  const page = await getNotifications(workspaceSlug).catch(() => null);
  return <NotificationMenu key={workspaceSlug} slug={workspaceSlug} page={page} />;
}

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

      <Suspense fallback={null}>
        <Notifications params={params} />
      </Suspense>
      {children}
    </>
  );
}