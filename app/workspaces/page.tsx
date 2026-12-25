import { Suspense } from "react";
import { getMe } from "@/features/auth/queries";
import { WorkspaceHome } from "@/features/workspaces/components/workspace-home";

export const metadata = { title: "Home | Taskflow" };

async function Greeting() {
  const user = await getMe();
  return <h1 className="text-center text-xl font-semibold">Welcome, {user.display_name}</h1>;
}

export default function WorkspacesPage() {
  return (
    <WorkspaceHome>
      <Suspense fallback={<div className="mx-auto h-7 w-60 animate-pulse rounded bg-[#242425]" />}>
        <Greeting />
      </Suspense>
    </WorkspaceHome>
  );
}
