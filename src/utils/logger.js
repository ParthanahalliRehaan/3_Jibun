import chalk from 'chalk';

const logger = {
  info: (msg) => console.log(chalk.blue('ℹ '), chalk.white(msg)),
  success: (msg) => console.log(chalk.green('✔ '), chalk.white(msg)),
  warn: (msg) => console.log(chalk.yellow('⚠ '), chalk.white(msg)),
  error: (msg) => console.log(chalk.red('✖ '), chalk.white(msg)),
  step: (num, title) => console.log(chalk.cyan(`\n▸ Step ${num}: ${title}`)),
  hint: (msg) => console.log(chalk.magenta('💡 '), chalk.white(msg)),
  divider: () => console.log(chalk.gray('─'.repeat(50))),
  header: (text) => {
    console.log('');
    console.log(chalk.bold.white(text));
    console.log(chalk.gray('─'.repeat(50)));
  }
};

export default logger;