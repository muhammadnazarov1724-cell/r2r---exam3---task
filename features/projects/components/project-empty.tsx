import { BriefcaseBusiness, Layers } from "lucide-react";

export function ProjectEmpty({ work = false, children }: { work?: boolean; children: React.ReactNode }) {
  const Icon = work ? Layers : BriefcaseBusiness;
  return (
    <section className="m-auto w-full max-w-[440px] px-6 py-12">
      <div aria-hidden className="relative mb-6 h-36 w-40">
        {[92, 74, 56].map((top) => (
          <div key={top} style={{ top, opacity: top === 56 ? 1 : 0.45 }}
            className="absolute left-4 h-16 w-32 skew-y-[-10deg] rounded-2xl border border-[#424648] bg-[#212325] shadow-[0_5px_0_#292b2c]" />
        ))}
        <Icon size={74} strokeWidth={0.9} className="absolute top-4 left-11 skew-y-[-10deg] fill-[#26292b] text-[#a4aaae] drop-shadow-[-4px_0_0_#51565a]" />
      </div>
      <h2 className="text-base font-semibold">{work ? "Start with your first work item." : "No projects yet"}</h2>
      <p className="mt-3 mb-5 text-[13px] leading-5 text-[#afb2b3]">
        {work ? "Create a task, choose a priority and assign it to someone on your team." :
          "A project keeps related tasks in one place. Start with a goal your team is working towards."}
      </p>
      {children}
    </section>
  );
}
