import { readFile } from "node:fs/promises";
import { Command } from "commander";
import { parse } from "csv-parse/sync";
import { Logger } from "../logger.js";
import { runCommand } from "../output.js";
import { SupabasePostClient } from "../client.js";
import type { ImportSummary, Post, PostType, UpdatePostInput } from "../types.js";
import { applyStatusSideEffects, ensureBodyByType, parseTags, parseType } from "./shared.js";

type ImportCsvOptions = {
  file: string;
  type: string;
  dryRun?: boolean;
};

type CsvRow = Record<string, string | undefined>;

function parseCsvTags(raw: string | undefined): string[] | null {
  if (!raw) {
    return null;
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        const cleaned = parsed
          .map((value) => (typeof value === "string" ? value.trim() : ""))
          .filter((value) => value.length > 0);
        return cleaned.length > 0 ? cleaned : null;
      }
    } catch {
      // Fall through to comma-separated parsing.
    }
  }

  return parseTags(trimmed) ?? null;
}

function toNullable(value: string | undefined): string | null {
  if (typeof value === "undefined") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeRecord(row: CsvRow, type: PostType) {
  const title = (row.title ?? "").trim();
  const slug = (row.slug ?? "").trim();
  const body = (row.body ?? "").trim();

  return {
    type,
    title,
    slug,
    body,
    excerpt: toNullable(row.excerpt),
    category: toNullable(row.category),
    tags: parseCsvTags(row.tags),
    hero_image_url: toNullable(row.hero_image_url),
    hero_image_alt: toNullable(row.hero_image_alt),
    case_challenges: toNullable(row.case_challenges),
    case_solutions: toNullable(row.case_solutions),
    case_results: toNullable(row.case_results),
    kpi_one: toNullable(row.kpi_one),
    kpi_two: toNullable(row.kpi_two),
    kpi_three: toNullable(row.kpi_three),
    seo_title: toNullable(row.seo_title),
    seo_description: toNullable(row.seo_description),
    cta_text: toNullable(row.cta_text),
    cta_button_text: toNullable(row.cta_button_text),
    cta_url: toNullable(row.cta_url),
  };
}

function toUpdateInput(record: ReturnType<typeof normalizeRecord>): UpdatePostInput {
  return {
    type: record.type,
    title: record.title,
    slug: record.slug,
    body: record.body,
    excerpt: record.excerpt,
    category: record.category,
    tags: record.tags,
    hero_image_url: record.hero_image_url,
    hero_image_alt: record.hero_image_alt,
    case_challenges: record.case_challenges,
    case_solutions: record.case_solutions,
    case_results: record.case_results,
    kpi_one: record.kpi_one,
    kpi_two: record.kpi_two,
    kpi_three: record.kpi_three,
    seo_title: record.seo_title,
    seo_description: record.seo_description,
    cta_text: record.cta_text,
    cta_button_text: record.cta_button_text,
    cta_url: record.cta_url,
  };
}

export function registerImportCsvCommand(program: Command, logger: Logger): void {
  program
    .command("import-csv")
    .description("Bulk import posts from a CSV file")
    .requiredOption("--file <path>", "Path to CSV file")
    .requiredOption("--type <type>", "Post type: blog | case-study | news")
    .option("--dry-run", "Validate rows without writing")
    .action(async (options: ImportCsvOptions) => {
      await runCommand(async () => {
        const client = SupabasePostClient.fromEnv();
        const type = parseType(options.type);
        const csvContent = await readFile(options.file, "utf8");
        const rows = parse(csvContent, {
          columns: true,
          skip_empty_lines: true,
          trim: true,
        }) as CsvRow[];

        if (rows.length === 0) {
          throw new Error("CSV appears to be empty");
        }

        const summary: ImportSummary = {
          created: 0,
          updated: 0,
          skipped: 0,
          errors: [],
        };

        const slugs = Array.from(new Set(rows.map((row) => (row.slug ?? "").trim()).filter((slug) => slug.length > 0)));
        const existingRows = await client.findBySlugs(slugs);
        const existingBySlug = new Map<string, Post>();
        for (const post of existingRows) {
          existingBySlug.set(post.slug, post);
        }

        for (let index = 0; index < rows.length; index += 1) {
          const row = rows[index];
          const line = index + 2;
          const record = normalizeRecord(row as CsvRow, type);

          if (!record.title || !record.slug) {
            summary.skipped += 1;
            summary.errors.push({
              line,
              slug: record.slug || null,
              message: "Missing required fields: title and/or slug.",
            });
            continue;
          }

          try {
            ensureBodyByType(type, record.body);

            const existing = existingBySlug.get(record.slug);
            if (existing && existing.type !== type) {
              summary.skipped += 1;
              summary.errors.push({
                line,
                slug: record.slug,
                message: "Slug is already used by a different type; row skipped.",
              });
              continue;
            }

            if (options.dryRun) {
              if (existing) {
                summary.updated += 1;
              } else {
                summary.created += 1;
              }
              continue;
            }

            if (existing) {
              await client.updatePostById(existing.id, applyStatusSideEffects(toUpdateInput(record)));
              summary.updated += 1;
            } else {
              await client.insertDraftFromImport(type, {
                ...record,
              });
              summary.created += 1;
            }
          } catch (error) {
            summary.skipped += 1;
            summary.errors.push({
              line,
              slug: record.slug || null,
              message: error instanceof Error ? error.message : "Unknown import error",
            });
          }
        }

        await logger.log("import-csv", "success", {
          created: summary.created,
          updated: summary.updated,
          skipped: summary.skipped,
          dry_run: Boolean(options.dryRun),
        });

        return { summary };
      });
    });
}