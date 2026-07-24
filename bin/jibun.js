#!/usr/bin/env node

import { Command } from 'commander';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';

// ── Load .env from THIS tool's root (3_Jibun/), NOT the user's project folder ──
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../.env') });

import init from '../src/commands/init.js';
import start from '../src/commands/start.js';
import hint from '../src/commands/hint.js';

const program = new Command();

program
  .name('jibun')
  .description('The Senior Dev Learning Companion')
  .version('0.1.0');

program
  .command('init')
  .description('Read IDEA.md and scaffold the project + INSTRUCTION.md')
  .action(init);

program
  .command('start')
  .description('Start watch mode: validate progress and unlock steps')
  .action(start);

program
  .command('hint')
  .description('Get a hint when you are stuck on the current step')
  .action(hint);

program.parse();