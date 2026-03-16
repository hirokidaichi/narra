import { describe, it, expect } from "vitest";
import { validateSpeed, validateText, validateFilePath } from "./validate.js";

describe("validateSpeed", () => {
  it("returns parsed number for valid speed", () => {
    expect(validateSpeed("1.0")).toBe(1.0);
    expect(validateSpeed("0.5")).toBe(0.5);
    expect(validateSpeed("2.0")).toBe(2.0);
  });

  it("throws for speed below 0.5", () => {
    expect(() => validateSpeed("0.1")).toThrow("Speed must be a number between 0.5 and 2.0");
  });

  it("throws for speed above 2.0", () => {
    expect(() => validateSpeed("3.0")).toThrow("Speed must be a number between 0.5 and 2.0");
  });

  it("throws for non-numeric input", () => {
    expect(() => validateSpeed("abc")).toThrow("Speed must be a number between 0.5 and 2.0");
  });
});

describe("validateText", () => {
  it("returns trimmed text", () => {
    expect(validateText("  hello  ")).toBe("hello");
  });

  it("throws for empty text", () => {
    expect(() => validateText("")).toThrow("Text must not be empty");
  });

  it("throws for whitespace-only text", () => {
    expect(() => validateText("   ")).toThrow("Text must not be empty");
  });
});

describe("validateFilePath", () => {
  it("returns path for existing file", () => {
    expect(validateFilePath("package.json")).toBe("package.json");
  });

  it("throws for non-existent file", () => {
    expect(() => validateFilePath("/tmp/nonexistent-file-12345.wav")).toThrow("File not found");
  });
});
