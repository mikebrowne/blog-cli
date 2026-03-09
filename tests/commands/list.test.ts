import { Command } from "commander";
import { describe, expect, it, vi } from "vitest";
import { registerListCommand } from "../../src/commands/list.js";
import { SupabasePostClient } from "../../src/client.js";
import "./test-utils.js";

describe("list command", () => {
  it("passes filters to listPosts", async () => {
    const listPosts = vi.fn().mockResolvedValue([]);
    vi.spyOn(SupabasePostClient, "fromEnv").mockReturnValue({ listPosts } as never);

    const program = new Command();
    registerListCommand(program, { log: vi.fn().mockResolvedValue(undefined) } as never);

    await program.parseAsync(["node", "test", "list", "--type", "blog", "--status", "draft"], { from: "node" });

    expect(listPosts).toHaveBeenCalledWith({ type: "blog", status: "draft" });
  });
});