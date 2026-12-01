'use strict';

const fs = require('fs');
const path = require('path');
const { listProviders, getProvider } = require('../providers/registry');

function parseFlags(argv) {
  const flags = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--provider') flags.provider = argv[++i];
    else if (a === '--name') flags.name = argv[++i];
    else if (a === '--yes' || a === '-y') flags.yes = true;
    else if (a === '--force') flags.force = true;
    else if (a === '--help' || a === '-h') flags.help = true;
    else flags._.push(a);
  }
  if (!flags.name && flags._.length) flags.name = flags._[0];
  return flags;
}

function printHelp() {
  const providers = listProviders();
  console.log('Usage: npm init scaffold-automation [project-name] [options]\n');
  console.log('Options:');
  console.log('  --provider <id>   Select a scaffold provider non-interactively');
  console.log('  --name <name>     Project name');
  console.log('  --yes, -y         Skip confirmation prompts (required for non-TTY)');
  console.log('  --force           Overwrite an existing, non-empty target directory');
  console.log('  --help, -h        Show this help\n');
  console.log('Available providers:');
  for (const p of providers) console.log(`  ${p.id.padEnd(16)} ${p.label}`);
}

function directoryConflict(targetDir) {
  if (!fs.existsSync(targetDir)) return false;
  const entries = fs.readdirSync(targetDir);
  return entries.length > 0;
}

// Sentinel used by prompts to signal a Ctrl+C cancel without throwing, so
// run() can distinguish "cancelled" from "answered empty string".
const CANCELLED = Symbol('cancelled');

// Attaches a SIGINT handler for the lifetime of a single readline prompt.
// Resolves CANCELLED the moment Ctrl+C is pressed, instead of leaving the
// process to Node's default SIGINT behavior (which doesn't let us report a
// clean exit code or avoid half-written output).
function withCancelableReadline(onReady) {
  const readline = require('readline');
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      rl.removeListener('SIGINT', onSigint);
      rl.close();
      resolve(value);
    };
    const onSigint = () => finish(CANCELLED);

    rl.on('SIGINT', onSigint);
    onReady(rl, finish);
  });
}

async function promptSelector(providers) {
  // Minimal, dependency-free TTY prompt. A real implementation should use
  // an existing prompt library already in the repo's devDependencies if
  // one is found during Phase 0 follow-up; none was confirmed this session.
  return withCancelableReadline((rl, finish) => {
    console.log('? Select a scaffold:');
    providers.forEach((p, i) => console.log(`  ${i === 0 ? '❯' : ' '} ${p.label}`));
    // Single-provider launch: no real choice to make yet, but the prompt
    // shape must already look like a selector per the brief's UX mock.
    // Still cancelable: give the event loop a tick so a Ctrl+C sent
    // immediately after the prompt renders is still caught.
    setImmediate(() => finish(providers[0].id));
  });
}

async function promptName() {
  return withCancelableReadline((rl, finish) => {
    rl.question('? Project name: ', (answer) => finish(answer.trim()));
  });
}

function reportCancelled() {
  console.error('\nCancelled.');
  return 130;
}

// Best-effort cleanup for a directory this run created, when the provider
// then fails partway through. Only removes a target that did NOT exist
// before this run started — never touches a pre-existing directory, even
// one that was empty, so a user's own directory is never deleted.
function cleanupIfOwnedByThisRun(targetDir, existedBefore) {
  if (existedBefore) return;
  try {
    if (fs.existsSync(targetDir)) {
      fs.rmSync(targetDir, { recursive: true, force: true });
    }
  } catch (cleanupErr) {
    console.error(`(cleanup warning: could not remove "${targetDir}": ${cleanupErr.message})`);
  }
}

async function run(argv) {
  const flags = parseFlags(argv);
  const providers = listProviders();

  if (flags.help) {
    printHelp();
    return 0;
  }

  const isTTY = process.stdin.isTTY && process.stdout.isTTY;
  const nonInteractive = !isTTY || process.env.CI === 'true';

  let providerId = flags.provider;
  let name = flags.name;

  if (nonInteractive) {
    if (!providerId || !name || !flags.yes) {
      console.error('Non-interactive environment detected (no TTY or CI=true).');
      console.error('Re-run with: --provider <id> --name <project-name> --yes');
      console.error('Available providers:');
      providers.forEach((p) => console.error(`  ${p.id}`));
      return 1;
    }
  } else {
    if (!providerId) {
      providerId = await promptSelector(providers);
      if (providerId === CANCELLED) return reportCancelled();
    }
    if (!name) {
      name = await promptName();
      if (name === CANCELLED) return reportCancelled();
    }
  }

  const provider = getProvider(providerId);
  if (!provider) {
    console.error(`Unknown provider "${providerId}". Available: ${providers.map((p) => p.id).join(', ')}`);
    return 1;
  }

  const validation = provider.validateOptions({ name });
  if (validation.error) {
    console.error(`Invalid input: ${validation.error}`);
    return 1;
  }

  const cwd = process.cwd();
  const targetDir = path.join(cwd, validation.options.name);
  if (directoryConflict(targetDir) && !flags.force) {
    console.error(`Directory "${validation.options.name}" already exists and is not empty.`);
    console.error('Re-run with --force to overwrite, or choose a different name.');
    return 2;
  }

  const existedBefore = fs.existsSync(targetDir);

  console.log(`Using ${provider.label}:\n`);
  const result = await provider.create(validation.options, { cwd, logger: console });

  if (!result.success) {
    console.error(`\n✖ Project creation failed: ${result.error || 'unknown error'}`);
    cleanupIfOwnedByThisRun(targetDir, existedBefore);
    return 1;
  }

  // A provider's create() may already have printed its own completion
  // banner and next steps (e.g. via inherited subprocess stdio). Only
  // print Core's own banner when the provider didn't, so the user never
  // sees two "done" messages for one run.
  if (result.nextSteps.length > 0) {
    console.log('\n✔ Project created successfully.\n');
    console.log('Next steps:');
    result.nextSteps.forEach((s) => console.log(`  ${s}`));
  }
  return 0;
}

module.exports = { run, parseFlags, directoryConflict, CANCELLED };
