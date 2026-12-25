import { Suspense } from "react";
import { BackToWork } from "@/features/workspaces/components/workspace-home";
import { ChevronDown, LockKeyhole, UserRound } from "lucide-react";
import { getMe } from "@/features/auth/queries";
import { PasswordForm } from "@/features/auth/components/password-form";
import { ProfileForm } from "@/features/auth/components/profile-form";

export const metadata = { title: "Profile settings | Taskflow" };

async function Profile() {
  const user = await getMe();

  return (
    <>
      <div className="mb-8 flex items-center gap-5">
        <span className="grid size-14 shrink-0 place-items-center rounded-lg border-2 border-[#292929] bg-[#bf5104] text-xl text-white">
          {user.display_name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-base font-medium">{user.display_name}</h2>
          <p className="truncate text-[13px] text-[#afb2b3]">{user.email}</p>
        </div>
      </div>
      <ProfileForm name={user.display_name} email={user.email} />
    </>
  );
}

export default function SettingsPage() {
  return (
    <>
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-[#252526] px-5 text-[13px] font-medium">
        <h1 className="flex items-center gap-2"><UserRound size={16} /> Profile</h1>
        <BackToWork />
      </header>
      <div className="flex-1 overflow-y-auto px-5 sm:px-10">
        <section className="mx-auto max-w-[800px] py-10">
          <Suspense fallback={<div aria-label="Loading profile" className="h-40 animate-pulse rounded-lg bg-[#1f2021]" />}>
            <Profile />
          </Suspense>
          <h2 className="mt-12 mb-3 text-sm font-medium">Security</h2>
          <details className="group rounded-lg border border-[#2c2e2f] bg-[#1f2021] text-[13px]">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg p-5 hover:bg-white/[0.025] [&::-webkit-details-marker]:hidden">
              <LockKeyhole size={17} className="text-[#afb2b3]" />
              <span className="flex-1 font-medium">Change password</span>
              <ChevronDown size={16} className="transition-transform group-open:rotate-180" />
            </summary>
            <PasswordForm />
          </details>
        </section>
      </div>
    </>
  );
}
