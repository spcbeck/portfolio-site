/**
 * Japanese Metabolism Architectural Elevation Canvas Engine (1960s)
 * Renders cast-in-place raw concrete megastructure cores, space-frame trusses,
 * and cantilevered Nakagin-style plug-in capsules with circular porthole windows
 * that glide with smooth vertical parallax on scroll.
 */

export class MetabolismCanvas {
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
    return document.documentElement.getAttribute('data-theme') === 'metabolism';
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

  drawDraftingGrid(ctx, w, h) {
    const minorStep = 32;
    const majorStep = 160;
    const offset = (this.scrollY * 0.12) % majorStep;

    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(30, 34, 38, 0.055)';
    ctx.beginPath();
    for (let x = 0; x <= w; x += minorStep) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = -offset; y <= h + minorStep; y += minorStep) {
      const py = Math.round(y) + 0.5;
      ctx.moveTo(0, py);
      ctx.lineTo(w, py);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(30, 34, 38, 0.11)';
    ctx.beginPath();
    for (let x = 0; x <= w; x += majorStep) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = -offset; y <= h + majorStep; y += majorStep) {
      const py = Math.round(y) + 0.5;
      ctx.moveTo(0, py);
      ctx.lineTo(w, py);
    }
    ctx.stroke();
  }

  drawSpaceFrameTrusses(ctx, w, h) {
    const bandInterval = 420;
    const bandHeight = 46;
    const diagStep = 46;
    const offset = (this.scrollY * 0.16) % bandInterval;

    ctx.lineWidth = 1.25;
    ctx.strokeStyle = 'rgba(30, 34, 38, 0.07)';

    for (let baseY = -offset - bandInterval; baseY < h + bandInterval; baseY += bandInterval) {
      const topY = baseY;
      const botY = baseY + bandHeight;

      ctx.beginPath();
      ctx.moveTo(0, topY);
      ctx.lineTo(w, topY);
      ctx.moveTo(0, botY);
      ctx.lineTo(w, botY);

      for (let x = 0; x <= w + diagStep; x += diagStep) {
        ctx.moveTo(x, topY);
        ctx.lineTo(x, botY);
        ctx.moveTo(x, topY);
        ctx.lineTo(x + diagStep, botY);
        ctx.moveTo(x + diagStep, topY);
        ctx.lineTo(x, botY);
      }
      ctx.stroke();
    }
  }

  drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.arcTo(x + w, y, x + w, y + radius, radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
    ctx.lineTo(x + radius, y + h);
    ctx.arcTo(x, y + h, x, y + h - radius, radius);
    ctx.lineTo(x, y + radius);
    ctx.arcTo(x, y, x + radius, y, radius);
    ctx.closePath();
  }

  drawCapsule(ctx, x, y, w, h, side, isVermilionPin) {
    // Concrete drop offset
    ctx.fillStyle = 'rgba(30, 34, 38, 0.16)';
    this.drawRoundedRect(ctx, x + 4, y + 4, w, h, 8);
    ctx.fill();

    // Coupling bracket tab linking pod to core shaft
    const bracketW = 14;
    const bracketH = 16;
    const bracketX = side === 'left' ? x - bracketW + 2 : x + w - 2;
    const bracketY = y + h * 0.5 - bracketH * 0.5;
    ctx.fillStyle = '#8b8f94';
    ctx.strokeStyle = '#26292c';
    ctx.lineWidth = 1.75;
    ctx.fillRect(bracketX, bracketY, bracketW, bracketH);
    ctx.strokeRect(bracketX, bracketY, bracketW, bracketH);

    // Lock-pin dot
    ctx.fillStyle = isVermilionPin ? '#d63e22' : '#26292c';
    ctx.beginPath();
    ctx.arc(bracketX + bracketW * 0.5, bracketY + bracketH * 0.5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Prefabricated steel capsule shell
    ctx.fillStyle = '#efede6';
    ctx.strokeStyle = '#26292c';
    ctx.lineWidth = 2;
    this.drawRoundedRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    // Subtle panel seam line
    ctx.strokeStyle = 'rgba(38, 41, 44, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const seamX = side === 'left' ? x + w * 0.34 : x + w * 0.66;
    ctx.moveTo(seamX, y + 3);
    ctx.lineTo(seamX, y + h - 3);
    ctx.stroke();

    // Signature Nakagin circular porthole window
    const portholeR = Math.min(w, h) * 0.27;
    const portholeX = side === 'left' ? x + w * 0.65 : x + w * 0.35;
    const portholeY = y + h * 0.5;

    // Outer steel bezel
    ctx.fillStyle = '#26292c';
    ctx.beginPath();
    ctx.arc(portholeX, portholeY, portholeR + 3, 0, Math.PI * 2);
    ctx.fill();

    // Blueprint-teal glass interior
    const glassGrad = ctx.createRadialGradient(
      portholeX - portholeR * 0.25,
      portholeY - portholeR * 0.25,
      portholeR * 0.15,
      portholeX,
      portholeY,
      portholeR
    );
    glassGrad.addColorStop(0, '#246873');
    glassGrad.addColorStop(1, '#1c5761');
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.arc(portholeX, portholeY, portholeR, 0, Math.PI * 2);
    ctx.fill();

    // Subtle diagonal reflection glint
    ctx.save();
    ctx.beginPath();
    ctx.arc(portholeX, portholeY, portholeR - 1, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(245, 243, 237, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(portholeX - portholeR * 0.6, portholeY + portholeR * 0.35);
    ctx.lineTo(portholeX + portholeR * 0.35, portholeY - portholeR * 0.6);
    ctx.stroke();
    ctx.restore();
  }

  drawCoreShaft(ctx, shaftX, shaftW, h, side, scrollOffset, showCapsules) {
    const floorH = 96;
    const firstFloorIdx = Math.floor((scrollOffset - floorH * 2) / floorH);
    const numFloorsVisible = Math.ceil(h / floorH) + 5;

    // Cast-concrete shaft column
    ctx.fillStyle = '#c8c4ba';
    ctx.fillRect(shaftX, 0, shaftW, h);

    // Dark structural edge strokes
    ctx.strokeStyle = '#26292c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(shaftX, 0);
    ctx.lineTo(shaftX, h);
    ctx.moveTo(shaftX + shaftW, 0);
    ctx.lineTo(shaftX + shaftW, h);
    ctx.stroke();

    // Vertical rebar / utility reveal line inside concrete shaft
    ctx.strokeStyle = 'rgba(30, 34, 38, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(shaftX + shaftW * 0.5, 0);
    ctx.lineTo(shaftX + shaftW * 0.5, h);
    ctx.stroke();

    for (let i = 0; i < numFloorsVisible; i++) {
      const floorIdx = firstFloorIdx + i;
      const y = floorIdx * floorH - scrollOffset;

      // Horizontal formwork slab seam
      ctx.strokeStyle = 'rgba(38, 41, 44, 0.48)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(shaftX, y);
      ctx.lineTo(shaftX + shaftW, y);
      ctx.stroke();

      // Uchippanashi concrete tie-rod cone dots (2 rows per bay)
      ctx.fillStyle = 'rgba(30, 34, 38, 0.28)';
      const dotInset = Math.max(8, shaftW * 0.24);
      for (const rowFactor of [0.3, 0.7]) {
        const dotY = y + floorH * rowFactor;
        ctx.beginPath();
        ctx.arc(shaftX + dotInset, dotY, 1.8, 0, Math.PI * 2);
        ctx.arc(shaftX + shaftW - dotInset, dotY, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Deterministic staggered cantilevered capsules plugged into shaft
      if (showCapsules) {
        const mod = ((floorIdx % 3) + 3) % 3;
        const shouldDraw =
          (side === 'left' && (mod === 0 || mod === 1)) ||
          (side === 'right' && (mod === 1 || mod === 2));
        if (shouldDraw) {
          const capW = mod === 1 ? 82 : 68;
          const capH = 54;
          const capY = y + (floorH - capH) * 0.5;
          const capX =
            side === 'left' ? shaftX + shaftW + 10 : shaftX - 10 - capW;
          const isVermilion = Math.abs(floorIdx) % 2 === 0;
          this.drawCapsule(ctx, capX, capY, capW, capH, side, isVermilion);
        }
      }
    }
  }

  draw() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // 1. Warm cast-in-place concrete field
    ctx.fillStyle = '#d9d6ce';
    ctx.fillRect(0, 0, w, h);

    // 2. Architectural drafting grid
    this.drawDraftingGrid(ctx, w, h);

    // 3. Space-frame diagonal truss bands
    this.drawSpaceFrameTrusses(ctx, w, h);

    // 4. Twin concrete megastructure shafts flanking the central 920px reading corridor
    const coreScroll = this.scrollY * 0.28;
    const corridorHalf = 472;
    const center = w * 0.5;
    const leftCorridorEdge = center - corridorHalf;
    const rightCorridorEdge = center + corridorHalf;

    if (leftCorridorEdge >= 96) {
      // Wide desktop: full core shafts + cantilevered capsules outside content corridor
      const shaftW = Math.min(54, Math.max(36, leftCorridorEdge * 0.22));
      const leftShaftX = Math.max(18, leftCorridorEdge - 145);
      const rightShaftX = Math.min(w - shaftW - 18, rightCorridorEdge + 145 - shaftW);
      const hasRoomForCapsules = leftCorridorEdge >= 165;

      this.drawCoreShaft(ctx, leftShaftX, shaftW, h, 'left', coreScroll, hasRoomForCapsules);
      this.drawCoreShaft(ctx, rightShaftX, shaftW, h, 'right', coreScroll + 48, hasRoomForCapsules);
    } else if (w >= 480) {
      // Tablet / narrow desktop: tuck slim shafts cleanly at outer viewport margins
      const shaftW = 24;
      this.drawCoreShaft(ctx, 6, shaftW, h, 'left', coreScroll, false);
      this.drawCoreShaft(ctx, w - shaftW - 6, shaftW, h, 'right', coreScroll + 48, false);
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
 * Initializes the Japanese Metabolism Canvas engine singleton
 * @returns {MetabolismCanvas | null}
 */
export function initMetabolismCanvas() {
  const canvas = document.getElementById('metabolismCanvas');
  if (!canvas) return null;

  if (!instance) {
    instance = new MetabolismCanvas(canvas);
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
