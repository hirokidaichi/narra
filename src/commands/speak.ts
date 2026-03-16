import { Command } from "commander";
import { writeFile } from "node:fs/promises";
import { NarraClient, getToken } from "../client.js";
import { addOutputOptions, resolveFormat, emitResult, emitError } from "../utils/output.js";
import { validateSpeed, validateText } from "../utils/validate.js";
import { readStdin } from "../utils/stdin.js";

const DEFAULT_VOICE_ID = "4010d0bd03bf4729a690585b8dc4bf42";
const DEFAULT_SPEED = 0.9;

export function createSpeakCommand(): Command {
  const cmd = new Command("speak")
    .description("Convert text to speech")
    .argument("[text]", "Text to convert (use '-' to read from stdin)")
    .option("--voice <id>", "Voice ID", process.env.NARRA_VOICE_ID ?? DEFAULT_VOICE_ID)
    .option("--speed <number>", "Speech speed (0.5-2.0)", String(DEFAULT_SPEED))
    .option("-o, --output <file>", "Output file path");

  addOutputOptions(cmd);

  cmd.action(async (textArg: string | undefined, options: {
    voice: string;
    speed: string;
    output?: string;
    json?: boolean;
  }) => {
    const format = resolveFormat(options);
    try {
      let text: string;
      if (textArg === "-" || textArg === undefined) {
        text = await readStdin();
      } else {
        text = textArg;
      }

      text = validateText(text);
      const speed = validateSpeed(options.speed);
      const client = new NarraClient(getToken());
      const outFile = options.output ?? `narra-${Date.now()}.mp3`;

      if (format === "text") {
        console.error(`Voice: ${options.voice}`);
        console.error(`Speed: ${speed}`);
        console.error(`Text: ${text}`);
        console.error(`Output: ${outFile}`);
      }

      const audio = await client.speak({
        text,
        voiceId: options.voice,
        speed,
        format: "mp3",
      });

      await writeFile(outFile, audio);

      if (format === "text") {
        console.error(`Saved: ${outFile}`);
      }

      emitResult(format, { file: outFile, voice: options.voice, speed, textLength: text.length });
    } catch (error) {
      emitError(format, error);
    }
  });

  return cmd;
}
