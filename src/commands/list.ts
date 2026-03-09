import { Command } from "commander";
import { Logger } from "../logger.js";
import { runCommand } from "../output.js";
import { SupabasePostClient } from "../client.js";
import { parseStatus, parseType } from "./shared.js";

export function registerListCommand(program: Command, logger: Logger): void {
  program
    .command("list")
    .description("List posts")
    .option("--type <type>", "Post type: blog | case-study | news")
    .option("--status <status>", "Status: draft | published")
    .action(async (options: { type?: string; status?: string }) => {
      await runCommand(async () => {
        const client = SupabasePostClient.fromEnv();
        const posts = await client.listPosts({
          type: options.type ? parseType(options.type) : undefined,
          status: parseStatus(options.status),
        });

        await logger.log("list", "success", { count: posts.length });
        return { posts };
      });
    });
}