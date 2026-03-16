#!/usr/bin/env node
import { Command } from "commander";
import { config as loadDotenv } from "@dotenvx/dotenvx";

loadDotenv({ quiet: true });

const program = new Command()
  .name("narra")
  .description("Fish Audio TTS CLI - voice cloning & text-to-speech")
  .version("0.2.0");

import { createSpeakCommand } from "./commands/speak.js";
import { createCloneCommand } from "./commands/clone.js";
import { createVoicesCommand } from "./commands/voices.js";

program.addCommand(createSpeakCommand());
program.addCommand(createCloneCommand());
program.addCommand(createVoicesCommand());

program.parse();
