/**
 * Skeuomorphic Analog VU Meter Canvas Engine
 * Simulates a vintage backlit galvanometer volume unit meter with
 * authentic ballistic spring physics, mechanical overshoot, needle drop shadow,
 * and convex glass reflection.
 */

export class SkeuomorphicVuMeter {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rafId = null;
    this.isRunning = false;

    // Logical dimensions
    this.width = 180;
    this.height = 95;
    this.dpr = 1;

    // Physical angles (in degrees, 0 is straight up, negative is left, positive is right)
    this.minAngle = -38;
    this.maxAngle = 38;
    this.redZoneAngle = 14; // 0 dB threshold
    this.restAngle = -36;

    // Ballistic galvanometer simulation state
    this.angle = this.restAngle;
    this.targetAngle = this.restAngle;
    this.velocity = 0;
    this.springK = 0.14; // Spring restoration constant
    this.damping = 0.82; // Mechanical damping ratio
    this.peakGlow = 0; // Peak LED bloom decay

    // Listeners
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onMouseLeave = this.onMouseLeave.bind(this);
    this.onClick = this.onClick.bind(this);
    this.render = this.render.bind(this);

    this.prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  init() {
    this.setupDpr();
    this.canvas.addEventListener('mousemove', this.onMouseMove);
    this.canvas.addEventListener('mouseleave', this.onMouseLeave);
    this.canvas.addEventListener('click', this.onClick);

    this.start();
  }

  setupDpr() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);

    if (this.ctx) {
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.scale(this.dpr, this.dpr);
    }
  }

  isThemeActive() {
    const theme = document.documentElement.getAttribute('data-theme');
    return theme === 'skeuomorphic' || theme === 'aqua' || theme === 'skeuemorphic';
  }

  start() {
    if (!this.isThemeActive()) return;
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
  }

  /**
   * Pulses the meter with mechanical energy (e.g. from Web Audio or UI click)
   * @param {number} intensity [0.5 - 2.5]
   */
  pulse(intensity = 1.0) {
    if (!this.isThemeActive()) return;

    // Inject kinetic impulse into velocity and target
    const targetDeg = Math.min(this.maxAngle, this.minAngle + intensity * 46);
    this.targetAngle = targetDeg;
    this.velocity += intensity * 9.5;

    if (!this.isRunning) {
      this.start();
    }
  }

  onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const pivotX = this.width / 2;
    const pivotY = this.height * 0.95;

    // Angle relative to vertical
    const dx = x - pivotX;
    const dy = pivotY - y;
    const rad = Math.atan2(dx, dy);
    const deg = (rad * 180) / Math.PI;

    this.targetAngle = Math.max(this.minAngle, Math.min(this.maxAngle, deg));
    if (!this.isRunning) this.start();
  }

  onMouseLeave() {
    this.targetAngle = this.restAngle;
  }

  onClick() {
    this.pulse(1.8);
  }

  render() {
    if (!this.isRunning || !this.isThemeActive()) {
      this.stop();
      return;
    }

    this.updatePhysics();
    this.draw();

    // Check if needle has virtually settled to rest
    const isSettled =
      Math.abs(this.angle - this.restAngle) < 0.1 &&
      Math.abs(this.velocity) < 0.05 &&
      this.targetAngle === this.restAngle &&
      this.peakGlow < 0.02;

    if (isSettled) {
      this.angle = this.restAngle;
      this.velocity = 0;
      this.draw();
      this.stop();
      return;
    }

    this.rafId = requestAnimationFrame(this.render);
  }

  updatePhysics() {
    if (this.prefersReduced) {
      this.angle = this.targetAngle;
      this.targetAngle += (this.restAngle - this.targetAngle) * 0.1;
      return;
    }

    // Ballistic spring-mass-damper integration
    const springForce = (this.targetAngle - this.angle) * this.springK;
    this.velocity += springForce;
    this.velocity *= this.damping;
    this.angle += this.velocity;

    // Target naturally decays back to rest position
    this.targetAngle += (this.restAngle - this.targetAngle) * 0.07;

    // Peak LED logic: triggers when entering red zone (+0 dB)
    if (this.angle >= this.redZoneAngle) {
      this.peakGlow = 1.0;
    } else {
      this.peakGlow *= 0.88; // Exponential glow decay
    }
  }

  draw() {
    const ctx = this.ctx;
    if (!ctx) return;

    const w = this.width;
    const h = this.height;
    const pivotX = w / 2;
    const pivotY = h * 0.94;
    const radius = h * 0.76;

    ctx.clearRect(0, 0, w, h);

    // 1. Meter Dial Face & Vintage Amber Illumination
    ctx.save();
    // Rounded bezel clipping
    ctx.beginPath();
    ctx.roundRect(2, 2, w - 4, h - 4, 6);
    ctx.clip();

    // Warm radial glow from incandescent lamp positioned at bottom center
    const bgGrad = ctx.createRadialGradient(pivotX, pivotY, 10, pivotX, pivotY, h * 1.15);
    bgGrad.addColorStop(0, '#fffbe6');
    bgGrad.addColorStop(0.35, '#f5d47a');
    bgGrad.addColorStop(0.75, '#e0aa38');
    bgGrad.addColorStop(1, '#a67219');

    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Vignette border shading
    const vigGrad = ctx.createLinearGradient(0, 0, 0, h);
    vigGrad.addColorStop(0, 'rgba(0, 0, 0, 0.22)');
    vigGrad.addColorStop(0.3, 'rgba(0, 0, 0, 0.0)');
    vigGrad.addColorStop(0.85, 'rgba(0, 0, 0, 0.0)');
    vigGrad.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
    ctx.fillStyle = vigGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Arc Scales: Black Normal Range & Red Overload Zone
    ctx.lineWidth = 1.5;

    // Normal scale arc (-38 deg to +14 deg)
    ctx.strokeStyle = '#2b1c09';
    ctx.beginPath();
    ctx.arc(
      pivotX,
      pivotY,
      radius,
      ((this.minAngle - 90) * Math.PI) / 180,
      ((this.redZoneAngle - 90) * Math.PI) / 180
    );
    ctx.stroke();

    // Red scale arc (+14 deg to +38 deg)
    ctx.strokeStyle = '#cc1808';
    ctx.beginPath();
    ctx.arc(
      pivotX,
      pivotY,
      radius,
      ((this.redZoneAngle - 90) * Math.PI) / 180,
      ((this.maxAngle - 90) * Math.PI) / 180
    );
    ctx.stroke();

    // 3. Calibrated Tick Marks & Decibel Typography
    const ticks = [
      { deg: -36, label: '-20', isMajor: true },
      { deg: -29, label: '', isMajor: false },
      { deg: -23, label: '-10', isMajor: true },
      { deg: -17, label: '-7', isMajor: true },
      { deg: -11, label: '-5', isMajor: true },
      { deg: -4, label: '-3', isMajor: true },
      { deg: 2, label: '-1', isMajor: false },
      { deg: 8, label: '0', isMajor: true },
      { deg: 15, label: '+1', isMajor: false, isRed: true },
      { deg: 23, label: '+2', isMajor: true, isRed: true },
      { deg: 34, label: '+3', isMajor: true, isRed: true },
    ];

    ctx.font = '600 7.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';

    for (const t of ticks) {
      const rad = ((t.deg - 90) * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);

      const tickLen = t.isMajor ? 6 : 3.5;
      const innerR = radius - tickLen;
      const outerR = radius;

      ctx.strokeStyle = t.isRed ? '#cc1808' : '#2b1c09';
      ctx.lineWidth = t.isMajor ? 1.2 : 0.8;

      ctx.beginPath();
      ctx.moveTo(pivotX + innerR * cos, pivotY + innerR * sin);
      ctx.lineTo(pivotX + outerR * cos, pivotY + outerR * sin);
      ctx.stroke();

      if (t.label) {
        const textR = radius - tickLen - 2.5;
        const tx = pivotX + textR * cos;
        const ty = pivotY + textR * sin;

        ctx.fillStyle = t.isRed ? '#cc1808' : '#2b1c09';
        ctx.fillText(t.label, tx, ty);
      }
    }

    // Vintage VU & Audio Level Insignia
    ctx.font = '800 8px "JetBrains Mono", sans-serif';
    ctx.fillStyle = '#4a3010';
    ctx.fillText('VU', pivotX, pivotY - radius + 22);

    ctx.font = '500 5.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#6e491c';
    ctx.fillText('dB FS &bull; ANALOG', pivotX, pivotY - radius + 30);

    // 4. Peak Warning LED
    const ledX = w - 18;
    const ledY = 16;
    ctx.beginPath();
    ctx.arc(ledX, ledY, 3.5, 0, Math.PI * 2);

    if (this.peakGlow > 0.05) {
      ctx.fillStyle = '#ff2614';
      ctx.shadowColor = '#ff3311';
      ctx.shadowBlur = 10 * this.peakGlow;
      ctx.fill();
      ctx.shadowBlur = 0; // Reset shadow
    } else {
      ctx.fillStyle = '#5c1611';
      ctx.fill();
    }
    // LED Bezel Ring
    ctx.strokeStyle = '#2b130e';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = '700 5px "JetBrains Mono", monospace';
    ctx.fillStyle = this.peakGlow > 0.3 ? '#cc1808' : '#612a25';
    ctx.fillText('PEAK', ledX, ledY + 8);

    // 5. Needle Cast Shadow
    const needleRad = ((this.angle - 90) * Math.PI) / 180;
    const needleLen = radius + 2;

    ctx.save();
    ctx.translate(pivotX + 2.5, pivotY + 2.5); // Directional light shadow offset
    ctx.rotate(needleRad + Math.PI / 2);

    ctx.fillStyle = 'rgba(50, 30, 10, 0.28)';
    ctx.beginPath();
    ctx.moveTo(-1.6, 0);
    ctx.lineTo(-0.4, -needleLen);
    ctx.lineTo(0.4, -needleLen);
    ctx.lineTo(1.6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 6. Tapered Needle (Dark charcoal / bronze anodized)
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(needleRad + Math.PI / 2);

    ctx.fillStyle = '#1c150e';
    ctx.beginPath();
    ctx.moveTo(-1.6, 0);
    ctx.lineTo(-0.35, -needleLen);
    ctx.lineTo(0.35, -needleLen);
    ctx.lineTo(1.6, 0);
    ctx.closePath();
    ctx.fill();

    // Needle fine red tip
    ctx.fillStyle = '#de2b18';
    ctx.fillRect(-0.4, -needleLen, 0.8, 8);

    ctx.restore();

    // 7. Heavy Brass Pivot Hub (Concentric concentric circles)
    ctx.save();
    const hubR = 9;
    const hubGrad = ctx.createRadialGradient(pivotX - 2, pivotY - 2, 1, pivotX, pivotY, hubR);
    hubGrad.addColorStop(0, '#735224');
    hubGrad.addColorStop(0.6, '#38260e');
    hubGrad.addColorStop(1, '#1a1005');

    ctx.beginPath();
    ctx.arc(pivotX, pivotY, hubR, 0, Math.PI * 2);
    ctx.fillStyle = hubGrad;
    ctx.fill();
    ctx.strokeStyle = '#140c03';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Center screw slot
    ctx.fillStyle = '#140c03';
    ctx.fillRect(pivotX - 4, pivotY - 0.8, 8, 1.6);
    ctx.restore();

    // 8. Convex Crystal Glass Reflection & Bezel Highlight
    const glassGrad = ctx.createLinearGradient(0, 0, w, h);
    glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
    glassGrad.addColorStop(0.3, 'rgba(255, 255, 255, 0.12)');
    glassGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.0)');
    glassGrad.addColorStop(1, 'rgba(0, 0, 0, 0.18)');

    ctx.fillStyle = glassGrad;
    ctx.fillRect(0, 0, w, h);

    // Diagonal curved specular lens reflection
    ctx.beginPath();
    ctx.ellipse(w * 0.45, 12, w * 0.42, 18, -Math.PI / 16, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fill();

    // Outer bezel inner rim shadow
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(1, 1, w - 2, h - 2);

    ctx.restore();
  }

  destroy() {
    this.stop();
    this.canvas.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('mouseleave', this.onMouseLeave);
    this.canvas.removeEventListener('click', this.onClick);
  }
}

let meterInstance = null;

/**
 * Initializes the Skeuomorphic VU Meter singleton
 * @returns {SkeuomorphicVuMeter | null}
 */
export function initSkeuomorphicVuMeter() {
  const canvas = document.getElementById('skeuomorphicVuMeter');
  if (!canvas) return null;

  if (!meterInstance) {
    meterInstance = new SkeuomorphicVuMeter(canvas);
    meterInstance.init();
  } else {
    if (meterInstance.isThemeActive()) {
      meterInstance.start();
    } else {
      meterInstance.stop();
    }
  }

  return meterInstance;
}

/**
 * Pulses the VU meter (called by audio plinks or UI actions)
 * @param {number} intensity
 */
export function pulseVuMeter(intensity = 1.0) {
  if (meterInstance) {
    meterInstance.pulse(intensity);
  }
}
