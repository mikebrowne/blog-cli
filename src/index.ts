#!/usr/bin/env node
import "dotenv/config";
import { Command } from "commander";
import { Logger } from "./logger.js";
import { registerCreateCommand } from "./commands/create.js";
import { registerUpdateCommand } from "./commands/update.js";
import { registerPublishCommand } from "./commands/publish.js";
import { registerUnpublishCommand } from "./commands/unpublish.js";
import { registerListCommand } from "./commands/list.js";
import { registerGetCommand } from "./commands/get.js";
import { registerDeleteCommand } from "./commands/delete.js";
import { registerImportCsvCommand } from "./commands/import-csv.js";
import { registerDoctorCommand } from "./commands/doctor.js";

const program = new Command();
const logger = new Logger();

program.name("blog-cli").description("Supabase blog CLI for OpenClaw agent workflows").version("0.1.0");

registerCreateCommand(program, logger);
registerUpdateCommand(program, logger);
registerPublishCommand(program, logger);
registerUnpublishCommand(program, logger);
registerListCommand(program, logger);
registerGetCommand(program, logger);
registerDeleteCommand(program, logger);
registerImportCsvCommand(program, logger);
registerDoctorCommand(program, logger);

program.parseAsync(process.argv).catch(async (error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown command error";
  await logger.log("cli parse", "failure", { reason: message });
  process.stderr.write(`${JSON.stringify({ success: false, error: message })}\n`);
  process.exitCode = 1;
});