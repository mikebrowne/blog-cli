import { Command } from "commander";
import { describe, expect, it, vi } from "vitest";
import { registerUpdateCommand } from "../../src/commands/update.js";
import { SupabasePostClient } from "../../src/client.js";
import "./test-utils.js";

describe("update command", () => {
  it("updates status and published_at on publish", async () => {
    const updatePostById = vi.fn().mockResolvedValue({ id: "1", slug: "s", status: "published" });
    vi.spyOn(SupabasePostClient, "fromEnv").mockReturnValue({
      resolveId: vi.fn().mockResolvedValue("1"),
      updatePostById,
    } as never);

    const program = new Command();
    registerUpdateCommand(program, { log: vi.fn().mockResolvedValue(undefined) } as never);

    await program.parseAsync(["node", "test", "update", "--id", "1", "--status", "published"], { from: "node" });

    const firstCall = updatePostById.mock.calls[0];
    expect(firstCall).toBeDefined();
    const updates = firstCall?.[1] as Record<string, unknown>;
    expect(updates.status).toBe("published");
    expect(typeof updates.published_at).toBe("string");
    expect(typeof updates.updated_at).toBe("string");
  });
});