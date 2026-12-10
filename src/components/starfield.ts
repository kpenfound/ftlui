import { LitElement, css, html } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { base } from '../styles/shared.js';

interface Star {
  x: number;
  y: number;
  z: number; // depth 0..1, nearer = bigger, faster, brighter
  tw: number; // twinkle phase
}

/**
 * Procedural drifting starfield with an optional nebula wash. Put content
 * inside; it renders above the canvas. Respects prefers-reduced-motion.
 *
 * @slot - Foreground content.
 */
export class FtlStarfield extends LitElement {
  static properties = {
    density: { type: Number },
    speed: { type: Number },
    nebula: { type: String },
    seed: { type: Number },
  };

  /** Stars per 10,000 px². */
  declare density: number;
  /** Drift speed in px/s for the nearest layer. 0 stops motion. */
  declare speed: number;
  /** CSS color for the nebula glow, or `none`. */
  declare nebula: string;
  declare seed: number;

  constructor() {
    super();
    this.density = 1.6;
    this.speed = 8;
    this.nebula = 'var(--ftl-purple)';
    this.seed = 7;
  }

  static styles = [
    base,
    css`
      :host {
        display: block;
        position: relative;
        overflow: hidden;
        background: var(--ftl-space);
        isolation: isolate;
      }
      canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: -2;
        image-rendering: pixelated;
      }
      .nebula {
        position: absolute;
        inset: -20%;
        z-index: -1;
        pointer-events: none;
        background:
          radial-gradient(ellipse 45% 35% at 72% 30%, color-mix(in srgb, var(--_neb) 34%, transparent), transparent 70%),
          radial-gradient(ellipse 35% 30% at 20% 75%, color-mix(in srgb, var(--_neb) 22%, transparent), transparent 70%);
        filter: blur(20px);
        mix-blend-mode: screen;
      }
      .content {
        position: relative;
      }
    `,
  ];

  private _stars: Star[] = [];
  private _raf = 0;
  private _last = 0;
  private _ro?: ResizeObserver;
  private _w = 0;
  private _h = 0;
  private _reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  private _rng(seed: number) {
    let s = seed >>> 0 || 1;
    return () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return ((s >>> 0) % 100000) / 100000;
    };
  }

  private _build() {
    const rand = this._rng(this.seed);
    const count = Math.round((this._w * this._h) / 10000 * this.density);
    this._stars = Array.from({ length: count }, () => ({
      x: rand() * this._w,
      y: rand() * this._h,
      z: rand() ** 2.2,
      tw: rand() * Math.PI * 2,
    }));
  }

  private _draw = (t: number) => {
    const canvas = this.renderRoot.querySelector('canvas');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dt = this._last ? Math.min(0.1, (t - this._last) / 1000) : 0;
    this._last = t;
    const moving = this.speed > 0 && !this._reduced.matches;

    ctx.clearRect(0, 0, this._w, this._h);
    for (const s of this._stars) {
      if (moving) {
        s.x -= this.speed * (0.15 + s.z) * dt;
        if (s.x < -2) s.x += this._w + 4;
      }
      const size = s.z > 0.75 ? 2 : 1;
      const twinkle = moving ? 0.75 + 0.25 * Math.sin(t / 600 + s.tw) : 1;
      const a = (0.25 + s.z * 0.75) * twinkle;
      ctx.fillStyle = s.z > 0.9 ? `rgba(200,225,255,${a})` : `rgba(255,255,255,${a})`;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), size, size);
    }
    if (moving) this._raf = requestAnimationFrame(this._draw);
  };

  private _resize = () => {
    const canvas = this.renderRoot.querySelector('canvas');
    if (!canvas) return;
    const r = this.getBoundingClientRect();
    // Draw at CSS pixel resolution: chunky stars are the point.
    this._w = Math.max(1, Math.round(r.width));
    this._h = Math.max(1, Math.round(r.height));
    canvas.width = this._w;
    canvas.height = this._h;
    this._build();
    this._restart();
  };

  private _restart = () => {
    cancelAnimationFrame(this._raf);
    this._last = 0;
    this._raf = requestAnimationFrame(this._draw);
  };

  firstUpdated() {
    this._ro = new ResizeObserver(this._resize);
    this._ro.observe(this);
    this._reduced.addEventListener('change', this._restart);
  }

  protected updated(changed: Map<string, unknown>) {
    if (changed.has('density') || changed.has('seed')) {
      if (this._w) this._build();
    }
    if (this._w) this._restart();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    cancelAnimationFrame(this._raf);
    this._ro?.disconnect();
    this._reduced.removeEventListener('change', this._restart);
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) {
      this._ro?.observe(this);
      this._reduced.addEventListener('change', this._restart);
    }
  }

  render() {
    const neb = this.nebula === 'none' ? 'transparent' : this.nebula;
    return html`
      <canvas aria-hidden="true"></canvas>
      <div class="nebula" style=${styleMap({ '--_neb': neb })} ?hidden=${this.nebula === 'none'}></div>
      <div class="content"><slot></slot></div>
    `;
  }
}
