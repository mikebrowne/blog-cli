import { appendFile, mkdir } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

export type LogStatus = "success" | "failure";

export class Logger {
  private logDir: string;

  constructor(logDir?: string) {
    this.logDir = logDir ?? join(homedir(), ".blog-cli", "logs");
  }

  async log(command: string, status: LogStatus, resourceIds: Record<string, unknown> = {}): Promise<void> {
    const safeResourceIds = Object.fromEntries(
      Object.entries(resourceIds).filter(([, value]) => value !== undefined && value !== null),
    );

    const entry = {
      timestamp: new Date().toISOString(),
      command,
      status,
      resource_ids: safeResourceIds,
    };

    await mkdir(this.logDir, { recursive: true });
    const date = new Date().toISOString().slice(0, 10);
    const filePath = join(this.logDir, `${date}.log`);
    await appendFile(filePath, `${JSON.stringify(entry)}\n`, "utf8");
  }
}