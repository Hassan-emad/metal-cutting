// Every calculation on the site lives here. Tested against content/test-cases.json.
// Units as in the lecture: degrees, lb, inches, ft/min, horsepower. L4 symbols: al = rake angle, beta = friction angle.
const D = Math.PI / 180;

export interface OrthogonalInput {
  al: number; Fc: number; Ft: number;
  L?: number; Lc?: number; r?: number; vc?: number; t?: number; E?: number;
}
export interface OrthogonalResult {
  R: number; F: number; N: number; mu: number; beta: number; r: number; phi: number; Fs: number; Fn: number;
  tc?: number; vf?: number; vs?: number; HPs?: number; HPm?: number;
}

/** Sheet 2, problem 1: Fc and Ft in lb, r = 5.2 / 6. */
export const problem1 = { al: 10, Fc: 950, Ft: 315, r: 5.2 / 6 };

export const shearAngle = (r: number, al: number) => Math.atan2(r * Math.cos(al * D), 1 - r * Math.sin(al * D)) / D;

export function solveOrthogonal(p: OrthogonalInput): OrthogonalResult {
  const a = p.al * D;
  const F = p.Ft * Math.cos(a) + p.Fc * Math.sin(a);
  const N = p.Fc * Math.cos(a) - p.Ft * Math.sin(a); // minus: Ft pulls away from the rake face
  const r = p.r ?? (p.L && p.Lc ? p.Lc / p.L : NaN);
  const phi = shearAngle(r, p.al), f = phi * D;
  const out: OrthogonalResult = {
    R: Math.hypot(p.Fc, p.Ft), F, N, mu: F / N, beta: Math.atan2(F, N) / D, r, phi,
    Fs: p.Fc * Math.cos(f) - p.Ft * Math.sin(f), Fn: p.Ft * Math.cos(f) + p.Fc * Math.sin(f),
  };
  if (p.t) out.tc = p.t / r;
  if (p.vc) {
    out.vf = r * p.vc;
    out.vs = (p.vc * Math.cos(a)) / Math.cos(f - a);
    out.HPs = (p.Fc * p.vc) / 33000;
    if (p.E) out.HPm = out.HPs / p.E;
  }
  return out;
}

/** The four values of the live Merchant circle, with the ends of their sliders. */
export type Live = typeof problem1;
export const liveRange: Record<keyof Live, { min: number; max: number; step: number }> = { al: { min: 0, max: 40, step: 1 }, Fc: { min: 200, max: 1200, step: 5 }, Ft: { min: 50, max: 600, step: 5 }, r: { min: .3, max: .95, step: .001 } };
/** What stops a state: N or Fs would be zero or less (or so small that the drawing says nothing: under 10% of R). */
export const stops = (p: Live): 'N' | 'Fs' | undefined => { const s = solveOrthogonal(p); return s.N < .1 * s.R ? 'N' : s.Fs < .1 * s.R ? 'Fs' : undefined; };
/** Moves one value towards v and stops at the last state that can exist. */
export function moveLive(p: Live, k: keyof Live, v: number): { p: Live; stop?: 'N' | 'Fs' } {
  const { min, max, step } = liveRange[k], to = Math.min(max, Math.max(min, v)), n = Math.ceil(Math.abs(to - p[k]) / step - 1e-9), dir = Math.sign(to - p[k]);
  let at = p;
  for (let i = 1; i <= n; i++) { const q = { ...p, [k]: i === n ? to : +(p[k] + dir * i * step).toFixed(6) }, stop = stops(q); if (stop) return { p: at, stop }; at = q; }
  return { p: at };
}

/** Taylor: V · T^n = C, from two test points [V, T]. */
export function taylorFromPoints([v1, t1]: [number, number], [v2, t2]: [number, number]) {
  const n = Math.log(v2 / v1) / Math.log(t1 / t2);
  return { n, C: v1 * t1 ** n };
}
export const taylorLife = (v: number, n: number, C: number) => (C / v) ** (1 / n);
export const taylorSpeed = (T: number, n: number, C: number) => C / T ** n;

/** rpm from surface speed in ft/min and diameter in inches. */
export const rpm = (v: number, d: number) => (12 * v) / (Math.PI * d);
/** Metal removal rate in in³/min: depth (in), feed (in/rev), speed (ft/min). */
export const removalRate = (t: number, f: number, v: number) => 12 * t * f * v;
export const hpToKw = (hp: number) => hp * 0.7457;
