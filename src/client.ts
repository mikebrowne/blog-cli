import { createClient, type PostgrestError, type SupabaseClient } from "@supabase/supabase-js";
import { ApiError, ConfigError } from "./output.js";
import type { CreatePostInput, Post, PostFilter, PostType, UpdatePostInput } from "./types.js";

function normalizeErrorMessage(error: PostgrestError | null): string {
  if (!error) {
    return "Unknown Supabase error";
  }

  const code = error.code ? ` (${error.code})` : "";
  return `${error.message}${code}`;
}

export class SupabasePostClient {
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  static fromEnv(): SupabasePostClient {
    const url = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url) {
      throw new ConfigError("SUPABASE_URL is required");
    }

    if (!serviceKey) {
      throw new ConfigError("SUPABASE_SERVICE_ROLE_KEY is required");
    }

    return new SupabasePostClient(createClient(url, serviceKey));
  }

  getRawClient(): SupabaseClient {
    return this.client;
  }

  async createPost(input: CreatePostInput): Promise<Post> {
    const effectiveStatus = input.status ?? "draft";
    const payload = {
      ...input,
      status: effectiveStatus,
      published_at: effectiveStatus === "published" ? new Date().toISOString() : null,
    };

    const { data, error } = await this.client.from("posts").insert(payload).select("*").single();

    if (error) {
      throw new ApiError(`Failed to create post: ${normalizeErrorMessage(error)}`);
    }

    return data as Post;
  }

  async updatePostById(id: string, updates: UpdatePostInput): Promise<Post> {
    const { data, error } = await this.client.from("posts").update(updates).eq("id", id).select("*").single();

    if (error) {
      throw new ApiError(`Failed to update post: ${normalizeErrorMessage(error)}`);
    }

    return data as Post;
  }

  async findBySlug(slug: string): Promise<Post | null> {
    const { data, error } = await this.client.from("posts").select("*").eq("slug", slug).maybeSingle();

    if (error) {
      throw new ApiError(`Failed to fetch post by slug: ${normalizeErrorMessage(error)}`);
    }

    return (data as Post | null) ?? null;
  }

  async findById(id: string): Promise<Post | null> {
    const { data, error } = await this.client.from("posts").select("*").eq("id", id).maybeSingle();

    if (error) {
      throw new ApiError(`Failed to fetch post by id: ${normalizeErrorMessage(error)}`);
    }

    return (data as Post | null) ?? null;
  }

  async resolveId(id?: string, slug?: string): Promise<string> {
    if (!id && !slug) {
      throw new Error("Either --id or --slug is required");
    }

    if (id) {
      return id;
    }

    const post = await this.findBySlug(slug as string);
    if (!post) {
      throw new ApiError(`Post not found for slug: ${slug}`);
    }

    return post.id;
  }

  async listPosts(filter: PostFilter = {}): Promise<Post[]> {
    let query = this.client.from("posts").select("*");

    if (filter.type) {
      query = query.eq("type", filter.type);
    }

    if (filter.status) {
      query = query.eq("status", filter.status);
    }

    const { data, error } = await query.order("published_at", { ascending: false, nullsFirst: false }).order("created_at", {
      ascending: false,
    });

    if (error) {
      throw new ApiError(`Failed to list posts: ${normalizeErrorMessage(error)}`);
    }

    return (data as Post[]) ?? [];
  }

  async deleteById(id: string): Promise<Post> {
    const { data, error } = await this.client.from("posts").delete().eq("id", id).select("*").single();

    if (error) {
      throw new ApiError(`Failed to delete post: ${normalizeErrorMessage(error)}`);
    }

    return data as Post;
  }

  async findBySlugs(slugs: string[]): Promise<Post[]> {
    if (slugs.length === 0) {
      return [];
    }

    const { data, error } = await this.client.from("posts").select("*").in("slug", slugs);
    if (error) {
      throw new ApiError(`Failed to preload slugs: ${normalizeErrorMessage(error)}`);
    }

    return (data as Post[]) ?? [];
  }

  async insertDraftFromImport(type: PostType, record: Omit<CreatePostInput, "status" | "type">): Promise<Post> {
    return this.createPost({
      ...record,
      type,
      status: "draft",
    });
  }
}