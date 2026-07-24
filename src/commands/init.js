import fs from 'fs';
import path from 'path';
import logger from '../utils/logger.js';
import { generateInstructions } from '../core/planner.js';

export default async function init() {
  logger.header('Jibun — Init');

  const ideaPath = path.join(process.cwd(), 'IDEA.md');

  if (!fs.existsSync(ideaPath)) {
    logger.error('IDEA.md not found in this directory.');
    logger.info('Create an IDEA.md file describing your project idea.');
    logger.hint('Try: echo "# My Project\\n\\nI want to build a todo app." > IDEA.md');
    return;
  }

  logger.success('Found IDEA.md');
  logger.info('Reading your idea...');

  const ideaContent = fs.readFileSync(ideaPath, 'utf-8');

  if (!ideaContent.trim()) {
    logger.error('IDEA.md is empty. Write something in it first.');
    return;
  }

  logger.info('Asking Groq to build your curriculum...');

  try {
    const instructions = await generateInstructions(ideaContent);

    const instructionPath = path.join(process.cwd(), 'INSTRUCTION.md');
    fs.writeFileSync(instructionPath, instructions);
    logger.success('Created INSTRUCTION.md');

    const jibunDir = path.join(process.cwd(), '.jibun');
    if (!fs.existsSync(jibunDir)) {
      fs.mkdirSync(jibunDir);
    }

    const stepMatches = instructions.match(/### Step \d+/g);
    const totalSteps = stepMatches ? stepMatches.length : 0;

    const state = {
      currentStep: 0,
      totalSteps: totalSteps,
      startedAt: new Date().toISOString(),
      projectPath: process.cwd()
    };

    fs.writeFileSync(
      path.join(jibunDir, 'state.json'),
      JSON.stringify(state, null, 2)
    );
    logger.success('Initialized .jibun/state.json');

    logger.divider();
    logger.info(`Curriculum ready: ${totalSteps} steps generated.`);
    logger.info('Run: jibun start');
  } catch (err) {
    logger.error('Failed to generate instructions.');
    logger.error(err.message);
    logger.hint('Make sure GROQ_API_KEY is in 3_Jibun/.env and your internet is up.');
  }
}