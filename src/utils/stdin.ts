import { CliError } from "../types/index.js";

export async function readStdin(): Promise<string> {
  if (process.stdin.isTTY) {
    throw new CliError(
      "no_input",
      "No text provided. Pass text as an argument or pipe via stdin.",
    );
  }

  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.from(chunk as Uint8Array));
  }
  return Buffer.concat(chunks).toString("utf-8").trim();
}
