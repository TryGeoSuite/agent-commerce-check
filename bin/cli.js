#!/usr/bin/env node
import { main } from '../src/cli.js';

// exitCode, not exit(): a piped stdout must drain before the process ends.
main(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code;
  },
  (e) => {
    console.error(`error: ${e && e.message ? e.message : e}`);
    process.exitCode = 1;
  },
);
