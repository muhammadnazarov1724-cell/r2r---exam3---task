"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  updateProfileSchema,
  type UpdateProfileInput,
} from "../schema";

import { updateProfile } from "../actions";

type ProfileProps = {
  name: string;
  email: string;
};

const field =
  "mt-2 h-9 w-full rounded-md border border-[#313233] bg-[#1f2021] px-3 text-sm outline-none focus:border-sky-500 read-only:text-[#969a9d]";

export function ProfileForm({
  name,
  email,
}: ProfileProps) {

  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: {
      errors,
      isSubmitting,
      isDirty,
    },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),

    defaultValues: {
      display_name: name,
    },
  });

  const onSubmit = async (data: UpdateProfileInput) => {
    setSuccess(false);

    try {
      const result = await updateProfile(data);

      if (result.success) {
        reset(data);
        setSuccess(true);
      } else {
        setError("root", {
          message: result.message,
        });
      }
    } catch {
      setError("root", {
        message: "Ошибка при сохранении",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="text-[13px]"
    >
      <div className="grid gap-6 md:grid-cols-2 md:gap-8">

        <div>
          <label htmlFor="display_name">
            Display name
          </label>

          <input
            id="display_name"
            className={field}
            autoComplete="name"
            maxLength={100}
            aria-invalid={!!errors.display_name}
            {...register("display_name", {
              onChange: () => setSuccess(false),
            })}
          />

          {errors.display_name && (
            <p role="alert" className="mt-2 text-red-400">
              {errors.display_name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email">
            Email address
          </label>

          <input
            id="email"
            className={field}
            value={email}
            readOnly
          />
        </div>

      </div>

      {errors.root && (
        <p role="alert" className="mt-4 text-red-400">
          {errors.root.message}
        </p>
      )}

      {success && (
        <p role="status" className="mt-4 text-green-400">
          Имя успешно изменено!
        </p>
      )}

      <button
        type="submit"
        disabled={!isDirty || isSubmitting}
        className="mt-8 rounded-md bg-sky-500 px-3 py-1.5 font-medium text-black transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-[#434748] disabled:text-[#b5b8ba]"
      >
        {isSubmitting ? "Saving..." : "Update profile"}
      </button>

    </form>
  );
}