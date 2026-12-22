// Assembles a complete VS Code color theme object from a palette.
import { buildWorkbenchColors } from './workbench.mjs';
import { buildTokenColors } from './tokens.mjs';
import { buildSemanticTokenColors } from './semantic.mjs';
import light from '../palettes/light.mjs';
import dark from '../palettes/dark.mjs';

export const palettes = { light, dark };

export const themeFiles = {
  light: 'themes/cacao-cream-light-color-theme.json',
  dark: 'themes/cacao-cream-dark-color-theme.json',
};

const sortKeys = (obj) => Object.fromEntries(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b, 'en')));

export function buildTheme(palette) {
  return {
    $schema: 'vscode://schemas/color-theme',
    name: palette.name,
    type: palette.type,
    semanticHighlighting: true,
    colors: sortKeys(buildWorkbenchColors(palette)),
    tokenColors: buildTokenColors(palette),
    semanticTokenColors: buildSemanticTokenColors(palette),
  };
}

/** Deterministic serialization used for the committed theme files. */
export function serializeTheme(theme) {
  return JSON.stringify(theme, null, 2) + '\n';
}

export function buildAll() {
  return Object.entries(palettes).map(([key, palette]) => ({
    key,
    file: themeFiles[key],
    palette,
    theme: buildTheme(palette),
  }));
}
