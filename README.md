# narra

CLI-first text-to-speech tool powered by [Fish Audio](https://fish.audio/). Supports voice cloning, custom voice selection, and structured JSON output for scripting.

## Install

```bash
npm install -g narra
```

## Setup

Set your Fish Audio API key:

```bash
export FISH_AUDIO_API_KEY=your_key_here
```

Or create a `.env` file (see `.env.example`).

## Usage

### Speak — convert text to speech

```bash
# Basic usage
narra speak "Hello, world!"

# Custom voice and speed
narra speak "こんにちは" --voice <voice-id> --speed 1.2 -o greeting.mp3

# Pipe from stdin
echo "Hello from pipe" | narra speak -

# JSON output for scripting
narra speak "test" --json
```

### Clone — create a voice from audio

```bash
narra clone recording.wav --name "My Voice"
```

### Voices — list registered voices

```bash
narra voices
narra voices --json
```

## Options

All commands support `--json` for structured JSON output (stdout). Human-readable messages go to stderr, so piping works cleanly:

```bash
narra speak "hello" --json | jq '.file'
```

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `FISH_AUDIO_API_KEY` | Yes | Fish Audio API key (also accepts `FISH_API_KEY`) |
| `NARRA_VOICE_ID` | No | Default voice ID for `speak` command |

## Development

```bash
npm install
npm run dev -- speak "test"   # Run via tsx
npm test                      # Run tests (vitest)
npm run typecheck             # Type check
npm run build                 # Compile to dist/
```

## License

MIT
