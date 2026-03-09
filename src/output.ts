export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

export class ApiError extends Error {
  statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
  }
}

type JsonObject = Record<string, unknown>;

export function outputSuccess(payload: JsonObject): void {
  const response = { success: true, ...payload };
  process.stdout.write(`${JSON.stringify(response)}\n`);
}

export function outputFailure(message: string, exitCode = 1): void {
  const response = { success: false, error: message };
  process.stderr.write(`${JSON.stringify(response)}\n`);
  process.exitCode = exitCode;
}

export async function runCommand(action: () => Promise<JsonObject>): Promise<void> {
  try {
    const payload = await action();
    outputSuccess(payload);
  } catch (error) {
    if (error instanceof ConfigError) {
      outputFailure(error.message, 2);
      return;
    }

    if (error instanceof ApiError) {
      outputFailure(error.message, 1);
      return;
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    outputFailure(message, 1);
  }
}