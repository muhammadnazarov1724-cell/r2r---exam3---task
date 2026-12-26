import { Suspense } from "react";
import { MailOpen } from "lucide-react";
import { getInvite, getInviteViewer } from "@/features/invites/queries";
import { acceptInvite } from "@/features/invites/actions";
import { InviteControls } from "@/features/invites/components/invite-controls";
import { ApiError } from "@/lib/apiFetch";

export const metadata = {
  title: "Приглашение | Taskflow",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

type Props = { params: Promise<{ token: string }> };

async function Invitation({ params }: Props) {
  const { token } = await params;
  let result;
  try {
    result = await Promise.all([getInvite(token), getInviteViewer()]);
  } catch (error) {
    const invalid = error instanceof ApiError && [400, 404, 409, 410].includes(error.status);
    return <p role="alert">{invalid
      ? "Приглашение недействительно или уже использовано. Запросите новую ссылку."
      : "Не удалось загрузить приглашение. Обновите страницу."}</p>;
  }
  const [invite, viewer] = result;
  if (invite.expired) {
    return <p>Срок приглашения истёк. Попросите администратора отправить новое.</p>;
  }

  async function accept() {
    "use server";
    return acceptInvite(token);
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Приглашение в {invite.workspace.name}</h1>
      <p className="my-4 text-sm text-slate-600">
        {invite.invited_by?.display_name && <>От {invite.invited_by.display_name} · </>}
        Роль {invite.role} · до {new Date(invite.expires_at).toLocaleString("ru-RU", { timeZone: "UTC" })} UTC
      </p>
      <p className="mb-5 font-medium">{invite.email}</p>
      <InviteControls email={invite.email} viewer={viewer?.email} acceptAction={accept} />
    </>
  );
}

export default function InvitePage(props: Props) {
  return (
    <main lang="ru" className="grid min-h-dvh place-items-center bg-slate-50 p-5 text-slate-950">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm wrap-anywhere">
        <div className="mb-6 flex items-center gap-2 font-bold text-indigo-600"><MailOpen /> Taskflow</div>
        <Suspense fallback={<p>Загружаем приглашение…</p>}>
          <Invitation {...props} />
        </Suspense>
      </section>
    </main>
  );
}
