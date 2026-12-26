import { getAttachments } from "@/features/attachments/queries";
import { IssueAttachments } from "@/features/attachments/components/issue-attachments";
import { getMembers } from "@/features/workspaces/queries";
import { getProjectById, getProjectMembers } from "@/features/projects/queries";

import { getIssueById, getIssues } from "@/features/issues/queries";

import { getStates } from "@/features/states/queries";

import { getLabels } from "@/features/labels/queries";

import { IssueDetails } from "@/features/issues/components/issue-details";

import { IssueList } from "@/features/issues/components/issue-list";

import type { IssueProject } from "@/features/issues/schema";
import Link from "next/link";
import { getComments } from "@/features/comments/queries";
import { IssueComments } from "@/features/comments/components/issue-comments";
import { getMe } from "@/features/auth/queries";
import { getActivities } from "@/features/activity/queries";

export const metadata = {
  title: "Work items | Taskflow",
};

type Props = {
  params: Promise<{
    workspaceSlug: string;
    projectId: string;
  }>;

  searchParams: Promise<{
    workItem?: string | string[];
  }>;
};

export default async function IssuesPage({ params, searchParams }: Props) {
  const { workspaceSlug, projectId } = await params;

  const { workItem } = await searchParams;
  const issueId = typeof workItem === "string" ? workItem : undefined;

  const [project, issues, states, labels, members, selectedIssue] =
    await Promise.all([
      getProjectById(workspaceSlug, projectId),
      getIssues(workspaceSlug, projectId),
      getStates(workspaceSlug, projectId),
      getLabels(workspaceSlug, projectId),
      getProjectMembers(workspaceSlug, projectId),
      issueId ? getIssueById(workspaceSlug, projectId, issueId) : null,
    ]);

  const issueProject: IssueProject = {
    id: project.id,

    name: project.name,

    identifier: project.identifier,

    states: [...states]
      .sort((a, b) => a.order - b.order)
      .map((state) => ({
        id: state.id,

        name: state.name,

        color: state.color,

        group: state.group,

        is_default: state.is_default,
      })),

    labels: labels.map((label) => ({
      id: label.id,

      name: label.name,

      color: label.color,
    })),

    members: members.map((member) => ({
      id: member.user_id,

      name: member.user.display_name || member.user.email,
    })),

    issues: issues.map((issue) => ({
      id: issue.id,

      title: issue.title,

      sequence_id: issue.sequence_id,
    })),
  };

  const issuesPath = `/workspaces/${encodeURIComponent(workspaceSlug)}/projects/${projectId}/issues`;

  const target = selectedIssue && { slug: workspaceSlug, projectId, issueId: selectedIssue.id };
  const [comments, currentUser, activities, files, workspaceMembers] = target
    ? await Promise.all([
        getComments(workspaceSlug, projectId, target.issueId),
        getMe(),
        getActivities(workspaceSlug, projectId, target.issueId),
        getAttachments(target).catch(() => null),
        getMembers(workspaceSlug).catch(() => []),
      ])
    : [[], null, [], null, []];

  const role = workspaceMembers.find((member) => member.user_id === currentUser?.id)?.role;

  return (
    <>
      <IssueList slug={workspaceSlug} project={issueProject} issues={issues} />

      {selectedIssue && target && currentUser && (
        <IssueDetails
          key={selectedIssue.id}
          slug={workspaceSlug}
          project={issueProject}
          issue={selectedIssue}
          attachments={
            <IssueAttachments
              target={target}
              files={files}
              userId={currentUser.id}
              canManage={role === "admin" || role === "owner"}
            />
          }
        >
          <IssueComments
            slug={workspaceSlug}
            projectId={projectId}
            issueId={selectedIssue.id}
            comments={comments}
            currentUserId={currentUser?.id}
            activities={activities}
          />
        </IssueDetails>
      )}

      {issueId && !selectedIssue && (
        <div className="fixed right-5 bottom-5 z-50 rounded-lg border border-red-500/30 bg-[#251919] p-4 text-sm text-red-400">
          Work item not found.
          <Link href={issuesPath} className="ml-3 text-sky-400">
            Close
          </Link>
        </div>
      )}
    </>
  );
}
