/**
 * Splendid Log Client for Portfolio Site (seanbeck.net)
 * Zero-cost, non-blocking telemetry logging to https://logs.seanbeck.net
 */

const SPLENDID_ENDPOINT = 'https://logs.seanbeck.net';
const APP_NAME = 'portfolio-site';

let queue = [];
let flushTimer = null;

function enqueue(level, message, context = {}) {
  queue.push({
    app: APP_NAME,
    env: typeof window !== 'undefined' && window.location.hostname === 'localhost' ? 'development' : 'production',
    level: level.toLowerCase(),
    message: String(message),
    context: {
      ...context,
      pathname: typeof window !== 'undefined' ? window.location.pathname : '',
      theme: typeof localStorage !== 'undefined' ? localStorage.getItem('theme') || 'default' : ''
    },
    timestamp: new Date().toISOString()
  });

  if (queue.length >= 20) {
    flush();
  } else if (!flushTimer && typeof setTimeout !== 'undefined') {
    flushTimer = setTimeout(flush, 2000);
  }
}

export async function flush() {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  if (queue.length === 0) return;

  const batch = queue.splice(0, queue.length);
  const url = `${SPLENDID_ENDPOINT}/api/v1/logs`;

  try {
    if (typeof fetch !== 'undefined') {
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(batch),
        keepalive: true
      });
    }
  } catch {
    // Fail silently to never degrade user experience
  }
}

// Unload lifecycle hook
if (typeof window !== 'undefined') {
  const handleUnload = () => {
    if (queue.length === 0) return;
    const batch = queue.splice(0, queue.length);
    const url = `${SPLENDID_ENDPOINT}/api/v1/logs`;
    if (navigator.sendBeacon) {
      navigator.sendBeacon(url, JSON.stringify(batch));
    }
  };

  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') handleUnload();
  });
  window.addEventListener('pagehide', handleUnload);

  // Global browser error listeners
  window.addEventListener('error', (event) => {
    logger.error(event.message || 'Window Error', {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    logger.error('Unhandled Promise Rejection', {
      reason: String(event.reason)
    });
  });
}

export const logger = {
  info: (message, context = {}) => enqueue('info', message, context),
  warn: (message, context = {}) => enqueue('warn', message, context),
  error: (message, context = {}) => {
    let ctx = { ...context };
    if (context instanceof Error) {
      ctx = { errorMessage: context.message, stack: context.stack };
    }
    enqueue('error', message, ctx);
  },
  debug: (message, context = {}) => enqueue('debug', message, context),
  flush
};

export default logger;
