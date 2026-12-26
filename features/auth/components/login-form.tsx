"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";

import {
  loginSchema,
  type LoginInput,
} from "../schema";

import { loginUser } from "../actions";

const inputStyle =
  "mt-2 h-12 w-full rounded-xl border border-slate-300 px-4 text-base font-normal shadow-xs placeholder:text-slate-400 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 focus:outline-none aria-invalid:border-red-500";

export function LoginForm({ inviteEmail }: { inviteEmail?: string }) {

  const router = useRouter();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      email: inviteEmail ?? "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      const result = await loginUser(data);

      if (result.success) {
        if (inviteEmail) router.refresh();
        else router.replace("/workspaces");
      } else {
        setError("root", {
          message: result.message,
        });
      }
    } catch {
      setError("root", {
        message: "Не удалось отправить форму",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 text-sm font-medium"
    >
      <div>
        <label htmlFor="email">
          Электронная почта
        </label>

        <input
          id="email"
          type="email"
          autoComplete="username"
          placeholder="name@example.com"
          className={inputStyle}
          aria-invalid={!!errors.email}
          {...register("email")}
        />

        {errors.email && (
          <p role="alert" className="mt-1 text-sm text-red-500">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="password">
          Пароль
        </label>

        <input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="Введите пароль"
          className={inputStyle}
          aria-invalid={!!errors.password}
          {...register("password")}
        />

        {errors.password && (
          <p role="alert" className="mt-1 text-sm text-red-500">
            {errors.password.message}
          </p>
        )}
      </div>

      {errors.root && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-red-600"
        >
          {errors.root.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 h-12 w-full rounded-xl bg-indigo-600 text-base font-semibold text-white shadow-sm enabled:hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Входим..." : "Войти"}
      </button>
    </form>
  );
}