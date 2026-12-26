import {
  CircleDot,
  SquareStack,
  Pencil,
  UserRound,
  Tag,
  ChartNoAxesColumn,
} from "lucide-react";

import type { Activity } from "../schema";

type Props = {
  activity: Activity;
};

function getActivityIcon(field: string | null) {
  switch (field) {
    case "state":
    case "state_id":
      return CircleDot;

    case "priority":
      return ChartNoAxesColumn;

    case "assignee":
    case "assignees":
      return UserRound;

    case "label":
    case "labels":
      return Tag;

    case "title":
    case "description":
      return Pencil;

    default:
      return SquareStack;
  }
}

export function ActivityItem({ activity }: Props) {
  const Icon = getActivityIcon(activity.field);

  return (
    <div className="relative flex items-start gap-3 py-3">
      <div className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#202122]">
        <Icon size={15} className="text-zinc-400" />
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pt-1 text-sm">
        <span className="font-medium text-zinc-200">
          {activity.actor?.display_name || "Unknown user"}
        </span>

        <span className="text-zinc-400">
          {activity.action.replaceAll("_", " ")}
        </span>

        {activity.field && (
          <span className="text-zinc-300">
            {activity.field.replaceAll("_", " ")}
          </span>
        )}

        {activity.old_value && (
          <span className="text-zinc-500 line-through">
            {activity.old_value}
          </span>
        )}

        {activity.new_value && (
          <>
            <span className="text-zinc-500">→</span>

            <span className="font-medium text-zinc-200">
              {activity.new_value}
            </span>
          </>
        )}

        <span className="text-xs text-zinc-500">
          · {activity.created_at.slice(0, 10)}
        </span>
      </div>
    </div>
  );
}