"use server";

import { z } from "zod";
import { apiFetch, ApiError } from "@/lib/apiFetch";
import { attachmentPaths } from "./queries";
import { fileSchema, registrationSchema, type AttachmentTarget } from "./schema";

export async function registerAttachment(target: AttachmentTarget, file: z.infer<typeof fileSchema>) {
  try {
    const data = await apiFetch.post(attachmentPaths(target).list, fileSchema.parse(file));
    return registrationSchema.parse(data);
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Could not register this file." };
  }
}

export async function deleteAttachment(target: AttachmentTarget, id: string) {
  try {
    await apiFetch.delete(attachmentPaths(target).remove + z.uuid().parse(id));
    return { success: true };
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Could not delete this file." };
  }
}
