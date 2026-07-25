import { getHintFromGroq } from './planner.js';
import { getCurrentStepContent } from './validator.js';
import { resolveDocs, extractConcepts } from '../utils/docsResolver.js';
import logger from '../utils/logger.js';

const STUCK_THRESHOLD_MS = 10 * 60 * 1000;
const CHECK_INTERVAL_MS = 60 * 1000;

let timer = null;
let lastProgressTime = Date.now();
let lastInterventionTime = 0;
let isRunning = false;

export function startInterventionTracker(instructionPath, onIntervention) {
  if (isRunning) return;
  isRunning = true;
  lastProgressTime = Date.now();
  lastInterventionTime = 0;

  timer = setInterval(() => {
    const now = Date.now();
    const timeSinceProgress = now - lastProgressTime;
    const timeSinceIntervention = now - lastInterventionTime;

    if (timeSinceProgress > STUCK_THRESHOLD_MS && timeSinceIntervention > STUCK_THRESHOLD_MS) {
      lastInterventionTime = now;
      triggerIntervention(instructionPath, onIntervention);
    }
  }, CHECK_INTERVAL_MS);
}

export function markProgress() {
  lastProgressTime = Date.now();
}

export function stopInterventionTracker() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  isRunning = false;
}

async function triggerIntervention(instructionPath, onIntervention) {
  if (typeof onIntervention === 'function') {
    onIntervention();
  }
}

export async function runIntervention(stepContent, stepNumber) {
  logger.divider();
  logger.warn('You have been on this step for a while. Let me help you out...');
  logger.info('Thinking...');

  try {
    const hintResponse = await getHintFromGroq(stepContent);

    logger.info(`Auto-hint for Step ${stepNumber}:`);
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
  } catch (err) {
    logger.warn('Could not reach Groq. Using local docs fallback...');

    const concepts = extractConcepts(stepContent);
    const docs = [];
    for (const concept of concepts) {
      const urls = resolveDocs(concept);
      docs.push(...urls);
    }

    const uniqueDocs = [...new Set(docs)].slice(0, 2);

    logger.info('Here are some docs that might help:');
    for (const doc of uniqueDocs) {
      console.log(`   ${doc}`);
    }

    logger.hint('If you are really stuck, run `jibun hint` for a more detailed nudge.');
  }

  logger.divider();
}