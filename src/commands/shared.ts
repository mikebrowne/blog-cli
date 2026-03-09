import { readFile } from "node:fs/promises";
import { ApiError } from "../output.js";
import type { PostStatus, PostType, UpdatePostInput } from "../types.js";

const VALID_TYPES: PostType[] = ["blog", "case-study", "news"];
const VALID_STATUS: PostStatus[] = ["draft", "published"];

export function parseType(type: string | undefined): PostType {
  const effective = type ?? "blog";
  if (!VALID_TYPES.includes(effective as PostType)) {
    throw new Error(`Invalid --type value: ${effective}`);
  }
  return effective as PostType;
}

export function parseStatus(status: string | undefined): PostStatus | undefined {
  if (typeof status === "undefined") {
    return undefined;
  }

  if (!VALID_STATUS.includes(status as PostStatus)) {
    throw new Error(`Invalid --status value: ${status}`);
  }

  return status as PostStatus;
}

export function parseTags(raw: string | undefined): string[] | null | undefined {
  if (typeof raw === "undefined") {
    return undefined;
  }

  if (raw.trim().length === 0) {
    return null;
  }

  const tags = raw
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);

  return tags.length > 0 ? tags : null;
}

export async function resolveBody(inlineBody: string | undefined, bodyFile: string | undefined): Promise<string | undefined> {
  if (bodyFile) {
    try {
      const content = await readFile(bodyFile, "utf8");
      return content;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to read body file";
      throw new ApiError(`Failed to read --body-file: ${message}`);
    }
  }

  return inlineBody;
}

export function ensureBodyByType(type: PostType, body: string | undefined): void {
  if ((type === "blog" || type === "news") && (!body || body.trim().length === 0)) {
    throw new Error("body is required for blog and news posts");
  }
}

export function applyStatusSideEffects(updates: UpdatePostInput): UpdatePostInput {
  const next = { ...updates };
  if (next.status === "published") {
    next.published_at = new Date().toISOString();
  }

  if (next.status === "draft") {
    next.published_at = null;
  }

  next.updated_at = new Date().toISOString();
  return next;
}

export function toNullable(value: string | undefined): string | null | undefined {
  if (typeof value === "undefined") {
    return undefined;
  }

  return value;
}