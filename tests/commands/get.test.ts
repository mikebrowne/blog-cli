import { Command } from "commander";
import { describe, expect, it, vi } from "vitest";
import { registerGetCommand } from "../../src/commands/get.js";
import { SupabasePostClient } from "../../src/client.js";
import "./test-utils.js";

describe("get command", () => {
  it("fetches by slug", async () => {
    const findBySlug = vi.fn().mockResolvedValue({ id: "1", slug: "s" });
    vi.spyOn(SupabasePostClient, "fromEnv").mockReturnValue({ findBySlug } as never);

    const program = new Command();
    registerGetCommand(program, { log: vi.fn().mockResolvedValue(undefined) } as never);

    await program.parseAsync(["node", "test", "get", "--slug", "s"], { from: "node" });

    expect(findBySlug).toHaveBeenCalledWith("s");
  });
});