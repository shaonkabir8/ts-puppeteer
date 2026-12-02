#!/usr/bin/env node
'use strict';

const { run } = require('../src/cli/core');

run(process.argv.slice(2)).then((code) => {
  process.exitCode = code;
}).catch((err) => {
  console.error('scaffold-automation: unexpected error');
  console.error(err && err.stack ? err.stack : err);
  process.exitCode = 1;
});
