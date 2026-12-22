# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [0.1.2] - 2026-12-21

### Changed

- Dark: softer, less glaring text. The editor, side bar and terminal text is dimmer and warmer (editor `#F4ECE5` → `#D6CDC4`). Syntax colors keep their hues but are less saturated and less bright. Everything still meets WCAG AAA (7:1) on the editor background.

## [0.1.1] - 2026-12-21

### Changed

- Gave the Chat panel (secondary side bar) more depth: user messages now sit in their own bubbles, and the panel title has a deeper header band. The primary side bar uses the same header band.
- Dark: the side bar border is more visible, so the floating side bar and Chat panels stand out from the window background.

### Fixed

- Light: chat request rows no longer use a light background that could hide the side bar's cream text.

## [0.1.0] - 2026-12-21

### Added

- Cacao Cream Light and Cacao Cream Dark color themes.
- Full workbench styling, covering more than 700 color identifiers. This includes VS Code's floating "modern" layout.
- TextMate rules for JavaScript, TypeScript, JSX/TSX, Python, C/C++, Java, Rust, Go, HTML, CSS, JSON/JSONC, YAML, TOML, SQL, shell, Markdown, LaTeX and diffs.
- Semantic token colors.
- Colors for terminal ANSI, Git, diff, merge, diagnostics, debugging and testing.
- A palette-driven theme builder with deterministic output.
- Validation, WCAG contrast checks, unit tests and an isolated visual check with screenshots.
- Extension icon and CI workflow.
