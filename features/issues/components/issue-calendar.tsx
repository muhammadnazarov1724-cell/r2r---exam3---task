"use client";

import { useState } from "react";

import Link from "next/link";

import { ChevronLeft, ChevronRight, SquareStack } from "lucide-react";

import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths,
  isSameMonth,
  isToday,
  isWeekend,
} from "date-fns";

import type { Issue, IssueProject } from "../schema";

type Props = {
  slug: string;
  project: IssueProject;
  issues: Issue[];
};

export function IssueCalendar({ slug, project, issues }: Props) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));

  const [showWeekends, setShowWeekends] = useState(false);

  const base = `/workspaces/${encodeURIComponent(slug)}/projects/${project.id}/issues`;

  const firstDay = startOfWeek(startOfMonth(month), {
    weekStartsOn: 1,
  });

  const lastDay = endOfWeek(endOfMonth(month), {
    weekStartsOn: 1,
  });

  const days = eachDayOfInterval({
    start: firstDay,
    end: lastDay,
  }).filter((day) => showWeekends || !isWeekend(day));

  const weekDays = showWeekends
    ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    : ["Mon", "Tue", "Wed", "Thu", "Fri"];

  const columns = showWeekends ? 7 : 5;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* CALENDAR HEADER */}

      <header className="flex flex-wrap items-center gap-3 px-5 py-4">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => setMonth(addMonths(month, -1))}
          className="rounded-md p-1 hover:bg-white/10"
        >
          <ChevronLeft size={17} />
        </button>

        <button
          type="button"
          aria-label="Next month"
          onClick={() => setMonth(addMonths(month, 1))}
          className="rounded-md p-1 hover:bg-white/10"
        >
          <ChevronRight size={17} />
        </button>

        <h2 className="text-lg font-semibold">{format(month, "MMMM yyyy")}</h2>

        <button
          type="button"
          onClick={() => setMonth(startOfMonth(new Date()))}
          className="ml-auto rounded-md border border-white/10 bg-[#202122] px-3 py-1.5 text-sm hover:bg-white/10"
        >
          Today
        </button>

        <button
          type="button"
          onClick={() => setShowWeekends(!showWeekends)}
          className="rounded-md border border-white/10 bg-[#202122] px-3 py-1.5 text-sm hover:bg-white/10"
        >
          {showWeekends ? "Hide weekends" : "Show weekends"}
        </button>
      </header>

      {/* CALENDAR GRID */}

      <div className="min-h-0 flex-1 overflow-auto">
        <div
          className="grid min-h-full min-w-[750px]"
          style={{
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,

            gridTemplateRows: `40px repeat(${days.length / columns}, minmax(110px, 1fr))`,
          }}
        >
          {/* WEEK DAYS */}

          {weekDays.map((name) => (
            <div
              key={name}
              className="sticky top-0 z-10 flex items-center justify-end border-r border-white/10 bg-[#191a1a] px-4 text-sm font-medium"
            >
              {name}
            </div>
          ))}

          {/* MONTH DAYS */}

          {days.map((day) => {
            const date = format(day, "yyyy-MM-dd");

            const dayIssues = issues.filter(
              (issue) => issue.due_date?.slice(0, 10) === date,
            );

            return (
              <div
                key={date}
                className="min-h-28 space-y-2 border-r border-b border-white/10 p-2 hover:bg-white/[0.02]"
              >
                {/* DAY NUMBER */}

                <div className="flex justify-end">
                  <span
                    className={`flex min-h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs ${
                      isToday(day)
                        ? "bg-sky-500 font-semibold text-black"
                        : isSameMonth(day, month)
                          ? "text-zinc-200"
                          : "text-zinc-600"
                    }`}
                  >
                    {format(day, day.getDate() === 1 ? "MMM d" : "d")}
                  </span>
                </div>

                {/* DAY ISSUES */}

                {dayIssues.map((issue) => {
                  const state = project.states.find(
                    (item) => item.id === issue.state_id,
                  );

                  return (
                    <Link
                      key={issue.id}
                      href={`${base}?workItem=${issue.id}`}
                      prefetch={false}
                      scroll={false}
                      title={issue.title}
                      style={{
                        borderLeftColor: state?.color ?? "#71717a",
                      }}
                      className="flex items-center gap-1.5 rounded-md border-l-2 bg-[#202122] px-2 py-2 text-xs hover:bg-[#303132]"
                    >
                      <SquareStack
                        size={14}
                        className="shrink-0 text-blue-400"
                      />

                      <span className="truncate">
                        {project.identifier}-{issue.sequence_id} {issue.title}
                      </span>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
