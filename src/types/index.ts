export type OutputFormat = "text" | "json";

export class CliError extends Error {
  code: string;
  details?: unknown;

  constructor(code: string, message: string, details?: unknown) {
    super(message);
    this.name = "CliError";
    this.code = code;
    this.details = details;
  }
}

export interface Voice {
  id: string;
  title: string;
  languages?: string[];
}

export interface SpeakOptions {
  text: string;
  voiceId: string;
  speed: number;
  format: "mp3";
}

export interface CloneOptions {
  audioPath: string;
  title: string;
}

export interface CloneResult {
  id: string;
  title: string;
  state: string;
}
