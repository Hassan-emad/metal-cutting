import { Cap } from '../lib/text';
export function Slider({ label, value, min, max, step = 1, unit = '', onChange, digits = 0 }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; digits?: number; onChange: (v: number) => void }) {
  return <label className="slider"><span><span><Cap>{label}</Cap></span><output>{value.toFixed(digits)}{unit}</output></span><input type="range" aria-label={label.replace('_', ' ')} aria-valuetext={value.toFixed(digits) + unit} min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} /></label>;
}
export const Choice = <T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) =>
  <div className="choice" role="group" aria-label={label}>{options.map(([k, t]) => <button key={k} aria-pressed={k === value} onClick={() => onChange(k)}><Cap>{t}</Cap></button>)}</div>;
