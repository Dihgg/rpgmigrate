/**
 * @fileoverview Renderer compatibility layer for RPG Maker's NW.js calls.
 * It also redirects local save files outside the signed app bundle.
 */
const { ipcRenderer } = require('electron');
const { createRequire } = require('module');
const path = require('path');

/**
 * Reads a value supplied through BrowserWindow.additionalArguments.
 *
 * @param {string} name - Argument name without the --rpgm- prefix.
 * @returns {string|undefined} Its value, if present.
 */
function argument(name) {
  const prefix = `--rpgm-${name}=`;
  return process.argv.find(value => value.startsWith(prefix))?.slice(prefix.length);
}

const gameDir = argument('game-dir');
const saveDir = argument('save-dir');
const title = argument('title');
const gameRequire = createRequire(path.join(gameDir, 'index.html'));
const pluginDir = path.join(gameDir, 'js', 'plugins') + path.sep;

/**
 * Loads a Node module for the game and mirrors plugin exports onto window.
 * Electron exposes CommonJS globals to browser scripts, which makes some UMD
 * RPG Maker plugins export only through module.exports instead of their usual
 * browser global. NW.js games commonly expect that global to exist later.
 *
 * @param {string} request - Module identifier or path.
 * @returns {*} The required module export.
 */
function compatibleRequire(request) {
  const loaded = gameRequire(request);
  if (typeof request === 'string') {
    try {
      const resolved = gameRequire.resolve(request);
      if (resolved.startsWith(pluginDir) && path.extname(resolved) === '.js') {
        const globalName = path.basename(resolved, '.js');
        if (window[globalName] === undefined && loaded !== undefined) {
          window[globalName] = loaded;
        }
      }
    } catch { /* Resolution errors are already reported by gameRequire. */ }
  }
  return loaded;
}

Object.assign(compatibleRequire, gameRequire);
window.require = compatibleRequire;
process.mainModule = { filename: path.join(gameDir, 'index.html') };

window.nw = {
  App: {
    argv: [],
    startPath: gameDir,
    dataPath: path.dirname(saveDir),
    manifest: { name: 'rmmz-game', window: { title } },
    quit: () => ipcRenderer.send('rpgm-quit')
  },
  Window: { get: () => ({
    on: () => {},
    showDevTools: () => ipcRenderer.send('rpgm-devtools')
  }) },
  Clipboard: { get: () => ({ set: text => ipcRenderer.send('rpgm-clipboard', text) }) }
};

/**
 * Overrides RPG Maker MZ and MV save-directory methods once loaded.
 *
 * @returns {boolean} Whether StorageManager was available and patched.
 */
function redirectSaves() {
  if (typeof StorageManager === 'undefined') return false;
  StorageManager.fileDirectoryPath = () => saveDir + path.sep;
  StorageManager.localFileDirectoryPath = () => saveDir + path.sep;
  return true;
}

window.addEventListener('load', () => {
  if (!redirectSaves()) {
    const retry = setInterval(() => { if (redirectSaves()) clearInterval(retry); }, 10);
  }
});
