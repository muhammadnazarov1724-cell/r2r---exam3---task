import {
  Circle,
  CircleDashed,
  CircleDot,
  CircleCheck,
  CircleX,
  Minus,
  Tag,
} from "lucide-react";

import type { Priority } from "../schema";

type StateIconProps = {
  group: string;
  color: string;
};

export function StateIcon({
  group,
  color,
}: StateIconProps) {
  const props = {
    size: 15,
    color,
    className: "shrink-0",
  };

  switch (group) {
    case "backlog":
      return <CircleDashed {...props} />;

    case "unstarted":
      return <Circle {...props} />;

    case "started":
      return <CircleDot {...props} />;

    case "completed":
      return (
        <CircleCheck
          size={15}
          fill={color}
          color="#202122"
          className="shrink-0"
        />
      );

    case "cancelled":
      return (
        <CircleX
          size={15}
          fill={color}
          color="#202122"
          className="shrink-0"
        />
      );

    default:
      return <Circle {...props} />;
  }
}

export function PriorityIcon({
  priority,
}: {
  priority: Priority;
}) {
  if (priority === "urgent") {
    return (
      <span className="flex size-3.5 shrink-0 items-center justify-center rounded-[3px] bg-red-500 text-[11px] font-bold text-red-950">
        !
      </span>
    );
  }

  if (priority === "none") {
    return (
      <Minus
        size={15}
        strokeWidth={3}
        className="shrink-0 text-zinc-500"
      />
    );
  }

  const colors = {
    high: "#f97316",
    medium: "#eab308",
    low: "#60a5fa",
  };

  const levels = {
    high: 3,
    medium: 2,
    low: 1,
  };

  return (
    <span className="flex h-4 w-3.5 shrink-0 items-end justify-center gap-[2px] pb-[2px]">
      {[5, 8, 12].map((height, index) => (
        <span
          key={height}
          className="w-[2.5px] rounded-full"
          style={{
            height,
            backgroundColor:
              index < levels[priority]
                ? colors[priority]
                : "#52525b",
          }}
        />
      ))}
    </span>
  );
}

export function MemberAvatar({
  name,
}: {
  name: string;
}) {
  const colors = [
    "#166534",
    "#1d4ed8",
    "#7e22ce",
    "#be123c",
    "#0f766e",
    "#c2410c",
  ];

  const color =
    colors[(name.charCodeAt(0) || 0) % colors.length];

  return (
    <span
      className="flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-medium text-white"
      style={{ backgroundColor: color }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export function LabelIcon({
  color,
}: {
  color: string;
}) {
  return (
    <Tag
      size={15}
      fill={color}
      color={color}
      className="shrink-0"
    />
  );
}