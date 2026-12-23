// Process animations. Each one is a function of time that returns SVG from the figure kit, so any moment can be shown,
// scrubbed, tested or used as a still picture.
import { body, line, poly, type P } from '../figures/kit';
import { shearAngle } from '../lib/calc';
import { cosd, sind, tand } from '../figures/kit';

/** One caption. It starts at `at` (0 to 1). `key` is the moment used for the still picture. */
export interface Say { at: number; en: string; ar: string; key: number }
export interface Control { k: string; label: string; min: number; max: number; step: number; start: number; unit?: string; digits?: number }
export type Values = Record<string, number>;
export interface Anim { id: string; title: string; w: number; h: number; /** seconds for one round */ time: number; slide: string; say: Say[]; draw: (t: number, v: Values) => string; controls?: Control[]; note?: (v: Values) => string[]; /** plays once and stops on the last frame */ once?: boolean }

const files = import.meta.glob<{ default: Record<string, Anim[]> }>('./L*.ts');
export const loadMotion = (chapter: string): Promise<Record<string, Anim[]>> => files[`./${chapter}.ts`]?.().then(m => m.default) ?? Promise.resolve({});

export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Progress of t between a and b, 0 to 1. */
export const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const ease = (p: number) => p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mod = (a: number, n: number) => ((a % n) + n) % n;
export const move = (x: number, y: number, s: string, o = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"${o < 1 ? ` opacity="${o.toFixed(2)}"` : ''}>${s}</g>`;
export const turn = (a: number, p: P, s: string) => `<g transform="rotate(${a.toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)})">${s}</g>`;
export const fade = (o: number, s: string) => o <= 0 ? '' : o >= 1 ? s : `<g opacity="${o.toFixed(2)}">${s}</g>`;

export interface FlowIn { T: P; al: number; r: number; /** depth of cut in px */ t: number; /** chip length along the rake face */ L?: number; dist: number; gap?: number; x0?: number; x1?: number; yb?: number; tool?: number; right?: number; clear?: number }
/** Cutting with a real shear plane. A point of the work moves right with v_c. When it meets the plane it turns and moves along the rake face with r·v_c. */
export function flow({ T, al, r, t, L = 140, dist, gap = 20, x0 = 8, x1 = 392, yb = T[1] + 54, tool = L + 22, right = 384, clear = 8 }: FlowIn) {
  const phi = shearAngle(r, al), cot = 1 / tand(phi), u: P = [sind(al), -cosd(al)], n: P = [-cosd(al), -sind(al)], tc = t / r, B: P = [T[0] - t * cot, T[1] - t], sB = t * cosd(al) - t * cot * sind(al);
  const up = (s: number, d = 0): P => [T[0] + u[0] * s + n[0] * d, T[1] + u[1] * s + n[1] * d];
  /** Where the material point with mark X (from the tip) and height y is now. */
  const at = (X: number, y: number): P => { const past = X + y * cot; return past <= 0 ? [T[0] + X, T[1] - y] : [T[0] - y * cot + u[0] * r * past, T[1] - y + u[1] * r * past]; };
  const high = (X: number, y: number) => y * (cosd(al) - cot * sind(al)) + r * Math.max(0, X + y * cot);
  const work = () => body([[x0, B[1]], B, T, [x1, T[1]], [x1, yb], [x0, yb]]);
  const chip = (c = 'chip') => body([T, up(L), up(L - 7, tc * .3), up(L + 3, tc * .62), up(L - 5, tc), B], c) + line(B, T, 'sp');
  const marks = () => { let s = ''; for (let X = mod(dist, gap) - Math.ceil((T[0] - x0) / gap) * gap; r * X < L + t; X += gap) { const yk = cl(-X / cot, 0, t), q: P[] = [0, yk, t].filter((y, i, a) => !i || y > a[i - 1]).map(y => at(X, y)); if (Math.max(high(X, 0), high(X, t)) < L - 8 && q[0][0] > x0 + 2 && q[q.length - 1][0] > x0 + 2) s += poly(q, 't'); } return s; };
  const toolBody = () => body([T, up(tool), [right, up(tool)[1]], [right, T[1] - (right - T[0]) * tand(clear)]], 'tool');
  return { phi, cot, tc, u, n, B, sB, up, at, high, work, chip, marks, tool: toolBody, all: () => work() + chip() + marks() + toolBody() };
}
export const mix2 = (a: P, b: P, k: number): P => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
let clips = 0;
/** Shows only the part of s inside a rectangle. */
export const inside = (x: number, y: number, w: number, h: number, s: string) => { const id = 'mc' + (clips = (clips + 1) % 9999); return `<clipPath id="${id}"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
