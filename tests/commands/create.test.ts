import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Command } from "commander";
import { describe, expect, it, vi } from "vitest";
import { registerCreateCommand } from "../../src/commands/create.js";
import { SupabasePostClient } from "../../src/client.js";
import "./test-utils.js";
import { makeStdIoSpies } from "./test-utils.js";

describe("create command", () => {
  it("fails when blog body is missing", async () => {
    const { stderrSpy } = makeStdIoSpies();
    const program = new Command();
    registerCreateCommand(program, { log: vi.fn().mockResolvedValue(undefined) } as never);

    await program.parseAsync(["node", "test", "create", "--title", "T", "--slug", "s"], { from: "node" });

    expect(stderrSpy).toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });

  it("creates post and parses tags/body-file", async () => {
    const { stdoutSpy } = makeStdIoSpies();
    const dir = await mkdtemp(join(tmpdir(), "blog-cli-create-"));
    const bodyPath = join(dir, "body.html");
    await writeFile(bodyPath, "<p>Hello</p>", "utf8");

    const createPost = vi.fn().mockResolvedValue({ id: "id-1", slug: "slug-1" });
    vi.spyOn(SupabasePostClient, "fromEnv").mockReturnValue({ createPost } as never);

    const program = new Command();
    registerCreateCommand(program, { log: vi.fn().mockResolvedValue(undefined) } as never);

    await program.parseAsync(
      [
        "node",
        "test",
        "create",
        "--title",
        "Title",
        "--slug",
        "slug-1",
        "--body-file",
        bodyPath,
        "--tags",
        "one,two",
      ],
      { from: "node" },
    );

    expect(createPost).toHaveBeenCalledWith(expect.objectContaining({ body: "<p>Hello</p>", tags: ["one", "two"] }));
    expect(stdoutSpy).toHaveBeenCalled();
  });
});