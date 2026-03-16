import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
import { getToken } from "./client.js";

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
