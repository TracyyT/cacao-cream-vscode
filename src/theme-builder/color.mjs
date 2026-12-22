// Small, dependency-free color helpers shared by the builder and validators.

const HEX_RE = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export function isHexColor(value) {
  return typeof value === 'string' && HEX_RE.test(value);
}

/** Parse #RGB, #RGBA, #RRGGBB or #RRGGBBAA into { r, g, b, a } (0–255, alpha 0–1). */
export function parseHex(hex) {
  if (!isHexColor(hex)) throw new Error(`Invalid hex color: ${hex}`);
  let h = hex.slice(1);
  if (h.length <= 4) h = [...h].map((c) => c + c).join('');
  const n = (i) => parseInt(h.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
}

const to2 = (v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0').toUpperCase();

export function toHex({ r, g, b, a = 1 }) {
  const base = `#${to2(r)}${to2(g)}${to2(b)}`;
  return a >= 1 ? base : base + to2(a * 255);
}

/** Return `hex` with the given opacity (0–1), as #RRGGBBAA. */
export function withAlpha(hex, alpha) {
  const c = parseHex(hex);
  return toHex({ ...c, a: alpha });
}

/** Linear blend of two opaque colors; t=0 → a, t=1 → b. */
export function mix(a, b, t) {
  const x = parseHex(a);
  const y = parseHex(b);
  return toHex({
    r: x.r + (y.r - x.r) * t,
    g: x.g + (y.g - x.g) * t,
    b: x.b + (y.b - x.b) * t,
  });
}

/** Composite a (possibly translucent) foreground over a list of layers, bottom first. */
export function composite(...layers) {
  const [bottom, ...rest] = layers;
  let acc = parseHex(bottom);
  if (acc.a < 1) throw new Error(`Bottom layer must be opaque: ${bottom}`);
  for (const layer of rest) {
    const c = parseHex(layer);
    acc = {
      r: c.r * c.a + acc.r * (1 - c.a),
      g: c.g * c.a + acc.g * (1 - c.a),
      b: c.b * c.a + acc.b * (1 - c.a),
      a: 1,
    };
  }
  return toHex(acc);
}

/** WCAG 2.x relative luminance of an opaque color. */
export function relativeLuminance(hex) {
  const { r, g, b } = parseHex(hex);
  const lin = (v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio. Translucent foregrounds are composited over the background first. */
export function contrastRatio(fg, bg) {
  const bgOpaque = parseHex(bg).a < 1 ? null : bg;
  if (!bgOpaque) throw new Error(`Background must be opaque for contrast: ${bg}`);
  const fgOpaque = composite(bg, fg);
  const l1 = relativeLuminance(fgOpaque);
  const l2 = relativeLuminance(bgOpaque);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}
