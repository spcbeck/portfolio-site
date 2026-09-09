/**
 * Apple Aqua Liquid Fluid Canvas Engine (Mac OS X 10.4 Tiger / QuickTime 7)
 * Renders interactive liquid surface ripples, caustic lens refraction,
 * and fluid droplet physics when interacting with buttons and links.
 */

export class AquaLiquidCanvas {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ripples = [];
    this.rafId = null;
    this.isRunning = false;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this.onResize = this.onResize.bind(this);
    this.onClick = this.onClick.bind(this);
    this.render = this.render.bind(this);

    this.prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', this.onResize, { passive: true });
    document.addEventListener('click', this.onClick, { passive: true });
  }

  handleResize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);

    if (this.ctx) {
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.scale(this.dpr, this.dpr);
    }
  }

  onResize() {
    this.handleResize();
  }

  isThemeActive() {
    const theme = document.documentElement.getAttribute('data-theme');
    return theme === 'skeuomorphic' || theme === 'aqua' || theme === 'skeuemorphic';
  }

  onClick(e) {
    if (!this.isThemeActive() || this.prefersReduced) return;
    if (e.target.closest('a, button, select, .skeuomorphic-meter-panel, .three-col-grid > div')) {
      this.spawnRipple(e.clientX, e.clientY);
    }
  }

  /**
   * Spawns an Aqua liquid droplet ripple at (x, y)
   * @param {number} x
   * @param {number} y
   */
  spawnRipple(x, y) {
    this.ripples.push({
      x,
      y,
      radius: 8,
      maxRadius: 48,
      alpha: 0.85,
      expansionSpeed: 2.4,
      droplets: Array.from({ length: 4 }).map((_, i) => ({
        angle: (i * Math.PI) / 2 + Math.random() * 0.4,
        distance: 4,
        speed: 1.8 + Math.random() * 1.2,
        r: 2.5 + Math.random() * 1.5,
      })),
    });

    if (!this.isRunning) {
      this.start();
    }
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.render();
  }

  stop() {
    this.isRunning = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  }

  render() {
    if (!this.isThemeActive()) {
      this.ripples = [];
      this.stop();
      return;
    }

    const ctx = this.ctx;
    if (!ctx) return;

    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += r.expansionSpeed;
      r.alpha *= 0.92;

      // 1. Primary Liquid Gel Wave
      const grad = ctx.createRadialGradient(
        r.x,
        r.y - r.radius * 0.2,
        Math.max(0, r.radius * 0.4),
        r.x,
        r.y,
        r.radius
      );
      grad.addColorStop(0, `rgba(255, 255, 255, ${0.4 * r.alpha})`);
      grad.addColorStop(0.5, `rgba(130, 200, 255, ${0.35 * r.alpha})`);
      grad.addColorStop(0.85, `rgba(40, 140, 245, ${0.25 * r.alpha})`);
      grad.addColorStop(1, 'rgba(0, 80, 200, 0.0)');

      ctx.save();
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Sharp specular refraction ring
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.65 * r.alpha})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // 2. Liquid Surface Droplets
      for (const d of r.droplets) {
        d.distance += d.speed;
        d.speed *= 0.92;
        const dx = r.x + Math.cos(d.angle) * d.distance;
        const dy = r.y + Math.sin(d.angle) * d.distance;

        const dropGrad = ctx.createRadialGradient(
          dx - 1,
          dy - 1,
          0.5,
          dx,
          dy,
          d.r
        );
        dropGrad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * r.alpha})`);
        dropGrad.addColorStop(0.4, `rgba(120, 200, 255, ${0.7 * r.alpha})`);
        dropGrad.addColorStop(1, `rgba(20, 100, 220, ${0.4 * r.alpha})`);

        ctx.beginPath();
        ctx.arc(dx, dy, d.r, 0, Math.PI * 2);
        ctx.fillStyle = dropGrad;
        ctx.fill();
      }

      ctx.restore();

      if (r.alpha < 0.02 || r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
      }
    }

    if (this.ripples.length === 0) {
      this.stop();
      return;
    }

    this.rafId = requestAnimationFrame(this.render);
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('click', this.onClick);
  }
}

let aquaInstance = null;

/**
 * Initializes the Aqua Liquid Fluid Canvas singleton
 * @returns {AquaLiquidCanvas | null}
 */
export function initAquaLiquidCanvas() {
  const canvas = document.getElementById('aquaLiquidCanvas');
  if (!canvas) return null;

  if (!aquaInstance) {
    aquaInstance = new AquaLiquidCanvas(canvas);
    aquaInstance.init();
  } else {
    if (aquaInstance.isThemeActive()) {
      aquaInstance.handleResize();
    } else {
      aquaInstance.stop();
    }
  }

  return aquaInstance;
}
