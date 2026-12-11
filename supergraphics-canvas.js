/**
 * Architectural Supergraphics Canvas Engine (1960s-1970s Sea Ranch Style)
 * Renders flat enamel multi-band curving wall ribbons, cropped geometric arrows,
 * concentric semicircular arches, and oversized plaster stencil typography.
 */

const BLUE = '#0052cc';
const RED = '#d92018';
const ORANGE = '#ff5c00';
const YELLOW = '#ffd000';
const BLACK = '#111111';
const WHITE = '#ffffff';
const PLASTER_TINT = '#ecece6';

export class SupergraphicsCanvas {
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

    this.anchors = {
      turn1Y: 340,
      turn3Y: 1150,
      turn5Y: 2300,
    };

    this.onScroll = this.onScroll.bind(this);
    this.onResize = this.onResize.bind(this);
    this.onLoad = this.onLoad.bind(this);
    this.render = this.render.bind(this);

    this.prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', this.onResize, { passive: true });
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('load', this.onLoad, { passive: true });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        this.measureAnchors();
        if (this.isThemeActive()) {
          this.draw();
        }
      });
    }

    this.start();
  }

  isThemeActive() {
    return document.documentElement.getAttribute('data-theme') === 'supergraphics';
  }

  getRibbonMetrics() {
    const isMobile = this.width < 768;
    const bw = isMobile ? 14 : 30;
    const maxR = Math.max(24, (this.width - 8 * bw) * 0.22);
    const R_in = Math.max(24, Math.min(isMobile ? 38 : 92, maxR));
    return { isMobile, bw, R_in };
  }

  measureAnchors() {
    const currentScroll = window.pageYOffset || document.documentElement.scrollTop || 0;
    const header = document.querySelector('header');
    const sections = document.querySelectorAll('section');
    const { bw, R_in } = this.getRibbonMetrics();
    const minSpan = 2 * R_in + 4 * bw + 260;

    let turn1Y = 340;
    if (header) {
      const headerRect = header.getBoundingClientRect();
      const headerBottom = headerRect.bottom + currentScroll;
      turn1Y = Math.max(260, headerBottom - 36);
    }

    let turn3Y = 1150;
    if (sections.length > 1) {
      const sec1Rect = sections[1].getBoundingClientRect();
      turn3Y = sec1Rect.top + currentScroll - 24;
    }
    turn3Y = Math.max(turn3Y, turn1Y + minSpan);

    let turn5Y = 2300;
    if (sections.length > 2) {
      const targetSec = sections[3] || sections[2];
      const secRect = targetSec.getBoundingClientRect();
      turn5Y = secRect.top + currentScroll - 40;
    }
    turn5Y = Math.max(turn5Y, turn3Y + minSpan);

    this.anchors = { turn1Y, turn3Y, turn5Y };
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

    this.measureAnchors();

    if (!this.isRunning && this.isThemeActive()) {
      this.draw();
    }
  }

  onResize() {
    this.handleResize();
  }

  onLoad() {
    this.measureAnchors();
    if (this.isThemeActive()) {
      this.draw();
    }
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
   * Draw Plane 1: Oversized cropped plaster wall stencil typography
   * @param {CanvasRenderingContext2D} ctx
   */
  drawPlasterStencils(ctx) {
    const w = this.width;
    const parallaxY = -this.scrollY * 0.3;
    const fontSize = Math.min(460, Math.max(220, w * 0.32));

    ctx.save();
    ctx.translate(0, parallaxY);
    ctx.fillStyle = PLASTER_TINT;
    ctx.font = `900 ${fontSize}px Inter, "Helvetica Neue", Helvetica, Arial, sans-serif`;
    ctx.textBaseline = 'top';

    // Giant cropped "S" bleeding off left edge
    ctx.textAlign = 'left';
    ctx.fillText('S', -fontSize * 0.18, 90);

    // Giant cropped "B" bleeding off right edge mid-page
    ctx.textAlign = 'right';
    ctx.fillText('B', w + fontSize * 0.14, Math.max(520, this.anchors.turn3Y * 0.42));

    // Giant cropped "70" bleeding off lower-left wall
    ctx.textAlign = 'left';
    ctx.fillText('70', -fontSize * 0.08, Math.max(920, this.anchors.turn5Y * 0.42));

    ctx.restore();
  }

  /**
   * Draw Plane 2: Monumental Sea Ranch cropped arrows, arches, and chevrons
   * @param {CanvasRenderingContext2D} ctx
   */
  drawGeometricWallGraphics(ctx) {
    const w = this.width;
    const { isMobile } = this.getRibbonMetrics();
    const parallaxY = -this.scrollY * 0.45;

    ctx.save();
    ctx.translate(0, parallaxY);

    // 1. Top-Right Diagonal Architectural Arrow (pointing down-left, 135deg)
    const arrowScale = isMobile ? 110 : 210;
    const arrowAnchorX = w + (isMobile ? 10 : 16);
    const arrowAnchorY = isMobile ? 74 : 94;

    // Offset parallel yellow geometric chevron bar behind the black arrow
    ctx.save();
    ctx.translate(arrowAnchorX - (isMobile ? 48 : 82), arrowAnchorY + (isMobile ? 36 : 58));
    ctx.rotate((135 * Math.PI) / 180);
    ctx.fillStyle = YELLOW;
    ctx.beginPath();
    ctx.moveTo(-arrowScale * 0.45, -arrowScale * 0.44);
    ctx.lineTo(arrowScale * 0.18, -arrowScale * 0.44);
    ctx.lineTo(arrowScale * 0.48, 0);
    ctx.lineTo(arrowScale * 0.18, arrowScale * 0.44);
    ctx.lineTo(-arrowScale * 0.45, arrowScale * 0.44);
    ctx.lineTo(-arrowScale * 0.15, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Solid black architectural polygon arrow
    ctx.save();
    ctx.translate(arrowAnchorX, arrowAnchorY);
    ctx.rotate((135 * Math.PI) / 180);
    ctx.fillStyle = BLACK;
    const shaftLen = arrowScale * 1.1;
    const shaftHalf = arrowScale * 0.18;
    const headLen = arrowScale * 0.56;
    const headHalf = arrowScale * 0.48;
    ctx.beginPath();
    ctx.moveTo(-shaftLen, -shaftHalf);
    ctx.lineTo(0, -shaftHalf);
    ctx.lineTo(0, -headHalf);
    ctx.lineTo(headLen, 0);
    ctx.lineTo(0, headHalf);
    ctx.lineTo(0, shaftHalf);
    ctx.lineTo(-shaftLen, shaftHalf);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. Mid-Right Concentric Supergraphic Semicircle Arch
    const outerRadius = isMobile ? 115 : 220;
    const archBand = outerRadius / 5;
    const archY = Math.max(460, this.anchors.turn3Y * 0.55);
    const archColors = [YELLOW, ORANGE, RED, BLUE];

    ctx.save();
    ctx.translate(w, archY);
    for (let i = 0; i < archColors.length; i++) {
      const r = outerRadius - i * archBand;
      ctx.fillStyle = archColors[i];
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5, false);
      ctx.closePath();
      ctx.fill();
    }
    // Crisp white inner core semicircle
    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(0, 0, outerRadius - archColors.length * archBand, Math.PI / 2, Math.PI * 1.5, false);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3. Lower-Left Giant Directional Chevron Stack
    const chevSize = isMobile ? 96 : 165;
    const chevY = Math.max(760, this.anchors.turn5Y * 0.52);
    const drawChevron = (yOffset, color) => {
      ctx.save();
      ctx.translate(-chevSize * 0.15, chevY + yOffset);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(chevSize * 0.68, chevSize * 0.48);
      ctx.lineTo(chevSize * 1.36, 0);
      ctx.lineTo(chevSize * 1.36, chevSize * 0.42);
      ctx.lineTo(chevSize * 0.68, chevSize * 0.9);
      ctx.lineTo(0, chevSize * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawChevron(0, YELLOW);
    drawChevron(chevSize * 0.58, RED);

    ctx.restore();
  }

  /**
   * Draw Plane 3: Continuous 4-band 90-degree curving enamel wall ribbon
   * @param {CanvasRenderingContext2D} ctx
   */
  drawCurvingRibbon(ctx) {
    const w = this.width;
    const { bw, R_in } = this.getRibbonMetrics();
    const { turn1Y, turn3Y, turn5Y } = this.anchors;
    const colors = [BLUE, RED, ORANGE, YELLOW];

    const cx1 = 4 * bw + R_in;
    const cx2 = w - (4 * bw + R_in);
    const cy2 = turn1Y + 2 * R_in + 4 * bw;
    const cx3 = cx2;
    const cy3 = turn3Y;
    const cx4 = cx1;
    const cy4 = turn3Y + 2 * R_in + 4 * bw;
    const cx5 = cx1;
    const cy5 = turn5Y;

    ctx.save();
    ctx.translate(0, -this.scrollY);
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    // Slight 0.6px overlap prevents subpixel anti-aliasing seams between flush bands
    ctx.lineWidth = bw + 0.6;

    for (let i = 0; i < colors.length; i++) {
      const rLeft = R_in + (3.5 - i) * bw;
      const rRight = R_in + (0.5 + i) * bw;
      const xLeft = (i + 0.5) * bw;
      const xRight = w - (3.5 - i) * bw;

      ctx.strokeStyle = colors[i];
      ctx.beginPath();

      // Vertical entry down left wall
      ctx.moveTo(xLeft, -200);
      ctx.lineTo(xLeft, turn1Y);

      // Turn 1: Down -> Right
      ctx.arc(cx1, turn1Y, rLeft, Math.PI, Math.PI / 2, true);

      // Horizontal sweep right across wall
      ctx.lineTo(cx2, turn1Y + rLeft);

      // Turn 2: Right -> Down along right wall
      ctx.arc(cx2, cy2, rRight, -Math.PI / 2, 0, false);

      // Vertical run down right wall
      ctx.lineTo(xRight, cy3);

      // Turn 3: Down -> Left
      ctx.arc(cx3, cy3, rRight, 0, Math.PI / 2, false);

      // Horizontal sweep left across wall
      ctx.lineTo(cx4, cy3 + rRight);

      // Turn 4: Left -> Down along left wall
      ctx.arc(cx4, cy4, rLeft, -Math.PI / 2, -Math.PI, true);

      // Vertical run down left wall
      ctx.lineTo(xLeft, cy5);

      // Turn 5: Down -> Right exit
      ctx.arc(cx5, cy5, rLeft, Math.PI, Math.PI / 2, true);

      // Horizontal sweep right exiting off-screen
      ctx.lineTo(w + 100, cy5 + rLeft);

      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Draw full architectural supergraphics mural
   */
  draw() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);

    this.drawPlasterStencils(this.ctx);
    this.drawGeometricWallGraphics(this.ctx);
    this.drawCurvingRibbon(this.ctx);
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('load', this.onLoad);
  }
}

let instance = null;

/**
 * Initializes the Supergraphics Canvas engine singleton
 * @returns {SupergraphicsCanvas | null}
 */
export function initSupergraphicsCanvas() {
  const canvas = document.getElementById('supergraphicsCanvas');
  if (!canvas) return null;

  if (!instance) {
    instance = new SupergraphicsCanvas(canvas);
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
