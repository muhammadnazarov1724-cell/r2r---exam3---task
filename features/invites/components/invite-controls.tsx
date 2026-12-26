"use client";

import { useState, useTransition } from "react";
import { LoginForm } from "@/features/auth/components/login-form";
import { RegisterForm } from "@/features/auth/components/register-form";

type Props = {
  email: string;
  viewer?: string;
  acceptAction: () => Promise<string>;
};

export function InviteControls({ email, viewer, acceptAction }: Props) {
  const [register, setRegister] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  if (viewer?.toLowerCase() !== email.toLowerCase()) {
    return (
      <div className="space-y-4">
        {viewer && <p className="text-sm text-amber-800">Сейчас вы вошли как {viewer}. Войдите с почтой из приглашения.</p>}
        {register ? <RegisterForm inviteEmail={email} /> : <LoginForm inviteEmail={email} />}
        <button className="w-full text-sm font-semibold text-indigo-600" onClick={() => setRegister(!register)}>
          {register ? "Уже есть аккаунт? Войти" : "Создать аккаунт"}
        </button>
      </div>
    );
  }

  return (
    <>
      <button className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        disabled={pending} onClick={() => startTransition(async () => {
          setError(await acceptAction());
        })}>
        {pending ? "Принимаем…" : "Принять приглашение"}
      </button>
      {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}
    </>
  );
}
