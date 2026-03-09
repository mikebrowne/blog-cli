import { Command } from "commander";
import { Logger } from "../logger.js";
import { runCommand } from "../output.js";
import { SupabasePostClient } from "../client.js";

export function registerDeleteCommand(program: Command, logger: Logger): void {
  program
    .command("delete")
    .description("Delete a post by id or slug")
    .option("--id <id>", "Post id")
    .option("--slug <slug>", "Post slug")
    .option("--confirm", "Confirm deletion")
    .action(async (options: { id?: string; slug?: string; confirm?: boolean }) => {
      await runCommand(async () => {
        if (!options.confirm) {
          throw new Error("--confirm is required for delete");
        }

        const client = SupabasePostClient.fromEnv();
        const id = await client.resolveId(options.id, options.slug);
        const deleted = await client.deleteById(id);

        await logger.log("delete", "success", { id: deleted.id, slug: deleted.slug });
        return {
          deleted: {
            id: deleted.id,
            slug: deleted.slug,
            title: deleted.title,
          },
        };
      });
    });
}