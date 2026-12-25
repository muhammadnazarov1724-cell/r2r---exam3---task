import Link from "next/link";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata = {
  title: "Вход | Taskflow",
  description: "Войдите в Taskflow, чтобы продолжить работу с задачами.",
};

export default function LoginPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Вход в Taskflow</h1>
      <p className="mt-3 mb-8 text-slate-600">Введите почту и пароль от вашего аккаунта.</p>
      <LoginForm />
      <p className="mt-6 text-center text-sm text-slate-600">
        Нет аккаунта?{" "}
        <Link href="/register" className="font-semibold text-indigo-600 hover:underline">
          Зарегистрироваться
        </Link>
      </p>
    </>
  );
}
