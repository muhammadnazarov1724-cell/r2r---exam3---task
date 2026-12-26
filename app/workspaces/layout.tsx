import { NotificationProvider } from "@/features/notifications/components/notification-menu";
import { ProjectNavigation } from "@/features/projects/components/project-navigation";
import { CreateWorkspaceDialog } from "@/features/workspaces/components/create-workspace-dialog";
import { getWorkspaces } from "@/features/workspaces/queries";
import { WorkspaceContext } from "@/features/workspaces/components/workspace-context";
import { Suspense } from "react";

import { TopBar } from "@/features/workspaces/components/top-bar";
import { WorkspaceSidebar } from "@/features/workspaces/components/workspace-sidebar";

import { getMe } from "@/features/auth/queries";
import { logoutUser } from "@/features/auth/actions";
import { createWorkspace } from "@/features/workspaces/actions";

export const metadata = {
  title: "Work | Taskflow",
};

async function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const [user, workspaces] = await Promise.all([getMe(), getWorkspaces()]);

  return (
    <WorkspaceContext value={workspaces}>
      <ProjectNavigation>
        <NotificationProvider>
          <TopBar name={user.display_name} userId={user.id} signOut={logoutUser} />
          <div className="flex min-h-0 flex-1 px-2 pb-2 sm:pl-0">
            <WorkspaceSidebar />
            <main className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-[#252526] bg-[#141415] lg:peer-[:not([inert])]:rounded-l-none lg:peer-[:not([inert])]:border-l-0">
              {children}
            </main>
          </div>
        </NotificationProvider>
        <CreateWorkspaceDialog
          email={user.email}
          createAction={createWorkspace}
        />
      </ProjectNavigation>
    </WorkspaceContext>
  );
}

export default function WorkspacesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-dvh flex-col bg-[#0f0f10] font-sans text-sm text-[#e5e6e7] [color-scheme:dark] [&_svg]:shrink-0">
      <Suspense
        fallback={
          <div className="m-auto text-zinc-400" role="status">
            Loading workspaces…
          </div>
        }
      >
        <WorkspaceShell>{children}</WorkspaceShell>
      </Suspense>
    </div>
  );
}
