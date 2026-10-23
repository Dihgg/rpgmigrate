# RPG Migrate

<p align="center">
  <img src="assets/rpg-migrate-icon.png" alt="RPG Migrate icon" width="260">
</p>

Package **[RPG Maker](https://www.rpgmakerweb.com)** **MV** and **MZ** games for **macOS** or **Linux** with **[Electron](https://www.electronjs.org)**. RPG
Migrate copies the original game assets without modifying them, provides a
small **[NW.js](https://nwjs.io)** compatibility layer, and stores save files outside the generated
application.

## Quick start with npx

Point **RPG Migrate** at the game folder containing `index.html` and
`package.json`, or at a folder whose game is inside `www/`:

```bash
npx rpgmigrate "/path/to/game"
```

The generated app or portable folder is written to `./dist` in your current
working directory.

## Requirements

- **Node.js** 22.12 or newer
- Internet access the first time an **Electron** runtime is needed
- `unzip` when running on Linux
- An **RPG Maker** **MV** or **MZ** game you are authorized to package

Electron runtimes are downloaded on demand and cached for later builds.

## Examples

Build for the current operating system and native architecture:

```bash
npx rpgmigrate "/path/to/game"
```

Build an Intel macOS app:

```bash
npx rpgmigrate "/path/to/game" --platform darwin --arch x64
```

Build a portable Linux x64 folder:

```bash
npx rpgmigrate "/path/to/game" --platform linux --arch x64
```

Choose an output directory:

```bash
npx rpgmigrate "/path/to/game" --out "$HOME/Desktop/rpgm-builds"
```

Use a custom icon:

```bash
npx rpgmigrate "/path/to/game" --icon "/path/to/icon.png"
```

## Options

| Option | Purpose |
| --- | --- |
| `-o, --out <directory>` | Output directory. Defaults to `./dist`. |
| `--platform <target>` | Target `darwin` or `linux`. Defaults to the current platform. |
| `--arch <architecture>` | Target `x64` or `arm64`. Defaults to the computer's native architecture. |
| `--icon <image>` | PNG icon path, absolute or relative to the game folder. |
| `--electron <version>` | Electron version. Defaults to `43.4.1`. |
| `--cache <directory>` | Override the Electron download cache directory. |
| `-h, --help` | Show command help. |
| `-v, --version` | Show the installed RPG Migrate version. |

You can also set `RPGMIGRATE_CACHE_DIR` to select a persistent Electron cache.

## Platform behavior

### macOS

macOS builds produce `<game title>.app`. When `--arch` is supplied, the
architecture is included in the name, such as `<game title>-x64.app`.

Creating a macOS target requires macOS because RPG Migrate uses the system's
icon, property-list, and code-signing tools. Generated apps receive an ad-hoc
signature for local use; they are not Developer ID notarized.

### Linux

Linux builds produce `<game title>-linux-<architecture>/`. Move the entire
folder together and run the game executable inside it. The executable uses a
lowercase slug of the game title, such as `my-game`.

## Game detection

RPG Migrate accepts either of these common layouts:

```text
Game/
├── index.html
└── package.json
```

```text
Game/
└── www/
    ├── index.html
    └── package.json
```

The game title comes from `window.title` in its manifest. RPG Migrate excludes
bundled NW.js runtimes, temporary directories, existing saves, and native
Windows/Linux libraries while copying the game.

## App icon

The first available icon is selected from:

```text
<game>/icon/icon.png
<game>/www/icon/icon.png
```

Pass `--icon` to override automatic detection. A relative icon path is resolved
from the game folder. If no icon is found, the package uses a generic icon.

## Save files

Generated packages store saves outside the application:

- macOS: `~/Library/Application Support/<game title>/save/`
- Linux: `~/.config/<game title>/save/`
- Linux with `XDG_CONFIG_HOME`: `$XDG_CONFIG_HOME/<game title>/save/`

Existing saves are not copied from the source game's `save/` folder. To resume
a previous game, copy its `.rmmzsave` files into the generated app's save
directory.

## Compatibility limitations

The wrapper implements common **NW.js** APIs used by **RPG Maker** and redirects **MV/MZ**
**save paths.** Games may need additional work when they depend on:

- Native **Node** or **NW.js** plugins
- Platform-specific **DLLs** or shared libraries
- Custom executables or launchers
- **DRM** or platform-specific integrations
- **NW.js** APIs not covered by the compatibility layer

Native game binaries are deliberately excluded from the generated package;
**RPG Migrate** DOES NOT translate them between operating systems or architectures.

## Optional global installation

To install a persistent command instead of using `npx`:

```bash
npm install --global rpgmigrate
rpgmigrate --help
```

## License

MIT
