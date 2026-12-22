<p align="center">
  <img src="assets/icon.png" width="96" height="96" alt="Cacao Cream icon">
</p>

<h1 align="center">Cacao Cream</h1>

<p align="center"><strong>Rich tones. Clear code.</strong></p>

<p align="center">
A refined cacao-inspired theme for Visual Studio Code, pairing rich chocolate tones and creamy surfaces with crisp, expressive syntax highlighting. Available in coordinated light and dark editions.
</p>

## Preview

**Cacao Cream Light**

![Cacao Cream Light: a cream editor with a cacao-brown side bar](assets/screenshots/light.png)

**Cacao Cream Dark**

![Cacao Cream Dark: an espresso editor with a warm brown side bar](assets/screenshots/dark.png)

<details>
<summary>Python in both editions</summary>

![Python in Cacao Cream Light](assets/screenshots/light-python.png)
![Python in Cacao Cream Dark](assets/screenshots/dark-python.png)

</details>

These screenshots were captured from VS Code with the packaged extension installed (`npm run screenshots`).

## Installation

**From the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=TracyyT.cacao-cream):** open the Extensions view (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>X</kbd>), search for **Cacao Cream** and select **Install**.

**From a VSIX file:**

```sh
code --install-extension cacao-cream-<version>.vsix
```

## Selecting a theme

1. Open the Command Palette (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>).
2. Run **Preferences: Color Theme** (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>K</kbd> <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>T</kbd>).
3. Choose **Cacao Cream Light** or **Cacao Cream Dark**.

To follow your operating system's appearance automatically:

```jsonc
{
  "window.autoDetectColorScheme": true,
  "workbench.preferredLightColorTheme": "Cacao Cream Light",
  "workbench.preferredDarkColorTheme": "Cacao Cream Dark"
}
```

## Features

- **Two coordinated editions.** Light pairs a pale cocoa-cream editor with a rich cacao side bar. Dark sets an espresso editor against a warmer brown side bar.
- **Colorful, readable syntax.** Deep blue, forest green, burgundy, violet, burnt sienna and amber, brightened for the dark edition. Every approved syntax color reaches at least 5.8:1 contrast on its editor background.
- **Semantic highlighting.** Rules for types, parameters, properties, enum members, decorators, macros, lifetimes and deprecated symbols work alongside the TextMate rules.
- **Complete workbench coverage.** More than 700 workbench colors, including tabs, the command center, quick pick, menus, notifications, settings, the extensions view, peek, hovers and suggestions, and the welcome page.
- **Developer tooling.** Covers diagnostics, Git decorations, the diff and merge editors, bracket pair colorization, sticky scroll, inlay hints, inline suggestions, debugging, testing, and all 16 ANSI terminal colors.
- **Restrained emphasis.** Hierarchy comes from color. Italics mark comments, documentation tags, parameters and lifetimes. Bold is reserved for headings and CSS `!important`.
- **Lightweight.** A purely declarative theme, with no activation code, telemetry or network access.

## Language support

Tuned and tested with fixtures for TypeScript, JavaScript, JSX/TSX, Python, C, C++, Java, Rust, Go, HTML, CSS, JSON/JSONC, YAML, SQL, shell scripts, Markdown, LaTeX and diffs. Other languages use the same general scopes and highlight consistently.

## Palette

### Interface

| Role | Light | Dark |
| --- | --- | --- |
| Editor background | `#F4EFEB` | `#191514` |
| Side bar background | `#594036` | `#35241F` |
| Outer workbench surfaces | `#E5DAD2` | `#251C19` |
| Primary accent | `#684131` | `#E5B49C` |
| Side bar foreground | `#F6E9DD` | `#E3D7CC` |
| Editor foreground | `#211A17` | `#D6CDC4` |

### Syntax

| Token | Light | Dark |
| --- | --- | --- |
| Variables and plain text | `#211A17` | `#D6CDC4` |
| Keywords | `#82301C` | `#E19D7F` |
| Functions | `#164D85` | `#7EB2DC` |
| Strings | `#285D24` | `#92B77A` |
| Properties | `#85204D` | `#DA9AB6` |
| Numbers and constants | `#85500C` | `#CAA869` |
| Types and classes | `#603582` | `#BBA1E0` |
| Comments | `#62594F` | `#B0A498` |

Operators use the cacao accent. Regular expressions and decorators use a deep teal (`#0D6464` / `#7BB8B0`).

## Accessibility

Contrast is checked automatically for more than 240 foreground and background pairs per theme, with translucent colors composited over their real surfaces. The full results are in [docs/CONTRAST.md](docs/CONTRAST.md).

The light edition's brown side bar is unusual for a light theme. Some VS Code colors are shared between the side bar and light surfaces, such as Git decoration colors, which appear both in the Explorer and on tab labels. Those values are balanced between the two surfaces, so they don't reach 4.5:1 on both. [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md) explains these trade-offs and the settings that help. Automated ratios are not a claim of full WCAG conformance.

## Development

Requires Node.js 22 or later.

```sh
npm ci
npm run build       # generate themes/*.json from src/palettes
npm run validate    # manifest, theme structure, color ids, token rules
npm run contrast    # WCAG contrast checks (npm run contrast:report updates docs/CONTRAST.md)
npm test            # unit tests
npm run package     # build dist/cacao-cream-<version>.vsix
```

- Colors are defined once in [`src/palettes`](src/palettes) and mapped to VS Code identifiers in [`src/theme-builder`](src/theme-builder). The generated files in `themes/` are committed, and CI checks that they are up to date.
- `npm run screenshots` opens VS Code with a temporary profile, extensions folder and fixture workspace. It captures both themes and audits rendered text contrast. Add `-- --vsix dist/cacao-cream-<version>.vsix` to test the packaged extension. Your own VS Code configuration is not touched.
- To try local changes, press <kbd>F5</kbd> in VS Code, or run `code --extensionDevelopmentPath="$PWD"`.
- [`scripts/extract-color-ids.mjs`](scripts/extract-color-ids.mjs) refreshes the list of known workbench color identifiers from a local VS Code installation.

## License

[MIT](LICENSE)
