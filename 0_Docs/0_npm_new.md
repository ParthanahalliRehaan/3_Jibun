# Instruction 0
```bash
# 1. Create the project directory
mkdir 3_Jibun && cd 3_Jibun

# 2. Initialize npm package
npm init -y

# 3. Install dependencies
npm install commander chokidar groq-sdk conf handlebars chalk@4.1.2

# 4. Create the folder structure
mkdir -p bin src/commands src/core src/utils templates

# 5. Make the CLI entry point executable
touch bin/jibun.js && chmod +x bin/jibun.js
```

**`bin/jibun.js`** — paste this:

```javascript
#!/usr/bin/env node

const { Command } = require('commander');
const init = require('../src/commands/init');
const start = require('../src/commands/start');
const hint = require('../src/commands/hint');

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
```

Create the command stubs:

```bash
touch src/commands/init.js src/commands/start.js src/commands/hint.js
```

Paste this into **all three** files (`init.js`, `start.js`, `hint.js`):

```javascript
// TODO: Implement this command
module.exports = async function() {
  console.log('This command is not yet implemented. Check back in the next step!');
};
```

Update **`package.json`** — add these two fields inside the JSON object:

```json
"bin": {
  "jibun": "./bin/jibun.js"
},
"engines": {
  "node": ">=18.0.0"
}
```

Link and test:

```bash
npm link
jibun --help
jibun init
jibun start
jibun hint
```
# Instruction 0 Explanation
## 1. "Declares the binary" (`package.json`)

**What is it?**  
Telling npm: *"Hey, when someone installs this package, create a terminal command for them."*

**The code:**
```json
"bin": {
  "jibun": "./bin/jibun.js"
}
```

**How it works:**  
- `"jibun"` = the word the user will type in their terminal.
- `"./bin/jibun.js"` = the actual file that should run when they type that word.

**Example:**  
When you install `nodemon` globally, you can type `nodemon app.js`. That's because `nodemon`'s `package.json` has:
```json
"bin": {
  "nodemon": "./bin/nodemon.js"
}
```

**Why do we need this?**  
Without it, npm has no idea your project is a CLI tool. It would just treat it as a regular library. The `bin` field is the bridge between your JavaScript file and the user's terminal.

---

## 2. "Symlink" & Global vs Local npm binaries (`npm link`)

**First, what are "npm binaries"?**  
These are executable files that npm makes available as terminal commands. They live in a special folder on your computer.

**Global vs Local:**

| Type | Where it lives | Who can use it | Example |
|------|---------------|----------------|---------|
| **Global** | One system-wide folder (e.g., `/usr/local/bin/` or `C:\Users\You\AppData\Roaming\npm\`) | Any terminal, any folder | `npm`, `node`, `nodemon` |
| **Local** | Inside your project's `node_modules/.bin/` folder | Only when you're inside that project folder | `./node_modules/.bin/jest` |

**What is a symlink?**  
A **symbolic link** (symlink) is a shortcut. It looks like a real file, but it just points to another file somewhere else.

**Hint**
A npm link is a shortcut that does two things:
  It creates a symbolic link (a shortcut) from your global npm binaries folder to your local bin/jibun.js.
  Your global npm binaries folder is already in your system's PATH, so the shell can find it.

**Example:**  
You have a file at `/home/you/projects/3_Jibun/bin/jibun.js`.  
A symlink at `/usr/local/bin/jibun` points to that file.  
When you type `jibun`, the system follows the shortcut and runs the real file.

**What does `npm link` do?**  
It creates that symlink for you.

```bash
cd 3_Jibun
npm link
```

Behind the scenes, npm runs something like:
```bash
ln -s /home/you/projects/3_Jibun/bin/jibun.js /usr/local/bin/jibun
```

**Why not just copy the file?**  
Because if you edit `bin/jibun.js`, the symlink still points to the new version. If you copied it, you'd have to copy it again every time you make a change. Symlink = live connection.

**How to check if it worked:**
```bash
which jibun
# Output: /usr/local/bin/jibun

ls -la $(which jibun)
# Output: /usr/local/bin/jibun -> /home/you/projects/3_Jibun/bin/jibun.js
```

**To remove it later:**
```bash
npm unlink -g jibun
```

---

## 3. The Shebang (`#!/usr/bin/env node`)

**What is it?**  
The very first line of your `bin/jibun.js` file:
```javascript
#!/usr/bin/env node
```

**How it works:**  
When your operating system sees a file starting with `#!` (called a "shebang"), it knows: *"Don't try to run this file directly. Instead, run the program specified after the `#!`."*

- `#!/usr/bin/env node` means: *"Find the `node` program on this system and use it to run this file."*

**Example:**  
If you double-click a `.txt` file, your OS opens it with Notepad/TextEdit. The shebang does the same thing — it tells the OS which "program" should open this file.

**What happens without it?**  
Your OS tries to run the JavaScript file as a shell script (bash). It sees `const { Command } = ...` and throws:
```
Syntax error near unexpected token `{`
```
Because bash doesn't understand JavaScript syntax.

**Why `/usr/bin/env node` instead of `/usr/bin/node`?**  
Because `node` might be installed in different places on different computers (`/usr/local/bin/node`, `/opt/homebrew/bin/node`, etc.). `env` is a smart program that finds `node` wherever it actually lives.

---

## 4. Commander (`commander`)

**What is it?**  
A library that handles all the boring CLI boilerplate for you: parsing arguments, generating help text, handling errors.

**How it works (step by step):**

When you run `jibun init`, your terminal passes this information to Node as an array called `process.argv`:

```javascript
process.argv = [
  '/usr/local/bin/node',        // [0] Path to Node.js executable
  '/usr/local/bin/jibun',       // [1] Path to this script
  'init',                       // [2] The command you typed
  '--verbose'                   // [3] Optional flags
];
```

**Without commander**, you'd write this ugly mess:
```javascript
const command = process.argv[2];
if (command === 'init') {
  doInit();
} else if (command === 'start') {
  doStart();
} else if (command === '--help' || command === '-h') {
  printHelp();
} else {
  console.log('Unknown command');
}
```

**With commander**, you write this clean code:
```javascript
const { Command } = require('commander');
const program = new Command();

program
  .command('init')
  .description('Scaffold the project')
  .action(() => {
    // init logic here
  });

program.parse(); // Automatically reads process.argv and routes to the right handler
```

**What commander gives you for free:**

| Feature | What you get |
|---------|-------------|
| **Routing** | `jibun init` → runs init function. `jibun start` → runs start function. |
| **Help text** | `jibun --help` prints a formatted menu automatically. |
| **Unknown command handling** | `jibun foobar` prints `error: unknown command 'foobar'` |
| **Options/flags** | `jibun start --verbose` → commander parses `--verbose` into a boolean |
| **Version flag** | `jibun --version` prints `0.1.0` automatically |

**Example:**
```bash
$ jibun --help

Usage: jibun [options] [command]

The Senior Dev Learning Companion

Options:
  -V, --version   output the version number
  -h, --help      display help for command

Commands:
  init            Read IDEA.md and scaffold the project + INSTRUCTION.md
  start           Start watch mode: validate progress and unlock steps
  hint            Get a hint when you are stuck on the current step
```

You didn't write any of that help text. Commander generated it from your `.description()` and `.command()` calls.

---

## 5. Everything Else (The Full Chain)

Now let's put it all together. Here's exactly what happens when you type `jibun init`:

```
┌─────────────────────────────────────────────────────────────────┐
│  YOU TYPE: jibun init                                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  SHELL looks for "jibun" in PATH                                 │
│  PATH = list of folders where executable commands live             │
│  Finds it at: /usr/local/bin/jibun                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  /usr/local/bin/jibun is a SYMLINK                               │
│  It points to: /home/you/3_Jibun/bin/jibun.js                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  OS reads the first line of jibun.js: #!/usr/bin/env node          │
│  OS runs: node /home/you/3_Jibun/bin/jibun.js init                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Node.js starts executing bin/jibun.js                           │
│  1. require('commander') → loads the commander library            │
│  2. require('../src/commands/init') → loads your init.js file     │
│  3. Sets up the program with .name(), .version(), .command()      │
│  4. program.parse() reads process.argv                            │
│     process.argv = ['node', 'jibun', 'init']                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  commander sees argv[2] === 'init'                                  │
│  It calls the action function you registered: init()              │
│  That function lives in src/commands/init.js                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Your init.js code runs                                          │
│  console.log('This command is not yet implemented...')            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 6. The `require()` Chain

**Why does `bin/jibun.js` use `../src/commands/init`?**

File structure:
```
3_Jibun/
├── bin/
│   └── jibun.js          ← You are here
└── src/
    └── commands/
        └── init.js       ← You want this
```

From `bin/jibun.js`:
- `../` goes up one level → `3_Jibun/`
- `src/commands/init` → `3_Jibun/src/commands/init.js`

**Why `module.exports`?**

In `src/commands/init.js`:
```javascript
module.exports = async function() {
  console.log('...');
};
```

`module.exports` is Node's way of saying: *"When someone requires this file, give them this value."*

In `bin/jibun.js`:
```javascript
const init = require('../src/commands/init');
// init is now that async function
```

So when commander calls `init()`, it's literally calling the function you exported.

---

## Summary Table

| Concept | One-line explanation |
|---------|---------------------|
| `bin` in `package.json` | Tells npm what terminal command to create |
| Global npm binaries | System-wide commands (like `npm`, `node`) |
| Local npm binaries | Project-only commands in `node_modules/.bin/` |
| `npm link` | Creates a live shortcut so you can test your CLI locally |
| Symlink | A file that points to another file (live shortcut) |
| Shebang (`#!`) | Tells the OS which program should run this file |
| `commander` | Handles argument parsing, help text, and routing for you |
| `process.argv` | Array of everything typed after `node script.js` |
| `require()` | Node's way of importing code from another file |
| `module.exports` | Node's way of exposing code to other files |
# Instruction 1
**Step 2: Build the Logger + Make `init` Actually Check for `IDEA.md`**

Right now if you run `jibun init`, it prints a boring stub message. Let's fix that. We'll build a pretty logger (colors, icons, sections) and make `init` check if `IDEA.md` exists in the folder where you ran the command.

---

### 1. Create the logger utility

Open `src/utils/logger.js` and paste this:

```javascript
const chalk = require('chalk');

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

module.exports = logger;
```

**What is this doing?**
- `chalk.blue()`, `chalk.green()`, etc. wrap strings in ANSI color codes so your terminal prints them in color.
- Each method prints an icon + message so the CLI feels like a real tool (like `git` or `npm`).
- `module.exports = logger` means any file can `require()` this object and use `logger.success(...)`.

---

### 2. Update `src/commands/init.js`

Replace the stub with real logic. This version checks if `IDEA.md` exists in the folder where you ran the command:

```javascript
const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

module.exports = async function() {
  logger.header('Jibun — Init');
  
  const ideaPath = path.join(process.cwd(), 'IDEA.md');
  
  if (!fs.existsSync(ideaPath)) {
    logger.error('IDEA.md not found in this directory.');
    logger.info('Create an IDEA.md file describing your project idea.');
    logger.hint('Try: echo "# My Project\\n\\nI want to build a todo app." > IDEA.md');
    return;
  }
  
  logger.success('Found IDEA.md');
  logger.info('Parsing your idea...');
  // TODO: Next step will add Groq integration here
};
```

**New concepts here:**

| Code | What it does |
|------|-------------|
| `fs` | Node's built-in "file system" module. Lets you read/write files. |
| `path.join()` | Combines folder paths safely (handles `/` vs `\` automatically). |
| `process.cwd()` | **"Current Working Directory"** — the folder where you typed `jibun init`. This is critical: your CLI must look for files relative to where the user ran it, not where `jibun.js` lives. |
| `fs.existsSync()` | Checks if a file exists. Returns `true` or `false`. |

**Why `process.cwd()` and not `__dirname`?**
- `__dirname` = the folder where *this script file* lives (`3_Jibun/src/commands/`)
- `process.cwd()` = the folder where the *user* ran the command

If the user is in `/home/you/projects/my-app/` and types `jibun init`, you want to look for `/home/you/projects/my-app/IDEA.md`, not `/home/you/3_Jibun/src/commands/IDEA.md`.

---

### 3. Update `src/commands/start.js`

Replace the stub:

```javascript
const logger = require('../utils/logger');

module.exports = async function() {
  logger.header('Jibun — Watch Mode');
  logger.info('Starting file watcher...');
  logger.warn('Not fully implemented yet. Coming in the next step!');
};
```

---

### 4. Update `src/commands/hint.js`

Replace the stub:

```javascript
const logger = require('../utils/logger');

module.exports = async function() {
  logger.header('Jibun — Hint');
  logger.hint('You need to run `jibun init` first to generate instructions.');
};
```

---

### 5. Test it

Run these commands:

```bash
# Make sure you're still inside 3_Jibun
cd 3_Jibun

# Test init without IDEA.md
jibun init
```

You should see:
```
Jibun — Init
──────────────────────────────────────────────────
✖ IDEA.md not found in this directory.
ℹ Create an IDEA.md file describing your project idea.
💡 Try: echo "# My Project\n\nI want to build a todo app." > IDEA.md
```

Now create an `IDEA.md` and test again:

```bash
echo "# My Project

I want to build a real-time collaborative whiteboard." > IDEA.md

jibun init
```

You should see:
```
Jibun — Init
──────────────────────────────────────────────────
✔ Found IDEA.md
ℹ Parsing your idea...
```

Also test:
```bash
jibun start
jibun hint
jibun --help
```

---

### What you built in this step

- A reusable logger that makes every command look professional
- The `init` command now checks for `IDEA.md` using real file system operations
- You learned `process.cwd()` vs `__dirname` — this distinction will save you hours of debugging later
# Instruction 1 Explanation
## 1. The Logger (`src/utils/logger.js`)

**What is it?**  
A single file that wraps `console.log` with colors and icons, so every command looks consistent.

**Why not just use `console.log` everywhere?**  
Because if you scatter `console.log` across 10 files and later want to change the color of error messages from red to orange, you have to edit 10 files. With a logger, you change it in one place.

**What is `chalk`?**  
`chalk` is a library that wraps your text in **ANSI escape codes** — special invisible characters that tell your terminal to change colors.

**Example:**
```javascript
console.log('\x1b[34m' + 'Hello' + '\x1b[0m');  // Raw ANSI — ugly and hard to remember
console.log(chalk.blue('Hello'));                // Same result, readable code
```

Both print "Hello" in blue. `chalk` just hides the ugly numbers.

**What does `module.exports = logger` do?**  
It makes the `logger` object available to any file that `require()`s this one. Think of it like sealing a box and putting a label on it so others can open it.

---

## 2. The `fs` Module (File System)

**What is it?**  
`fs` is a **built-in** Node.js module. You don't install it with npm. It comes with Node automatically. It lets your JavaScript read, write, delete, and check files on your hard drive.

**Why do we need it?**  
Because `jibun init` needs to check if `IDEA.md` exists before doing anything. Without `fs`, your code is blind to the file system.

**How do you use it?**
```javascript
const fs = require('fs');
```

**What does `fs.existsSync('some-file.txt')` do?**  
It checks if a file exists and returns `true` or `false`.

**Why is there a "Sync" in the name?**  
Node.js can do things in two ways:

| Way | Name | How it works | When to use |
|-----|------|-------------|-------------|
| **Sync** | Synchronous | Blocks everything until the file operation finishes | CLI tools, startup checks |
| **Async** | Asynchronous | Starts the operation, moves on immediately, calls a callback later | Web servers, handling many requests |

**Example:**
```javascript
// Sync — your program PAUSES here until the check is done
const exists = fs.existsSync('IDEA.md');

// Async — your program KEEPS RUNNING, the callback fires later
fs.exists('IDEA.md', (exists) => {
  console.log(exists);
});
```

We use `Sync` in CLI tools because:
1. We're not a web server handling 1000 requests
2. The user is waiting for an answer — blocking is fine
3. Sync code is easier to read (no callbacks)

---

## 3. The `path` Module

**What is it?**  
Another built-in Node module for working with file paths safely.

**Why not just use string concatenation?**
```javascript
// BAD — breaks on Windows
const filePath = folder + '/' + filename;  // Linux/Mac use /
                                           // Windows uses \

// GOOD — works everywhere
const filePath = path.join(folder, filename);
```

`path.join()` automatically uses the right slash for whatever operating system you're on.

**What is `path.join(process.cwd(), 'IDEA.md')` doing?**

It glues two pieces together:
- `process.cwd()` → the folder where you typed the command
- `'IDEA.md'` → the filename

Result: `/home/you/projects/my-app/IDEA.md`

---

## 4. `process.cwd()` vs `__dirname`

This is the #1 mistake people make when building CLI tools. Here is the difference:

| Variable | What it points to | Example |
|----------|-------------------|---------|
| `process.cwd()` | The folder where the **user** ran the command | `/home/you/projects/my-app` |
| `__dirname` | The folder where **this script file** lives | `/home/you/3_Jibun/src/commands` |

**Visual example:**

You are inside `3_Jibun/` building the tool. Your file structure is:
```
/home/you/
├── 3_Jibun/                    ← Your CLI tool lives here
│   ├── bin/
│   │   └── jibun.js
│   └── src/
│       └── commands/
│           └── init.js         ← __dirname points here
│
└── projects/
    └── my-app/                 ← You cd here and type "jibun init"
        └── (no IDEA.md yet)
```

If you run:
```bash
cd /home/you/projects/my-app
jibun init
```

- `process.cwd()` = `/home/you/projects/my-app` ← You want to look for `IDEA.md` HERE
- `__dirname` = `/home/you/3_Jibun/src/commands` ← This is where `init.js` lives, NOT where the user is working

**If you used `__dirname` by mistake:**
```javascript
const ideaPath = path.join(__dirname, 'IDEA.md');
// = /home/you/3_Jibun/src/commands/IDEA.md
// This file doesn't exist. Your tool would always say "not found."
```

**The rule:**  
- Use `__dirname` when loading files that ship WITH your tool (templates, config files inside `3_Jibun/`)
- Use `process.cwd()` when looking for files the USER created (their `IDEA.md`, their project files)

---

## 5. How `require()` Connects Everything

In `src/commands/init.js`:
```javascript
const logger = require('../utils/logger');
```

**What happens when Node sees `require`?**

1. Node looks for `../utils/logger`
2. `../` goes up one level from `src/commands/` → `src/`
3. `utils/logger` → looks for `src/utils/logger.js`
4. Node runs that file
5. Whatever `logger.js` assigned to `module.exports` gets returned
6. `init.js` stores it in the `logger` variable

So now `init.js` can call:
```javascript
logger.error('IDEA.md not found');
```

And it prints a red ✖ with your message.

---

## 6. The Full Execution Flow for `jibun init` (Now with Real Logic)

```
┌─────────────────────────────────────────────────────────────────┐
│  YOU TYPE: jibun init                                            │
│  YOU ARE IN: /home/you/projects/my-app/                          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Shell finds jibun via symlink → runs bin/jibun.js               │
│  Shebang → node /home/you/3_Jibun/bin/jibun.js init              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  commander parses "init" from process.argv                       │
│  Calls the init function from src/commands/init.js               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  init.js starts running:                                         │
│  1. require('../utils/logger') → loads logger.js                 │
│  2. logger.header('Jibun — Init') prints the title              │
│  3. process.cwd() returns /home/you/projects/my-app/             │
│  4. path.join(cwd, 'IDEA.md') → /home/you/projects/my-app/IDEA.md│
│  5. fs.existsSync(ideaPath) checks if the file exists            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  Does IDEA.md   │
                    │    exist?       │
                    └─────────────────┘
                           │
            ┌──────────────┴──────────────┐
            ▼                             ▼
        YES                              NO
         │                                │
         ▼                                ▼
┌─────────────────┐              ┌─────────────────┐
│ logger.success  │              │ logger.error    │
│ logger.info     │              │ logger.info     │
│ "Found IDEA.md" │              │ "IDEA.md not   │
│ "Parsing..."    │              │  found"         │
│                 │              │ logger.hint     │
│ (Next step will  │              │ "Try: echo ..." │
│  add Groq here) │              │ return;         │
└─────────────────┘              └─────────────────┘
```

---

## 7. Why `return` After the Error?

Look at this code:
```javascript
if (!fs.existsSync(ideaPath)) {
  logger.error('IDEA.md not found...');
  return;  // ← Why is this here?
}
```

Without `return`, the function would keep running after printing the error. It would try to read the file that doesn't exist and crash.

`return` means: *"Stop this function right here. Don't run anything below."*

---

## 8. What You Built vs What You Had Before

| Before (Step 1) | After (Step 2) |
|-----------------|----------------|
| Stub prints "not yet implemented" | Actually checks for `IDEA.md` |
| No colors, plain `console.log` | Professional colored output with icons |
| No file system interaction | Uses `fs` and `path` to inspect user's folder |
| Commands are isolated stubs | Commands share a reusable logger utility |

---

## Summary Table

| Concept | One-line explanation |
|---------|---------------------|
| `chalk` | Makes terminal text colorful using ANSI codes |
| `fs` | Node's built-in tool for reading/writing files |
| `fs.existsSync()` | Checks if a file exists (blocks until done) |
| `path.join()` | Safely combines folder paths (works on all OSes) |
| `process.cwd()` | The folder where the user ran the command |
| `__dirname` | The folder where the current script file lives |
| `module.exports` | Makes a value available to other files via `require()` |
| `return` | Stops the function immediately |
# Instruction 2
### Why ESM?

CommonJS (`require`) is the old Node default. ES Modules (`import`) is the modern JavaScript standard. In ESM:
- You use `import` / `export` instead of `require` / `module.exports`
- Relative file imports **must** include the `.js` extension
- `__dirname` doesn't exist — you build it from `import.meta.url`

---

### Step 1: Install dotenv

```bash
cd 3_Jibun
npm install dotenv
```

---

### Step 2: Enable ESM in package.json

Open `package.json` and add this field at the top level:

```json
"type": "module"
```

Your `package.json` should look like this:

```json
{
  "name": "jibun",
  "version": "0.1.0",
  "description": "A senior dev learning companion that turns ideas into hands-on build sessions.",
  "type": "module",
  "main": "bin/jibun.js",
  "bin": {
    "jibun": "./bin/jibun.js"
  },
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": ["cli", "learning", "groq", "mentor"],
  "author": "",
  "license": "MIT",
  "dependencies": {
    "commander": "^12.0.0",
    "chokidar": "^3.6.0",
    "groq-sdk": "^0.3.0",
    "conf": "^12.0.0",
    "handlebars": "^4.7.8",
    "chalk": "^4.1.2",
    "dotenv": "^16.4.0"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
```

---

### Step 3: Create `.env` in `3_Jibun/` root

```bash
cd 3_Jibun
touch .env
```

Open `.env` and paste:

```env
GROQ_API_KEY=gsk_your_actual_key_here
```

**Add `.env` to `.gitignore` so you never push your key to GitHub:**

```bash
echo ".env" >> .gitignore
```

---

### Step 4: Rewrite `bin/jibun.js`

Replace the entire file:

```javascript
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
```

**What changed here?**
- `require('commander')` → `import { Command } from 'commander'`
- `import.meta.url` gives us the URL of the current file (`file:///home/you/3_Jibun/bin/jibun.js`)
- `fileURLToPath()` converts that URL to a normal file path
- `dirname()` strips the filename, leaving `/home/you/3_Jibun/bin/`
- `join(__dirname, '../.env')` resolves to `/home/you/3_Jibun/.env`
- `dotenv.config({ path: ... })` loads that specific file into `process.env`
- All command imports now use `.js` extensions (ESM requirement)

---

### Step 5: Rewrite `src/utils/logger.js`

```javascript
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
```

---

### Step 6: Rewrite `src/core/planner.js`

```javascript
import Groq from 'groq-sdk';

const SYSTEM_PROMPT = `You are Jibun, a patient senior software engineer mentor. You generate a 24-hour hands-on build curriculum based on the user's project idea.

Rules:
1. Keep the tech stack to HTML, CSS, and vanilla JavaScript unless the user explicitly asks for something else.
2. Output ONLY a markdown file. No conversational text before or after.
3. Each step must follow this exact format:

### Step N: [Action Title]

**What?**  
One-line description of the task.

**Why?**  
Explain the architectural or conceptual reason.

**How?**  
- Create \`file/path.js\`
- Install: \`npm install package-name\` (if needed)
- Read: [exact documentation URL]

**Validation:**  
Jibun checks for: \`file/path.js\` exists && some condition.

4. Start with a brief overview paragraph.
5. Include a folder structure section using a code block.
6. Number steps starting from 1.
7. Make steps small and achievable (30-60 minutes each).
8. Do not write the actual code for the user — only instructions.`;

export async function generateInstructions(ideaContent) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not set. Add it to 3_Jibun/.env');
  }

  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const chatCompletion = await groq.chat.completions.create({
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: ideaContent }
    ],
    model: 'llama3-8b-8192',
    temperature: 0.7,
    max_tokens: 4096
  });

  const content = chatCompletion.choices[0]?.message?.content;
  if (!content) {
    throw new Error('Groq returned empty response.');
  }

  return content;
}
```

---

### Step 7: Rewrite `src/commands/init.js`

```javascript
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
```

---

### Step 8: Rewrite `src/commands/start.js`

```javascript
import logger from '../utils/logger.js';

export default async function start() {
  logger.header('Jibun — Watch Mode');
  logger.info('Starting file watcher...');
  logger.warn('Not fully implemented yet. Coming in the next step!');
}
```

---

### Step 9: Rewrite `src/commands/hint.js`

```javascript
import logger from '../utils/logger.js';

export default async function hint() {
  logger.header('Jibun — Hint');
  logger.hint('You need to run `jibun init` first to generate instructions.');
}
```

---

### Step 10: Test It

```bash
# Make sure you're in 3_Jibun
cd 3_Jibun

# Re-link in case anything changed (optional but safe)
npm link

# Create a test project folder
mkdir /tmp/test-jibun && cd /tmp/test-jibun

# Write an idea
echo "# Real-Time Whiteboard

I want to build a collaborative whiteboard where multiple users can draw in real-time using HTML5 Canvas. I know HTML/CSS/JS basics." > IDEA.md

# Run it
jibun init
```

---

### Summary of ESM Changes

| CommonJS (old) | ES Module (new) |
|----------------|-----------------|
| `"type": "module"` absent | `"type": "module"` in `package.json` |
| `const x = require('x')` | `import x from 'x.js'` |
| `module.exports = fn` | `export default fn` |
| `module.exports = { a }` | `export { a }` |
| `require('../utils/logger')` | `import logger from '../utils/logger.js'` |
| `__dirname` built-in | Built from `import.meta.url` + `fileURLToPath` |
| No `.js` extension needed | **Must** include `.js` on relative imports |

# Some errors faced but new Instructions couldnt be recorded!

# Rest
## `.env`
```env
# Groq API key for Jibun
# Get yours at: https://console.groq.com/keys
GROQ_API_KEY=your_groq_api_key_here
```

---

## `package.json` — **Use YOUR original**, not this one. Keep your working versions of chalk, chokidar, commander, dotenv, groq-sdk.

---

## `bin/jibun.js`
```js
#!/usr/bin/env node

import { Command } from 'commander';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';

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
```

---

## `src/commands/init.js`
```js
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
    logger.hint('Try: echo "# My Project\n\nI want to build a todo app." > IDEA.md');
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
```

---

## `src/commands/start.js`
```js
import fs from 'fs';
import path from 'path';
import logger from '../utils/logger.js';
import { parseAllSteps, validateAllSteps, getCurrentStepContent } from '../core/validator.js';
import { startWatcher } from '../core/watcher.js';
import { startInterventionTracker, markProgress, stopInterventionTracker, runIntervention } from '../core/intervention.js';

let currentState = null;
let allSteps = [];
let statePath = null;
let instructionPath = null;
let debounceTimer = null;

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

  startInterventionTracker(instructionPath, () => {
    const stepNum = currentState.currentStep + 1;
    const stepContent = getCurrentStepContent(instructionPath, stepNum);
    if (stepContent) {
      runIntervention(stepContent, stepNum);
    }
  });

  const watcher = startWatcher(process.cwd(), (event, filePath) => {
    const relPath = path.relative(process.cwd(), filePath);
    logger.info(`${event}: ${relPath}`);

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => runFullValidation(watcher), 300);
  });

  process.on('SIGINT', () => {
    logger.info('Stopping watcher...');
    stopInterventionTracker();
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

function runFullValidation(watcher) {
  const stepsToValidate = allSteps.filter(s => s.number <= currentState.currentStep + 1);
  const results = validateAllSteps(stepsToValidate, process.cwd());

  const regressions = results.filter(r => r.number <= currentState.currentStep && !r.passed);
  if (regressions.length > 0) {
    logger.error('REGRESSION DETECTED — previous step(s) are now incomplete:');
    for (const r of regressions) {
      logger.error(`  Step ${r.number}: ${r.reason}`);
    }
    logger.hint('Fix the missing files/folders before continuing.');
  }

  const currentResult = results.find(r => r.number === currentState.currentStep + 1);
  if (!currentResult) return;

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

    markProgress();

    if (currentState.currentStep >= allSteps.length) {
      logger.success('All steps completed! 🎉');
      stopInterventionTracker();
      watcher.close();
      return;
    }

    logger.info('Loading next step...');
    showCurrentStep();
  } else if (!currentResult.passed) {
    logger.warn(`Not yet complete: ${currentResult.reason}`);
  }
}
```

---

## `src/commands/hint.js`
```js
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
```

---

## `src/core/planner.js`
```js
import Groq from 'groq-sdk';

const SYSTEM_PROMPT = `You are Jibun, a patient senior software engineer mentor. You generate a hands-on build curriculum based on the user's project idea.

CRITICAL RULES:
1. Tech stack is HTML, CSS, and vanilla JavaScript ONLY. Do NOT suggest React, Vue, TypeScript, Tailwind, or any build tools unless the user explicitly demands them in their IDEA.md.
2. Output ONLY a markdown file. No conversational text before or after. No markdown code fences around the entire output.
3. The curriculum should be completable in roughly 6-12 steps (a realistic 24-hour build, not a 2-week course).
4. Each step must be achievable in 30-90 minutes by someone with basic HTML/CSS/JS knowledge.
5. Do NOT write actual code inside the instructions. Only describe WHAT to create, WHY it matters, and HOW to approach it.

EXACT FORMAT for every step:

### Step N: [Action Title — max 5 words]

**What?**  
One clear sentence describing the task.

**Why?**  
2-3 sentences explaining the architectural or conceptual reason. Connect it to the bigger picture. Example: "We are separating state from UI so that when data changes, only the affected parts re-render. This pattern scales to any app size."

**How?**  
- Create \`folder/file.js\` — describe what this file should do in one line.
- Install: \`npm install package-name\` (only if absolutely necessary; prefer native APIs).
- Read: [exact MDN or Node.js docs URL that teaches the core concept used in this step].

**Validation:**  
Jibun checks for: \`exact/relative/path.js\` exists && [specific measurable condition].

VALIDATION RULES:
- Always use FULL relative paths from project root: \`src/utils/helpers.js\`, NOT \`helpers.js\`.
- If a step creates a folder, validate the folder exists: \`src/components/\`.
- Validation must be binary and checkable by a script (file exists, folder exists, text found in file).
- Do NOT write vague validations like "code works correctly". Write "\`src/app.js\` exists && contains 'addEventListener'".

STRUCTURE:
- Start with a 2-3 sentence overview of the project.
- Include a folder structure code block showing the final file tree.
- List the tech stack (should be: HTML, CSS, vanilla JS).
- Number steps 1 to N. No skipping numbers.
- End with a "Next Steps" section suggesting 2-3 ways to extend the project after completion.

TONE:
- Encouraging but rigorous. No hand-holding. Make the learner think.
- Explain trade-offs. "You COULD use innerHTML here, but document.createElement is safer because..."
- Never say "just" or "simply".`;

const HINT_SYSTEM_PROMPT = `You are Jibun, a patient senior software engineer mentor. A learner is stuck on a step and needs guidance.

You will receive the full content of the current step. Your job is to help them WITHOUT giving them the answer.

Respond ONLY with a JSON object in this exact shape:

{
  "hint": "A nudge in the right direction. Explain the concept, suggest an approach, or point out what they might be missing. Be encouraging but rigorous. 2-4 sentences max.",
  "docs": [
    "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch",
    "https://nodejs.org/api/fs.html#fsreadfilesyncpath-options"
  ],
  "question": "A conceptual question to make them think about the problem differently."
}

Rules for the hint:
- NEVER write code for them. No copy-paste solutions.
- Explain the WHY, not just the WHAT.
- If they are missing a file, ask them to think about what that file should contain based on the step's purpose.
- If they are missing a concept, explain the concept in plain English first.
- Always include exactly 2 specific documentation URLs. Prefer MDN, Node.js docs, or Can I Use. Never say "google it".
- The question should be open-ended and force them to reason about the architecture.`;

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 2000;

function getGroqClient() {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not set. Add it to 3_Jibun/.env');
  }
  return new Groq({ apiKey: process.env.GROQ_API_KEY });
}

async function callGroqWithRetry(makeRequest, attempt = 1) {
  try {
    return await makeRequest();
  } catch (err) {
    const status = err.status || err.response?.status;
    const isRetryable = status === 429 || status >= 500 || err.code === 'ECONNRESET' || err.code === 'ETIMEDOUT';

    if (!isRetryable || attempt > MAX_RETRIES) {
      throw err;
    }

    const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1);
    console.log(`  Groq request failed (attempt ${attempt}/${MAX_RETRIES}). Retrying in ${delay / 1000}s...`);
    await new Promise(r => setTimeout(r, delay));
    return callGroqWithRetry(makeRequest, attempt + 1);
  }
}

export async function generateInstructions(ideaContent) {
  const groq = getGroqClient();

  const chatCompletion = await callGroqWithRetry(() =>
    groq.chat.completions.create({
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: ideaContent }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 4096
    })
  );

  const content = chatCompletion.choices[0]?.message?.content;
  if (!content) {
    throw new Error('Groq returned empty response.');
  }

  return content;
}

export async function getHintFromGroq(stepContent) {
  const groq = getGroqClient();

  const chatCompletion = await callGroqWithRetry(() =>
    groq.chat.completions.create({
      messages: [
        { role: 'system', content: HINT_SYSTEM_PROMPT },
        { role: 'user', content: stepContent }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.8,
      max_tokens: 1024,
      response_format: { type: 'json_object' }
    })
  );

  const raw = chatCompletion.choices[0]?.message?.content;
  if (!raw) {
    throw new Error('Groq returned empty hint response.');
  }

  try {
    const parsed = JSON.parse(raw);
    return {
      hint: parsed.hint || 'Keep going — you are closer than you think.',
      docs: Array.isArray(parsed.docs) ? parsed.docs : [],
      question: parsed.question || 'What is the purpose of this step in the overall architecture?'
    };
  } catch (err) {
    return {
      hint: raw,
      docs: [],
      question: 'What part of this step feels unclear to you?'
    };
  }
}
```

---

## `src/core/intervention.js`
```js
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
```

---

## `src/utils/docsResolver.js`
```js
// Maps common concepts to specific documentation URLs.
// Used as a fast local fallback before (or alongside) asking Groq.

const DOCS_MAP = {
  'fetch': 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch',
  'document.createElement': 'https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement',
  'addEventListener': 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener',
  'localStorage': 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage',
  'sessionStorage': 'https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage',
  'querySelector': 'https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelector',
  'querySelectorAll': 'https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelectorAll',
  'innerHTML': 'https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML',
  'textContent': 'https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent',
  'classList': 'https://developer.mozilla.org/en-US/docs/Web/API/Element/classList',
  'setAttribute': 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setAttribute',
  'getAttribute': 'https://developer.mozilla.org/en-US/docs/Web/API/Element/getAttribute',
  'createElement': 'https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement',
  'appendChild': 'https://developer.mozilla.org/en-US/docs/Web/API/Node/appendChild',
  'removeChild': 'https://developer.mozilla.org/en-US/docs/Web/API/Node/removeChild',
  'Event': 'https://developer.mozilla.org/en-US/docs/Web/API/Event',
  'CustomEvent': 'https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent',
  'WebSocket': 'https://developer.mozilla.org/en-US/docs/Web/API/WebSocket',
  'Canvas': 'https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API',
  'getContext': 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/getContext',
  'requestAnimationFrame': 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame',
  'setInterval': 'https://developer.mozilla.org/en-US/docs/Web/API/setInterval',
  'setTimeout': 'https://developer.mozilla.org/en-US/docs/Web/API/setTimeout',
  'clearInterval': 'https://developer.mozilla.org/en-US/docs/Web/API/clearInterval',
  'clearTimeout': 'https://developer.mozilla.org/en-US/docs/Web/API/clearTimeout',
  'FormData': 'https://developer.mozilla.org/en-US/docs/Web/API/FormData',
  'FileReader': 'https://developer.mozilla.org/en-US/docs/Web/API/FileReader',
  'Blob': 'https://developer.mozilla.org/en-US/docs/Web/API/Blob',
  'URL.createObjectURL': 'https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static',
  'history.pushState': 'https://developer.mozilla.org/en-US/docs/Web/API/History/pushState',
  'navigator.geolocation': 'https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API',
  'IntersectionObserver': 'https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver',
  'MutationObserver': 'https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver',
  'ResizeObserver': 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver',
  'JSON.parse': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse',
  'JSON.stringify': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify',
  'Promise': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise',
  'async/await': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function',
  'try/catch': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch',
  'Array.map': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map',
  'Array.filter': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter',
  'Array.reduce': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce',
  'Array.forEach': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach',
  'Array.find': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find',
  'Array.includes': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes',
  'Object.keys': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys',
  'Object.values': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/values',
  'Object.entries': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries',
  'Object.assign': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign',
  'Spread syntax': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax',
  'Destructuring': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment',
  'Template literals': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals',
  'Arrow functions': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions',
  'Modules': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules',
  'import/export': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import',
  'Flexbox': 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout/Basic_concepts_of_flexbox',
  'Grid': 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Basic_concepts_of_grid_layout',
  'Media queries': 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries',
  'CSS variables': 'https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties',
  'CSS transitions': 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions/Using_CSS_transitions',
  'CSS animations': 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_animations/Using_CSS_animations',
  'position': 'https://developer.mozilla.org/en-US/docs/Web/CSS/position',
  'z-index': 'https://developer.mozilla.org/en-US/docs/Web/CSS/z-index',
  'box-sizing': 'https://developer.mozilla.org/en-US/docs/Web/CSS/box-sizing',
  'display': 'https://developer.mozilla.org/en-US/docs/Web/CSS/display',
  'overflow': 'https://developer.mozilla.org/en-US/docs/Web/CSS/overflow',
  'fs.readFileSync': 'https://nodejs.org/api/fs.html#fsreadfilesyncpath-options',
  'fs.writeFileSync': 'https://nodejs.org/api/fs.html#fswritefilesyncdata-options',
  'fs.existsSync': 'https://nodejs.org/api/fs.html#fsexistssyncpath',
  'fs.mkdirSync': 'https://nodejs.org/api/fs.html#fsmkdirsyncpath-options',
  'fs.readdirSync': 'https://nodejs.org/api/fs.html#fsreaddirsyncpath-options',
  'fs.statSync': 'https://nodejs.org/api/fs.html#fsstatsyncpath-options',
  'fs.watch': 'https://nodejs.org/api/fs.html#fswatchfilename-options-listener',
  'path.join': 'https://nodejs.org/api/path.html#pathjoinpaths',
  'path.resolve': 'https://nodejs.org/api/path.html#pathresolvepaths',
  'path.basename': 'https://nodejs.org/api/path.html#pathbasenamepath-suffix',
  'path.dirname': 'https://nodejs.org/api/path.html#pathdirnamepath',
  'path.extname': 'https://nodejs.org/api/path.html#pathextnamepath',
  'process.env': 'https://nodejs.org/api/process.html#processenv',
  'process.cwd': 'https://nodejs.org/api/process.html#processcwd',
  'Buffer': 'https://nodejs.org/api/buffer.html',
  'EventEmitter': 'https://nodejs.org/api/events.html#class-eventemitter',
  'http.createServer': 'https://nodejs.org/api/http.html#httpcreateserveroptions-requestlistener',
  'crypto': 'https://nodejs.org/api/crypto.html',
  'npm install': 'https://docs.npmjs.com/cli/v10/commands/npm-install',
  'package.json': 'https://docs.npmjs.com/cli/v10/configuring-npm/package-json',
  'npm scripts': 'https://docs.npmjs.com/cli/v10/using-npm/scripts',
  '.env': 'https://www.npmjs.com/package/dotenv',
  'dotenv': 'https://www.npmjs.com/package/dotenv',
  'chokidar': 'https://github.com/paulmillr/chokidar#readme',
  'commander': 'https://github.com/tj/commander.js#readme',
  'handlebars': 'https://handlebarsjs.com/guide/',
  'script type=module': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules',
  'defer': 'https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/defer',
  'async': 'https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/async',
  'data attributes': 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Solve_HTML_problems/Use_data_attributes',
  'semantic HTML': 'https://developer.mozilla.org/en-US/docs/Glossary/Semantics',
  'meta viewport': 'https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag',
  'console.log': 'https://developer.mozilla.org/en-US/docs/Web/API/console/log_static',
  'debugger': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/debugger',
  'JSON': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON',
  'RegExp': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp',
  'Date': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date',
  'Map': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map',
  'Set': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set',
  'WeakMap': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap',
  'WeakSet': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet',
};

export function resolveDocs(concept) {
  const lower = concept.toLowerCase();
  const results = [];

  for (const [key, url] of Object.entries(DOCS_MAP)) {
    if (key.toLowerCase() === lower) {
      results.push(url);
      if (results.length >= 2) break;
    }
  }

  if (results.length < 2) {
    for (const [key, url] of Object.entries(DOCS_MAP)) {
      if (key.toLowerCase().includes(lower) || lower.includes(key.toLowerCase())) {
        if (!results.includes(url)) {
          results.push(url);
          if (results.length >= 2) break;
        }
      }
    }
  }

  return results;
}

export function extractConcepts(stepContent) {
  const concepts = [];
  const codeBlocks = stepContent.match(/`([^`]+)`/g) || [];

  for (const block of codeBlocks) {
    const clean = block.replace(/`/g, '').trim();
    if (clean.includes('/') && !clean.includes('.')) continue;
    if (clean.startsWith('npm ')) continue;
    if (clean.length < 3) continue;
    if (clean.includes(' ')) continue;
    concepts.push(clean);
  }

  const knownKeywords = [
    'fetch', 'localStorage', 'Promise', 'async', 'await',
    'Flexbox', 'Grid', 'Canvas', 'WebSocket', 'EventEmitter',
    'fs.readFileSync', 'fs.writeFileSync', 'path.join',
    'JSON.parse', 'JSON.stringify', 'Array.map', 'Array.filter'
  ];

  for (const kw of knownKeywords) {
    if (stepContent.includes(kw) && !concepts.includes(kw)) {
      concepts.push(kw);
    }
  }

  return concepts.slice(0, 5);
}
```

---

## `src/utils/logger.js`
```js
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
```

---

## `templates/instruction.md.hbs`
```hbs
# {{projectTitle}}

{{overview}}

## Folder Structure


{{folderStructure}}


## Tech Stack

{{#each techStack}}
- {{this}}
{{/each}}

## Build Roadmap

{{#each steps}}
### Step {{number}}: {{title}}

**What?**  
{{what}}

**Why?**  
{{why}}

**How?**  
{{#each how}}
- {{this}}
{{/each}}

**Validation:**  
Jibun checks for: {{validation}}

---

{{/each}}

## Notes

- Do not skip steps. Each one builds on the last.
- If you delete a file from a completed step, Jibun will warn you about the regression.
- Run `jibun hint` anytime you are stuck.
```
