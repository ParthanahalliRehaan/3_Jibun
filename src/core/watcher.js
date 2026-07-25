import chokidar from 'chokidar';
import logger from '../utils/logger.js';

export function startWatcher(projectPath, onChange) {
  logger.info(`Watching project for changes...`);
  logger.info('Press Ctrl+C to stop.\n');

  const watcher = chokidar.watch(projectPath, {
    ignored: [
      /(^|[\\/])\../,           // dotfiles
      '**/node_modules/**',    // npm
      '**/.jibun/**',          // jibun state
      '**/.git/**',            // git
      '**/dist/**',            // build output
      '**/coverage/**',        // test coverage
      '**/*.log',              // log files
      '**/*.tmp',              // temp files
      '**/*.temp',             // temp files
    ],
    persistent: true,
    ignoreInitial: true,
    depth: 99,
    // Windows-specific: handle file-locking and permission issues gracefully
    awaitWriteFinish: {
      stabilityThreshold: 100,
      pollInterval: 50
    },
    usePolling: false,
  });

  watcher
    .on('change', filePath => onChange('change', filePath))
    .on('add', filePath => onChange('add', filePath))
    .on('unlink', filePath => onChange('unlink', filePath))
    .on('addDir', dirPath => onChange('addDir', dirPath))
    .on('unlinkDir', dirPath => onChange('unlinkDir', dirPath))
    .on('error', error => {
      // On Windows, EPERM on watch is usually a system/reparse directory.
      // Silently ignore it — the user can't do anything about it anyway.
      if (error.code === 'EPERM') {
        return;
      }
      logger.error(`Watcher error: ${error.message}`);
    });

  return watcher;
}