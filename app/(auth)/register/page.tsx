import Link from "next/link";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata = {
  title: "Регистрация | Taskflow",
  description: "Создайте аккаунт для работы с проектами и задачами.",
};

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Создать аккаунт</h1>
      <p className="mt-3 mb-8 text-slate-600">Начните работу над первым проектом.</p>
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-slate-600">
        Уже есть аккаунт?{" "}
        <Link href="/login" className="font-semibold text-indigo-600 hover:underline">Войти</Link>
      </p>
    </>
  );
}
