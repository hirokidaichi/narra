# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What is narra

A CLI tool for Fish Audio TTS (text-to-speech) and voice cloning. It wraps the `fish-audio` SDK to provide three commands: `speak` (text→mp3), `clone` (audio file→voice model), and `voices` (list registered voices).

## Commands

```bash
npm run build        # tsc → dist/
npm run dev          # Run CLI via tsx (e.g. npm run dev -- speak "hello")
npm test             # vitest run
npm run typecheck    # tsc --noEmit
```

## Architecture

- **Entry**: `src/cli.ts` — Commander program with three subcommands
- **Commands**: `src/commands/{speak,clone,voices}.ts` — Each exports a `create*Command()` factory
- **Client**: `src/client.ts` — `NarraClient` wraps `FishAudioClient`; `getToken()` reads `FISH_AUDIO_API_KEY` or `FISH_API_KEY` from env
- **Output**: `src/utils/output.ts` — Dual-format output (human text to stderr, `--json` structured JSON to stdout). All commands use `emitResult`/`emitList`/`emitError`
- **Validation**: `src/utils/validate.ts` — Input validators (`validateSpeed`, `validateText`, `validateFilePath`) that throw `CliError`
- **Stdin**: `src/utils/stdin.ts` — `readStdin()` for piped input support (`narra speak -`)
- **Types**: `src/types/index.ts` — Shared interfaces and `CliError`

## Key Patterns

- ESM-only (`"type": "module"`); imports use `.js` extensions
- Env vars loaded via `@dotenvx/dotenvx` from `.env`
- Default voice ID can be overridden with `NARRA_VOICE_ID` env var
- Human-readable output goes to stderr; machine-parseable results go to stdout
- `speak` accepts text as argument or via stdin (`-` or omitted argument)
- Tests use vitest; test files are co-located (`*.test.ts`) and excluded from tsc build
- `npm run build` must succeed before `npm publish` (`prepublishOnly` hook runs typecheck, test, build)
