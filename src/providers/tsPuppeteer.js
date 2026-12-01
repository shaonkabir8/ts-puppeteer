'use strict';

const path = require('path');
const { spawnSync } = require('child_process');

/**
 * Adapter for the existing, unmodified ts-puppeteer generator.
 *
 * Verified from the live repo (package.json, read this session):
 *   "bin": { "create-ts-puppeteer": "bin/create-ts-puppeteer.js" }
 *   "scripts": { "scaffold": "node bin/create-ts-puppeteer.js" }
 * There is no evidence of a programmatic/exported API for the generator,
 * so this adapter shells out to the existing bin script exactly the way
 * `npm run scaffold` already does — it does not reimplement or modify
 * generator behavior.
 *
 * Verified 2026-12-01 against the real bin/create-ts-puppeteer.js
 * (supplied as scaffold-automation-master.zip):
 *   - projectName is a single positional arg: process.argv[2]
 *   - '--help'/'-h' as that arg prints usage and exits 0
 *   - missing name prints usage and exits 1
 *   - invalid name exits 1 with the regex below
 *   - existing non-empty target dir exits 1
 * This regex is copied verbatim from the generator so Core's
 * pre-validation can never reject a name the generator would accept,
 * or vice versa.
 */

const EXISTING_BIN = path.join(__dirname, '..', '..', 'bin', 'create-ts-puppeteer.js');

// Copied verbatim from bin/create-ts-puppeteer.js (verified).
const VALID_NAME = /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;

function validateOptions(raw) {
  const name = (raw && raw.name || '').trim();
  if (!name) {
    return { error: 'Project name is required.' };
  }
  if (!VALID_NAME.test(name)) {
    return {
      error: `"${name}" is not a valid project name. Use lowercase letters, digits and dashes (optionally "@scope/name").`,
    };
  }
  return { options: { name } };
}

// Verified: the generator takes a single positional project-name argument.
function buildArgs(options) {
  return [options.name];
}

async function create(options, ctx) {
  const args = buildArgs(options);
  const result = spawnSync(process.execPath, [EXISTING_BIN, ...args], {
    cwd: ctx.cwd,
    stdio: 'inherit',
  });

  if (result.status !== 0) {
    return {
      success: false,
      projectPath: path.join(ctx.cwd, options.name),
      nextSteps: [],
      error: `ts-puppeteer generator exited with code ${result.status}`,
    };
  }

  // bin/create-ts-puppeteer.js already prints its own "✅ Created ..." +
  // "Next steps:" block (verified in its source), and stdio is inherited
  // above, so that output is already on the user's screen. Returning
  // nextSteps: [] here tells Core not to print a second, duplicate banner.
  return {
    success: true,
    projectPath: path.join(ctx.cwd, options.name),
    nextSteps: [],
  };
}

module.exports = {
  id: 'ts-puppeteer',
  label: 'Puppeteer Scaffold (ts-puppeteer)',
  description: 'Puppeteer + TypeScript + Jest project generator with secure browser defaults.',
  validateOptions,
  create,
};
