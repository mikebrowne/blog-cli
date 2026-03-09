import { Command } from "commander";
import { Logger } from "../logger.js";

type DoctorCheckStatus = "pass" | "fail";

type DoctorCheck = {
  name: string;
  status: DoctorCheckStatus;
  detail?: string;
};

function nodeVersionCheck(): DoctorCheck {
  const [major] = process.versions.node.split(".");
  const ok = Number.parseInt(major ?? "0", 10) >= 18;
  return {
    name: "node_version",
    status: ok ? "pass" : "fail",
    detail: `v${process.versions.node}`,
  };
}

function envSetCheck(): DoctorCheck {
  const hasUrl = Boolean(process.env.SUPABASE_URL);
  const hasKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const ok = hasUrl && hasKey;
  return {
    name: "supabase_env_set",
    status: ok ? "pass" : "fail",
    detail: ok ? undefined : "SUPABASE_URL and/or SUPABASE_SERVICE_ROLE_KEY missing",
  };
}

async function apiReachableCheck(): Promise<DoctorCheck> {
  const url = process.env.SUPABASE_URL;
  if (!url) {
    return {
      name: "supabase_reachable",
      status: "fail",
      detail: "Skipped: SUPABASE_URL is missing",
    };
  }

  try {
    const healthUrl = new URL("/rest/v1/", url).toString();
    const response = await fetch(healthUrl, { method: "GET" });
    return {
      name: "supabase_reachable",
      status: response.ok ? "pass" : "fail",
      detail: `HTTP ${response.status}`,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown network error";
    return {
      name: "supabase_reachable",
      status: "fail",
      detail: message,
    };
  }
}

async function logDirWritableCheck(logger: Logger): Promise<DoctorCheck> {
  try {
    await logger.log("doctor", "success", { check: "log_dir_writable" });
    return {
      name: "log_dir_writable",
      status: "pass",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown filesystem error";
    return {
      name: "log_dir_writable",
      status: "fail",
      detail: message,
    };
  }
}

export function registerDoctorCommand(program: Command, logger: Logger): void {
  program
    .command("doctor")
    .description("Run preflight checks for local environment and Supabase connectivity")
    .action(async () => {
      const checks: DoctorCheck[] = [];
      checks.push(nodeVersionCheck());
      checks.push(envSetCheck());
      checks.push(await apiReachableCheck());
      checks.push(await logDirWritableCheck(logger));

      const allPass = checks.every((check) => check.status === "pass");
      process.stdout.write(`${JSON.stringify({ success: allPass, checks })}\n`);

      if (!allPass) {
        process.exitCode = 1;
      }
    });
}