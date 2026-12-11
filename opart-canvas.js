/**
 * Op Art Kinetic Canvas Engine (1960s Bridget Riley / Victor Vasarely)
 * Renders high-contrast black-and-white undulating sinusoidal stripes that
 * shift phase smoothly on scroll for an authentic optical motion effect.
 */

export class OpArtCanvas {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rafId = null;
    this.isRunning = false;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this.scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    this.targetScrollY = this.scrollY;

    this.onScroll = this.onScroll.bind(this);
    this.onResize = this.onResize.bind(this);
    this.render = this.render.bind(this);

    this.prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', this.onResize, { passive: true });
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.start();
  }

  isThemeActive() {
    return document.documentElement.getAttribute('data-theme') === 'opart';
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

    if (!this.isRunning && this.isThemeActive()) {
      this.draw();
    }
  }

  onResize() {
    this.handleResize();
  }

  onScroll() {
    this.targetScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (this.prefersReduced && this.isThemeActive()) {
      this.scrollY = this.targetScrollY;
      this.draw();
    }
  }

  start() {
    if (!this.isThemeActive()) return;
    this.scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    this.targetScrollY = this.scrollY;
    this.handleResize();

    if (this.prefersReduced) {
      this.isRunning = false;
      this.draw();
      return;
    }

    if (this.isRunning) return;
    this.isRunning = true;
    this.rafId = requestAnimationFrame(this.render);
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
    if (!this.isRunning || !this.isThemeActive()) {
      this.stop();
      return;
    }

    this.scrollY += (this.targetScrollY - this.scrollY) * 0.14;
    this.draw();

    this.rafId = requestAnimationFrame(this.render);
  }

  /**
   * Computes x-position for stripe boundary k at vertical coordinate y
   * @param {number} k
   * @param {number} y
   * @param {number} cols
   * @param {number} colW
   * @param {number} phase
   */
  getEdgeX(k, y, cols, colW, phase) {
    const baseX = k * colW;
    const u = k / cols;
    const primaryWave = Math.sin(y * 0.011 - phase + k * 0.34) * colW * 0.44;
    const secondaryWave = Math.cos(y * 0.0055 + phase * 0.65) * colW * 0.22;
    const marginBulge = Math.sin(u * Math.PI * 2) * Math.sin(y * 0.007 + phase * 0.4) * colW * 0.24;
    return baseX + primaryWave + secondaryWave + marginBulge;
  }

  draw() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const phase = this.scrollY * 0.008;

    const cols = Math.max(22, Math.min(44, Math.round(w / 34)));
    const colW = w / cols;
    const stepY = 14;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0a0a0a';
    for (let k = -2; k <= cols + 1; k += 2) {
      ctx.beginPath();
      for (let y = 0; y <= h + stepY; y += stepY) {
        const clampedY = Math.min(y, h);
        const xLeft = this.getEdgeX(k, clampedY, cols, colW, phase);
        if (y === 0) {
          ctx.moveTo(xLeft, 0);
        } else {
          ctx.lineTo(xLeft, clampedY);
        }
      }
      for (let y = h; y >= 0; y -= stepY) {
        const xRight = this.getEdgeX(k + 1, y, cols, colW, phase);
        ctx.lineTo(xRight, y);
      }
      ctx.lineTo(this.getEdgeX(k + 1, 0, cols, colW, phase), 0);
      ctx.closePath();
      ctx.fill();
    }
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('scroll', this.onScroll);
  }
}

let instance = null;

/**
 * Initializes the Op Art Canvas engine singleton
 * @returns {OpArtCanvas | null}
 */
export function initOpArtCanvas() {
  const canvas = document.getElementById('opartCanvas');
  if (!canvas) return null;

  if (!instance) {
    instance = new OpArtCanvas(canvas);
    instance.init();
  } else {
    if (instance.isThemeActive()) {
      instance.start();
    } else {
      instance.stop();
    }
  }

  return instance;
}
