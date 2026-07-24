import chokidar from 'chokidar';
import logger from '../utils/logger.js';

export function startWatcher(projectPath, onChange) {
  logger.info(`Watching project for changes...`);
  logger.info('Press Ctrl+C to stop.\n');

  const watcher = chokidar.watch(projectPath, {
    ignored: [
      /(^|[\/\\])\../,
      '**/node_modules/**',
      '**/.jibun/**'
    ],
    persistent: true,
    ignoreInitial: true,
    depth: 99
  });

  watcher
    .on('change', filePath => onChange('change', filePath))
    .on('add', filePath => onChange('add', filePath))
    .on('unlink', filePath => onChange('unlink', filePath))
    .on('addDir', dirPath => onChange('addDir', dirPath))
    .on('unlinkDir', dirPath => onChange('unlinkDir', dirPath))
    .on('error', error => logger.error(`Watcher error: ${error}`));

  return watcher;
}