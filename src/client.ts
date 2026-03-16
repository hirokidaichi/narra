import { FishAudioClient } from "fish-audio";
import { createReadStream } from "node:fs";
import type { Voice, SpeakOptions, CloneOptions, CloneResult } from "./types/index.js";
import { CliError } from "./types/index.js";

export function getToken(): string {
  const apiKey = process.env.FISH_AUDIO_API_KEY ?? process.env.FISH_API_KEY;
  if (!apiKey) {
    throw new CliError(
      "missing_token",
      "FISH_AUDIO_API_KEY is not set. Set it in your environment or .env file.",
    );
  }
  return apiKey;
}

export class NarraClient {
  private client: FishAudioClient;

  constructor(apiKey: string) {
    this.client = new FishAudioClient({ apiKey });
  }

  async speak(options: SpeakOptions): Promise<Buffer> {
    const audio = await this.client.textToSpeech.convert({
      text: options.text,
      reference_id: options.voiceId,
      format: options.format,
      prosody: { speed: options.speed },
    });

    if (Buffer.isBuffer(audio)) {
      return audio;
    } else if (audio instanceof Uint8Array || audio instanceof ArrayBuffer) {
      return Buffer.from(audio as ArrayBuffer);
    } else {
      const chunks: Buffer[] = [];
      for await (const chunk of audio as AsyncIterable<Uint8Array>) {
        chunks.push(Buffer.from(chunk));
      }
      return Buffer.concat(chunks);
    }
  }

  async clone(options: CloneOptions): Promise<CloneResult> {
    const audioStream = createReadStream(options.audioPath);
    const response = await this.client.voices.ivc.create({
      title: options.title,
      voices: [audioStream as unknown as File],
    });

    return {
      id: response._id,
      title: response.title,
      state: response.state,
    };
  }

  async listVoices(): Promise<Voice[]> {
    const result = (await this.client.voices.search()) as unknown as Record<string, unknown>;
    const items = (result?.items as Array<Record<string, unknown>>) ??
      (Array.isArray(result) ? (result as Array<Record<string, unknown>>) : []);

    return items.map((v) => ({
      id: (v._id as string) ?? (v.id as string),
      title: (v.title as string) ?? "untitled",
      languages: v.languages as string[] | undefined,
    }));
  }
}
