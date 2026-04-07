export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    parseInt(h.substring(0, 2), 16),
    parseInt(h.substring(2, 4), 16),
    parseInt(h.substring(4, 6), 16),
  ];
}

export function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, '0'))
      .join('')
  );
}

export function lerpColor(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return rgbToHex(
    ar + (br - ar) * t,
    ag + (bg - ag) * t,
    ab + (bb - ab) * t
  );
}

export function hexToGlsl(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex);
  return [r / 255, g / 255, b / 255];
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  const [rs, gs, bs] = [r / 255, g / 255, b / 255].map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function generateRandomOklchPalette(): string[] {
  const colors: string[] = [];
  const hueStep = 360 / 5;
  const baseHue = Math.random() * 360;

  for (let i = 0; i < 5; i++) {
    const hue = (baseHue + i * hueStep + (Math.random() - 0.5) * 30) % 360;
    const lightness = 0.55 + Math.random() * 0.25;
    const chroma = 0.15 + Math.random() * 0.1;
    colors.push(oklchToHex(lightness, chroma, hue));
  }
  return colors;
}

function oklchToHex(l: number, c: number, h: number): string {
  const hRad = (h * Math.PI) / 180;
  const a = c * Math.cos(hRad);
  const b = c * Math.sin(hRad);

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;

  const lr = l_ * l_ * l_;
  const mr = m_ * m_ * m_;
  const sr = s_ * s_ * s_;

  const r = +4.0767416621 * lr - 3.3077115913 * mr + 0.2309699292 * sr;
  const g = -1.2684380046 * lr + 2.6097574011 * mr - 0.3413193965 * sr;
  const bv = -0.0041960863 * lr - 0.7034186147 * mr + 1.707614701 * sr;

  const toSrgb = (x: number) => {
    const clamped = Math.max(0, Math.min(1, x));
    return Math.round(
      (clamped <= 0.0031308
        ? 12.92 * clamped
        : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055) * 255
    );
  };

  return rgbToHex(toSrgb(r), toSrgb(g), toSrgb(bv));
}

export function generateMonoPalette(baseHex: string): string[] {
  const [r, g, b] = hexToRgb(baseHex);
  const factors = [0.3, 0.5, 0.7, 0.85, 1.0];
  return factors.map((f) =>
    rgbToHex(
      Math.round(r * f),
      Math.round(g * f),
      Math.round(b * f)
    )
  );
}

export const PRISM_SPECTRUM: [string, string, string, string, string] = [
  '#7c3aed',
  '#06b6d4',
  '#f0abfc',
  '#84cc16',
  '#fb923c',
];
