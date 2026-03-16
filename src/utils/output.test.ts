import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { resolveFormat, emitResult, emitList, emitError } from "./output.js";
import { CliError } from "../types/index.js";

describe("resolveFormat", () => {
  it("returns json when --json is set", () => {
    expect(resolveFormat({ json: true })).toBe("json");
  });

  it("returns text by default", () => {
    expect(resolveFormat({})).toBe("text");
  });
});

describe("emitResult", () => {
  let logSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
  });

  it("outputs JSON with ok:true for json format", () => {
    emitResult("json", { file: "test.mp3", speed: 0.9 });
    const output = JSON.parse(logSpy.mock.calls[0][0] as string);
    expect(output.ok).toBe(true);
    expect(output.file).toBe("test.mp3");
    expect(output.speed).toBe(0.9);
  });

  it("does not output for text format", () => {
    emitResult("text", { file: "test.mp3" });
    expect(logSpy).not.toHaveBeenCalled();
  });
});

describe("emitList", () => {
  let logSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
  });

  it("outputs JSON array with ok:true for json format", () => {
    const items = [{ id: "1", title: "voice1" }];
    emitList("json", items, { total: 1 });
    const output = JSON.parse(logSpy.mock.calls[0][0] as string);
    expect(output.ok).toBe(true);
    expect(output.items).toEqual(items);
    expect(output.meta?.total).toBe(1);
  });
});

describe("emitError", () => {
  let logSpy: ReturnType<typeof vi.spyOn>;
  let errorSpy: ReturnType<typeof vi.spyOn>;
  let exitSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    exitSpy = vi.spyOn(process, "exit").mockImplementation(() => undefined as never);
  });

  afterEach(() => {
    logSpy.mockRestore();
    errorSpy.mockRestore();
    exitSpy.mockRestore();
  });

  it("outputs structured error JSON for json format", () => {
    const err = new CliError("missing_token", "Token not found");
    emitError("json", err);
    const output = JSON.parse(logSpy.mock.calls[0][0] as string);
    expect(output.ok).toBe(false);
    expect(output.error.code).toBe("missing_token");
    expect(output.error.message).toBe("Token not found");
  });

  it("outputs to stderr for text format", () => {
    const err = new CliError("api_error", "Something went wrong");
    emitError("text", err);
    expect(errorSpy).toHaveBeenCalledWith("Error: Something went wrong");
    expect(exitSpy).toHaveBeenCalledWith(1);
  });
});
