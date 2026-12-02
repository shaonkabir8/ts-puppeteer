'use strict';

/**
 * Integration-level coverage: exercises the REAL bin/create-ts-puppeteer.js
 * through src/providers/tsPuppeteer.js — no mocking of the generator itself.
 * Slower and Chrome/Puppeteer-dependent in the generated project's own
 * tests (not run here), but this file only runs the *generator*, which has
 * no browser dependency.
 *
 * NOT YET RUN in this session — no `jest` available without network
 * access to npm. These are the same 7 scenarios manually dry-run via bash
 * earlier in this conversation; see docs/issue.md "Verification already
 * performed". Written to be a direct, automated replacement for that
 * manual pass.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const tsPuppeteer = require('../src/providers/tsPuppeteer');

let tmpCwd;

beforeEach(() => {
  tmpCwd = fs.mkdtempSync(path.join(os.tmpdir(), 'ts-puppeteer-integration-'));
});

afterEach(() => {
  fs.rmSync(tmpCwd, { recursive: true, force: true });
});

function ctx() {
  return { cwd: tmpCwd, logger: { log: () => {}, error: () => {} } };
}

describe('validateOptions — matches the real generator\'s VALID_NAME regex', () => {
  test('rejects empty name', () => {
    const result = tsPuppeteer.validateOptions({ name: '' });
    expect(result.error).toBeDefined();
  });

  test('rejects a name the generator itself would reject', () => {
    const result = tsPuppeteer.validateOptions({ name: 'Not A Valid Name!' });
    expect(result.error).toBeDefined();
  });

  test('accepts a plain lowercase name', () => {
    const result = tsPuppeteer.validateOptions({ name: 'my-automation' });
    expect(result.options).toEqual({ name: 'my-automation' });
  });

  test('accepts a scoped name (@scope/name)', () => {
    const result = tsPuppeteer.validateOptions({ name: '@acme/bot' });
    expect(result.options).toEqual({ name: '@acme/bot' });
  });
});

describe('create() against the real bin/create-ts-puppeteer.js', () => {
  test('generates a real project: files exist, package.json and README patched', async () => {
    const { options } = tsPuppeteer.validateOptions({ name: 'my-automation' });

    const result = await tsPuppeteer.create(options, ctx());

    expect(result.success).toBe(true);
    // patch 5 (fix-banner) intentionally changed tsPuppeteer provider to
    // return nextSteps:[] because the generator already prints its own
    // "Next steps:" block via inherited stdio. Asserting [] is the correct
    // contract — a future provider that does NOT print its own banner would
    // return a populated array and Core would print it.
    expect(result.nextSteps).toEqual([]);

    const projectDir = path.join(tmpCwd, 'my-automation');
    expect(fs.existsSync(path.join(projectDir, 'package.json'))).toBe(true);
    expect(fs.existsSync(path.join(projectDir, 'README.md'))).toBe(true);
    expect(fs.existsSync(path.join(projectDir, 'lib', 'browserConfig.ts'))).toBe(true);
    expect(fs.existsSync(path.join(projectDir, 'tsconfig.json'))).toBe(true);

    const pkg = JSON.parse(fs.readFileSync(path.join(projectDir, 'package.json'), 'utf8'));
    expect(pkg.name).toBe('my-automation'); // generator patches this in-place

    const readme = fs.readFileSync(path.join(projectDir, 'README.md'), 'utf8');
    expect(readme).toMatch(/^# my-automation/m); // generator patches the PROJECT_NAME title
  });

  test('scoped name creates a nested directory via the real generator', async () => {
    const { options } = tsPuppeteer.validateOptions({ name: '@acme/bot' });
    const result = await tsPuppeteer.create(options, ctx());

    expect(result.success).toBe(true);
    expect(fs.existsSync(path.join(tmpCwd, '@acme', 'bot', 'package.json'))).toBe(true);
  });

  test('re-running into the same non-empty dir fails (generator\'s own overwrite guard)', async () => {
    const { options } = tsPuppeteer.validateOptions({ name: 'dup-project' });
    const first = await tsPuppeteer.create(options, ctx());
    expect(first.success).toBe(true);

    const second = await tsPuppeteer.create(options, ctx());
    expect(second.success).toBe(false);
    expect(second.error).toContain('exited with code');
  });
});
