import fs from 'fs';
import path from 'path';
import logger from '../utils/logger.js';
import { getCurrentStepContent } from '../core/validator.js';
import { getHintFromGroq } from '../core/planner.js';

export default async function hint() {
  logger.header('Jibun — Hint');

  const statePath = path.join(process.cwd(), '.jibun', 'state.json');
  const instructionPath = path.join(process.cwd(), 'INSTRUCTION.md');

  if (!fs.existsSync(statePath)) {
    logger.error('No .jibun/state.json found. Run `jibun init` first.');
    return;
  }

  if (!fs.existsSync(instructionPath)) {
    logger.error('No INSTRUCTION.md found. Run `jibun init` first.');
    return;
  }

  const state = JSON.parse(fs.readFileSync(statePath, 'utf-8'));
  const currentStepNum = state.currentStep + 1;

  if (currentStepNum > state.totalSteps) {
    logger.success('You have already completed all steps! 🎉');
    return;
  }

  logger.info(`Fetching hint for Step ${currentStepNum}...`);

  const stepContent = getCurrentStepContent(instructionPath, currentStepNum);

  if (!stepContent) {
    logger.error(`Could not find Step ${currentStepNum} in INSTRUCTION.md.`);
    return;
  }

  try {
    const hintResponse = await getHintFromGroq(stepContent);

    logger.divider();
    logger.info(`Hint for Step ${currentStepNum}:`);
    console.log('');
    console.log(hintResponse.hint);
    console.log('');

    if (hintResponse.docs && hintResponse.docs.length > 0) {
      logger.info('Relevant docs:');
      for (const doc of hintResponse.docs) {
        console.log(`   ${doc}`);
      }
    }

    if (hintResponse.question) {
      logger.divider();
      logger.hint('Think about this:');
      console.log(`   ${hintResponse.question}`);
    }

    logger.divider();
  } catch (err) {
    logger.error('Failed to get hint from Groq.');
    logger.error(err.message);
    logger.hint('Check your GROQ_API_KEY and internet connection.');
  }
}