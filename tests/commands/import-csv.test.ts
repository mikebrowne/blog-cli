import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Command } from "commander";
import { describe, expect, it, vi } from "vitest";
import { registerImportCsvCommand } from "../../src/commands/import-csv.js";
import { SupabasePostClient } from "../../src/client.js";
import "./test-utils.js";

describe("import-csv command", () => {
  it("returns dry-run summary for create/update/skip", async () => {
    const dir = await mkdtemp(join(tmpdir(), "blog-cli-import-"));
    const csvPath = join(dir, "posts.csv");
    await writeFile(
      csvPath,
      "title,slug,body,tags\nRow One,one,<p>Body One</p>,alpha\nRow Two,two,<p>Body Two</p>,beta\n,missing-title,<p>Body Three</p>,gamma\n",
      "utf8",
    );

    vi.spyOn(SupabasePostClient, "fromEnv").mockReturnValue({
      findBySlugs: vi.fn().mockResolvedValue([{ id: "2", slug: "two", type: "blog" }]),
    } as never);

    const stdoutSpy = vi.spyOn(process.stdout, "write").mockImplementation(() => true);

    const program = new Command();
    registerImportCsvCommand(program, { log: vi.fn().mockResolvedValue(undefined) } as never);

    await program.parseAsync(["node", "test", "import-csv", "--file", csvPath, "--type", "blog", "--dry-run"], {
      from: "node",
    });

    const output = String(stdoutSpy.mock.calls.at(-1)?.[0] ?? "{}");
    const parsed = JSON.parse(output);

    expect(parsed.success).toBe(true);
    expect(parsed.summary.created).toBe(1);
    expect(parsed.summary.updated).toBe(1);
    expect(parsed.summary.skipped).toBe(1);
  });
});