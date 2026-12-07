'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

const app = require('../app.js');

test('updateThreats reports an active update', () => {
  const update = app.updateThreats();
  assert.equal(update.status, 'active');
  assert.equal(update.message, 'Updating live threats...');
});

test('run includes the monitoring status and the threat update', () => {
  const result = app.run();
  assert.equal(result.statusLine, 'AI Security Dashboard 2026 - Live monitoring active');
  assert.equal(result.update.status, 'active');
});

test('the command line prints the status, then the threat update', () => {
  const script = path.join(__dirname, '..', 'app.js');
  const result = spawnSync(process.execPath, [script], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(
    result.stdout,
    'AI Security Dashboard 2026 - Live monitoring active\nUpdating live threats...\n',
  );
});
