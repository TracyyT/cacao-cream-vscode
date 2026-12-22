// Rendered-text contrast audit, evaluated inside the VS Code workbench page.
// For every visible element with its own text it composites the element's color
// (including ancestor opacity) over its effective background and reports the ratio.
// Limitation: backgrounds painted by pseudo-elements or images are not seen.

export const AUDIT_EXPRESSION = `(() => {
  const parse = (s) => {
    const m = s.match(/rgba?\\(([^)]+)\\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const over = (t, b) => ({ r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 });
  const lum = (c) => {
    const f = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const background = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    let acc = { r: 255, g: 255, b: 255, a: 1 };
    for (const l of layers.reverse()) acc = over(l, acc);
    return acc;
  };
  const opacity = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
  const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const out = [];
  const seen = new Set();
  for (const el of document.querySelectorAll('.monaco-workbench *')) {
    if (el.closest('.view-lines, .minimap, .xterm-rows, canvas, .monaco-editor .margin')) continue;
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    if (!text) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const fg = parse(cs.color);
    const op = opacity(el);
    if (!fg || op < 0.05) continue;
    const bg = background(el);
    const eff = over({ ...fg, a: fg.a * op }, bg);
    const item = { text: text.slice(0, 48), part: el.closest('.part')?.classList[1] ?? 'overlay', fg: hex(eff), bg: hex(bg), ratio: Math.round(ratio(eff, bg) * 100) / 100 };
    const k = item.part + item.text + item.fg + item.bg;
    if (!seen.has(k)) { seen.add(k); out.push(item); }
  }
  return out.sort((a, b) => a.ratio - b.ratio);
})()`;
