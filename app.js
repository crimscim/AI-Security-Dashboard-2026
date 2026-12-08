'use strict';

const payload = require('./status.json');

function updateThreats() {
  return {
    status: payload.update.status,
    message: payload.update.message,
  };
}

function run() {
  return {
    statusLine: payload.statusLine,
    update: updateThreats(),
  };
}

function main() {
  const result = run();
  console.log(result.statusLine);
  console.log(result.update.message);
}

if (require.main === module) {
  main();
}

module.exports = {
  main,
  run,
  updateThreats,
};
