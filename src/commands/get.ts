import { Command } from "commander";
import { Logger } from "../logger.js";
import { runCommand } from "../output.js";
import { SupabasePostClient } from "../client.js";

export function registerGetCommand(program: Command, logger: Logger): void {
  program
    .command("get")
    .description("Get a post by id or slug")
    .option("--id <id>", "Post id")
    .option("--slug <slug>", "Post slug")
    .action(async (options: { id?: string; slug?: string }) => {
      await runCommand(async () => {
        const client = SupabasePostClient.fromEnv();

        if (!options.id && !options.slug) {
          throw new Error("Either --id or --slug is required");
        }

        const post = options.id ? await client.findById(options.id) : await client.findBySlug(options.slug as string);

        if (!post) {
          throw new Error("Post not found");
        }

        await logger.log("get", "success", { id: post.id, slug: post.slug });
        return { post };
      });
    });
}