## Host Vault v1.1.0 — "Instrument"

A ground-up visual redesign plus smoother tab and window handling.

### New
- **Command palette (Ctrl+K)** — jump to pages, hosts, workspaces and actions. Highlighting a theme previews it live; Esc rolls it back.
- **Dashboard rebuilt** as a bento layout: jump-anywhere launcher, vault summary with key-auth coverage, pinned hosts, recently changed, and saved layouts drawn as thumbnails of their tab grids.
- **Host cards** with environment-aware monograms (production / staging / dev inferred from tags or name), a pointer-following spotlight, and hover actions with a one-click Connect.
- **Terminal tab shortcuts** — `Ctrl+Shift+T` new tab, `Ctrl+Shift+W` close tab, `Ctrl+Tab` / `Ctrl+Shift+Tab` cycle tabs. (Shift variants avoid colliding with shell keys.)
- `Ctrl+B` toggles the sidebar.
- **Theme picker** now previews each theme as a miniature of the real app.
- Skeleton loading states and instructive empty states across Dashboard, Connections and Commands.

### Improved
- **New design language** — floating canvas on a darker frame, hairline borders, layered elevation, Geist and Geist Mono typography with tabular figures. All 17 themes are preserved and drive the new surfaces; light themes are fully supported.
- **Sidebar** — sliding active indicator, icon rail with hover labels when collapsed, live terminal tab count, vault status chip.
- **Tabs** — pill-style tabs; open and close are animated; the active tab scrolls into view; mouse wheel scrolls the strip sideways; middle-click closes.
- **Window dragging** — titlebar empty space reliably drags the window, and buttons, tabs and inputs no longer start window drags. Double-clicking a tab to rename no longer maximizes the window.
- Tab drag preview and placeholder redesigned; split-pane drop zone uses a single dashed frame.
- All dialogs share one panel style with a spring-in; toasts moved to the bottom-right with a countdown bar.
- Login screen redesigned.
- Workspace save confirmation is now a toast instead of a blocking alert.

### Fixed
- Interactive controls inheriting the window-drag region.
- Tab double-click triggering window maximize.
- Dated bounce animation on connecting indicators replaced with a calm fade.

### Notes
- Settings sections other than Appearance are still placeholders.
- Windows x64 only. Installer is unsigned, so SmartScreen may warn on first run.
