import { existsSync } from "node:fs";
import { CliError } from "../types/index.js";

export function validateSpeed(value: string): number {
  const speed = parseFloat(value);
  if (Number.isNaN(speed) || speed < 0.5 || speed > 2.0) {
    throw new CliError(
      "invalid_speed",
      `Speed must be a number between 0.5 and 2.0, got "${value}".`,
    );
  }
  return speed;
}

export function validateText(text: string): string {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    throw new CliError("empty_text", "Text must not be empty.");
  }
  return trimmed;
}

export function validateFilePath(filePath: string): string {
  if (!existsSync(filePath)) {
    throw new CliError(
      "file_not_found",
      `File not found: ${filePath}`,
    );
  }
  return filePath;
}
