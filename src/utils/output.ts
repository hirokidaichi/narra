import type { Command } from "commander";
import type { OutputFormat, CliError } from "../types/index.js";

export function addOutputOptions(cmd: Command): Command {
  return cmd.option("--json", "Output as JSON");
}

export function resolveFormat(options: { json?: boolean }): OutputFormat {
  return options.json ? "json" : "text";
}

export function emitResult(
  format: OutputFormat,
  data: Record<string, unknown>,
): void {
  if (format === "json") {
    console.log(JSON.stringify({ ok: true, ...data }));
  }
}

export function emitList(
  format: OutputFormat,
  items: unknown[],
  meta?: Record<string, unknown>,
): void {
  if (format === "json") {
    console.log(JSON.stringify({ ok: true, items, meta }));
  }
}

export function emitError(format: OutputFormat, error: unknown): never {
  const err = error as CliError;
  const code = err.code ?? "unknown_error";
  const message = err.message ?? String(error);
  const details = err.details;

  if (format === "json") {
    console.log(JSON.stringify({ ok: false, error: { code, message, details } }));
  } else {
    console.error(`Error: ${message}`);
  }
  process.exit(1);
}
