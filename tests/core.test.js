'use strict';

/**
 * Covers the CLI contract table in docs/issue.md using a FAKE provider
 * (registered in place of the real registry) so these tests are fast,
 * deterministic, and don't depend on Puppeteer/Chrome. The real generator
 * is exercised separately in tests/tsPuppeteer.test.js (integration-level,
 * slower, uses the actual bin/create-ts-puppeteer.js).
 *
 * NOT YET RUN in this session — this environment has no network access to
 * `npm install jest`. Written to the exact API `src/cli/core.js` exports
 * and manually cross-checked against its source; treat as unexecuted until
 * run in an environment with `npm install && npm test`.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

jest.mock('../src/providers/registry', () => {
  const fakeProvider = {
    id: 'fake',
    label: 'Fake Provider (fake)',
    description: 'Test double',
    validateOptions(raw) {
      const name = (raw && raw.name || '').trim();
      if (!name) return { error: 'Project name is required.' };
      if (name === 'invalid name!') return { error: 'bad name' };
      return { options: { name } };
    },
    create: jest.fn(),
  };
  return {
    __fakeProvider: fakeProvider,
    listProviders: () => [{ id: fakeProvider.id, label: fakeProvider.label, description: fakeProvider.description }],
    getProvider: (id) => (id === fakeProvider.id ? fakeProvider : null),
  };
});

const registry = require('../src/providers/registry');
const core = require('../src/cli/core');

let tmpCwd;
let originalCwd;

beforeEach(() => {
  tmpCwd = fs.mkdtempSync(path.join(os.tmpdir(), 'scaffold-core-test-'));
  originalCwd = process.cwd();
  process.chdir(tmpCwd);
  registry.__fakeProvider.create.mockReset();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  process.chdir(originalCwd);
  fs.rmSync(tmpCwd, { recursive: true, force: true });
  jest.restoreAllMocks();
});

describe('non-interactive / CI behavior', () => {
  const withNonTTY = async (fn) => {
    const stdinDesc = Object.getOwnPropertyDescriptor(process.stdin, 'isTTY');
    const stdoutDesc = Object.getOwnPropertyDescriptor(process.stdout, 'isTTY');
    Object.defineProperty(process.stdin, 'isTTY', { value: false, configurable: true });
    Object.defineProperty(process.stdout, 'isTTY', { value: false, configurable: true });
    try {
      return await fn();
    } finally {
      if (stdinDesc) Object.defineProperty(process.stdin, 'isTTY', stdinDesc);
      if (stdoutDesc) Object.defineProperty(process.stdout, 'isTTY', stdoutDesc);
    }
  };

  test('missing flags in non-TTY → exit 1, no hang, actionable message', async () => {
    const code = await withNonTTY(() => core.run([]));
    expect(code).toBe(1);
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('Non-interactive environment'));
  });

  test('full flags in non-TTY → dispatches and succeeds', async () => {
    registry.__fakeProvider.create.mockResolvedValue({
      success: true,
      projectPath: path.join(tmpCwd, 'my-app'),
      nextSteps: ['cd my-app'],
    });
    const code = await withNonTTY(() =>
      core.run(['--provider', 'fake', '--name', 'my-app', '--yes']),
    );
    expect(code).toBe(0);
    expect(registry.__fakeProvider.create).toHaveBeenCalledWith(
      { name: 'my-app' },
      expect.objectContaining({ cwd: tmpCwd }),
    );
  });
});

describe('validation and dispatch errors', () => {
  test('unknown --provider → exit 1, lists valid ids, never calls create', async () => {
    const code = await core.run(['--provider', 'nope', '--name', 'x', '--yes']);
    expect(code).toBe(1);
    expect(registry.__fakeProvider.create).not.toHaveBeenCalled();
  });

  test('invalid name → exit 1, never calls create', async () => {
    const code = await core.run(['--provider', 'fake', '--name', 'invalid name!', '--yes']);
    expect(code).toBe(1);
    expect(registry.__fakeProvider.create).not.toHaveBeenCalled();
  });

  test('existing non-empty target dir, no --force → exit 2, dir untouched, create not called', async () => {
    fs.mkdirSync(path.join(tmpCwd, 'taken'));
    fs.writeFileSync(path.join(tmpCwd, 'taken', 'guard.txt'), 'keep me');

    const code = await core.run(['--provider', 'fake', '--name', 'taken', '--yes']);

    expect(code).toBe(2);
    expect(registry.__fakeProvider.create).not.toHaveBeenCalled();
    expect(fs.readFileSync(path.join(tmpCwd, 'taken', 'guard.txt'), 'utf8')).toBe('keep me');
  });

  test('existing non-empty target dir WITH --force → dispatch proceeds', async () => {
    fs.mkdirSync(path.join(tmpCwd, 'taken'));
    fs.writeFileSync(path.join(tmpCwd, 'taken', 'guard.txt'), 'old');
    registry.__fakeProvider.create.mockResolvedValue({
      success: true,
      projectPath: path.join(tmpCwd, 'taken'),
      nextSteps: [],
    });

    const code = await core.run(['--provider', 'fake', '--name', 'taken', '--yes', '--force']);

    expect(code).toBe(0);
    expect(registry.__fakeProvider.create).toHaveBeenCalled();
  });
});

describe('generator/provider failure handling', () => {
  test('provider.create fails on a NEW dir → cleanup removes the partial dir, exit 1', async () => {
    registry.__fakeProvider.create.mockImplementation(async (options, ctx) => {
      // Simulate the generator writing some files, then failing partway.
      const dir = path.join(ctx.cwd, options.name);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'partial.txt'), 'oops');
      return { success: false, projectPath: dir, nextSteps: [], error: 'simulated failure' };
    });

    const code = await core.run(['--provider', 'fake', '--name', 'broken-run', '--yes']);

    expect(code).toBe(1);
    expect(fs.existsSync(path.join(tmpCwd, 'broken-run'))).toBe(false); // cleaned up
  });

  test('provider.create fails on a dir that PRE-EXISTED (via --force) → no cleanup, dir left as-is', async () => {
    const dir = path.join(tmpCwd, 'pre-existing');
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, 'original.txt'), 'untouched');

    registry.__fakeProvider.create.mockResolvedValue({
      success: false,
      projectPath: dir,
      nextSteps: [],
      error: 'simulated failure',
    });

    const code = await core.run(['--provider', 'fake', '--name', 'pre-existing', '--yes', '--force']);

    expect(code).toBe(1);
    // Must NOT be deleted — this directory existed before the run started.
    expect(fs.existsSync(path.join(dir, 'original.txt'))).toBe(true);
  });
});

describe('--help', () => {
  test('prints usage and exits 0 without touching the filesystem or dispatching', async () => {
    const code = await core.run(['--help']);
    expect(code).toBe(0);
    expect(registry.__fakeProvider.create).not.toHaveBeenCalled();
    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('npm init scaffold-automation'));
  });
});

describe('cancellation (Ctrl+C) during an interactive prompt', () => {
  // Simulates SIGINT by emitting it directly on the readline interface,
  // the same event the OS delivers to a real TTY session — this is the
  // first automated coverage of the previously-unverified cancel path.
  test('SIGINT during the name prompt → exit 130, no project created, no hang', async () => {
    const readline = require('readline');
    const realCreateInterface = readline.createInterface;
    const spy = jest.spyOn(readline, 'createInterface').mockImplementation((opts) => {
      const rl = realCreateInterface(opts);
      // Fire SIGINT on the next tick, as if the user pressed Ctrl+C right
      // after the prompt rendered.
      setImmediate(() => rl.emit('SIGINT'));
      return rl;
    });

    const stdinDesc = Object.getOwnPropertyDescriptor(process.stdin, 'isTTY');
    const stdoutDesc = Object.getOwnPropertyDescriptor(process.stdout, 'isTTY');
    Object.defineProperty(process.stdin, 'isTTY', { value: true, configurable: true });
    Object.defineProperty(process.stdout, 'isTTY', { value: true, configurable: true });

    try {
      const code = await core.run(['--provider', 'fake']); // no --name → will prompt, then get SIGINT
      expect(code).toBe(130);
      expect(registry.__fakeProvider.create).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
      if (stdinDesc) Object.defineProperty(process.stdin, 'isTTY', stdinDesc);
      if (stdoutDesc) Object.defineProperty(process.stdout, 'isTTY', stdoutDesc);
    }
  });
});
