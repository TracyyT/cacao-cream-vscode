// Isolated visual check: launches VS Code with a throwaway profile, extensions
// directory and fixture workspace, applies each Cacao Cream theme, captures
// screenshots and audits rendered text contrast. Your own VS Code settings,
// extensions and profiles are never touched.
//
// Usage:
//   npm run screenshots                       # load the extension from source
//   npm run screenshots -- --vsix dist/cacao-cream-<version>.vsix
//   npm run screenshots -- --out assets/screenshots   # refresh README images
// Options: --code <cli>  (default "code"), --port <n> (default 9333), --keep (leave temp dirs)
import { execFileSync, spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, appendFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { closeBrowser, connectPage, sleep } from './cdp.mjs';
import { AUDIT_EXPRESSION } from './audit.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const codeCli = opt('code', 'code');
const port = Number(opt('port', 9333));
const vsix = opt('vsix');
const temp = mkdtempSync(join(tmpdir(), 'cacao-cream-visual-'));
const outDir = resolve(opt('out', join(temp, 'screenshots')));
const userData = join(temp, 'user-data');
const extensionsDir = join(temp, 'extensions');
const workspace = join(temp, 'workspace');
const THEMES = ['Cacao Cream Light', 'Cacao Cream Dark'];
const MOD = process.platform === 'darwin' ? 4 : 2; // Meta on macOS, Ctrl elsewhere
const SHIFT = 8;

// ── Prepare an isolated profile and fixture workspace ────────────────
mkdirSync(join(userData, 'User'), { recursive: true });
mkdirSync(extensionsDir, { recursive: true });
mkdirSync(outDir, { recursive: true });
cpSync(join(root, 'test/fixtures'), workspace, { recursive: true });
mkdirSync(join(workspace, '.vscode'), { recursive: true });
writeFileSync(
  join(workspace, '.vscode/tasks.json'),
  JSON.stringify({
    version: '2.0.0',
    tasks: [{ label: 'ANSI palette', type: 'shell', command: './ansi-colors.sh', runOptions: { runOn: 'folderOpen' }, presentation: { reveal: 'always', panel: 'dedicated', focus: false }, problemMatcher: [] }],
  }, null, 2),
);
const settingsFile = join(userData, 'User/settings.json');
const settings = {
  'workbench.colorTheme': THEMES[0],
  'workbench.startupEditor': 'none',
  'telemetry.telemetryLevel': 'off',
  'update.mode': 'none',
  'extensions.autoUpdate': false,
  'extensions.autoCheckUpdates': false,
  'extensions.ignoreRecommendations': true,
  'security.workspace.trust.enabled': false,
  'window.restoreWindows': 'none',
  'workbench.tips.enabled': false,
  'task.allowAutomaticTasks': 'on',
  'git.openRepositoryInParentFolders': 'never',
  'chat.disableAIFeatures': true,
  'workbench.secondarySideBar.defaultVisibility': 'hidden',
  'editor.fontSize': 13,
};
writeFileSync(settingsFile, JSON.stringify(settings, null, 2));

// A throwaway git repository so source-control decorations appear.
try {
  const git = (...a) => execFileSync('git', ['-c', 'user.name=fixture', '-c', 'user.email=fixture@example.invalid', ...a], { cwd: workspace, stdio: 'ignore' });
  git('init', '-q');
  git('add', 'sample.py', 'sample.rs', 'sample.go', 'sample.json');
  git('commit', '-qm', 'fixtures');
  appendFileSync(join(workspace, 'sample.py'), '# modified\n');
  unlinkSync(join(workspace, 'sample.json'));
  writeFileSync(join(workspace, '.gitignore'), 'ignored.log\n');
  writeFileSync(join(workspace, 'ignored.log'), 'log\n');
} catch {
  console.warn('git unavailable: source-control decorations will not be shown');
}

// ── Launch ──────────────────────────────────────────────────────────
const isolation = [`--user-data-dir=${userData}`, `--extensions-dir=${extensionsDir}`];
if (vsix) {
  execFileSync(codeCli, [...isolation, '--install-extension', resolve(vsix)], { stdio: 'inherit' });
  const listed = execFileSync(codeCli, [...isolation, '--list-extensions', '--show-versions'], { encoding: 'utf8' });
  console.log(`Installed in isolated profile:\n${listed}`);
}
const launchArgs = [
  ...isolation,
  '--new-window',
  '--disable-workspace-trust',
  `--remote-debugging-port=${port}`,
  ...(vsix ? [] : [`--extensionDevelopmentPath=${root}`]),
  workspace,
  join(workspace, 'sample.ts'),
];
spawn(codeCli, launchArgs, { detached: true, stdio: 'ignore' }).unref();

const page = await connectPage(port);
const report = { vscode: null, themes: {} };
try {
  await page.send('Page.enable');
  await sleep(6000); // let extensions, the language server and the task settle
  report.vscode = await page.evaluate('navigator.userAgent.match(/Code\\/([\\d.]+)/)?.[1] ?? null');

  const keys = {
    esc: () => page.key('Escape', 'Escape', 27),
    enter: () => page.key('Enter', 'Enter', 13, 0, '\r'),
    palette: () => page.key('p', 'KeyP', 80, MOD | SHIFT),
    quickOpen: () => page.key('p', 'KeyP', 80, MOD),
  };
  const command = async (name, wait = 1000) => {
    await keys.palette();
    await sleep(600);
    await page.type(name);
    await sleep(600);
    await keys.enter();
    await sleep(wait);
  };
  const open = async (file, line) => {
    await keys.quickOpen();
    await sleep(600);
    await page.type(file);
    await sleep(800);
    await keys.enter();
    await sleep(1200);
    if (line) {
      await keys.quickOpen();
      await sleep(400);
      await page.type(`:${line}`);
      await sleep(400);
      await keys.enter();
      await sleep(800);
    }
  };
  const themeState = () =>
    page.evaluate(`(() => { const wb = document.querySelector('.monaco-workbench'); const cs = getComputedStyle(wb);
      return { classes: [...wb.classList].filter((c) => /^vs|cacao/.test(c)), editor: cs.getPropertyValue('--vscode-editor-background').trim(), sideBar: cs.getPropertyValue('--vscode-sideBar-background').trim() }; })()`);
  const shot = async (name) => {
    const file = join(outDir, name);
    writeFileSync(file, await page.screenshot(1600));
    return name;
  };

  for (const theme of THEMES) {
    // Switching by editing settings.json exercises live theme switching (no restart).
    writeFileSync(settingsFile, JSON.stringify({ ...settings, 'workbench.colorTheme': theme }, null, 2));
    const slug = theme.toLowerCase().includes('light') ? 'light' : 'dark';
    let state;
    for (let i = 0; i < 20; i++) {
      await sleep(500);
      state = await themeState();
      if (state.classes.some((c) => c.endsWith(`cacao-cream-${slug}-color-theme-json`))) break;
    }
    const applied = state.classes.some((c) => c.endsWith(`cacao-cream-${slug}-color-theme-json`));
    console.log(`${theme}: ${applied ? 'applied' : 'NOT applied'} (${state.classes.join(' ')}; editor ${state.editor}, side bar ${state.sideBar})`);

    await command('Notifications: Clear All Notifications', 400);
    await command('View: Close All Editors', 400);
    await command('View: Show Explorer', 400);
    await command('Terminal: Kill All Terminals', 600);
    await command('Tasks: Rerun Last Task', 3000);
    await open('sample.ts', 44);
    await command('View: Focus Active Editor Group', 400);
    await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 4, y: 300 });
    await sleep(600);
    const files = [await shot(`${slug}.png`)];
    const audit = await page.evaluate(AUDIT_EXPRESSION);
    await open('sample.py', 30);
    files.push(await shot(`${slug}-python.png`));
    report.themes[theme] = {
      applied,
      state,
      files,
      textElements: audit.length,
      below4_5: audit.filter((a) => a.ratio < 4.5),
    };
  }
} finally {
  page.close();
  await closeBrowser(port).catch(() => {});
}

writeFileSync(join(outDir, 'visual-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(`\nScreenshots and report: ${outDir}`);
for (const [theme, r] of Object.entries(report.themes)) {
  console.log(`${theme}: ${r.textElements} text elements audited, ${r.below4_5.length} below 4.5:1`);
  for (const a of r.below4_5) console.log(`  ${a.ratio.toFixed(2)}  [${a.part}] "${a.text}"  ${a.fg} on ${a.bg}`);
}
if (!args.includes('--keep')) {
  await sleep(2000);
  for (const dir of [userData, extensionsDir, workspace]) rmSync(dir, { recursive: true, force: true });
  if (!outDir.startsWith(temp)) rmSync(temp, { recursive: true, force: true });
}
if (Object.values(report.themes).some((r) => !r.applied)) process.exit(1);
