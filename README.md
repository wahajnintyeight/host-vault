<div align="center">

# Host Vault

**A fast, secure SSH connection manager for Windows.**
Hosts, snippets and terminals in one keyboard-driven desktop app.

[![Release](https://img.shields.io/github/v/release/wahajnintyeight/host-vault?style=flat-square&color=0ea5a5)](https://github.com/wahajnintyeight/host-vault/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/wahajnintyeight/host-vault/total?style=flat-square&color=0ea5a5)](https://github.com/wahajnintyeight/host-vault/releases)
[![Last commit](https://img.shields.io/github/last-commit/wahajnintyeight/host-vault?style=flat-square)](https://github.com/wahajnintyeight/host-vault/commits/master)
[![Platform](https://img.shields.io/badge/platform-Windows%20x64-0078d4?style=flat-square&logo=windows)](https://github.com/wahajnintyeight/host-vault/releases/latest)
[![Wails](https://img.shields.io/badge/Wails-v2-df5a4e?style=flat-square)](https://wails.io)
[![Go](https://img.shields.io/badge/Go-1.23-00add8?style=flat-square&logo=go&logoColor=white)](https://go.dev)
[![React](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-4.6-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)

![Terminal workspace](assets/screenshots/1_hostvault.png)

</div>

## Download

Grab the latest installer from the [Releases page](https://github.com/wahajnintyeight/host-vault/releases/latest).
Installing over an existing version upgrades it in place, and your data is kept.

> The installer is unsigned, so Windows SmartScreen may warn on first run.

## Features

- **Hosts** — save, edit, tag and pin SSH connections. Key or password auth, port forwarding, host-key verification, OpenSSH config import, quick connect.
- **Terminals** — SSH and local shells in tabs, split panes, drag-and-drop layout, saved workspaces, reconnect, themes, clipboard history.
- **Snippets** — reusable commands with variables, drag to reorder, JSON import/export.
- **Command palette** — `Ctrl+K` jumps to any page, host, workspace or theme.
- **Secure by default** — master password, AES-256-GCM with PBKDF2, recovery codes, or Guest mode with everything stored locally.
- **17 themes** — switch live, light and dark.

![Dashboard](assets/screenshots/2_hostvault.png)

## Shortcuts

| Keys | Action |
|---|---|
| `Ctrl+K` | Command palette |
| `Ctrl+B` | Toggle sidebar |
| `Ctrl+Shift+T` / `Ctrl+Shift+W` | New / close terminal tab |
| `Ctrl+Tab` / `Ctrl+Shift+Tab` | Next / previous tab |
| Middle-click a tab | Close it |

## Build from source

Requires [Go 1.23+](https://go.dev/dl/), [Node.js 16+](https://nodejs.org/) and the [Wails v2 CLI](https://wails.io/docs/gettingstarted/installation).

```bash
git clone https://github.com/wahajnintyeight/host-vault.git
cd host-vault

wails dev              # run with hot reload
wails build            # build/bin/host-vault.exe
wails build -nsis      # also build the Windows installer
```

For a UI-only preview in the browser (no terminals), run `npm install && npm run dev` inside `frontend/`.

## Data location

Settings, connections and snippets are stored in `%APPDATA%\host-vault\` (`guest\` for Guest mode, `users\{id}\` otherwise).

## Roadmap

- [ ] Windows Credential Manager integration
- [ ] SFTP file transfer
- [ ] Jump hosts and SSH agent support
- [ ] Backup, restore and cloud sync
- [ ] Remaining settings pages (General, Security, Notifications, Data, Account)

## Tech stack

Go + [Wails v2](https://wails.io) backend · React 18, TypeScript, Tailwind CSS, Zustand, xterm.js on the frontend.

## Author

Built by **Wahaj** ([@wahajnintyeight](https://github.com/wahajnintyeight)).
