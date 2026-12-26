"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, Paperclip, Plus, Trash2, UploadCloud } from "lucide-react";
import { deleteAttachment, registerAttachment } from "../actions";
import type { Attachment, AttachmentTarget } from "../schema";

type Props = {
  target: AttachmentTarget;
  files: Attachment[] | null;
  userId: string;
  canManage: boolean;
};

async function uploadFile(target: AttachmentTarget, file: File) {
  if (!file.size || file.name.length > 255) return "Check the file size and name.";
  const result = await registerAttachment(target, {
    file_name: file.name,
    file_size: file.size,
    mime_type: file.type || "application/octet-stream",
  });
  if ("error" in result) return result.error;

  const { url, method, headers } = result.upload;
  try {
    const response = await fetch(url, {
      method, headers, body: file, credentials: "omit", referrerPolicy: "no-referrer",
    });
    if (response.ok) return;
  } catch {
    // The API registered the file before the storage transfer started.
  }
  const cleanup = await deleteAttachment(target, result.attachment.id);
  return "error" in cleanup
    ? "Upload failed. Could not remove the incomplete attachment."
    : "Upload failed. Try again.";
}

export function IssueAttachments({ target, files, userId, canManage }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState("");

  function upload(selected: File[]) {
    if (pending || !selected.length) return;
    setMessage("");
    startTransition(async () => {
      const errors: string[] = [];
      for (const file of selected) {
        try {
          const error = await uploadFile(target, file);
          if (error) errors.push(`${file.name} — ${error}`);
        } catch {
          errors.push(`${file.name} — Connection lost. Check attachments before retrying.`);
        }
      }
      setMessage(errors.join("\n"));
      router.refresh();
    });
  }

  function remove(file: Attachment) {
    if (pending || !window.confirm(`Delete “${file.file_name}”?`)) return;
    setMessage("");
    startTransition(async () => {
      try {
        const result = await deleteAttachment(target, file.id);
        if (result.error) setMessage(result.error);
        else router.refresh();
      } catch {
        setMessage("Could not delete this file.");
      }
    });
  }

  return (
    <section className="mt-8 text-sm" aria-busy={pending}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-medium">Attachments {files?.length || ""}</h3>
        <button type="button" disabled={pending} aria-label="Add attachments"
          onClick={() => input.current?.click()} className="rounded p-1 hover:bg-white/10">
          <Plus size={16} />
        </button>
      </div>
      <input ref={input} type="file" multiple hidden onChange={(event) => {
        upload(Array.from(event.target.files ?? []));
        event.target.value = "";
      }} />
      <button type="button" disabled={pending} onClick={() => input.current?.click()}
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          upload(Array.from(event.dataTransfer.files));
        }}
        className={`flex w-full items-center justify-center gap-2 rounded-lg border border-dashed py-5 text-zinc-400 hover:bg-white/5 ${dragging ? "border-sky-400 bg-sky-500/10" : "border-white/15"}`}>
        <UploadCloud size={16} />
        {pending ? "Updating attachments…" : "Click or drag files here"}
      </button>
      {files === null && <p className="mt-2 text-amber-300">Could not load attachments.{" "}
        <button type="button" className="underline" onClick={() => router.refresh()}>Retry</button>
      </p>}
      {message && <p role="alert" className="mt-2 whitespace-pre-wrap text-red-400">{message}</p>}
      {files?.map((file) => (
        <div key={file.id} className="flex items-center gap-3 border-b border-white/5 py-3">
          <Paperclip size={15} />
          <a href={file.download_url} download={file.file_name} target="_blank" rel="noreferrer"
            className="flex min-w-0 flex-1 items-center gap-2 hover:text-sky-400">
            <span className="truncate">{file.file_name}</span>
            <span className="ml-auto shrink-0 text-xs text-zinc-500">{Math.ceil(file.file_size / 1024)} KB</span>
            <Download size={15} />
          </a>
          {(canManage || file.uploaded_by_id === userId) && (
            <button type="button" disabled={pending} aria-label={`Delete ${file.file_name}`}
              onClick={() => remove(file)} className="p-1 text-zinc-400 hover:text-red-400">
              <Trash2 size={15} />
            </button>
          )}
        </div>
      ))}
    </section>
  );
}
