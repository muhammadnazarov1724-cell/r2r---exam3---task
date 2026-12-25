import { TaskPreview } from "@/features/auth/components/task-preview";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main lang="ru" className="grid min-h-dvh bg-white text-slate-950 lg:grid-cols-2 lg:p-4">
      <section className="flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <svg aria-hidden="true" width="34" height="34" viewBox="0 0 34 34">
            <rect width="34" height="34" rx="10" fill="#5046e5" />
            <path d="m8 17 6 6L26 11" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Taskflow
        </div>

        <div className="mx-auto my-auto w-full max-w-sm py-12">
          {children}
        </div>
      </section>

      <TaskPreview />
    </main>
  );
}
