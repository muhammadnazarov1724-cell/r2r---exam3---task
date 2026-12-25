"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  changePasswordSchema,
  type ChangePasswordInput,
} from "../schema";

import { changePassword } from "../actions";

const fields = [
  {
    name: "current_password",
    label: "Current password",
    autoComplete: "current-password",
  },
  {
    name: "new_password",
    label: "New password",
    autoComplete: "new-password",
  },
  {
    name: "confirm_password",
    label: "Confirm new password",
    autoComplete: "new-password",
  },
] as const;

export function PasswordForm() {

  const {
    register,
    handleSubmit,
    setError,
    formState: {
      errors,
      isSubmitting,
      isDirty,
    },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),

    defaultValues: {
      current_password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const onSubmit = async (data: ChangePasswordInput) => {
    const result = await changePassword(data);

    if (!result.success) {
      setError("root", {
        message: result.message,
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 border-t border-[#303132] p-5"
    >
      <div className="grid gap-5 md:grid-cols-2">

        {fields.map(({ name, label, autoComplete }) => (
          <div
            key={name}
            className={
              name === "current_password"
                ? "md:col-span-2"
                : ""
            }
          >
            <label htmlFor={name}>
              {label}
            </label>

            <input
              id={name}
              type="password"
              autoComplete={autoComplete}
              aria-invalid={!!errors[name]}
              {...register(name)}
              className="mt-2 h-9 w-full rounded-md border border-[#363839] bg-[#171819] px-3 text-sm outline-none focus:border-sky-500 aria-invalid:border-red-400"
            />

            {errors[name] && (
              <p role="alert" className="mt-2 text-xs text-red-400">
                {errors[name]?.message}
              </p>
            )}
          </div>
        ))}

      </div>

      <p className="text-xs leading-5 text-[#afb2b3]">
        Use at least 8 characters. After changing your
        password, sign in again.
      </p>

      {errors.root && (
        <p role="alert" className="text-sm text-red-400">
          {errors.root.message}
        </p>
      )}

      <button
        type="submit"
        disabled={!isDirty || isSubmitting}
        className="rounded-md bg-sky-500 px-3 py-1.5 font-medium text-black hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-[#434748] disabled:text-[#b5b8ba]"
      >
        {isSubmitting
          ? "Updating..."
          : "Update password"}
      </button>
    </form>
  );
}