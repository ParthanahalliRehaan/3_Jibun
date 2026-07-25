import fs from 'fs';
import path from 'path';
import logger from '../utils/logger.js';
import { parseAllSteps, validateAllSteps, getCurrentStepContent } from '../core/validator.js';
import { startWatcher } from '../core/watcher.js';
import { startInterventionTracker, markProgress, stopInterventionTracker, runIntervention } from '../core/intervention.js';
import { getHintFromGroq } from '../core/planner.js';

let currentState = null;
let allSteps = [];
let statePath = null;
let instructionPath = null;
let debounceTimer = null;
let watcherInstance = null;
let isHintLoading = false;

export default async function start() {
  logger.header('Jibun — Watch Mode');

  statePath = path.join(process.cwd(), '.jibun', 'state.json');
  instructionPath = path.join(process.cwd(), 'INSTRUCTION.md');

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
  showKeyboardHelp();

  // Start the "stuck?" auto-intervention tracker
  startInterventionTracker(instructionPath, () => {
    const stepNum = currentState.currentStep + 1;
    const stepContent = getCurrentStepContent(instructionPath, stepNum);
    if (stepContent) {
      runIntervention(stepContent, stepNum);
    }
  });

  // Start keyboard listener for in-watch hints
  setupKeyboardInput();

  watcherInstance = startWatcher(process.cwd(), (event, filePath) => {
    const relPath = path.relative(process.cwd(), filePath);
    logger.info(`${event}: ${relPath}`);

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => runFullValidation(), 300);
  });

  process.on('SIGINT', () => {
    teardown();
    process.exit(0);
  });
}

function teardown() {
  logger.info('Stopping watcher...');
  stopInterventionTracker();
  if (watcherInstance) watcherInstance.close();
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(false);
    process.stdin.pause();
  }
}

function showKeyboardHelp() {
  console.log('');
  console.log(logger.info('Keys: [h] hint  [r] re-show step  [q] quit'));
  console.log('');
}

function setupKeyboardInput() {
  if (!process.stdin.isTTY) return;

  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.setEncoding('utf8');

  process.stdin.on('data', async (key) => {
    // Ctrl+C
    if (key === '\u0003') {
      teardown();
      process.exit(0);
    }

    // q — quit
    if (key === 'q' || key === 'Q') {
      teardown();
      process.exit(0);
    }

    // r — re-show current step
    if (key === 'r' || key === 'R') {
      showCurrentStep();
      return;
    }

    // h — hint
    if (key === 'h' || key === 'H') {
      if (isHintLoading) {
        logger.warn('Hint already loading...');
        return;
      }
      await showInlineHint();
      return;
    }
  });
}

async function showInlineHint() {
  const stepNum = currentState.currentStep + 1;
  const stepContent = getCurrentStepContent(instructionPath, stepNum);

  if (!stepContent) {
    logger.error(`Could not find Step ${stepNum} in INSTRUCTION.md.`);
    return;
  }

  isHintLoading = true;
  logger.info('Fetching hint...');

  try {
    const hintResponse = await getHintFromGroq(stepContent);

    logger.divider();
    logger.info(`Hint for Step ${stepNum}:`);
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
    showKeyboardHelp();
  } catch (err) {
    logger.error('Failed to get hint from Groq.');
    logger.error(err.message);
  } finally {
    isHintLoading = false;
  }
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

function runFullValidation() {
  const stepsToValidate = allSteps.filter(s => s.number <= currentState.currentStep + 1);
  const results = validateAllSteps(stepsToValidate, process.cwd());

  // Check for regressions
  const regressions = results.filter(r => r.number <= currentState.currentStep && !r.passed);

  if (regressions.length > 0) {
    // Find the FIRST broken step (lowest number)
    const firstBroken = regressions.reduce((min, r) => r.number < min.number ? r : min, regressions[0]);

    logger.error('REGRESSION DETECTED — previous step(s) are now incomplete:');
    for (const r of regressions) {
      logger.error(`  Step ${r.number}: ${r.reason}`);
    }

    // AUTO-ROLLBACK: rewind state to before the first broken step
    const newStep = firstBroken.number - 1;
    if (newStep !== currentState.currentStep) {
      currentState.currentStep = newStep;
      currentState.lastUpdated = new Date().toISOString();
      fs.writeFileSync(statePath, JSON.stringify(currentState, null, 2));
      logger.warn(`State rolled back to Step ${newStep + 1}. Fix the regression to continue.`);
      showCurrentStep();
    } else {
      logger.hint('Fix the missing files/folders before continuing.');
    }

    return; // Don't validate current step if we're in regression
  }

  const currentResult = results.find(r => r.number === currentState.currentStep + 1);
  if (!currentResult) return;

  logger.info('Validating...');
  for (const check of currentResult.checks) {
    const icon = check.exists ? '✔' : '✖';
    console.log(`   ${icon}  ${check.type}: ${check.target}`);
  }

  if (currentResult.passed) {
    logger.success(`Step ${currentResult.number} completed!`);

    currentState.currentStep += 1;
    currentState.lastUpdated = new Date().toISOString();
    fs.writeFileSync(statePath, JSON.stringify(currentState, null, 2));

    markProgress();

    if (currentState.currentStep >= allSteps.length) {
      logger.success('All steps completed! 🎉');
      teardown();
      return;
    }

    logger.info('Loading next step...');
    showCurrentStep();
  } else {
    logger.warn(`Not yet complete: ${currentResult.reason}`);
  }
}