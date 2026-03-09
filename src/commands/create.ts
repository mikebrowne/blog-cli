import { Command } from "commander";
import { Logger } from "../logger.js";
import { runCommand } from "../output.js";
import { SupabasePostClient } from "../client.js";
import { ensureBodyByType, parseStatus, parseTags, parseType, resolveBody, toNullable } from "./shared.js";

type CreateOptions = {
  type?: string;
  title: string;
  slug: string;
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

export function registerCreateCommand(program: Command, logger: Logger): void {
  program
    .command("create")
    .description("Create a post")
    .requiredOption("--title <title>", "Post title")
    .requiredOption("--slug <slug>", "Post slug")
    .option("--type <type>", "Post type: blog | case-study | news", "blog")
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
    .option("--status <status>", "Status: draft | published", "draft")
    .action(async (options: CreateOptions) => {
      await runCommand(async () => {
        const type = parseType(options.type);
        const status = parseStatus(options.status) ?? "draft";
        const body = await resolveBody(options.body, options.bodyFile);

        ensureBodyByType(type, body);
        const client = SupabasePostClient.fromEnv();

        const created = await client.createPost({
          type,
          title: options.title,
          slug: options.slug,
          body: body ?? "",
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
          status,
        });

        await logger.log("create", "success", { id: created.id, slug: created.slug });
        return { id: created.id, slug: created.slug };
      });
    });
}