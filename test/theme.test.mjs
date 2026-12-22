import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { buildAll, buildTheme, serializeTheme, palettes } from '../src/theme-builder/index.mjs';
import { contrastRatio, composite, relativeLuminance, withAlpha, mix } from '../src/theme-builder/color.mjs';
import { validate, root, APPROVED, pngSize } from '../scripts/validate.mjs';
import { runContrast } from '../scripts/contrast.mjs';

test('color math matches WCAG reference values', () => {
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
  assert.equal(contrastRatio('#FFFFFF', '#FFFFFF'), 1);
  assert.equal(Number(contrastRatio('#777777', '#FFFFFF').toFixed(2)), 4.48);
  assert.equal(Number(relativeLuminance('#FFFFFF').toFixed(4)), 1);
  assert.equal(composite('#FFFFFF', '#00000080'), '#7F7F7F');
  assert.equal(withAlpha('#684131', 0.5), '#68413180');
  assert.equal(mix('#000000', '#FFFFFF', 0.5), '#808080');
  // Translucent foregrounds are composited before measuring.
  assert.equal(contrastRatio('#00000000', '#F4EFEB'), 1);
});

test('manifest and themes pass structural validation', () => {
  const { errors } = validate();
  assert.deepEqual(errors, []);
});

test('build output is deterministic and committed files are current', () => {
  const a = buildAll();
  const b = buildAll();
  for (let i = 0; i < a.length; i++) {
    const text = serializeTheme(a[i].theme);
    assert.equal(text, serializeTheme(b[i].theme));
    assert.equal(readFileSync(join(root, a[i].file), 'utf8'), text, `${a[i].file} is stale`);
  }
});

test('approved core palette is preserved in the palette sources', () => {
  assert.deepEqual(palettes.light.core, {
    editorBg: '#F4EFEB', sidebarBg: '#594036', outerBg: '#E5DAD2',
    accent: '#684131', sidebarFg: '#F6E9DD', editorFg: '#211A17',
  });
  assert.deepEqual(palettes.dark.core, {
    editorBg: '#191514', sidebarBg: '#35241F', outerBg: '#251C19',
    accent: '#E5B49C', sidebarFg: '#E3D7CC', editorFg: '#D6CDC4',
  });
  const approvedSyntax = {
    light: ['#211A17', '#82301C', '#164D85', '#285D24', '#85204D', '#85500C', '#603582', '#62594F'],
    dark: ['#D6CDC4', '#E19D7F', '#7EB2DC', '#92B77A', '#DA9AB6', '#CAA869', '#BBA1E0', '#B0A498'],
  };
  for (const key of ['light', 'dark']) {
    const s = palettes[key].syntax;
    assert.deepEqual([s.text, s.keyword, s.function, s.string, s.property, s.number, s.type, s.comment], approvedSyntax[key]);
    assert.ok(APPROVED[key]);
  }
});

test('syntax rules only use colors from the syntax palette', () => {
  for (const palette of Object.values(palettes)) {
    const allowed = new Set(Object.values(palette.syntax));
    const theme = buildTheme(palette);
    for (const rule of theme.tokenColors) {
      assert.ok(allowed.has(rule.settings.foreground), `${palette.name}: "${rule.name}" uses ${rule.settings.foreground}`);
    }
    for (const [selector, style] of Object.entries(theme.semanticTokenColors)) {
      const fg = typeof style === 'string' ? style : style.foreground;
      if (fg) assert.ok(allowed.has(fg), `${palette.name}: semantic "${selector}" uses ${fg}`);
    }
  }
});

test('syntax colors stay distinct from each other', () => {
  for (const palette of Object.values(palettes)) {
    const s = palette.syntax;
    const core = [s.keyword, s.function, s.string, s.property, s.number, s.type, s.comment, s.text];
    assert.equal(new Set(core).size, core.length, `${palette.name}: approved syntax colors collide`);
  }
});

test('light and dark themes share the same structure', () => {
  const [light, dark] = buildAll().map((b) => b.theme);
  assert.deepEqual(Object.keys(light.colors), Object.keys(dark.colors));
  assert.deepEqual(light.tokenColors.map((r) => [r.name, r.scope]), dark.tokenColors.map((r) => [r.name, r.scope]));
  assert.deepEqual(Object.keys(light.semanticTokenColors), Object.keys(dark.semanticTokenColors));
  // Font styles must match too, so both editions feel the same.
  assert.deepEqual(light.tokenColors.map((r) => r.settings.fontStyle), dark.tokenColors.map((r) => r.settings.fontStyle));
});

test('emphasis is used sparingly', () => {
  const theme = buildAll()[0].theme;
  const styled = theme.tokenColors.filter((r) => r.settings.fontStyle);
  assert.ok(styled.length / theme.tokenColors.length < 0.25, `${styled.length} of ${theme.tokenColors.length} rules use bold/italic`);
});

test('all required contrast checks pass', () => {
  for (const { theme, rows } of runContrast()) {
    const failing = rows.filter((r) => !r.pass && r.level !== 'info');
    assert.deepEqual(failing.map((r) => `${r.label} ${r.ratio.toFixed(2)}`), [], `${theme.name} has failing pairs`);
    const primary = rows.filter((r) => r.primary);
    for (const r of primary) assert.ok(r.ratio >= 7, `${theme.name}: primary pair "${r.label}" is below 7:1`);
  }
});

test('icon follows the brand constraints', () => {
  const size = pngSize(join(root, 'assets/icon.png'));
  assert.deepEqual(size, { width: 128, height: 128 });
  const svg = readFileSync(join(root, 'assets/icon.svg'), 'utf8');
  assert.ok(!/gradient/i.test(svg), 'icon must not use gradients');
  const colors = new Set(svg.match(/#[0-9A-Fa-f]{6}\b/g).map((c) => c.toUpperCase()));
  assert.ok(colors.size <= 3, 'icon uses at most three colors');
  for (const c of colors) assert.ok(['#594036', '#F4EFEB', '#E5B49C'].includes(c), `unexpected icon color ${c}`);
});

test('fixtures cover the prioritized languages', () => {
  const files = readdirSync(join(root, 'test/fixtures'));
  for (const ext of ['.ts', '.tsx', '.js', '.py', '.c', '.cpp', '.java', '.rs', '.go', '.html', '.css', '.json', '.jsonc', '.yaml', '.sql', '.sh', '.md', '.tex']) {
    assert.ok(files.some((f) => f.endsWith(ext)), `missing fixture for ${ext}`);
  }
  assert.ok(existsSync(join(root, 'test/fixtures/merge-conflict.ts')));
});
