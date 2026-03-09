import { Command } from "commander";
import { describe, expect, it, vi } from "vitest";
import { registerDeleteCommand } from "../../src/commands/delete.js";
import { SupabasePostClient } from "../../src/client.js";
import { makeStdIoSpies } from "./test-utils.js";
import "./test-utils.js";

describe("delete command", () => {
  it("requires --confirm", async () => {
    const { stderrSpy } = makeStdIoSpies();
    const program = new Command();
    registerDeleteCommand(program, { log: vi.fn().mockResolvedValue(undefined) } as never);

    await program.parseAsync(["node", "test", "delete", "--id", "1"], { from: "node" });

    expect(stderrSpy).toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });

  it("deletes when confirmed", async () => {
    const deleteById = vi.fn().mockResolvedValue({ id: "1", slug: "s", title: "T" });
    vi.spyOn(SupabasePostClient, "fromEnv").mockReturnValue({
      resolveId: vi.fn().mockResolvedValue("1"),
      deleteById,
    } as never);

    const program = new Command();
    registerDeleteCommand(program, { log: vi.fn().mockResolvedValue(undefined) } as never);

    await program.parseAsync(["node", "test", "delete", "--id", "1", "--confirm"], { from: "node" });

    expect(deleteById).toHaveBeenCalledWith("1");
  });
});