// Structural validation of the extension manifest and generated themes.
// Usage: node scripts/validate.mjs   (exit code 1 on any error)
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildAll, serializeTheme } from '../src/theme-builder/index.mjs';
import { isHexColor } from '../src/theme-builder/color.mjs';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');

/** Approved palette: these values must appear unchanged in the generated themes. */
export const APPROVED = {
  light: {
    colors: {
      'editor.background': '#F4EFEB',
      'sideBar.background': '#594036',
      'titleBar.activeBackground': '#E5DAD2',
      'activityBar.background': '#E5DAD2',
      'statusBar.background': '#E5DAD2',
      'editorGroupHeader.tabsBackground': '#E5DAD2',
      'button.background': '#684131',
      'sideBar.foreground': '#F6E9DD',
      'editor.foreground': '#211A17',
    },
    tokens: {
      variable: '#211A17',
      keyword: '#82301C',
      'entity.name.function': '#164D85',
      string: '#285D24',
      'variable.other.property': '#85204D',
      'constant.numeric': '#85500C',
      'entity.name.type': '#603582',
      comment: '#62594F',
    },
  },
  dark: {
    colors: {
      'editor.background': '#191514',
      'sideBar.background': '#35241F',
      'titleBar.activeBackground': '#251C19',
      'activityBar.background': '#251C19',
      'statusBar.background': '#251C19',
      'editorGroupHeader.tabsBackground': '#251C19',
      'button.background': '#E5B49C',
      'sideBar.foreground': '#E3D7CC',
      'editor.foreground': '#D6CDC4',
    },
    tokens: {
      variable: '#D6CDC4',
      keyword: '#E19D7F',
      'entity.name.function': '#7EB2DC',
      string: '#92B77A',
      'variable.other.property': '#DA9AB6',
      'constant.numeric': '#CAA869',
      'entity.name.type': '#BBA1E0',
      comment: '#B0A498',
    },
  },
};

/** Workbench colors every Cacao Cream theme must define. */
export const REQUIRED_COLORS = [
  'foreground', 'focusBorder', 'descriptionForeground', 'errorForeground', 'icon.foreground',
  'editor.background', 'editor.foreground', 'editorCursor.foreground', 'editorLineNumber.foreground',
  'editorLineNumber.activeForeground', 'editor.lineHighlightBackground', 'editor.selectionBackground',
  'editor.inactiveSelectionBackground', 'editor.findMatchBackground', 'editor.findMatchHighlightBackground',
  'editor.wordHighlightBackground', 'editorIndentGuide.background1', 'editorIndentGuide.activeBackground1',
  'editorWhitespace.foreground', 'editorBracketMatch.border', 'editorBracketHighlight.foreground1',
  'editorError.foreground', 'editorWarning.foreground', 'editorInfo.foreground', 'editorHint.foreground',
  'editorGutter.addedBackground', 'editorGutter.modifiedBackground', 'editorGutter.deletedBackground',
  'sideBar.background', 'sideBar.foreground', 'sideBarSectionHeader.background', 'sideBarTitle.foreground',
  'activityBar.background', 'activityBar.foreground', 'activityBar.inactiveForeground', 'activityBarBadge.background',
  'titleBar.activeBackground', 'titleBar.activeForeground', 'statusBar.background', 'statusBar.foreground',
  'statusBar.debuggingBackground', 'tab.activeBackground', 'tab.activeForeground', 'tab.inactiveBackground',
  'tab.inactiveForeground', 'editorGroupHeader.tabsBackground', 'panel.background', 'panelTitle.activeForeground',
  'terminal.background', 'terminal.foreground', 'surface.foreground', 'surface.background', 'list.activeSelectionBackground', 'list.hoverBackground',
  'input.background', 'input.foreground', 'button.background', 'button.foreground', 'dropdown.background',
  'quickInput.background', 'editorWidget.background', 'editorSuggestWidget.background', 'editorHoverWidget.background',
  'notifications.background', 'menu.background', 'peekView.border', 'diffEditor.insertedTextBackground',
  'diffEditor.removedTextBackground', 'gitDecoration.modifiedResourceForeground', 'gitDecoration.addedResourceForeground',
  'gitDecoration.deletedResourceForeground', 'gitDecoration.untrackedResourceForeground', 'gitDecoration.ignoredResourceForeground',
  'debugToolBar.background', 'debugIcon.breakpointForeground', 'editor.stackFrameHighlightBackground',
  'testing.iconPassed', 'testing.iconFailed', 'merge.currentHeaderBackground', 'merge.incomingHeaderBackground',
  ...['Black', 'Red', 'Green', 'Yellow', 'Blue', 'Magenta', 'Cyan', 'White'].flatMap((c) => [`terminal.ansi${c}`, `terminal.ansiBright${c}`]),
];

const FONT_STYLE_RE = /^(?:(?:italic|bold|underline|strikethrough)(?: (?:italic|bold|underline|strikethrough))*)?$/;
const SEMANTIC_SELECTOR_RE = /^(?:\*|[A-Za-z][\w-]*)(?:\.[A-Za-z][\w-]*)*(?::[A-Za-z][\w-]*)?$/;
const SEMANTIC_STYLE_KEYS = new Set(['foreground', 'fontStyle', 'bold', 'italic', 'underline', 'strikethrough']);

export function pngSize(file) {
  const buf = readFileSync(file);
  const sig = '89504e470d0a1a0a';
  if (buf.subarray(0, 8).toString('hex') !== sig) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

/** Return the foreground of the first token rule that lists `scope` exactly. */
export function tokenForeground(theme, scope) {
  for (const r of theme.tokenColors) {
    const scopes = Array.isArray(r.scope) ? r.scope : String(r.scope).split(',').map((s) => s.trim());
    if (scopes.includes(scope)) return r.settings.foreground;
  }
  return undefined;
}

export function validate() {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);

  // ── Manifest ──────────────────────────────────────────────────────
  let pkg;
  try {
    pkg = JSON.parse(read('package.json'));
  } catch (e) {
    return { errors: [`package.json is not valid JSON: ${e.message}`], warnings };
  }
  for (const field of ['name', 'displayName', 'description', 'version', 'publisher', 'engines', 'categories', 'contributes', 'license', 'icon', 'repository']) {
    if (pkg[field] === undefined) err(`package.json: missing "${field}"`);
  }
  if (pkg.name !== 'cacao-cream') err(`package.json: name should be "cacao-cream" (got ${pkg.name})`);
  if (pkg.displayName !== 'Cacao Cream') err('package.json: displayName should be "Cacao Cream"');
  if (!/^\d+\.\d+\.\d+$/.test(pkg.version ?? '')) err(`package.json: version must be semver (got ${pkg.version})`);
  if (!/^\^?\d+\.\d+\.\d+$/.test(pkg.engines?.vscode ?? '')) err('package.json: engines.vscode must be a version range like ^1.85.0');
  if (!pkg.categories?.includes('Themes')) err('package.json: categories must include "Themes"');
  if (pkg.main || pkg.browser || pkg.activationEvents?.length) err('package.json: a theme extension should not declare main/browser/activationEvents');
  if (pkg.dependencies && Object.keys(pkg.dependencies).length) err('package.json: theme extensions should have no runtime dependencies');
  if (pkg.galleryBanner && !isHexColor(pkg.galleryBanner.color)) err('package.json: galleryBanner.color must be a hex color');
  if (/placeholder/i.test(pkg.publisher ?? '')) warnings.push(`package.json: publisher "${pkg.publisher}" is a placeholder; set a verified Marketplace publisher before publishing`);

  // Icon must be a 128×128 (or larger) PNG; the Marketplace rejects SVG icons.
  if (pkg.icon) {
    const iconPath = join(root, pkg.icon);
    if (!existsSync(iconPath)) err(`package.json: icon ${pkg.icon} does not exist`);
    else if (!pkg.icon.endsWith('.png')) err('package.json: icon must be a PNG');
    else {
      const size = pngSize(iconPath);
      if (!size) err(`${pkg.icon} is not a valid PNG`);
      else if (size.width < 128 || size.width !== size.height) err(`${pkg.icon} must be square and at least 128×128 (got ${size.width}×${size.height})`);
    }
  }
  for (const f of ['README.md', 'CHANGELOG.md', 'LICENSE', '.vscodeignore']) {
    if (!existsSync(join(root, f))) err(`missing ${f}`);
  }

  const contributed = pkg.contributes?.themes ?? [];
  const expected = [
    { key: 'light', label: 'Cacao Cream Light', uiTheme: 'vs' },
    { key: 'dark', label: 'Cacao Cream Dark', uiTheme: 'vs-dark' },
  ];
  if (contributed.length !== expected.length) err(`package.json: expected ${expected.length} contributed themes, found ${contributed.length}`);
  const labels = contributed.map((t) => t.label);
  if (new Set(labels).size !== labels.length) err('package.json: duplicate theme labels');

  // ── Themes ────────────────────────────────────────────────────────
  const referenceIds = new Set(JSON.parse(read('src/reference/vscode-color-ids.json')).ids);
  const built = buildAll();
  const rebuilt = buildAll();
  const keySets = [];

  for (const exp of expected) {
    const entry = contributed.find((t) => t.label === exp.label);
    if (!entry) {
      err(`package.json: theme "${exp.label}" is not contributed`);
      continue;
    }
    if (entry.uiTheme !== exp.uiTheme) err(`${exp.label}: uiTheme must be "${exp.uiTheme}"`);
    const rel = entry.path.replace(/^\.\//, '');
    const abs = join(root, rel);
    if (!existsSync(abs)) {
      err(`${exp.label}: theme file ${entry.path} does not exist`);
      continue;
    }

    let theme;
    const raw = readFileSync(abs, 'utf8');
    try {
      theme = JSON.parse(raw);
    } catch (e) {
      err(`${rel}: invalid JSON (${e.message})`);
      continue;
    }
    const tag = `${rel}`;

    // Determinism: the committed file must equal a fresh build, and two builds must agree.
    const fresh = built.find((b) => b.key === exp.key);
    const again = rebuilt.find((b) => b.key === exp.key);
    if (serializeTheme(fresh.theme) !== serializeTheme(again.theme)) err(`${tag}: build output is not deterministic`);
    if (raw !== serializeTheme(fresh.theme)) err(`${tag}: committed file is out of date; run "npm run build"`);
    if (fresh.file !== rel) err(`${tag}: builder writes ${fresh.file} but the manifest points at ${rel}`);

    if (theme.name !== exp.label) err(`${tag}: name "${theme.name}" should match label "${exp.label}"`);
    if (theme.type !== (exp.uiTheme === 'vs' ? 'light' : 'dark')) err(`${tag}: type "${theme.type}" does not match uiTheme ${exp.uiTheme}`);
    if (theme.semanticHighlighting !== true) err(`${tag}: semanticHighlighting should be true`);

    // Workbench colors
    const colors = theme.colors ?? {};
    keySets.push(new Set(Object.keys(colors)));
    for (const [id, value] of Object.entries(colors)) {
      if (!isHexColor(value)) err(`${tag}: colors["${id}"] has invalid value ${JSON.stringify(value)}`);
      if (!referenceIds.has(id)) err(`${tag}: colors["${id}"] is not a known VS Code color identifier`);
    }
    for (const id of REQUIRED_COLORS) if (!(id in colors)) err(`${tag}: missing required color "${id}"`);
    for (const [id, value] of Object.entries(APPROVED[exp.key].colors)) {
      if (colors[id]?.toUpperCase() !== value) err(`${tag}: approved color ${id} must be ${value} (got ${colors[id]})`);
    }

    // Token colors
    if (!Array.isArray(theme.tokenColors) || theme.tokenColors.length === 0) err(`${tag}: tokenColors must be a non-empty array`);
    const seenScopes = new Map();
    for (const [i, r] of (theme.tokenColors ?? []).entries()) {
      const where = `${tag}: tokenColors[${i}] (${r.name ?? 'unnamed'})`;
      const scopes = Array.isArray(r.scope) ? r.scope : typeof r.scope === 'string' ? r.scope.split(',').map((s) => s.trim()) : [];
      if (!scopes.length) err(`${where}: missing scope`);
      if (!r.settings || typeof r.settings !== 'object') err(`${where}: missing settings`);
      const { foreground, background, fontStyle, ...rest } = r.settings ?? {};
      if (Object.keys(rest).length) err(`${where}: unknown settings ${Object.keys(rest).join(', ')}`);
      if (foreground !== undefined && !isHexColor(foreground)) err(`${where}: invalid foreground ${foreground}`);
      if (background !== undefined && !isHexColor(background)) err(`${where}: invalid background ${background}`);
      if (fontStyle !== undefined && !FONT_STYLE_RE.test(fontStyle)) err(`${where}: invalid fontStyle "${fontStyle}"`);
      for (const s of scopes) {
        if (!s || /\s{2,}|^\s|\s$/.test(s)) err(`${where}: malformed scope "${s}"`);
        if (seenScopes.has(s)) err(`${where}: duplicate scope "${s}" (also in ${seenScopes.get(s)})`);
        else seenScopes.set(s, r.name ?? `#${i}`);
      }
    }
    for (const [scope, value] of Object.entries(APPROVED[exp.key].tokens)) {
      const got = tokenForeground(theme, scope);
      if (got?.toUpperCase() !== value) err(`${tag}: approved token color for "${scope}" must be ${value} (got ${got})`);
    }

    // Semantic token colors
    const sem = theme.semanticTokenColors;
    if (!sem || typeof sem !== 'object' || Array.isArray(sem)) err(`${tag}: semanticTokenColors must be an object`);
    for (const [selector, style] of Object.entries(sem ?? {})) {
      if (!SEMANTIC_SELECTOR_RE.test(selector)) err(`${tag}: invalid semantic selector "${selector}"`);
      if (typeof style === 'string') {
        if (!isHexColor(style)) err(`${tag}: semanticTokenColors["${selector}"] invalid color ${style}`);
      } else if (style && typeof style === 'object') {
        for (const [k, v] of Object.entries(style)) {
          if (!SEMANTIC_STYLE_KEYS.has(k)) err(`${tag}: semanticTokenColors["${selector}"] unknown key "${k}"`);
          else if (k === 'foreground' && !isHexColor(v)) err(`${tag}: semanticTokenColors["${selector}"] invalid foreground ${v}`);
          else if (k === 'fontStyle' && !FONT_STYLE_RE.test(v)) err(`${tag}: semanticTokenColors["${selector}"] invalid fontStyle`);
          else if (['bold', 'italic', 'underline', 'strikethrough'].includes(k) && typeof v !== 'boolean') err(`${tag}: semanticTokenColors["${selector}"].${k} must be boolean`);
        }
      } else err(`${tag}: semanticTokenColors["${selector}"] must be a color or style object`);
    }
  }

  // Both themes should style exactly the same set of workbench colors.
  if (keySets.length === 2) {
    const [a, b] = keySets;
    const onlyA = [...a].filter((k) => !b.has(k));
    const onlyB = [...b].filter((k) => !a.has(k));
    if (onlyA.length || onlyB.length) err(`light/dark color sets differ: light-only [${onlyA}] dark-only [${onlyB}]`);
  }

  // ── Packaging exclusions ─────────────────────────────────────────
  if (existsSync(join(root, '.vscodeignore'))) {
    const ignore = read('.vscodeignore').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
    for (const needed of ['src/**', 'scripts/**', 'test/**', 'node_modules/**', '.github/**']) {
      if (!ignore.includes(needed)) err(`.vscodeignore should exclude ${needed}`);
    }
    if (ignore.some((l) => /^themes(\/|$)/.test(l) && !l.startsWith('!'))) err('.vscodeignore must not exclude themes/');
  }

  return { errors, warnings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { errors, warnings } = validate();
  for (const w of warnings) console.warn(`⚠ ${w}`);
  if (errors.length) {
    for (const e of errors) console.error(`✖ ${e}`);
    console.error(`\nValidation failed with ${errors.length} error(s).`);
    process.exit(1);
  }
  console.log('✔ Manifest, theme files, color identifiers, token rules and semantic rules are valid.');
}
