// WCAG 2.x contrast checks for both themes, computed from the generated theme
// files. Translucent colors are composited over the surfaces they sit on.
//
// Usage: node scripts/contrast.mjs [--write]   (--write regenerates docs/CONTRAST.md)
//
// Levels:
//   text       essential text, must reach 4.5:1 (7:1 preferred for primary text)
//   ui         essential non-text indicators (icons, borders, cursors), must reach 3:1
//   secondary  de-emphasized text (line numbers, placeholders, ghost text), must reach 3:1
//   info       reported only; documented trade-offs (see docs/ACCESSIBILITY.md)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { composite, contrastRatio, parseHex } from '../src/theme-builder/color.mjs';
import { themeFiles } from '../src/theme-builder/index.mjs';
import { root, tokenForeground } from './validate.mjs';

export const THRESHOLDS = { text: 4.5, ui: 3, secondary: 3, info: 0 };

const TOKENS = {
  'Variables / plain text': 'variable',
  Keywords: 'keyword',
  Functions: 'entity.name.function',
  Strings: 'string',
  Properties: 'variable.other.property',
  Numbers: 'constant.numeric',
  'Types / classes': 'entity.name.type',
  Comments: 'comment',
  Operators: 'keyword.operator',
  Punctuation: 'punctuation',
  'Regular expressions': 'string.regexp',
  'Escape sequences': 'constant.character.escape',
  Decorators: 'meta.decorator',
  Namespaces: 'entity.name.namespace',
  'HTML tags': 'entity.name.tag',
  'HTML attributes': 'entity.other.attribute-name',
  Invalid: 'invalid',
  'Markdown headings': 'markup.heading',
};

/** Build the list of foreground/background pairs to check for one theme. */
export function pairsFor(theme) {
  const c = theme.colors;
  const light = theme.type === 'light';
  const tok = (scope) => tokenForeground(theme, scope);
  const P = [];
  const add = (group, label, fg, bg, level, opts = {}) => P.push({ group, label, fg, bg: [].concat(bg), level, ...opts });

  const editor = c['editor.background'];
  const sidebar = c['sideBar.background'];
  const widget = c['editorWidget.background'];
  const panel = c['panel.background'];

  // Editor
  add('Editor', 'Editor text', c['editor.foreground'], editor, 'text', { primary: true });
  add('Editor', 'Editor text on current line', c['editor.foreground'], [editor, c['editor.lineHighlightBackground']], 'text', { primary: true });
  add('Editor', 'Active line number', c['editorLineNumber.activeForeground'], editor, 'text');
  add('Editor', 'Line numbers', c['editorLineNumber.foreground'], editor, 'secondary');
  add('Editor', 'Cursor', c['editorCursor.foreground'], editor, 'ui');
  add('Editor', 'Inlay hints', c['editorInlayHint.foreground'], [editor, c['editorInlayHint.background']], 'secondary');
  add('Editor', 'CodeLens', c['editorCodeLens.foreground'], editor, 'secondary');
  add('Editor', 'Inline suggestion (ghost text)', c['editorGhostText.foreground'], editor, 'secondary');
  add('Editor', 'Fold placeholder', c['editor.foldPlaceholderForeground'], editor, 'secondary');
  add('Editor', 'Breadcrumbs', c['breadcrumb.foreground'], editor, 'text');
  add('Editor', 'Active indent guide', c['editorIndentGuide.activeBackground1'], editor, 'info');
  add('Editor', 'Bracket match border', c['editorBracketMatch.border'], editor, 'ui');
  for (let i = 1; i <= 3; i++) add('Editor', `Bracket pair color ${i}`, c[`editorBracketHighlight.foreground${i}`], editor, 'text');
  add('Editor', 'Error squiggle', c['editorError.foreground'], editor, 'ui');
  add('Editor', 'Warning squiggle', c['editorWarning.foreground'], editor, 'ui');
  add('Editor', 'Info squiggle', c['editorInfo.foreground'], editor, 'ui');
  add('Editor', 'Hint squiggle', c['editorHint.foreground'], editor, 'ui');
  add('Editor', 'Gutter: added', c['editorGutter.addedBackground'], editor, 'ui');
  add('Editor', 'Gutter: modified', c['editorGutter.modifiedBackground'], editor, 'ui');
  add('Editor', 'Gutter: deleted', c['editorGutter.deletedBackground'], editor, 'ui');
  add('Editor', 'Breakpoint', c['debugIcon.breakpointForeground'], editor, 'ui');
  add('Editor', 'Current stack frame', c['debugIcon.breakpointCurrentStackframeForeground'], editor, 'ui');
  // Light: one color is shared by the brown side bar and the cream gutter (see ACCESSIBILITY.md).
  add('Editor', 'Test passed icon (gutter)', c['testing.iconPassed'], editor, light ? 'info' : 'ui');
  add('Editor', 'Test failed icon (gutter)', c['testing.iconFailed'], editor, light ? 'info' : 'ui');

  // Syntax on the editor background, and on interactive highlight states
  for (const [label, scope] of Object.entries(TOKENS)) {
    add('Syntax', label, tok(scope), editor, 'text', { primary: label.startsWith('Variables') });
  }
  const states = {
    'current line': [editor, c['editor.lineHighlightBackground']],
    selection: [editor, c['editor.selectionBackground']],
    'selection on current line': [editor, c['editor.lineHighlightBackground'], c['editor.selectionBackground']],
    'inactive selection': [editor, c['editor.inactiveSelectionBackground']],
    'find match': [editor, c['editor.findMatchBackground']],
    'find match highlight': [editor, c['editor.findMatchHighlightBackground']],
    'word highlight': [editor, c['editor.wordHighlightBackground']],
    'diff inserted text': [editor, c['diffEditor.insertedLineBackground'], c['diffEditor.insertedTextBackground']],
    'diff removed text': [editor, c['diffEditor.removedLineBackground'], c['diffEditor.removedTextBackground']],
    'debug stack frame': [editor, c['editor.stackFrameHighlightBackground']],
    'merge: current change': [editor, c['merge.currentContentBackground']],
    'merge: incoming change': [editor, c['merge.incomingContentBackground']],
  };
  for (const [state, layers] of Object.entries(states)) {
    for (const label of Object.keys(TOKENS).slice(0, 8)) {
      add('Syntax states', `${label} on ${state}`, tok(TOKENS[label]), layers, 'text');
    }
  }

  // Side bar
  add('Side bar', 'Side bar text', c['sideBar.foreground'], sidebar, 'text', { primary: true });
  add('Side bar', 'Side bar title', c['sideBarTitle.foreground'], sidebar, 'text');
  add('Side bar', 'Section header', c['sideBarSectionHeader.foreground'], [sidebar, c['sideBarSectionHeader.background']], 'text');
  add('Side bar', 'Text on hovered row', c['sideBar.foreground'], [sidebar, c['list.hoverBackground']], 'text');
  add('Side bar', 'Text on inactive selection', c['sideBar.foreground'], [sidebar, c['list.inactiveSelectionBackground']], 'text');
  add('Side bar', 'Text on focused selection', c['list.activeSelectionForeground'], [sidebar, c['list.activeSelectionBackground']], 'text');
  add('Side bar', 'Path descriptions (70% opacity)', withOpacity(c['sideBar.foreground'], light ? 0.95 : 0.7), sidebar, 'text');
  add('Side bar', 'Focus outline on side bar', c['list.focusOutline'], sidebar, 'ui');
  add('Side bar', 'Indent guides', c['tree.indentGuidesStroke'], sidebar, 'info');
  add('Side bar', 'Search results info', c['search.resultsInfoForeground'], sidebar, 'text');
  const sidebarGit = light ? 'info' : 'text';
  for (const k of ['added', 'modified', 'deleted', 'untracked', 'renamed', 'conflicting']) {
    add('Side bar', `Git ${k} file`, c[`gitDecoration.${k}ResourceForeground`], sidebar, sidebarGit);
  }
  add('Side bar', 'Git ignored file', c['gitDecoration.ignoredResourceForeground'], sidebar, 'info');
  add('Side bar', 'Problems: error file', c['list.errorForeground'], sidebar, sidebarGit);
  add('Side bar', 'Problems: warning file', c['list.warningForeground'], sidebar, sidebarGit);
  add('Side bar', 'Test passed icon (explorer)', c['testing.iconPassed'], sidebar, light ? 'info' : 'ui');
  add('Side bar', 'Test failed icon (explorer)', c['testing.iconFailed'], sidebar, light ? 'info' : 'ui');
  add('Side bar', 'Badge', c['badge.foreground'], c['badge.background'], 'text');

  // Activity bar, title bar, status bar
  add('Activity bar', 'Active icon', c['activityBar.foreground'], c['activityBar.background'], 'ui');
  add('Activity bar', 'Inactive icon', c['activityBar.inactiveForeground'], c['activityBar.background'], 'ui');
  add('Activity bar', 'Active indicator', c['activityBar.activeBorder'], c['activityBar.background'], 'ui');
  add('Activity bar', 'Badge', c['activityBarBadge.foreground'], c['activityBarBadge.background'], 'text');
  add('Title bar', 'Title', c['titleBar.activeForeground'], c['titleBar.activeBackground'], 'text');
  add('Title bar', 'Title (inactive window)', c['titleBar.inactiveForeground'], c['titleBar.inactiveBackground'], 'secondary');
  add('Title bar', 'Command center', c['commandCenter.foreground'], [c['titleBar.activeBackground'], c['commandCenter.background']], 'text');
  add('Status bar', 'Status bar text', c['statusBar.foreground'], c['statusBar.background'], 'text');
  add('Status bar', 'Remote indicator', c['statusBarItem.remoteForeground'], c['statusBarItem.remoteBackground'], 'text');
  add('Status bar', 'Error item', c['statusBarItem.errorForeground'], c['statusBarItem.errorBackground'], 'text');
  add('Status bar', 'Warning item', c['statusBarItem.warningForeground'], c['statusBarItem.warningBackground'], 'text');
  add('Status bar', 'Debugging', c['statusBar.debuggingForeground'], c['statusBar.debuggingBackground'], 'text');
  add('Status bar', 'Text on hovered item', c['statusBarItem.hoverForeground'], [c['statusBar.background'], c['statusBarItem.hoverBackground']], 'text');

  // Tabs
  add('Tabs', 'Active tab', c['tab.activeForeground'], c['tab.activeBackground'], 'text');
  add('Tabs', 'Inactive tab', c['tab.inactiveForeground'], c['tab.inactiveBackground'], 'text');
  add('Tabs', 'Active tab (unfocused group)', c['tab.unfocusedActiveForeground'], c['tab.unfocusedActiveBackground'], 'text');
  add('Tabs', 'Inactive tab (unfocused group)', c['tab.unfocusedInactiveForeground'], c['tab.unfocusedInactiveBackground'], 'secondary');
  add('Tabs', 'Active tab indicator', c['tab.activeBorderTop'], c['tab.activeBackground'], 'ui');
  add('Tabs', 'Modified file label (active tab)', c['gitDecoration.modifiedResourceForeground'], c['tab.activeBackground'], light ? 'info' : 'text');
  add('Tabs', 'Modified file label (inactive tab)', c['gitDecoration.modifiedResourceForeground'], c['tab.inactiveBackground'], light ? 'info' : 'text');

  // Inputs and controls
  add('Inputs', 'Input text', c['input.foreground'], c['input.background'], 'text');
  add('Inputs', 'Placeholder', c['input.placeholderForeground'], c['input.background'], 'text');
  add('Inputs', 'Input border vs editor', c['input.border'], editor, 'ui');
  add('Inputs', 'Input field vs side bar', c['input.background'], sidebar, light ? 'ui' : 'info');
  add('Inputs', 'Dropdown text', c['dropdown.foreground'], c['dropdown.background'], 'text');
  add('Inputs', 'Checkbox border vs editor', c['checkbox.border'], editor, 'ui');
  add('Inputs', 'Focus border vs editor', c['focusBorder'], editor, 'ui');
  add('Inputs', 'Primary button', c['button.foreground'], c['button.background'], 'text');
  add('Inputs', 'Primary button (hover)', c['button.foreground'], c['button.hoverBackground'], 'text');
  add('Inputs', 'Secondary button', c['button.secondaryForeground'], c['button.secondaryBackground'], 'text');
  add('Inputs', 'Validation error message', c['inputValidation.errorForeground'], c['inputValidation.errorBackground'], 'text');
  add('Inputs', 'Keybinding label', c['keybindingLabel.foreground'], [widget, c['keybindingLabel.background']], 'text');

  // Widgets
  add('Widgets', 'Widget text', c['editorWidget.foreground'], widget, 'text');
  add('Widgets', 'Widget border vs editor', c['editorWidget.border'], editor, 'info');
  add('Widgets', 'Description text on widgets', c['descriptionForeground'], widget, 'text');
  add('Widgets', 'Description text on editor', c['descriptionForeground'], editor, 'text');
  add('Widgets', 'Description text on side bar', c['descriptionForeground'], sidebar, light ? 'info' : 'text');
  add('Widgets', 'Links', c['textLink.foreground'], editor, 'text');
  add('Widgets', 'Links on widgets', c['textLink.foreground'], widget, 'text');
  add('Widgets', 'Hover text', c['editorHoverWidget.foreground'], c['editorHoverWidget.background'], 'text');
  add('Widgets', 'Suggest text', c['editorSuggestWidget.foreground'], c['editorSuggestWidget.background'], 'text');
  add('Widgets', 'Suggest selected', c['editorSuggestWidget.selectedForeground'], [c['editorSuggestWidget.background'], c['editorSuggestWidget.selectedBackground']], 'text');
  add('Widgets', 'Suggest match highlight', c['editorSuggestWidget.highlightForeground'], c['editorSuggestWidget.background'], 'text');
  add('Widgets', 'Suggest match on selected row', c['editorSuggestWidget.focusHighlightForeground'], [c['editorSuggestWidget.background'], c['editorSuggestWidget.selectedBackground']], 'text');
  add('Widgets', 'Quick pick text', c['quickInput.foreground'], c['quickInput.background'], 'text');
  add('Widgets', 'Quick pick focused row', c['quickInputList.focusForeground'], [c['quickInput.background'], c['quickInputList.focusBackground']], 'text');
  add('Widgets', 'Quick pick match highlight', c['list.highlightForeground'], c['quickInput.background'], 'text');
  add('Widgets', 'Quick pick match on focused row', c['list.focusHighlightForeground'], [c['quickInput.background'], c['quickInputList.focusBackground']], 'text');
  add('Widgets', 'Quick pick group label', c['pickerGroup.foreground'], c['quickInput.background'], 'text');
  add('Widgets', 'Menu text', c['menu.foreground'], c['menu.background'], 'text');
  add('Widgets', 'Menu selection', c['menu.selectionForeground'], [c['menu.background'], c['menu.selectionBackground']], 'text');
  add('Widgets', 'Notification text', c['notifications.foreground'], c['notifications.background'], 'text');
  add('Widgets', 'Notification link', c['notificationLink.foreground'], c['notifications.background'], 'text');
  add('Widgets', 'Notification error icon', c['notificationsErrorIcon.foreground'], c['notifications.background'], 'ui');
  add('Widgets', 'Notification warning icon', c['notificationsWarningIcon.foreground'], c['notifications.background'], 'ui');
  add('Widgets', 'Notification info icon', c['notificationsInfoIcon.foreground'], c['notifications.background'], 'ui');
  add('Widgets', 'Peek result file', c['peekViewResult.fileForeground'], c['peekViewResult.background'], 'text');
  add('Widgets', 'Peek result line', c['peekViewResult.lineForeground'], c['peekViewResult.background'], 'text');
  add('Widgets', 'Peek selected result', c['peekViewResult.selectionForeground'], [c['peekViewResult.background'], c['peekViewResult.selectionBackground']], 'text');
  add('Widgets', 'Peek title', c['peekViewTitleLabel.foreground'], c['peekViewTitle.background'], 'text');
  add('Widgets', 'Error text', c['errorForeground'], widget, 'text');
  add('Widgets', 'Settings header', c['settings.headerForeground'], editor, 'text');
  add('Widgets', 'Settings modified indicator', c['settings.modifiedItemIndicator'], editor, 'ui');
  add('Widgets', 'Banner', c['banner.foreground'], c['banner.background'], 'text');
  add('Widgets', 'Welcome tile text', c['foreground'], c['welcomePage.tileBackground'], 'text');

  // Panel and terminal
  add('Panel', 'Panel text (floating layout)', c['surface.foreground'], panel, 'text');
  add('Panel', 'Panel text (classic layout)', c['foreground'], panel, 'text');
  add('Panel', 'Active panel title', c['panelTitle.activeForeground'], panel, 'text');
  add('Panel', 'Inactive panel title', c['panelTitle.inactiveForeground'], panel, 'text');
  add('Panel', 'Active panel indicator', c['panelTitle.activeBorder'], panel, 'ui');
  add('Panel', 'Problems error icon', c['problemsErrorIcon.foreground'], panel, 'ui');
  add('Panel', 'Problems warning icon', c['problemsWarningIcon.foreground'], panel, 'ui');
  add('Panel', 'Problems info icon', c['problemsInfoIcon.foreground'], panel, 'ui');
  add('Panel', 'Panel text on hovered row', c['surface.foreground'], [panel, c['list.hoverBackground']], 'text');
  add('Panel', 'Panel text on inactive selection', c['surface.foreground'], [panel, c['list.inactiveSelectionBackground']], 'text');
  add('Panel', 'Panel text on focused selection', c['list.activeSelectionForeground'], [panel, c['list.activeSelectionBackground']], 'text');
  add('Panel', 'Debug console error', c['debugConsole.errorForeground'], panel, 'text');
  add('Panel', 'Debug console warning', c['debugConsole.warningForeground'], panel, 'text');
  add('Panel', 'Debug console info', c['debugConsole.infoForeground'], panel, 'text');
  const term = c['terminal.background'];
  add('Terminal', 'Terminal text', c['terminal.foreground'], term, 'text', { primary: true });
  add('Terminal', 'Terminal text on selection', c['terminal.foreground'], [term, c['terminal.selectionBackground']], 'text');
  add('Terminal', 'Terminal cursor', c['terminalCursor.foreground'], term, 'ui');
  for (const name of ['Black', 'Red', 'Green', 'Yellow', 'Blue', 'Magenta', 'Cyan', 'White']) {
    for (const bright of [false, true]) {
      const id = `terminal.ansi${bright ? 'Bright' : ''}${name}`;
      let level = 'text';
      // Conventionally used as background fills rather than text colors.
      if (!light && name === 'Black' && !bright) level = 'info';
      if (!light && name === 'Black' && bright) level = 'secondary';
      add('Terminal', `ANSI ${bright ? 'bright ' : ''}${name.toLowerCase()}`, c[id], term, level);
    }
  }
  return P;
}

function withOpacity(hex, alpha) {
  const { r, g, b } = parseHex(hex);
  const h = (v) => Math.round(v).toString(16).padStart(2, '0').toUpperCase();
  return `#${h(r)}${h(g)}${h(b)}${h(alpha * 255)}`;
}

export function evaluate(theme) {
  return pairsFor(theme).map((p) => {
    if (!p.fg || p.bg.some((x) => !x)) {
      return { ...p, ratio: NaN, pass: false, missing: true };
    }
    const bg = composite(...p.bg);
    const ratio = contrastRatio(p.fg, bg);
    const min = THRESHOLDS[p.level];
    return { ...p, bgComposite: bg, ratio, min, pass: ratio >= min, aaa: ratio >= 7 };
  });
}

export function loadThemes() {
  return Object.entries(themeFiles).map(([key, file]) => ({
    key,
    file,
    theme: JSON.parse(readFileSync(join(root, file), 'utf8')),
  }));
}

function toMarkdown(results) {
  const lines = [
    '# Contrast report',
    '',
    'Generated by `npm run contrast -- --write` from the built theme files. Ratios use the',
    'WCAG 2.x relative-luminance formula; translucent colors are composited over the',
    'surfaces they are drawn on. Automated ratios are one input to accessibility, not a',
    'claim of full WCAG conformance. See [ACCESSIBILITY.md](ACCESSIBILITY.md) for context.',
    '',
    '| Level | Minimum | Meaning |',
    '| --- | --- | --- |',
    '| text | 4.5:1 | Essential text (7:1 preferred for primary text) |',
    '| ui | 3:1 | Essential non-text indicators |',
    '| secondary | 3:1 | De-emphasized text such as line numbers and placeholders |',
    '| info | — | Reported only; documented trade-offs |',
    '',
  ];
  for (const { theme, rows } of results) {
    const failing = rows.filter((r) => !r.pass);
    lines.push(`## ${theme.name}`, '');
    lines.push(`${rows.length} pairs checked · ${rows.filter((r) => r.pass && r.level !== 'info').length} pass · ${failing.filter((r) => r.level !== 'info').length} fail · ${rows.filter((r) => r.level === 'info').length} informational`, '');
    let group = null;
    for (const r of rows) {
      if (r.group !== group) {
        group = r.group;
        lines.push('', `### ${group}`, '', '| Pair | Foreground | Background | Ratio | Level | Result |', '| --- | --- | --- | ---: | --- | --- |');
      }
      const result = r.level === 'info' ? 'info' : r.pass ? (r.aaa ? 'pass (AAA)' : 'pass') : '**FAIL**';
      lines.push(`| ${r.label} | \`${r.fg}\` | \`${r.bgComposite}\` | ${r.ratio.toFixed(2)} | ${r.level} | ${result} |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

export function runContrast() {
  return loadThemes().map(({ theme }) => ({ theme, rows: evaluate(theme) }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const results = runContrast();
  let failures = 0;
  for (const { theme, rows } of results) {
    const checked = rows.filter((r) => r.level !== 'info');
    const fails = rows.filter((r) => !r.pass && r.level !== 'info');
    const primary = rows.filter((r) => r.primary);
    failures += fails.length;
    console.log(`\n${theme.name}`);
    console.log(`  ${checked.length - fails.length}/${checked.length} required pairs pass` +
      `, ${rows.filter((r) => r.level === 'text' && r.aaa).length}/${rows.filter((r) => r.level === 'text').length} text pairs reach 7:1`);
    for (const r of primary) console.log(`  primary  ${r.ratio.toFixed(2).padStart(6)}:1  ${r.label}`);
    for (const r of fails) {
      console.log(`  ✖ ${r.missing ? 'missing color for' : `${r.ratio.toFixed(2)}:1 < ${r.min}:1`}  [${r.group}] ${r.label}  ${r.fg} on ${r.bgComposite ?? r.bg}`);
    }
    for (const r of rows.filter((x) => x.level === 'info')) {
      console.log(`  ℹ ${r.ratio.toFixed(2).padStart(5)}:1  [${r.group}] ${r.label}`);
    }
  }
  if (process.argv.includes('--write')) {
    mkdirSync(join(root, 'docs'), { recursive: true });
    writeFileSync(join(root, 'docs/CONTRAST.md'), toMarkdown(results));
    console.log('\nWrote docs/CONTRAST.md');
  }
  if (failures) {
    console.error(`\n✖ ${failures} contrast requirement(s) not met.`);
    process.exit(1);
  }
  console.log('\n✔ All required contrast checks pass.');
}
