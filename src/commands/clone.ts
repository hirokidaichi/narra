import { Command } from "commander";
import { resolve, basename } from "node:path";
import { NarraClient, getToken } from "../client.js";
import { addOutputOptions, resolveFormat, emitResult, emitError } from "../utils/output.js";
import { validateFilePath } from "../utils/validate.js";

export function createCloneCommand(): Command {
  const cmd = new Command("clone")
    .description("Create a voice clone from an audio file")
    .argument("<audio-file>", "Path to audio file for voice cloning")
    .option("--name <title>", "Name for the cloned voice");

  addOutputOptions(cmd);

  cmd.action(async (audioFile: string, options: {
    name?: string;
    json?: boolean;
  }) => {
    const format = resolveFormat(options);
    try {
      const absPath = resolve(audioFile);
      validateFilePath(absPath);
      const title = options.name ?? basename(absPath).replace(/\.[^.]+$/, "");
      const client = new NarraClient(getToken());

      if (format === "text") {
        console.error(`Cloning voice from: ${absPath}`);
        console.error(`Title: ${title}`);
      }

      const result = await client.clone({ audioPath: absPath, title });

      if (format === "text") {
        console.log(`Voice created!`);
        console.log(`  ID:    ${result.id}`);
        console.log(`  Title: ${result.title}`);
        console.log(`  State: ${result.state}`);
        console.log(`\nUse with: narra speak "text" --voice ${result.id}`);
        console.log(`Or set:   export NARRA_VOICE_ID=${result.id}`);
      }

      emitResult(format, { id: result.id, title: result.title, state: result.state });
    } catch (error) {
      emitError(format, error);
    }
  });

  return cmd;
}
