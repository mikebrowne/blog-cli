import { Command } from "commander";
import { Logger } from "../logger.js";
import { runCommand } from "../output.js";
import { SupabasePostClient } from "../client.js";

export function registerUnpublishCommand(program: Command, logger: Logger): void {
  program
    .command("unpublish")
    .description("Unpublish a post by id or slug")
    .option("--id <id>", "Post id")
    .option("--slug <slug>", "Post slug")
    .action(async (options: { id?: string; slug?: string }) => {
      await runCommand(async () => {
        const client = SupabasePostClient.fromEnv();
        const id = await client.resolveId(options.id, options.slug);
        const updated = await client.updatePostById(id, {
          status: "draft",
          published_at: null,
          updated_at: new Date().toISOString(),
        });

        await logger.log("unpublish", "success", { id: updated.id, slug: updated.slug });
        return { id: updated.id, slug: updated.slug, status: updated.status };
      });
    });
}