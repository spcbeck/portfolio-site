/**
 * Main application module for Sean Beck's portfolio site.
 * Handles theme persistence, Supergraphics architectural mural canvas, Suprematist kinetic parallax,
 * Op Art kinetic canvas, Japanese Metabolism architectural elevation canvas, Skeuomorphic audio FX,
 * and Functionalist Style mechanical microswitch audio & hardware switch interactions.
 */

import { initSupergraphicsCanvas } from './supergraphics-canvas.js';
import { initOpArtCanvas } from './opart-canvas.js';
import { initMetabolismCanvas } from './metabolism-canvas.js';
import { initSuprematistCanvas } from './suprematism-canvas.js';
import { initSkeuomorphicVuMeter, pulseVuMeter } from './skeuomorphic-vu-meter.js';
import { initBrushedMetalCanvas } from './brushed-metal-canvas.js';
import { initAquaLiquidCanvas } from './aqua-liquid-canvas.js';
import { logger } from './logger.js';

// Valid themes and fallback resolution
export const VALID_THEMES = [
  'brutalist',
  'supergraphics',
  'suprematism',
  'skeuomorphic',
  'functionalist',
  'swiss',
  'constructivism',
  'destijl',
  'midcentury',
  'opart',
  'memphis',
  'metabolism',
];

export function resolveTheme(themeKey) {
  if (themeKey === 'rams') return 'functionalist';
  if (themeKey === 'aqua' || themeKey === 'skeuemorphic') return 'skeuomorphic';
  if (VALID_THEMES.includes(themeKey)) return themeKey;
  return 'brutalist';
}

// Migrate legacy theme keys and apply saved theme immediately
const storedTheme = typeof localStorage !== 'undefined' ? localStorage.getItem('theme') : null;
let initialTheme = resolveTheme(storedTheme);
if (storedTheme === 'rams' || storedTheme === 'aqua' || storedTheme === 'skeuemorphic') {
  localStorage.setItem('theme', initialTheme);
}
document.documentElement.setAttribute('data-theme', initialTheme);
logger.info('Portfolio site loaded', { theme: initialTheme });

/**
 * Initializes theme selector dropdown and synchronization with localStorage
 */
export function initTheme() {
  const themeSelect = document.getElementById('theme');
  if (themeSelect) {
    let currentTheme = resolveTheme(localStorage.getItem('theme'));
    themeSelect.value = currentTheme;
    themeSelect.addEventListener('change', (e) => {
      const newTheme = resolveTheme(e.target.value);
      logger.info('Theme switched', { from: currentTheme, to: newTheme });
      currentTheme = newTheme;
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      initSupergraphicsCanvas();
      initOpArtCanvas();
      initMetabolismCanvas();
      initSuprematistCanvas();
      initSkeuomorphicVuMeter();
      initBrushedMetalCanvas();
      initAquaLiquidCanvas();
    });
  }
}

/**
 * Malevich Kinetic Parallax Engine (HTML5 Canvas Engine)
 */
export const initParallax = initSuprematistCanvas;
export { initSupergraphicsCanvas, initOpArtCanvas, initMetabolismCanvas, initSuprematistCanvas };

/**
 * Skeuomorphic Web Audio Plink FX
 */
export function initSkeuomorphicAudio() {
  let audioCtx = null;
  function isSkeuomorphic() {
    const theme = document.documentElement.getAttribute('data-theme');
    return theme === 'skeuomorphic' || theme === 'skeuemorphic' || theme === 'aqua';
  }

  function playAquaPlink() {
    if (!isSkeuomorphic()) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1350, audioCtx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.22, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
      pulseVuMeter(1.8);
    } catch (e) {
      pulseVuMeter(1.5);
    }
  }

  document.addEventListener('click', (e) => {
    if (!isSkeuomorphic()) return;
    if (e.target.closest('a, button, select')) {
      playAquaPlink();
    }
  });
}
export const initAquaAudio = initSkeuomorphicAudio;
export { initSkeuomorphicVuMeter, pulseVuMeter };

/**
 * Functionalist Style Mechanical Microswitch Audio & Hardware Switch
 * The physical rocker switch acts as the master audio toggle for the functionalist theme.
 */
export function initFunctionalistSwitch() {
  let audioCtx = null;

  function isFunctionalist() {
    const theme = document.documentElement.getAttribute('data-theme');
    return theme === 'functionalist' || theme === 'rams';
  }

  // Master audio state: default is ON unless explicitly set to 'off'
  let isAudioEnabled = localStorage.getItem('functionalist-audio') !== 'off';

  function playMicroswitchClick(freq = 620, duration = 0.032) {
    if (!isFunctionalist()) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + duration);
      gain.gain.setValueAtTime(0.28, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {}
  }

  const powerSwitch = document.getElementById('functionalistPowerSwitch');
  if (powerSwitch) {
    powerSwitch.classList.toggle('is-on', isAudioEnabled);
    powerSwitch.setAttribute('aria-checked', String(isAudioEnabled));

    function toggleSwitch() {
      isAudioEnabled = !isAudioEnabled;
      powerSwitch.classList.toggle('is-on', isAudioEnabled);
      powerSwitch.setAttribute('aria-checked', String(isAudioEnabled));
      localStorage.setItem('functionalist-audio', isAudioEnabled ? 'on' : 'off');
      playMicroswitchClick(isAudioEnabled ? 880 : 360, 0.04);
    }

    powerSwitch.addEventListener('click', toggleSwitch);
    powerSwitch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleSwitch();
      }
    });
  }

  // Tactile clicks on UI interaction: only fires when master switch is ON
  document.addEventListener('click', (e) => {
    if (!isFunctionalist() || !isAudioEnabled) return;
    if (e.target.closest('#functionalistPowerSwitch')) return;
    if (e.target.closest('a, button, select, .three-col-grid > div, .functionalist-switch-tray')) {
      playMicroswitchClick(600, 0.03);
    }
  });
}

// Initialize all features once the DOM is ready
function bootstrap() {
  initTheme();
  initSupergraphicsCanvas();
  initOpArtCanvas();
  initMetabolismCanvas();
  initParallax();
  initSkeuomorphicVuMeter();
  initBrushedMetalCanvas();
  initAquaLiquidCanvas();
  initAquaAudio();
  initFunctionalistSwitch();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
