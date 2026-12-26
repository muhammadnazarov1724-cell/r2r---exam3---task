"use client";

import { useEffect, useRef, useState } from "react";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { X } from "lucide-react";

import {
  createLabelSchema,
  type CreateLabelInput,
  type Label,
} from "../schema";

import { manageLabel } from "../actions";

export type DialogMode =
  | { kind: "add" }
  | { kind: "edit"; label: Label }
  | { kind: "remove"; label: Label };

type Props = {
  slug: string;
  projectId: string;
  mode: DialogMode;
  close: () => void;
};

export function LabelDialog({
  slug,
  projectId,
  mode,
  close,
}: Props) {

  const dialogRef = useRef<HTMLDialogElement>(null);

  const [error, setError] = useState("");

  const [pending, setPending] = useState(false);

  const label =
    mode.kind === "add" ? null : mode.label;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateLabelInput>({

    resolver: zodResolver(createLabelSchema),

    defaultValues: {
      name: label?.name ?? "",
      color: label?.color ?? "#3B82F6",
    },
  });

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  async function onSubmit(data: CreateLabelInput) {

    if (mode.kind === "remove" || pending) return;

    setPending(true);
    setError("");

    try {
      const result = await manageLabel(
        slug,
        projectId,
        mode.kind === "add"
          ? {
              kind: "add",
              ...data,
            }
          : {
              kind: "edit",
              id: mode.label.id,
              ...data,
            }
      );

      if ("message" in result) {
        setError(result.message);
        return;
      }

      close();

    } catch {
      setError("Ошибка соединения с сервером");
    } finally {
      setPending(false);
    }
  }

  async function onDelete() {

    if (mode.kind !== "remove" || pending) return;

    setPending(true);
    setError("");

    try {
      const result = await manageLabel(
        slug,
        projectId,
        {
          kind: "remove",
          id: mode.label.id,
        }
      );

      if ("message" in result) {
        setError(result.message);
        return;
      }

      close();

    } catch {
      setError("Ошибка соединения с сервером");
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="label-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!pending) close();
      }}
      className="m-auto w-[min(440px,92vw)] rounded-xl border border-white/10 bg-[#1e1f20] p-6 text-white backdrop:bg-black/70"
    >

      <div className="mb-6 flex items-center justify-between">

        <h2
          id="label-title"
          className="text-lg font-semibold"
        >
          {mode.kind === "add"
            ? "Create label"
            : mode.kind === "edit"
            ? "Edit label"
            : "Delete label"}
        </h2>

        <button
          disabled={pending}
          onClick={close}
          aria-label="Close"
          className="cursor-pointer text-zinc-400 hover:text-white"
        >
          <X size={20} />
        </button>

      </div>

      {mode.kind === "remove" ? (

        <div>

          <p className="text-sm text-zinc-300">
            Are you sure you want to delete
            <strong> {mode.label.name}</strong>?
          </p>

          <div className="mt-6 flex justify-end gap-3">

            <button
              disabled={pending}
              onClick={close}
              className="cursor-pointer rounded-md border border-white/10 px-4 py-2 text-sm"
            >
              Cancel
            </button>

            <button
              disabled={pending}
              onClick={onDelete}
              className="cursor-pointer rounded-md bg-red-600 px-4 py-2 text-sm disabled:opacity-50"
            >
              {pending ? "Deleting..." : "Delete"}
            </button>

          </div>

        </div>

      ) : (

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >

          <div className="flex gap-3">

            <label className="text-sm">

              Color

              <input
                type="color"
                {...register("color")}
                className="mt-2 block h-10 w-14 cursor-pointer rounded-md border border-white/10 bg-[#141415] p-1"
              />

            </label>

            <label className="min-w-0 flex-1 text-sm">

              Label name

              <input
                type="text"
                placeholder="Frontend"
                {...register("name")}
                className="mt-2 h-10 w-full rounded-md border border-white/10 bg-[#141415] px-3 outline-none focus:border-sky-400"
              />

            </label>

          </div>

          {errors.name && (
            <p className="mt-2 text-sm text-red-400">
              {errors.name.message}
            </p>
          )}

          {errors.color && (
            <p className="mt-2 text-sm text-red-400">
              {errors.color.message}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">

            <button
              type="button"
              disabled={pending}
              onClick={close}
              className="cursor-pointer rounded-md border border-white/10 px-4 py-2 text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={pending}
              className="cursor-pointer rounded-md bg-sky-400 px-4 py-2 text-sm font-medium text-black disabled:opacity-50"
            >
              {pending
                ? "Saving..."
                : mode.kind === "add"
                ? "Create label"
                : "Save changes"}
            </button>

          </div>

        </form>

      )}

      {error && (
        <p
          role="alert"
          className="mt-4 text-sm text-red-400"
        >
          {error}
        </p>
      )}

    </dialog>
  );
}