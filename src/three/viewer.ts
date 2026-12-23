// Draws a Scene with three.js. Loaded only when a 3D tool opens. It renders when something changes, never in a loop.
import { BackSide, BufferGeometry, Color, ColorManagement, DoubleSide, Float32BufferAttribute, Group, LinearSRGBColorSpace, Mesh, MeshBasicMaterial, OrthographicCamera, Scene as Root, Vector3, WebGLRenderer } from 'three';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { camera, type Scene, type View } from './view';
ColorManagement.enabled = false;

export class Viewer {
  private gl: WebGLRenderer; private root = new Root(); private cam = new OrthographicCamera(-1, 1, 1, -1, 1, 4000); private group = new Group(); w = 1; h = 1;
  constructor(canvas: HTMLCanvasElement) { this.gl = new WebGLRenderer({ canvas, antialias: true, alpha: false }); this.gl.outputColorSpace = LinearSRGBColorSpace; this.gl.setClearColor(0xffffff); this.root.add(this.group); }
  size(w: number, h: number) { this.w = w; this.h = h; this.gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.gl.setSize(w, h, false); this.group.traverse(o => { if (o instanceof LineSegments2) o.material.resolution.set(w, h); }); }
  private clear() { this.group.traverse(o => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshBasicMaterial).dispose(); } }); this.group.clear(); }
  set(s: Scene) {
    this.clear();
    // Faces with one colour share a mesh, so a scene needs only a few draw calls.
    const by = new Map<string, number[]>();
    for (const f of s.faces) { const k = f.fill + '|' + (f.alpha ?? 1) + (f.hull ? '|h' : ''), a = by.get(k) ?? []; by.set(k, a); for (let i = 1; i < f.pts.length - 1; i++) a.push(...f.pts[0], ...f.pts[i], ...f.pts[i + 1]); }
    for (const [k, a] of by) { const [c, o, hull] = k.split('|'), clear = +o < 1, g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(a, 3)); const m = new Mesh(g, new MeshBasicMaterial({ color: new Color(c), side: hull ? BackSide : DoubleSide, transparent: clear, opacity: +o, depthWrite: !clear, polygonOffset: !clear, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 })); m.renderOrder = clear ? 2 : 0; this.group.add(m); }
    for (const l of s.lines) { if (!l.segs.length) continue; const g = new LineSegmentsGeometry(); g.setPositions(l.segs.flatMap(e => [...e[0], ...e[1]])); const m = new LineSegments2(g, new LineMaterial({ color: new Color(l.color).getHex(), linewidth: l.w, dashed: !!l.dash, dashSize: 7, gapSize: 5 })); m.material.resolution.set(this.w, this.h); if (l.dash) m.computeLineDistances(); m.renderOrder = l.w > 3 ? 3 : 1; this.group.add(m); }
  }
  draw(v: View) {
    const c = camera(v, this.w, this.h), a = this.w / 2 / c.k, b = this.h / 2 / c.k; Object.assign(this.cam, { left: -a, right: a, top: b, bottom: -b }); this.cam.up.set(...c.up); this.cam.position.set(...v.c).addScaledVector(new Vector3(...c.dir), 1500); this.cam.lookAt(...v.c); this.cam.updateProjectionMatrix(); this.gl.render(this.root, this.cam);
  }
  dispose() { this.clear(); this.gl.dispose(); this.gl.forceContextLoss(); }
}
