import { Command } from "commander";
import { NarraClient, getToken } from "../client.js";
import { addOutputOptions, resolveFormat, emitList, emitError } from "../utils/output.js";

export function createVoicesCommand(): Command {
  const cmd = new Command("voices")
    .description("List registered voices");

  addOutputOptions(cmd);

  cmd.action(async (options: { json?: boolean }) => {
    const format = resolveFormat(options);
    try {
      const client = new NarraClient(getToken());
      const voices = await client.listVoices();

      if (format === "text") {
        if (voices.length === 0) {
          console.log("No voices found.");
          return;
        }
        console.log(`Voices (${voices.length}):\n`);
        for (const voice of voices) {
          const lang = voice.languages?.join(", ") ?? "";
          console.log(`  ${voice.id}  ${voice.title}  ${lang ? `[${lang}]` : ""}`);
        }
      }

      emitList(format, voices, { total: voices.length });
    } catch (error) {
      emitError(format, error);
    }
  });

  return cmd;
}
