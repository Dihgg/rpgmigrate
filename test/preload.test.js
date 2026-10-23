const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const preloadPath = path.resolve(__dirname, '..', 'app', 'preload.js');

test('exposes NW.js application paths to game plugins', () => {
  const gameDir = '/packaged/game';
  const saveDir = '/user/data/save';
  const navigation = { createNavigator() {} };
  const gameRequire = request => request.endsWith('RegionNavigation.js') ? navigation : {};
  gameRequire.resolve = request => request;
  const window = { addEventListener() {} };
  const process = {
    argv: [
      `--rpgm-game-dir=${gameDir}`,
      `--rpgm-save-dir=${saveDir}`,
      '--rpgm-title=Fixture Game'
    ],
    mainModule: undefined
  };
  const context = vm.createContext({
    window,
    process,
    StorageManager: undefined,
    require(id) {
      if (id === 'electron') return { ipcRenderer: { send() {} } };
      if (id === 'module') return { createRequire: () => gameRequire };
      if (id === 'path') return path;
      throw new Error(`Unexpected module: ${id}`);
    }
  });

  vm.runInContext(fs.readFileSync(preloadPath, 'utf8'), context, { filename: preloadPath });

  assert.equal(window.nw.App.startPath, gameDir);
  assert.equal(window.nw.App.dataPath, path.dirname(saveDir));
  assert.equal(process.mainModule.filename, path.join(gameDir, 'index.html'));

  const pluginPath = path.join(gameDir, 'js', 'plugins', 'RegionNavigation.js');
  assert.equal(window.require(pluginPath), navigation);
  assert.equal(window.RegionNavigation, navigation);
});
