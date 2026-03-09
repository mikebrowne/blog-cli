export type PostType = "blog" | "case-study" | "news";

export type PostStatus = "draft" | "published";

export interface Post {
  id: string;
  type: PostType;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  category: string | null;
  tags: string[] | null;
  hero_image_url: string | null;
  hero_image_alt: string | null;
  case_challenges: string | null;
  case_solutions: string | null;
  case_results: string | null;
  kpi_one: string | null;
  kpi_two: string | null;
  kpi_three: string | null;
  seo_title: string | null;
  seo_description: string | null;
  cta_text: string | null;
  cta_button_text: string | null;
  cta_url: string | null;
  status: PostStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export type CreatePostInput = {
  type: PostType;
  title: string;
  slug: string;
  body: string;
  excerpt?: string | null;
  category?: string | null;
  tags?: string[] | null;
  hero_image_url?: string | null;
  hero_image_alt?: string | null;
  case_challenges?: string | null;
  case_solutions?: string | null;
  case_results?: string | null;
  kpi_one?: string | null;
  kpi_two?: string | null;
  kpi_three?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  cta_text?: string | null;
  cta_button_text?: string | null;
  cta_url?: string | null;
  status?: PostStatus;
};

export type UpdatePostInput = Partial<Omit<CreatePostInput, "title" | "slug">> & {
  title?: string;
  slug?: string;
  updated_at?: string;
  published_at?: string | null;
};

export type PostFilter = {
  type?: PostType;
  status?: PostStatus;
};

export type ImportSummaryError = {
  line: number;
  slug: string | null;
  message: string;
};

export type ImportSummary = {
  created: number;
  updated: number;
  skipped: number;
  errors: ImportSummaryError[];
};