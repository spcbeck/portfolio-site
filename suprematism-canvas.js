/**
 * Suprematism Kinetic Canvas Engine (Kazimir Malevich 1915 / 0,10 Petrograd)
 * Renders hardware-accelerated, high-DPI geometric compositions with differential
 * parallax depth and subtle cursor deflection.
 */

export class SuprematistCanvas {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rafId = null;
    this.isRunning = false;

    // Viewport dimensions & DPI
    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    // Motion physics & interpolation
    this.scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    this.targetScrollY = this.scrollY;
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;

    // Bound listeners for clean teardown
    this.onScroll = this.onScroll.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onResize = this.onResize.bind(this);
    this.render = this.render.bind(this);

    this.prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', this.onResize, { passive: true });
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('mousemove', this.onMouseMove, { passive: true });

    this.start();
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
    if (this.prefersReduced) {
      this.scrollY = this.targetScrollY;
      this.draw();
    }
  }

  onMouseMove(e) {
    // Normalized cursor offsets [-1, 1] relative to viewport center
    this.targetMouseX = (e.clientX / this.width - 0.5) * 2;
    this.targetMouseY = (e.clientY / this.height - 0.5) * 2;

    if (this.prefersReduced) {
      this.mouseX = this.targetMouseX;
      this.mouseY = this.targetMouseY;
      this.draw();
    }
  }

  isThemeActive() {
    return document.documentElement.getAttribute('data-theme') === 'suprematism';
  }

  start() {
    if (!this.isThemeActive()) return;
    if (this.isRunning) return;

    this.isRunning = true;
    if (this.prefersReduced) {
      this.draw();
      this.isRunning = false;
      return;
    }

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

    // Smooth lerp for scroll and cursor coordinates
    this.scrollY += (this.targetScrollY - this.scrollY) * 0.1;
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

    this.draw();

    this.rafId = requestAnimationFrame(this.render);
  }

  /**
   * Draw Suprematist geometric composition
   */
  draw() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const scroll = this.scrollY;
    const mx = this.mouseX * 15;
    const my = this.mouseY * 15;

    ctx.clearRect(0, 0, w, h);

    const isMobile = w < 768;

    // 1. Monumental Black Beam (High-angle anchor)
    if (!isMobile) {
      ctx.save();
      const beamX = w - 40 + mx * 0.4;
      const beamY = -120 + scroll * 0.18 + my * 0.4;
      ctx.translate(beamX, beamY);
      ctx.rotate((24 * Math.PI) / 180);
      ctx.fillStyle = '#0d0d0d';
      ctx.globalAlpha = 0.88;
      ctx.fillRect(-50, 0, 100, Math.max(950, h * 1.2));
      ctx.restore();
    }

    // 2. Dynamic Red Bar (Transverse tension)
    ctx.save();
    const redBarX = isMobile ? w - 60 + mx * 0.6 : w - 240 + mx * 0.6;
    const redBarY = (isMobile ? 220 : 280) - scroll * 0.12 + my * 0.6;
    ctx.translate(redBarX, redBarY);
    ctx.rotate((-18 * Math.PI) / 180);
    ctx.fillStyle = '#de2b18';
    ctx.globalAlpha = 0.95;
    const barWidth = isMobile ? Math.min(300, w * 0.7) : 420;
    ctx.fillRect(-barWidth / 2, -13, barWidth, 26);
    ctx.restore();

    // 3. Yellow Wedge / Acute Trapezoid
    ctx.save();
    const yellowX = isMobile ? w - 40 + mx * 0.8 : w - 90 + mx * 0.8;
    const yellowY = (isMobile ? 480 : 580) + scroll * 0.28 + my * 0.8;
    ctx.translate(yellowX, yellowY);
    ctx.rotate((14 * Math.PI) / 180);
    ctx.fillStyle = '#f6b800';
    ctx.globalAlpha = 1.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(isMobile ? 55 : 75, 20);
    ctx.lineTo(isMobile ? 35 : 45, isMobile ? 150 : 200);
    ctx.lineTo(0, isMobile ? 130 : 180);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 4. Cobalt Blue Rect (Left-flank stabilizing anchor)
    ctx.save();
    const blueX = isMobile ? 20 + mx * -0.5 : 50 + mx * -0.5;
    const blueY = (isMobile ? 200 : 220) - scroll * 0.2 + my * -0.5;
    ctx.translate(blueX, blueY);
    ctx.rotate((-8 * Math.PI) / 180);
    ctx.fillStyle = '#1339b8';
    ctx.globalAlpha = 0.92;
    ctx.fillRect(-40, -24, isMobile ? 130 : 190, 48);
    ctx.restore();

    // 5. Pure Red Disc (Floating celestial sphere)
    ctx.save();
    const circleX = (isMobile ? w * 0.08 : w * 0.06) + 38 + mx * -0.3;
    const circleY = (isMobile ? 520 : 640) + scroll * 0.1 + my * -0.3;
    ctx.translate(circleX, circleY);
    ctx.fillStyle = '#de2b18';
    ctx.globalAlpha = 0.95;
    ctx.beginPath();
    ctx.arc(0, 0, isMobile ? 30 : 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 6. Suprematist Bicolor Cross (Black & Red perpendicular axes)
    if (!isMobile) {
      ctx.save();
      const crossX = w - w * 0.12 + mx * 0.7;
      const crossY = 1150 - scroll * 0.15 + my * 0.7;
      ctx.translate(crossX, crossY);
      ctx.rotate((32 * Math.PI) / 180);

      // Black horizontal arm
      ctx.fillStyle = '#0d0d0d';
      ctx.globalAlpha = 0.9;
      ctx.fillRect(-70, -9, 140, 18);

      // Red vertical arm (offset asymmetrically in true Malevich fashion)
      ctx.fillStyle = '#de2b18';
      ctx.fillRect(-10, -51, 18, 102);

      ctx.restore();
    }
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('mousemove', this.onMouseMove);
  }
}

let instance = null;

/**
 * Initializes the Suprematist Canvas engine singleton
 * @returns {SuprematistCanvas | null}
 */
export function initSuprematistCanvas() {
  const canvas = document.getElementById('suprematistCanvas');
  if (!canvas) return null;

  if (!instance) {
    instance = new SuprematistCanvas(canvas);
    instance.init();
  } else {
    // If already initialized, update state
    if (instance.isThemeActive()) {
      instance.start();
    } else {
      instance.stop();
    }
  }

  return instance;
}
