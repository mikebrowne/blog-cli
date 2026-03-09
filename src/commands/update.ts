import { Command } from "commander";
import { Logger } from "../logger.js";
import { runCommand } from "../output.js";
import { SupabasePostClient } from "../client.js";
import { applyStatusSideEffects, parseStatus, parseTags, parseType, resolveBody, toNullable } from "./shared.js";
import type { UpdatePostInput } from "../types.js";

type UpdateOptions = {
  id?: string;
  slug?: string;
  type?: string;
  title?: string;
  body?: string;
  bodyFile?: string;
  excerpt?: string;
  category?: string;
  tags?: string;
  heroImageUrl?: string;
  heroImageAlt?: string;
  caseChallenges?: string;
  caseSolutions?: string;
  caseResults?: string;
  kpiOne?: string;
  kpiTwo?: string;
  kpiThree?: string;
  seoTitle?: string;
  seoDescription?: string;
  ctaText?: string;
  ctaButtonText?: string;
  ctaUrl?: string;
  status?: string;
};

function hasAnyValue(input: UpdatePostInput): boolean {
  return Object.values(input).some((value) => typeof value !== "undefined");
}

export function registerUpdateCommand(program: Command, logger: Logger): void {
  program
    .command("update")
    .description("Update an existing post by id or slug")
    .option("--id <id>", "Post id")
    .option("--slug <slug>", "Post slug")
    .option("--type <type>", "Post type: blog | case-study | news")
    .option("--title <title>", "Post title")
    .option("--body <body>", "Post body HTML")
    .option("--body-file <path>", "Path to file with body HTML")
    .option("--excerpt <excerpt>", "Post excerpt")
    .option("--category <category>", "Post category")
    .option("--tags <tags>", "Comma-separated tags")
    .option("--hero-image-url <url>", "Hero image URL")
    .option("--hero-image-alt <alt>", "Hero image alt text")
    .option("--case-challenges <html>", "Case study challenges HTML")
    .option("--case-solutions <html>", "Case study solutions HTML")
    .option("--case-results <html>", "Case study results HTML")
    .option("--kpi-one <text>", "Case study KPI one")
    .option("--kpi-two <text>", "Case study KPI two")
    .option("--kpi-three <text>", "Case study KPI three")
    .option("--seo-title <title>", "SEO title")
    .option("--seo-description <desc>", "SEO description")
    .option("--cta-text <text>", "CTA text")
    .option("--cta-button-text <text>", "CTA button text")
    .option("--cta-url <url>", "CTA URL")
    .option("--status <status>", "Status: draft | published")
    .action(async (options: UpdateOptions) => {
      await runCommand(async () => {
        const client = SupabasePostClient.fromEnv();
        const id = await client.resolveId(options.id, options.slug);

        const body = await resolveBody(options.body, options.bodyFile);
        const updates: UpdatePostInput = {
          type: typeof options.type === "undefined" ? undefined : parseType(options.type),
          title: options.title,
          slug: options.slug,
          body,
          excerpt: toNullable(options.excerpt),
          category: toNullable(options.category),
          tags: parseTags(options.tags),
          hero_image_url: toNullable(options.heroImageUrl),
          hero_image_alt: toNullable(options.heroImageAlt),
          case_challenges: toNullable(options.caseChallenges),
          case_solutions: toNullable(options.caseSolutions),
          case_results: toNullable(options.caseResults),
          kpi_one: toNullable(options.kpiOne),
          kpi_two: toNullable(options.kpiTwo),
          kpi_three: toNullable(options.kpiThree),
          seo_title: toNullable(options.seoTitle),
          seo_description: toNullable(options.seoDescription),
          cta_text: toNullable(options.ctaText),
          cta_button_text: toNullable(options.ctaButtonText),
          cta_url: toNullable(options.ctaUrl),
          status: parseStatus(options.status),
        };

        if (!hasAnyValue(updates)) {
          throw new Error("No updatable fields provided");
        }

        const updated = await client.updatePostById(id, applyStatusSideEffects(updates));

        await logger.log("update", "success", { id: updated.id, slug: updated.slug, status: updated.status });
        return { id: updated.id, slug: updated.slug, status: updated.status };
      });
    });
}