const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const projectDir = path.resolve(__dirname, '..');
const cli = path.join(projectDir, 'scripts', 'build.js');
const manifest = require(path.join(projectDir, 'package.json'));

function run(...args) {
  return spawnSync(process.execPath, [cli, ...args], {
    cwd: projectDir,
    encoding: 'utf8'
  });
}

test('prints help when called without a game folder', () => {
  const result = run();
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Usage:\s+rpgmigrate <game-folder>/);
});

test('prints help explicitly', () => {
  const result = run('--help');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /--platform <target>/);
  assert.match(result.stdout, /--electron <version>/);
});

test('prints the package version', () => {
  const result = run('--version');
  assert.equal(result.status, 0);
  assert.equal(result.stdout.trim(), manifest.version);
});

test('rejects an unsupported platform', () => {
  const result = run('/tmp/example', '--platform', 'windows');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unsupported platform/);
});
