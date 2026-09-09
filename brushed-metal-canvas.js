/**
 * Anisotropic Brushed Metal Canvas Engine
 * Simulates directional brushed aluminum grain with dynamic specular light
 * tracking based on user cursor coordinates.
 */

export class BrushedMetalCanvas {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.grainCanvas = document.createElement('canvas');
    this.grainCtx = this.grainCanvas.getContext('2d');

    this.rafId = null;
    this.isRunning = false;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    // Specular light coordinates
    this.lightX = 0.5; // Normalized [0, 1]
    this.targetLightX = 0.5;

    this.onMouseMove = this.onMouseMove.bind(this);
    this.onResize = this.onResize.bind(this);
    this.render = this.render.bind(this);

    this.prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', this.onResize, { passive: true });
    window.addEventListener('mousemove', this.onMouseMove, { passive: true });

    this.start();
  }

  setupGrain() {
    if (!this.grainCtx || this.width === 0 || this.height === 0) return;
    this.grainCanvas.width = this.width;
    this.grainCanvas.height = this.height;

    const gCtx = this.grainCtx;
    gCtx.clearRect(0, 0, this.width, this.height);

    // Render horizontal anisotropic micro-grain scratches
    gCtx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (let y = 0; y < this.height; y += 1.5) {
      if (Math.sin(y * 12.3) > 0.1) {
        gCtx.fillRect(0, y, this.width, 1);
      }
    }

    gCtx.fillStyle = 'rgba(0, 0, 0, 0.06)';
    for (let y = 1; y < this.height; y += 2) {
      if (Math.cos(y * 8.7) > 0.15) {
        gCtx.fillRect(0, y, this.width, 1);
      }
    }
  }

  handleResize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = parent.clientWidth || window.innerWidth;
    this.height = parent.clientHeight || 42;

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);

    if (this.ctx) {
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.scale(this.dpr, this.dpr);
    }

    this.setupGrain();
    this.draw();
  }

  onResize() {
    this.handleResize();
  }

  onMouseMove(e) {
    this.targetLightX = Math.max(0, Math.min(1, e.clientX / window.innerWidth));
    if (!this.isRunning) this.start();
  }

  isThemeActive() {
    const theme = document.documentElement.getAttribute('data-theme');
    return theme === 'skeuomorphic' || theme === 'aqua' || theme === 'skeuemorphic';
  }

  start() {
    if (!this.isThemeActive()) return;
    if (this.isRunning) return;

    this.isRunning = true;
    if (this.prefersReduced) {
      this.lightX = this.targetLightX;
      this.draw();
      this.isRunning = false;
      return;
    }

    this.render();
  }

  stop() {
    this.isRunning = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  render() {
    if (!this.isRunning || !this.isThemeActive()) {
      this.stop();
      return;
    }

    // Smooth lerp for specular light position
    const dx = this.targetLightX - this.lightX;
    this.lightX += dx * 0.08;

    this.draw();

    if (Math.abs(dx) < 0.001) {
      this.lightX = this.targetLightX;
      this.draw();
      this.stop();
      return;
    }

    this.rafId = requestAnimationFrame(this.render);
  }

  draw() {
    const ctx = this.ctx;
    if (!ctx) return;

    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // 1. Base Anodized Aluminum Gradient
    const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
    baseGrad.addColorStop(0, '#ededed');
    baseGrad.addColorStop(0.3, '#dedede');
    baseGrad.addColorStop(0.7, '#cccccc');
    baseGrad.addColorStop(1, '#bababa');

    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Anisotropic Specular Highlight (Moves with cursor)
    const specX = this.lightX * w;
    const specWidth = Math.max(160, w * 0.35);

    const specGrad = ctx.createRadialGradient(
      specX,
      h * 0.4,
      5,
      specX,
      h * 0.4,
      specWidth
    );
    specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
    specGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.22)');
    specGrad.addColorStop(0.75, 'rgba(255, 255, 255, 0.05)');
    specGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');

    ctx.fillStyle = specGrad;
    ctx.fillRect(0, 0, w, h);

    // Secondary ambient specular sheen
    const secX = w - specX * 0.5;
    const secGrad = ctx.createRadialGradient(secX, h * 0.5, 10, secX, h * 0.5, specWidth * 0.6);
    secGrad.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
    secGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = secGrad;
    ctx.fillRect(0, 0, w, h);

    // 3. Composite Pre-rendered Micro-Grain
    if (this.grainCanvas.width > 0) {
      ctx.drawImage(this.grainCanvas, 0, 0);
    }

    // 4. Milled Top Edge Bevel & Bottom Shadow Groove
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillRect(0, 0, w, 1);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(0, h - 1, w, 1);
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('mousemove', this.onMouseMove);
  }
}

let metalInstance = null;

/**
 * Initializes the Brushed Metal Canvas singleton
 * @returns {BrushedMetalCanvas | null}
 */
export function initBrushedMetalCanvas() {
  const canvas = document.getElementById('brushedMetalCanvas');
  if (!canvas) return null;

  if (!metalInstance) {
    metalInstance = new BrushedMetalCanvas(canvas);
    metalInstance.init();
  } else {
    if (metalInstance.isThemeActive()) {
      metalInstance.handleResize();
      metalInstance.start();
    } else {
      metalInstance.stop();
    }
  }

  return metalInstance;
}
