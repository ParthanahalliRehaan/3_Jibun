import logger from '../utils/logger.js';

export default async function hint() {
  logger.header('Jibun — Hint');
  logger.hint('You need to run `jibun init` first to generate instructions.');
}