// Generates the theme JSON files from the palettes in src/palettes.
// Output is deterministic: running the build twice produces identical files.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAll, serializeTheme } from '../src/theme-builder/index.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

for (const { file, theme } of buildAll()) {
  const out = join(root, file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, serializeTheme(theme));
  console.log(
    `✔ ${file}  (${Object.keys(theme.colors).length} workbench colors, ` +
      `${theme.tokenColors.length} token rules, ${Object.keys(theme.semanticTokenColors).length} semantic rules)`,
  );
}
