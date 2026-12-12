'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

const app = require('../app.js');
const status = require('../status.json');

test('the phone page reads the same status the program prints', () => {
  assert.deepEqual(app.run(), {
    statusLine: status.statusLine,
    update: {
      status: status.update.status,
      message: status.update.message,
    },
  });
});

test('updateThreats reports an active update', () => {
  const update = app.updateThreats();
  assert.equal(update.status, 'active');
  assert.equal(update.message, 'Oppdaterer trusler…');
});

test('run includes the monitoring status and the threat update', () => {
  const result = app.run();
  assert.equal(result.statusLine, 'AI Security Dashboard 2026 – direkte overvåking er aktiv');
  assert.equal(result.update.status, 'active');
});

test('the command line prints the status, then the threat update', () => {
  const script = path.join(__dirname, '..', 'app.js');
  const result = spawnSync(process.execPath, [script], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(
    result.stdout,
    'AI Security Dashboard 2026 – direkte overvåking er aktiv\nOppdaterer trusler…\n',
  );
});
