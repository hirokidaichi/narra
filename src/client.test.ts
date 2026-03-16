import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
import { getToken, NarraClient } from "./client.js";

describe("getToken", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.FISH_AUDIO_API_KEY;
    delete process.env.FISH_API_KEY;
  });

  it("returns FISH_AUDIO_API_KEY when set", () => {
    process.env.FISH_AUDIO_API_KEY = "test-key-1";
    expect(getToken()).toBe("test-key-1");
  });

  it("falls back to FISH_API_KEY", () => {
    process.env.FISH_API_KEY = "test-key-2";
    expect(getToken()).toBe("test-key-2");
  });

  it("prefers FISH_AUDIO_API_KEY over FISH_API_KEY", () => {
    process.env.FISH_AUDIO_API_KEY = "primary";
    process.env.FISH_API_KEY = "fallback";
    expect(getToken()).toBe("primary");
  });

  it("throws CliError when no key is set", () => {
    expect(() => getToken()).toThrow("FISH_AUDIO_API_KEY is not set");
  });

  afterAll(() => {
    process.env = originalEnv;
  });
});

// Mock the fish-audio module
vi.mock("fish-audio", () => {
  return {
    FishAudioClient: vi.fn().mockImplementation(() => ({
      textToSpeech: { convert: vi.fn() },
      voices: { ivc: { create: vi.fn() }, search: vi.fn() },
    })),
  };
});

describe("NarraClient.speak", () => {
  it("returns Buffer directly if response is a Buffer", async () => {
    const { FishAudioClient } = await import("fish-audio");
    const mockConvert = vi.fn().mockResolvedValue(Buffer.from("audio-data"));
    vi.mocked(FishAudioClient).mockImplementation(() => ({
      textToSpeech: { convert: mockConvert },
      voices: { ivc: { create: vi.fn() }, search: vi.fn() },
    }) as unknown as InstanceType<typeof FishAudioClient>);

    const client = new NarraClient("test-key");
    const result = await client.speak({ text: "hello", voiceId: "v1", speed: 1.0, format: "mp3" });
    expect(Buffer.isBuffer(result)).toBe(true);
    expect(result.toString()).toBe("audio-data");
  });

  it("converts Uint8Array response to Buffer", async () => {
    const { FishAudioClient } = await import("fish-audio");
    const data = new Uint8Array([72, 101, 108, 108, 111]);
    const mockConvert = vi.fn().mockResolvedValue(data);
    vi.mocked(FishAudioClient).mockImplementation(() => ({
      textToSpeech: { convert: mockConvert },
      voices: { ivc: { create: vi.fn() }, search: vi.fn() },
    }) as unknown as InstanceType<typeof FishAudioClient>);

    const client = new NarraClient("test-key");
    const result = await client.speak({ text: "hello", voiceId: "v1", speed: 1.0, format: "mp3" });
    expect(Buffer.isBuffer(result)).toBe(true);
    expect(result.toString()).toBe("Hello");
  });

  it("collects AsyncIterable response into Buffer", async () => {
    const { FishAudioClient } = await import("fish-audio");
    async function* generate() {
      yield new Uint8Array([72, 101]);
      yield new Uint8Array([108, 108, 111]);
    }
    const mockConvert = vi.fn().mockResolvedValue(generate());
    vi.mocked(FishAudioClient).mockImplementation(() => ({
      textToSpeech: { convert: mockConvert },
      voices: { ivc: { create: vi.fn() }, search: vi.fn() },
    }) as unknown as InstanceType<typeof FishAudioClient>);

    const client = new NarraClient("test-key");
    const result = await client.speak({ text: "hello", voiceId: "v1", speed: 1.0, format: "mp3" });
    expect(Buffer.isBuffer(result)).toBe(true);
    expect(result.toString()).toBe("Hello");
  });
});

describe("NarraClient.listVoices", () => {
  it("normalizes items from search response object", async () => {
    const { FishAudioClient } = await import("fish-audio");
    const mockSearch = vi.fn().mockResolvedValue({
      items: [
        { _id: "id1", title: "Voice 1", languages: ["ja"] },
        { _id: "id2", title: "Voice 2" },
      ],
    });
    vi.mocked(FishAudioClient).mockImplementation(() => ({
      textToSpeech: { convert: vi.fn() },
      voices: { ivc: { create: vi.fn() }, search: mockSearch },
    }) as unknown as InstanceType<typeof FishAudioClient>);

    const client = new NarraClient("test-key");
    const voices = await client.listVoices();
    expect(voices).toEqual([
      { id: "id1", title: "Voice 1", languages: ["ja"] },
      { id: "id2", title: "Voice 2", languages: undefined },
    ]);
  });

  it("handles direct array response", async () => {
    const { FishAudioClient } = await import("fish-audio");
    const mockSearch = vi.fn().mockResolvedValue([
      { _id: "id1", title: "Voice 1" },
    ]);
    vi.mocked(FishAudioClient).mockImplementation(() => ({
      textToSpeech: { convert: vi.fn() },
      voices: { ivc: { create: vi.fn() }, search: mockSearch },
    }) as unknown as InstanceType<typeof FishAudioClient>);

    const client = new NarraClient("test-key");
    const voices = await client.listVoices();
    expect(voices).toHaveLength(1);
    expect(voices[0].id).toBe("id1");
  });

  it("returns empty array when response has no items", async () => {
    const { FishAudioClient } = await import("fish-audio");
    const mockSearch = vi.fn().mockResolvedValue({});
    vi.mocked(FishAudioClient).mockImplementation(() => ({
      textToSpeech: { convert: vi.fn() },
      voices: { ivc: { create: vi.fn() }, search: mockSearch },
    }) as unknown as InstanceType<typeof FishAudioClient>);

    const client = new NarraClient("test-key");
    const voices = await client.listVoices();
    expect(voices).toEqual([]);
  });
});
