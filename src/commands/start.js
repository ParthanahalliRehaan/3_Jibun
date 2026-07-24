import fs from 'fs';
import path from 'path';
import logger from '../utils/logger.js';
import { parseAllSteps, validateAllSteps } from '../core/validator.js';
import { startWatcher } from '../core/watcher.js';

let currentState = null;
let allSteps = [];
let statePath = null;
let debounceTimer = null;

export default async function start() {
  logger.header('Jibun — Watch Mode');

  statePath = path.join(process.cwd(), '.jibun', 'state.json');
  const instructionPath = path.join(process.cwd(), 'INSTRUCTION.md');

  if (!fs.existsSync(statePath)) {
    logger.error('No .jibun/state.json found. Run `jibun init` first.');
    return;
  }

  if (!fs.existsSync(instructionPath)) {
    logger.error('No INSTRUCTION.md found. Run `jibun init` first.');
    return;
  }

  currentState = JSON.parse(fs.readFileSync(statePath, 'utf-8'));
  allSteps = parseAllSteps(instructionPath);

  if (currentState.currentStep >= allSteps.length) {
    logger.success('All steps completed! 🎉');
    return;
  }

  showCurrentStep();

  const watcher = startWatcher(process.cwd(), (event, filePath) => {
    const relPath = path.relative(process.cwd(), filePath);
    logger.info(`${event}: ${relPath}`);
    
    // Debounce: rapid events (like creating a folder with files inside) trigger once
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => runFullValidation(instructionPath, watcher), 300);
  });

  process.on('SIGINT', () => {
    logger.info('\nStopping watcher...');
    watcher.close();
    process.exit(0);
  });
}

function showCurrentStep() {
  const nextStepNum = currentState.currentStep + 1;
  const step = allSteps.find(s => s.number === nextStepNum);
  
  if (!step) {
    logger.error(`Could not find Step ${nextStepNum} in INSTRUCTION.md`);
    return;
  }

  const titleMatch = step.content.match(/###\s*Step\s*\d+[:\s]*(.+)/);
  const whatMatch = step.content.match(/\*\*What\?\*\*\s*\n(.+)/);

  logger.divider();
  logger.step(nextStepNum, titleMatch ? titleMatch[1].trim() : step.title);
  if (whatMatch) logger.info(whatMatch[1].trim());
  logger.divider();
}

function runFullValidation(instructionPath, watcher) {
  // Validate all steps up to and including the current one
  const stepsToValidate = allSteps.filter(s => s.number <= currentState.currentStep + 1);
  const results = validateAllSteps(stepsToValidate, process.cwd());

  // Check for regressions: completed steps that are now broken
  const regressions = results.filter(r => r.number <= currentState.currentStep && !r.passed);
  if (regressions.length > 0) {
    logger.error('REGRESSION DETECTED — previous step(s) are now incomplete:');
    for (const r of regressions) {
      logger.error(`  Step ${r.number}: ${r.reason}`);
    }
    logger.hint('Fix the missing files/folders before continuing.');
  }

  // Check current step
  const currentResult = results.find(r => r.number === currentState.currentStep + 1);
  if (!currentResult) return;

  // Show current step validation details
  logger.info('Validating...');
  for (const check of currentResult.checks) {
    const icon = check.exists ? '✔' : '✖';
    console.log(`   ${icon}  ${check.type}: ${check.target}`);
  }

  if (currentResult.passed && regressions.length === 0) {
    logger.success(`Step ${currentResult.number} completed!`);

    currentState.currentStep += 1;
    currentState.lastUpdated = new Date().toISOString();
    fs.writeFileSync(statePath, JSON.stringify(currentState, null, 2));

    if (currentState.currentStep >= allSteps.length) {
      logger.success('All steps completed! 🎉');
      watcher.close();
      return;
    }

    logger.info('Loading next step...');
    showCurrentStep();
  } else if (!currentResult.passed) {
    logger.warn(`Not yet complete: ${currentResult.reason}`);
  }
}