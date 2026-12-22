# Accessibility notes

Cacao Cream is designed to be readable for long sessions. This document explains how contrast is checked, what was adjusted during development, and where trade-offs remain. Automated checks are one input to accessibility. They are not a claim of full WCAG conformance.

## How contrast is checked

`npm run contrast` reads the generated theme files and computes WCAG 2.x contrast ratios for more than 240 foreground and background pairs per theme. Translucent colors (selections, highlights, hover states) are composited over the surfaces they are drawn on before measuring. See [CONTRAST.md](CONTRAST.md) for every pair.

| Level | Minimum | Used for |
| --- | --- | --- |
| text | 4.5:1 | Essential text. 7:1 is required for primary text: editor text, side bar text, terminal text and plain variables. |
| ui | 3:1 | Essential non-text indicators: cursors, active indicators, diagnostics, gutter markers, input borders |
| secondary | 3:1 | De-emphasized text: line numbers, placeholders, ghost text, CodeLens |
| info | none | Shared colors with documented trade-offs (below) |

`npm run screenshots` also audits *rendered* text inside a running, isolated VS Code window. It finds inherited colors that a static check can't see.

## Results

| | Light | Dark |
| --- | --- | --- |
| Required pairs passing | 241 / 241 | 254 / 254 |
| Editor text | 15.0:1 | 11.6:1 |
| Side bar text | 8.0:1 | 10.4:1 |
| Terminal text | 14.1:1 | 11.2:1 |
| Lowest approved syntax color | numbers 5.8:1 | comments 7.4:1 |

Every approved syntax color passes 4.5:1 on its editor background, on the current line, under selection, find matches, word highlights, diff and merge backgrounds, and the debug stack frame.

## Adjustments made

Version 0.1.2 softened the dark theme's text and syntax colors on purpose. Text now sits near 11.5:1 instead of 15.5:1, and syntax colors near 8:1 instead of 9 to 12:1, which cuts glare while staying well above AAA (7:1). No other approved color was changed. During validation these *derived* values were tuned:

- **Selection, find match and diff overlays were lightened.** Their opacity was reduced until every approved syntax color stays above 4.5:1 underneath them. Examples: light selection `#6841311F`, dark find match `#C98A2A4D`.
- **Input and checkbox borders were made stronger** to reach 3:1 against the editor (light `#968276`, dark `#7A665C`).
- **Light list hover and selection use a dark translucent overlay.** It deepens the brown side bar, which helps its cream and colored labels, and lightly tints light panels.
- **`surface.foreground` is set explicitly.** VS Code's floating panel layout uses it for panel text. By default it inherits the side bar foreground, which would put cream text on the light panel.

## Known trade-offs in the light edition

The light edition pairs a dark brown side bar with light editor, panel and widget surfaces. VS Code uses some color identifiers on both kinds of surface. No single color can reach 4.5:1 on both `#594036` and `#F4EFEB`. The best possible value for both is about 2.9:1. For these colors the theme picks a deliberate balance:

| Color | Where it appears | Light surfaces | Side bar | Choice |
| --- | --- | --- | --- | --- |
| `gitDecoration.*`, `list.errorForeground`, `list.warningForeground` | Explorer and Source Control file names; tab and breadcrumb labels | about 2.2–2.7:1 | 3.1:1 | Balanced: the darkest shade of each hue that still reaches 3.1:1 on the side bar |
| `descriptionForeground` | Settings and widget descriptions; Extensions view descriptions in the side bar | 4.9–5.3:1 | 1.7:1 | Optimized for light surfaces, where the long descriptive text appears |
| `textLink.foreground` | Hovers, settings and notifications; side bar empty-state links | 4.9:1 | 1.7:1 | Optimized for light surfaces |
| `icon.foreground` | Input, find widget and chat toolbars; some side bar pickers | 3.5:1 | 2.4:1 | Optimized for light surfaces |
| `testing.icon*` | Test Explorer (side bar) and editor gutter | 2.8–3.1:1 | 2.7–3.0:1 | Balanced. Pass and fail icons also differ in shape. |

The dark edition has no such conflicts. All of its side bar, tab and widget pairs pass.

### Settings that help

- `"workbench.editor.decorations.colors": false` keeps tab labels in the regular tab foreground, at 4.5:1 or better, instead of Git and problem colors. The letter badges (M, U, …) remain.
- `"terminal.integrated.minimumContrastRatio"` (default 4.5) lets VS Code adjust terminal text that falls below the ratio, such as ANSI black in the dark edition.
- If you prefer the side bar styling of a conventional light theme, Cacao Cream Dark is free of these trade-offs.

## Not covered by automated checks

- Color-vision deficiencies. Hues were chosen to differ in lightness as well as hue, but no simulation is part of CI.
- Text drawn on canvas (the minimap) and backgrounds painted by pseudo-elements, such as some badges.
- High-contrast modes. Cacao Cream does not provide high-contrast variants. Use VS Code's built-in high-contrast themes if you need them.
