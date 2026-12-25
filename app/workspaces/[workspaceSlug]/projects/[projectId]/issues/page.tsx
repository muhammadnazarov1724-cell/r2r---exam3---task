import Link from "next/link";
import { ChevronRight, List, Settings, SquareStack } from "lucide-react";
import { ProjectEmpty } from "@/features/projects/components/project-empty";
import { getProjectById } from "@/features/projects/queries";
export const metadata = { title: "Work items | Taskflow" };

export default async function IssuesPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string; projectId: string }>;
}) {
  const { workspaceSlug, projectId } = await params;
  const base = "/workspaces/" + encodeURIComponent(workspaceSlug) + "/projects";
  const project = await getProjectById(workspaceSlug, projectId);

  const name = project.name;
  const issues: { id: string; title: string }[] = [];
  const button =
    "rounded-md bg-sky-400 px-3 py-1.5 font-medium text-black disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-white/10 px-4 text-[13px]">
        <Link
          href={base + "/" + encodeURIComponent(projectId) + "/overview"}
          className="min-w-0 truncate text-zinc-400 hover:text-white"
        >
          {name}
        </Link>
        <ChevronRight size={14} />
        <SquareStack size={15} />
        <h1 className="mr-auto shrink-0">Work items</h1>
        <List size={18} className="hidden sm:block" />
        <button
          disabled
          title="Issue creation is not connected yet"
          className={button}
        >
          Add work item
        </button>
        <Link
          href={base + "/" + encodeURIComponent(projectId) + "/settings"}
          aria-label="Project settings"
          title="Project settings"
          className="rounded-md p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
        >
          <Settings size={16} />
        </Link>
      </header>
      <div className="flex flex-1 flex-col overflow-y-auto">
        {issues.length ? (
          <ul>
            {issues.map((issue) => (
              <li
                key={issue.id}
                className="border-b border-white/10 px-5 py-3 wrap-anywhere"
              >
                {issue.title}
              </li>
            ))}
          </ul>
        ) : (
          <ProjectEmpty work>
            <button
              disabled
              title="Issue creation is not connected yet"
              className={button}
            >
              Create your first work item
            </button>
          </ProjectEmpty>
        )}
      </div>
    </>
  );
}
