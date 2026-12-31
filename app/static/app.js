/* ==========================================================================
   Aloud — front-end application (vanilla JS, no build step)
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Icons (inline SVG, stroke-based)
     ------------------------------------------------------------------------ */

  const ICON_PATHS = {
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    arrowUp: '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
    arrowDown: '<path d="M12 5v14"/><path d="m18 13-6 6-6-6"/>',
    chevronRight: '<path d="m9 5 7 7-7 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4L16.5 3.5Z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="m19 6-1 14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="3.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="3.5" cy="18" r="1" fill="currentColor" stroke="none"/>',
    headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h3v6H5a1 1 0 0 1-1-1v-5Z"/><path d="M20 14h-3v6h2a1 1 0 0 0 1-1v-5Z"/>',
    sparkles: '<path d="m12 3 1.9 4.8L18.7 9.7l-4.8 1.9L12 16.4l-1.9-4.8L5.3 9.7l4.8-1.9L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15.3-6.4L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.3 6.4L3 16"/><path d="M3 21v-5h5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    code: '<path d="m8 6-6 6 6 6"/><path d="m16 6 6 6-6 6"/>',
    volume: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
    play: '<path d="M7 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 7 5.5Z" fill="currentColor" stroke="none"/>',
    alert: '<path d="M10.3 4.2 2.6 17.5A1.8 1.8 0 0 0 4.2 20h15.6a1.8 1.8 0 0 0 1.6-2.5L13.7 4.2a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 16.5h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5h.01"/>',
    trophy: '<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v6a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a3 3 0 0 0 3 3"/><path d="M17 6h3v2a3 3 0 0 1-3 3"/>',
    flask: '<path d="M9 3h6"/><path d="M10 3v6.5L4.8 18.2A1.8 1.8 0 0 0 6.4 21h11.2a1.8 1.8 0 0 0 1.6-2.8L14 9.5V3"/><path d="M7.5 15h9"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    landmark: '<path d="M3 22h18"/><path d="M5 18h14"/><path d="M6 18V10M10 18V10M14 18V10M18 18V10"/><path d="M3 10h18"/><path d="M12 3 3 8h18L12 3Z"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    lightbulb: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2Z"/>',
    external: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  };

  function icon(name, className = '') {
    const body = ICON_PATHS[name] || ICON_PATHS.sparkles;
    return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  /* ------------------------------------------------------------------------
     Category styling
     ------------------------------------------------------------------------ */

  const CATEGORY_STYLES = {
    science: { accent: '#b8e04a', soft: '#eef7cf', ink: '#33471a', icon: 'flask' },
    geography: { accent: '#7ec8f5', soft: '#e2f2fd', ink: '#1d4a66', icon: 'globe' },
    technology: { accent: '#b6a4ff', soft: '#ece7ff', ink: '#3c2b7a', icon: 'cpu' },
    history: { accent: '#ffab73', soft: '#ffeadb', ink: '#753916', icon: 'landmark' },
    arts: { accent: '#ff9fc5', soft: '#ffe4ef', ink: '#6d2348', icon: 'music' },
    logic: { accent: '#ffd65a', soft: '#fff3cc', ink: '#624908', icon: 'lightbulb' },
  };

  const FALLBACK_STYLES = [
    { accent: '#7bd8c4', soft: '#dff5f0', ink: '#155247', icon: 'sparkles' },
    { accent: '#ffc46b', soft: '#fff0d6', ink: '#6b4308', icon: 'sparkles' },
    { accent: '#c3b4ff', soft: '#ede8ff', ink: '#3f2f7a', icon: 'sparkles' },
    { accent: '#ff9f8a', soft: '#ffe7e1', ink: '#6e2818', icon: 'sparkles' },
    { accent: '#9ddcf0', soft: '#e3f5fb', ink: '#1c4a5c', icon: 'sparkles' },
  ];

  function categoryStyle(category) {
    const key = String(category || '').trim().toLowerCase();
    if (CATEGORY_STYLES[key]) return { ...CATEGORY_STYLES[key], key };
    let hash = 0;
    for (const char of key) hash = (hash * 31 + char.codePointAt(0)) >>> 0;
    return { ...FALLBACK_STYLES[hash % FALLBACK_STYLES.length], key };
  }

  function styleVars(category) {
    const s = categoryStyle(category);
    return `--accent:${s.accent};--accent-soft:${s.soft};--accent-ink:${s.ink};`;
  }

  /* ------------------------------------------------------------------------
     Constants, state, elements
     ------------------------------------------------------------------------ */

  const LETTERS = 'ABCDEFGH';
  const SAMPLE_QUESTION = 'Which planet is known as the Red Planet?';
  const PRAISE = ['That’s the one.', 'Exactly right.', 'Nailed it.', 'Spot on.'];

  const state = {
    view: 'loading',
    quizzes: [],
    stats: null,
    health: null,
    filters: { category: 'all', search: '' },
    activeQuiz: null,
    attempt: null,
    index: 0,
    answerState: null,
    answering: false,
    live: { answered: 0, correct: 0 },
    timerId: null,
    results: null,
    starting: false,
    transitioning: false,
    builder: null,
    confirmResolver: null,
    confirmOpener: null,
    openingBuilder: false,
  };

  let els = {};
  const ttsCache = new Map();
  let ttsActive = null;
  let ttsToken = 0;
  let scrollSpyQueued = false;

  /* ------------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------------ */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[char]));
  }

  function pad2(number) {
    return String(number).padStart(2, '0');
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function formatScore(value) {
    if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
    return String(Math.round(Number(value)));
  }

  function formatDuration(seconds) {
    if (seconds === null || seconds === undefined) return '—';
    const total = Math.max(0, Math.round(Number(seconds)));
    if (total < 60) return `${total}s`;
    const minutes = Math.floor(total / 60);
    const rest = total % 60;
    return `${minutes}m ${pad2(rest)}s`;
  }

  function formatTimer(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    return `${Math.floor(total / 60)}:${pad2(total % 60)}`;
  }

  function formatDate(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatRelative(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const seconds = Math.max(0, (Date.now() - date.getTime()) / 1000);
    if (seconds < 45) return 'just now';
    if (seconds < 3600) return `${Math.max(1, Math.round(seconds / 60))}m ago`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.round(seconds / 86400)}d ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function previewText(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    return clean.length > 90 ? `${clean.slice(0, 87)}…` : clean;
  }

  function scrollToSection(selector) {
    const target = $(selector);
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  function scoreTone(score) {
    if (score >= 80) return '';
    if (score >= 50) return 'attempt-score--mid';
    return 'attempt-score--low';
  }

  function apiErrorMessage(detail) {
    if (!detail) return '';
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
      return detail.map((item) => {
        if (!item || typeof item !== 'object') return String(item);
        let message = String(item.msg || 'Invalid value').replace(/^Value error,\s*/i, '');
        const location = Array.isArray(item.loc)
          ? item.loc.filter((part) => !['body', 'query', 'path'].includes(part)).join('.')
          : '';
        return location ? `${location}: ${message}` : message;
      }).join(' · ');
    }
    if (typeof detail === 'object' && detail.msg) return String(detail.msg);
    return '';
  }

  class ApiError extends Error {
    constructor(message, status = 0) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
    }
  }

  async function api(path, { method = 'GET', body } = {}) {
    const options = { method, headers: {} };
    if (body !== undefined) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
    let res;
    try {
      res = await fetch(path, options);
    } catch (_error) {
      throw new ApiError('Could not reach the Aloud server. Check that it is running, then try again.');
    }
    if (res.status === 204) return null;
    const text = await res.text();
    let data = null;
    if (text) {
      try { data = JSON.parse(text); } catch (_error) { data = null; }
    }
    if (!res.ok) {
      const message = apiErrorMessage(data && data.detail) || `Request failed (${res.status}).`;
      throw new ApiError(message, res.status);
    }
    return data;
  }

  /* ------------------------------------------------------------------------
     Toasts
     ------------------------------------------------------------------------ */

  function showToast(message, type = 'info') {
    if (!els.toastRoot) return;
    while (els.toastRoot.children.length >= 4) els.toastRoot.firstElementChild.remove();
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    const iconName = type === 'success' ? 'check' : type === 'error' ? 'alert' : 'info';
    toast.innerHTML = `${icon(iconName)}<span>${escapeHtml(message)}</span>`;
    els.toastRoot.appendChild(toast);
    const lifetime = type === 'error' ? 6200 : 4200;
    window.setTimeout(() => {
      toast.classList.add('is-leaving');
      window.setTimeout(() => toast.remove(), 240);
    }, lifetime);
  }

  /* ------------------------------------------------------------------------
     Confirm dialogs
     ------------------------------------------------------------------------ */

  function confirmAction({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = true, iconName = 'alert' }) {
    if (state.confirmResolver) resolveConfirm(false);
    return new Promise((resolve) => {
      state.confirmResolver = resolve;
      state.confirmOpener = document.activeElement;
      els.confirmRoot.innerHTML = `
        <div class="overlay overlay--confirm" data-confirm-overlay>
          <div class="confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
            <span class="confirm-icon" aria-hidden="true">${icon(iconName)}</span>
            <h2 id="confirm-title">${escapeHtml(title)}</h2>
            <p id="confirm-message">${escapeHtml(message)}</p>
            <div class="confirm-actions">
              <button class="btn btn-outline" type="button" data-confirm="cancel">${escapeHtml(cancelLabel)}</button>
              <button class="btn ${danger ? 'btn-danger' : 'btn-ink'}" type="button" data-confirm="ok">${escapeHtml(confirmLabel)}</button>
            </div>
          </div>
        </div>`;
      document.body.classList.add('no-scroll');
      requestAnimationFrame(() => {
        const cancel = $('#confirm-root [data-confirm="cancel"]');
        if (cancel) cancel.focus();
      });
    });
  }

  function resolveConfirm(value) {
    const resolve = state.confirmResolver;
    if (!resolve) return;
    state.confirmResolver = null;
    els.confirmRoot.innerHTML = '';
    if (!state.builder) document.body.classList.remove('no-scroll');
    const opener = state.confirmOpener;
    state.confirmOpener = null;
    if (opener && opener.isConnected) {
      try { opener.focus({ preventScroll: true }); } catch (_error) { /* ignore */ }
    }
    resolve(Boolean(value));
  }

  /* ------------------------------------------------------------------------
     Piper text-to-speech playback
     ------------------------------------------------------------------------ */

  function updateTtsStatus(tts) {
    if (!els.ttsStatus) return;
    els.ttsStatus.classList.remove('is-checking', 'is-offline', 'is-ready');
    if (!tts) {
      els.ttsStatus.classList.add('is-offline');
      els.ttsStatusText.textContent = 'API offline';
      els.ttsStatus.title = 'Could not reach the Aloud API.';
      return;
    }
    if (tts.available) {
      els.ttsStatus.classList.add('is-ready');
      els.ttsStatusText.textContent = tts.loaded ? 'Piper ready' : 'Piper on call';
      const label = tts.voice_label || tts.voice || 'default voice';
      els.ttsStatus.title = `${tts.engine} · ${label}${tts.model ? ` (${tts.model})` : ''}`;
    } else {
      els.ttsStatus.classList.add('is-offline');
      els.ttsStatusText.textContent = 'Voice offline';
      els.ttsStatus.title = tts.error || 'Piper TTS is not available.';
    }
  }

  async function refreshHealthQuiet() {
    try {
      const health = await api('/api/health');
      state.health = health;
      updateTtsStatus(health.tts);
    } catch (_error) {
      updateTtsStatus(null);
    }
  }

  function voiceShortName() {
    const label = state.health && state.health.tts && state.health.tts.voice_label;
    if (!label) return 'Piper';
    return label.split('·')[0].trim();
  }

  function setSpeakState(btn, stateName) {
    if (!btn || !btn.isConnected) return;
    btn.dataset.state = stateName;
    const label = btn.querySelector('.speak-label');
    if (label) {
      const idle = btn.dataset.idleLabel || 'Listen';
      label.textContent = stateName === 'loading' ? 'Loading…'
        : stateName === 'playing' ? 'Pause'
          : stateName === 'error' ? 'Try again'
            : idle;
    }
  }

  function stopSpeaking() {
    ttsToken += 1;
    if (ttsActive) setSpeakState(ttsActive.btn, 'idle');
    ttsActive = null;
    try { els.audio.pause(); } catch (_error) { /* ignore */ }
  }

  function onSpeakClick(btn) {
    const text = btn.dataset.speak || '';
    if (!text) return;
    if (ttsActive && ttsActive.btn === btn) {
      const current = btn.dataset.state;
      if (current === 'loading') return;
      if (current === 'playing') {
        try { els.audio.pause(); } catch (_error) { /* ignore */ }
        setSpeakState(btn, 'idle');
        ttsActive = null;
        return;
      }
    }
    const token = ++ttsToken;
    if (ttsActive) setSpeakState(ttsActive.btn, 'idle');
    ttsActive = { btn, token };
    try { els.audio.pause(); } catch (_error) { /* ignore */ }
    setSpeakState(btn, 'loading');
    playTts(btn, text, token);
  }

  async function playTts(btn, text, token) {
    const cacheKey = `1.00|${text}`;
    try {
      let url = ttsCache.get(cacheKey);
      if (!url) {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, speed: 1.0 }),
        });
        if (!res.ok) {
          let message = 'Piper could not read that aloud.';
          try {
            const data = await res.json();
            if (typeof data.detail === 'string') message = data.detail;
          } catch (_error) { /* ignore */ }
          refreshHealthQuiet();
          throw new ApiError(message, res.status);
        }
        const blob = await res.blob();
        url = URL.createObjectURL(blob);
        ttsCache.set(cacheKey, url);
        if (state.health && state.health.tts && !state.health.tts.loaded) refreshHealthQuiet();
      }
      if (token !== ttsToken || !btn.isConnected) return;
      try { els.audio.pause(); } catch (_error) { /* ignore */ }
      els.audio.src = url;
      try { els.audio.currentTime = 0; } catch (_error) { /* ignore */ }
      setSpeakState(btn, 'playing');
      await els.audio.play();
    } catch (error) {
      if (token !== ttsToken) return;
      if (error && error.name === 'AbortError') return;
      if (error && error.name === 'NotAllowedError') {
        setSpeakState(btn, 'idle');
        ttsActive = null;
        showToast('Your browser blocked playback. Tap the play button again to hear it.', 'error');
        return;
      }
      setSpeakState(btn, 'error');
      ttsActive = null;
      refreshHealthQuiet();
      showToast(error instanceof ApiError ? error.message : 'Could not load the Piper voice. Is the server running?', 'error');
    }
  }

  function onAudioEnded() {
    if (ttsActive) {
      setSpeakState(ttsActive.btn, 'idle');
      ttsActive = null;
    }
  }

  function onAudioError() {
    if (ttsActive && ttsActive.btn && ttsActive.btn.dataset.state === 'playing') {
      setSpeakState(ttsActive.btn, 'error');
      ttsActive = null;
      showToast('Audio playback failed. Tap the play button to try again.', 'error');
    }
  }

  function speakIcons(iconName) {
    return `
      <span class="speak-ico ico-idle">${icon(iconName)}</span>
      <span class="speak-ico ico-loading"><span class="spinner"></span></span>
      <span class="speak-ico ico-playing">${icon('pause')}</span>
      <span class="speak-ico ico-error">${icon('alert')}</span>`;
  }

  function speakButton({ text, label = '', variant = '', iconName = 'volume', className = '' }) {
    const classes = ['speak-btn', variant ? `speak-btn--${variant}` : '', className].filter(Boolean).join(' ');
    const labelHtml = label ? `<span class="speak-label">${escapeHtml(label)}</span>` : '';
    return `<button type="button" class="${classes}" data-speak="${escapeHtml(text)}" data-idle-label="${escapeHtml(label)}" data-state="idle" aria-label="Read aloud with Piper: ${escapeHtml(previewText(text))}" title="Read aloud with Piper">${speakIcons(iconName)}${labelHtml}</button>`;
  }

  /* ------------------------------------------------------------------------
     Home: loading, rendering, filtering
     ------------------------------------------------------------------------ */

  async function refreshHomeData() {
    const healthPromise = api('/api/health')
      .then((health) => {
        state.health = health;
        updateTtsStatus(health.tts);
      })
      .catch(() => updateTtsStatus(null));
    const [quizzes, stats] = await Promise.all([api('/api/quizzes'), api('/api/stats'), healthPromise]);
    state.quizzes = quizzes;
    state.stats = stats;
    if (state.filters.category !== 'all' && !quizzes.some((quiz) => quiz.category.toLowerCase() === state.filters.category)) {
      state.filters.category = 'all';
    }
  }

  function clearActiveQuizState() {
    stopTimer();
    state.activeQuiz = null;
    state.attempt = null;
    state.answerState = null;
    state.answering = false;
    state.index = 0;
    state.live = { answered: 0, correct: 0 };
    state.transitioning = false;
    state.starting = false;
  }

  async function showHome({ scrollTo = null } = {}) {
    stopTimer();
    stopSpeaking();
    clearActiveQuizState();
    state.view = 'loading';
    state.results = null;
    document.body.dataset.view = 'home';
    try {
      await refreshHomeData();
    } catch (error) {
      renderHomeError(error);
      return;
    }
    state.view = 'home';
    renderHome();
    document.title = 'Aloud — the self-quiz that speaks';
    if (scrollTo) {
      setActiveNav(scrollTo === '#progress' ? 'progress' : scrollTo === '#library' ? 'library' : 'home');
      requestAnimationFrame(() => requestAnimationFrame(() => scrollToSection(scrollTo)));
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
      setActiveNav('home');
    }
  }

  function renderHomeError(error) {
    state.view = 'error';
    document.body.dataset.view = 'home';
    setActiveNav(null);
    els.app.innerHTML = `
      <div class="error-screen">
        <span class="error-screen__icon" aria-hidden="true">${icon('alert')}</span>
        <h2>We couldn't reach the quiz library.</h2>
        <p>${escapeHtml(error && error.message ? error.message : 'The Aloud server did not respond.')}</p>
        <button class="btn btn-ink btn-lg" type="button" data-action="retry-home">${icon('refresh')} Try again</button>
      </div>`;
  }

  function waveformBars(count = 32) {
    const bars = [];
    for (let i = 0; i < count; i += 1) {
      const shape = 0.24 + 0.76 * Math.abs(Math.sin(i * 0.63) * Math.cos(i * 0.27 + 0.4));
      const height = Math.round(16 + shape * 78);
      bars.push(`<span style="--h:${height}%;--d:${((i % 11) * 0.13).toFixed(2)}s"></span>`);
    }
    return bars.join('');
  }

  function renderHome() {
    const stats = state.stats;
    const voice = voiceShortName();
    els.app.innerHTML = `
      <div class="home">
        <section class="hero" aria-labelledby="hero-title">
          <div class="hero-inner">
            <div class="hero-copy">
              <span class="eyebrow-pill"><span class="eyebrow-dot"></span> Self-quiz, spoken aloud</span>
              <h1 id="hero-title">Say it out loud.<br><em>Make it stick.</em></h1>
              <p class="hero-lede">Quizzes you can listen to. Every question and every answer is read aloud by <strong>Piper</strong> — a private voice that runs right on your machine.</p>
              <div class="hero-actions">
                <button class="btn btn-lime btn-lg" type="button" data-action="browse-quizzes">Browse quizzes ${icon('arrowDown')}</button>
                <button class="btn btn-ghost-light btn-lg" type="button" data-action="new-quiz">${icon('plus')} Build your own</button>
              </div>
              <div class="hero-meta">
                <span><i class="meta-dot"></i><strong id="hero-quiz-count">${stats.quiz_count}</strong> quizzes</span>
                <span><i class="meta-dot meta-dot--coral"></i><strong id="hero-question-count">${stats.question_count}</strong> questions</span>
                <span><i class="meta-dot meta-dot--sky"></i><strong>Piper</strong> on-device voice</span>
              </div>
            </div>
            <div class="hero-art">
              <span class="float-badge float-badge--one">${icon('lock')} On-device voice</span>
              <span class="float-badge float-badge--two">${icon('volume')} Every word, aloud</span>
              <div class="voice-card">
                <div class="voice-card-top">
                  <span class="tag-dark">Now reading</span>
                  <span class="voice-chip">${icon('volume')} ${escapeHtml(voice)} · Piper TTS</span>
                </div>
                <div class="waveform" aria-hidden="true">${waveformBars()}</div>
                <p class="voice-quote">“${escapeHtml(SAMPLE_QUESTION)}”</p>
                <div class="voice-card-foot">
                  ${speakButton({ text: SAMPLE_QUESTION, variant: '', iconName: 'play', className: 'hero-play' })}
                  <div class="voice-foot-copy">
                    <strong>Hear a sample question</strong>
                    <span>Tap play — ${escapeHtml(voice)} reads it out loud</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="section library" id="library" aria-labelledby="library-title">
          <div class="section-head section-head--library">
            <div>
              <span class="eyebrow"><span class="eyebrow-dot"></span> Quiz library</span>
              <h2 class="section-title" id="library-title">Pick your next <em>rabbit hole.</em></h2>
              <p class="section-sub">Choose a topic, press play, and let your ears do some of the studying. Every question and every answer has its own play button.</p>
            </div>
            <label class="search-box">
              ${icon('search')}
              <span class="sr-only">Search quizzes</span>
              <input id="quiz-search" type="search" placeholder="Search quizzes" autocomplete="off" value="${escapeHtml(state.filters.search)}">
            </label>
          </div>
          <div class="filter-row" id="filter-row" role="group" aria-label="Filter quizzes by category"></div>
          <div class="quiz-grid" id="quiz-grid"></div>
        </section>

        <section class="section progress" id="progress" aria-labelledby="progress-title">
          <div id="progress-content">${renderProgress()}</div>
        </section>
      </div>`;
    renderFilterChips();
    renderQuizGrid();
  }

  function renderFilterChips() {
    const row = $('#filter-row');
    if (!row) return;
    const counts = new Map();
    for (const quiz of state.quizzes) {
      const key = quiz.category.toLowerCase();
      const entry = counts.get(key) || { name: quiz.category, count: 0 };
      entry.count += 1;
      counts.set(key, entry);
    }
    const chips = [
      `<button class="chip ${state.filters.category === 'all' ? 'is-active' : ''}" type="button" data-action="filter-category" data-category="all" aria-pressed="${state.filters.category === 'all'}">All <span class="chip-count">${state.quizzes.length}</span></button>`,
    ];
    for (const [key, info] of counts) {
      const active = state.filters.category === key;
      chips.push(`<button class="chip ${active ? 'is-active' : ''}" type="button" data-action="filter-category" data-category="${escapeHtml(key)}" aria-pressed="${active}">${escapeHtml(info.name)} <span class="chip-count">${info.count}</span></button>`);
    }
    row.innerHTML = chips.join('');
  }

  function filteredQuizzes() {
    const needle = state.filters.search.trim().toLowerCase();
    const category = state.filters.category;
    return state.quizzes.filter((quiz) => {
      if (category !== 'all' && quiz.category.toLowerCase() !== category) return false;
      if (!needle) return true;
      return [quiz.title, quiz.description, quiz.category, quiz.difficulty].join(' ').toLowerCase().includes(needle);
    });
  }

  function renderQuizCard(quiz, index) {
    const style = categoryStyle(quiz.category);
    const best = quiz.best_score !== null && quiz.best_score !== undefined ? Math.round(quiz.best_score) : null;
    const count = quiz.question_count;
    const bestLine = best !== null
      ? `<span class="quiz-best">Best ${best}% · ${quiz.attempt_count} ${quiz.attempt_count === 1 ? 'run' : 'runs'}</span>`
      : '<span class="quiz-new">Not tried yet</span>';
    return `
      <article class="quiz-card" style="${styleVars(quiz.category)}--i:${index};">
        <div class="quiz-card-head">
          <span class="quiz-icon" aria-hidden="true">${icon(style.icon)}</span>
          <div class="quiz-tags">
            <span class="tag-category">${escapeHtml(quiz.category)}</span>
            <span class="diff diff--${escapeHtml(quiz.difficulty)}">${escapeHtml(quiz.difficulty)}</span>
          </div>
        </div>
        <h3>${escapeHtml(quiz.title)}</h3>
        <p class="quiz-desc">${escapeHtml(quiz.description) || 'A short quiz made by you, ready when you are.'}</p>
        <div class="quiz-foot">
          <div class="quiz-meta">
            <span><strong>${count}</strong> question${count === 1 ? '' : 's'}</span>
            ${bestLine}
          </div>
          <div class="quiz-actions">
            <button class="btn btn-ink btn-sm" type="button" data-action="start-quiz" data-quiz-id="${escapeHtml(quiz.id)}" aria-label="Start ${escapeHtml(quiz.title)}">Start ${icon('arrowRight')}</button>
            <button class="icon-btn" type="button" data-action="edit-quiz" data-quiz-id="${escapeHtml(quiz.id)}" aria-label="Edit ${escapeHtml(quiz.title)}" title="Edit quiz">${icon('edit')}</button>
            <button class="icon-btn icon-btn--danger" type="button" data-action="delete-quiz" data-quiz-id="${escapeHtml(quiz.id)}" aria-label="Delete ${escapeHtml(quiz.title)}" title="Delete quiz">${icon('trash')}</button>
          </div>
        </div>
      </article>`;
  }

  function renderQuizGrid() {
    const grid = $('#quiz-grid');
    if (!grid) return;
    const quizzes = filteredQuizzes();
    if (quizzes.length) {
      grid.innerHTML = quizzes.map((quiz, index) => renderQuizCard(quiz, index)).join('');
      return;
    }
    if (state.quizzes.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <span class="empty-state__icon" aria-hidden="true">${icon('plus')}</span>
          <h3>The library is empty.</h3>
          <p>Build your first quiz — add a few questions, mark the right answers, and Piper will read every word aloud.</p>
          <button class="btn btn-ink" type="button" data-action="new-quiz">${icon('plus')} Build your first quiz</button>
        </div>`;
      return;
    }
    const search = state.filters.search.trim();
    grid.innerHTML = `
      <div class="empty-state">
        <span class="empty-state__icon" aria-hidden="true">${icon('search')}</span>
        <h3>Nothing in this corner yet.</h3>
        <p>${search ? `No quizzes match “${escapeHtml(search)}”${state.filters.category !== 'all' ? ' in this category' : ''}.` : 'No quizzes match that filter.'} Try another word or clear the filters.</p>
        <button class="btn btn-ink" type="button" data-action="clear-filters">${icon('refresh')} Clear filters</button>
      </div>`;
  }

  function renderProgress() {
    const stats = state.stats;
    const attempts = stats.recent_attempts || [];
    const average = stats.average_score !== null && stats.average_score !== undefined ? `${formatScore(stats.average_score)}%` : '—';
    const accuracy = stats.correct_percent !== null && stats.correct_percent !== undefined ? `${formatScore(stats.correct_percent)}%` : '—';
    const attemptRows = attempts.map((attempt) => {
      const score = attempt.score_percent !== null && attempt.score_percent !== undefined ? Math.round(attempt.score_percent) : 0;
      const details = [
        `${attempt.correct_answers ?? 0}/${attempt.total_questions} correct`,
        formatRelative(attempt.completed_at),
        formatDuration(attempt.duration_seconds),
      ].filter(Boolean).join(' · ');
      return `
        <button class="attempt-row" type="button" data-action="view-attempt" data-attempt-id="${escapeHtml(attempt.id)}" aria-label="Review attempt: ${escapeHtml(attempt.quiz_title)}, ${score} percent">
          <span class="attempt-score ${scoreTone(score)}">${score}%</span>
          <span class="attempt-info">
            <strong>${escapeHtml(attempt.quiz_title)}</strong>
            <small>${escapeHtml(details)}</small>
          </span>
          <span class="attempt-chev" aria-hidden="true">${icon('chevronRight')}</span>
        </button>`;
    }).join('');

    const recentBody = attempts.length
      ? `<div class="attempt-list">${attemptRows}</div>`
      : `<div class="recent-empty">
          <span class="recent-empty__icon" aria-hidden="true">${icon('headphones')}</span>
          <h4>No attempts yet. A clean slate.</h4>
          <p>Take a quiz and your scores, times, and tricky questions will land right here.</p>
          ${state.quizzes.length
            ? `<button class="btn btn-ink btn-sm" type="button" data-action="start-random">Pick one for me ${icon('arrowRight')}</button>`
            : `<button class="btn btn-ink btn-sm" type="button" data-action="new-quiz">${icon('plus')} Build a quiz first</button>`}
        </div>`;

    return `
      <div class="progress-grid">
        <div class="progress-lead">
          <span class="eyebrow"><span class="eyebrow-dot"></span> My progress</span>
          <h2 class="section-title" id="progress-title">Small steps, <em>loud results.</em></h2>
          <p class="section-sub">Every completed quiz is saved locally, so you can watch your accuracy climb and revisit the questions that tripped you up.</p>
          <div class="stat-grid">
            <div class="stat-card stat-card--ink">
              <span class="stat-card__label">Quizzes taken</span>
              <span class="stat-card__value">${stats.completed_attempts}</span>
              <span class="stat-card__foot">${stats.completed_attempts === 1 ? 'completed run' : 'completed runs'}</span>
            </div>
            <div class="stat-card stat-card--lime">
              <span class="stat-card__label">Average score</span>
              <span class="stat-card__value">${average}</span>
              <span class="stat-card__foot">across completed quizzes</span>
            </div>
            <div class="stat-card">
              <span class="stat-card__label">Questions answered</span>
              <span class="stat-card__value">${stats.total_answered}</span>
              <span class="stat-card__foot">${stats.total_correct} correct in total</span>
            </div>
            <div class="stat-card stat-card--sky">
              <span class="stat-card__label">Accuracy</span>
              <span class="stat-card__value">${accuracy}</span>
              <span class="stat-card__foot">correct answers overall</span>
            </div>
          </div>
        </div>
        <div class="recent-panel">
          <div class="panel-head">
            <h3>Recent attempts</h3>
            <span class="panel-head__count">${attempts.length ? `Last ${attempts.length}` : 'No runs yet'}</span>
          </div>
          ${recentBody}
        </div>
      </div>`;
  }

  function updateHomeDynamic() {
    const quizCount = $('#hero-quiz-count');
    const questionCount = $('#hero-question-count');
    if (quizCount) quizCount.textContent = String(state.stats.quiz_count);
    if (questionCount) questionCount.textContent = String(state.stats.question_count);
    renderFilterChips();
    renderQuizGrid();
    const progress = $('#progress-content');
    if (progress) progress.innerHTML = renderProgress();
  }

  async function refreshHomeInPlace() {
    try {
      await refreshHomeData();
    } catch (error) {
      showToast(error.message, 'error');
      return;
    }
    updateHomeDynamic();
  }

  /* ------------------------------------------------------------------------
     Navigation, scroll spy, leaving a quiz
     ------------------------------------------------------------------------ */

  function setActiveNav(name) {
    $$('.main-nav [data-nav]').forEach((button) => {
      const active = button.dataset.nav === name;
      button.classList.toggle('is-active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  }

  function updateScrollSpy() {
    if (state.view !== 'home') return;
    const library = $('#library');
    const progress = $('#progress');
    if (!library || !progress) return;
    const probe = window.scrollY + Math.min(window.innerHeight * 0.3, 220);
    const libraryTop = library.getBoundingClientRect().top + window.scrollY - 20;
    const progressTop = progress.getBoundingClientRect().top + window.scrollY - 20;
    if (probe >= progressTop) setActiveNav('progress');
    else if (probe >= libraryTop) setActiveNav('library');
    else setActiveNav('home');
  }

  function onWindowScroll() {
    if (els.header) els.header.classList.toggle('is-scrolled', window.scrollY > 6);
    if (scrollSpyQueued) return;
    scrollSpyQueued = true;
    requestAnimationFrame(() => {
      scrollSpyQueued = false;
      updateScrollSpy();
    });
  }

  async function confirmLeavePlayer() {
    const ok = await confirmAction({
      title: 'Leave this quiz?',
      message: 'This attempt is still in progress. If you leave now, the answers from this run will not be kept.',
      confirmLabel: 'Leave quiz',
      cancelLabel: 'Keep going',
      danger: true,
    });
    if (!ok) return false;
    stopTimer();
    stopSpeaking();
    clearActiveQuizState();
    return true;
  }

  async function handleNav(target) {
    const leavingQuiz = state.view === 'player' && state.attempt && !state.attempt.completed;
    if (leavingQuiz) {
      if (!(await confirmLeavePlayer())) return;
    }
    if (target === 'home') {
      if (state.view === 'home') {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        setActiveNav('home');
        return;
      }
      await showHome();
      return;
    }
    if ((target === 'library' || target === 'progress') && state.view === 'home') {
      setActiveNav(target);
      scrollToSection(`#${target}`);
      return;
    }
    if (target === 'library' || target === 'progress') {
      await showHome({ scrollTo: `#${target}` });
    }
  }

  async function leaveQuiz() {
    if (state.view === 'player' && state.attempt && !state.attempt.completed) {
      if (!(await confirmLeavePlayer())) return;
    }
    await showHome({ scrollTo: '#library' });
  }

  async function handleNewQuizAction() {
    if (state.view === 'player' && state.attempt && !state.attempt.completed) {
      if (!(await confirmLeavePlayer())) return;
      await showHome();
    } else if (state.view === 'loading' || state.view === 'error' || state.view === 'home') {
      if (state.view !== 'home') await showHome();
      if (state.view === 'error') {
        showToast('The quiz builder needs the Aloud server. Start it, then try again.', 'error');
        return;
      }
    }
    await openBuilder(null);
  }

  /* ------------------------------------------------------------------------
     Player
     ------------------------------------------------------------------------ */

  function startTimer() {
    stopTimer();
    updateTimerDisplay();
    state.timerId = window.setInterval(updateTimerDisplay, 500);
  }

  function stopTimer() {
    if (state.timerId) {
      window.clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function updateTimerDisplay() {
    const el = $('#player-timer-value');
    if (!el || !state.attempt) return;
    const started = new Date(state.attempt.started_at).getTime();
    if (Number.isNaN(started)) return;
    el.textContent = formatTimer(Math.floor((Date.now() - started) / 1000));
  }

  async function beginQuiz(quizId) {
    if (!quizId || state.starting) return;
    state.starting = true;
    try {
      const quiz = await api(`/api/quizzes/${encodeURIComponent(quizId)}`);
      const attempt = await api(`/api/quizzes/${encodeURIComponent(quizId)}/attempts`, { method: 'POST' });
      stopSpeaking();
      stopTimer();
      state.activeQuiz = quiz;
      state.attempt = { ...attempt, completed: false };
      state.index = 0;
      state.answerState = null;
      state.answering = false;
      state.live = { answered: 0, correct: 0 };
      state.results = null;
      state.view = 'player';
      renderPlayer();
      startTimer();
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      state.starting = false;
    }
  }

  function answerOptionHtml(option, index) {
    const letter = LETTERS[index] || String(index + 1);
    return `
      <div class="answer" data-option-id="${escapeHtml(option.id)}" style="--i:${index};">
        <button class="answer-main" type="button" data-action="select-answer" data-option-id="${escapeHtml(option.id)}" aria-label="Answer ${letter}: ${escapeHtml(option.text)}">
          <span class="answer-letter">${letter}</span>
          <span class="answer-text">${escapeHtml(option.text)}</span>
          <span class="answer-mark" aria-hidden="true"></span>
        </button>
        ${speakButton({ text: option.text, label: '', variant: 'icon' })}
      </div>`;
  }

  function renderPlayer() {
    stopSpeaking();
    const quiz = state.activeQuiz;
    const attempt = state.attempt;
    if (!quiz || !attempt) return;
    const question = quiz.questions[state.index];
    if (!question) return;
    const total = quiz.questions.length;
    const style = categoryStyle(quiz.category);
    const best = quiz.best_score !== null && quiz.best_score !== undefined ? `${formatScore(quiz.best_score)}%` : '—';
    const answered = state.live.answered;
    const progressPercent = total ? Math.min(100, (answered / total) * 100) : 0;
    const voice = state.health && state.health.tts && state.health.tts.voice_label ? state.health.tts.voice_label : `${voiceShortName()} · Piper`;
    document.body.dataset.view = 'player';
    setActiveNav(null);
    document.title = `${quiz.title} · Aloud`;
    els.app.innerHTML = `
      <section class="player" aria-label="${escapeHtml(quiz.title)} quiz">
        <div class="player-top">
          <button class="text-btn" type="button" data-action="leave-quiz">${icon('arrowLeft')} Library</button>
          <div class="player-quiz-name">
            <span class="tag-category" style="${styleVars(quiz.category)}">${escapeHtml(quiz.category)}</span>
            <span>${escapeHtml(quiz.title)}</span>
          </div>
          <div class="player-timer" title="Time elapsed">${icon('clock')}<span id="player-timer-value">0:00</span></div>
        </div>
        <div class="progress-track" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${answered}">
          <div class="progress-fill" id="player-progress" style="width:${progressPercent}%"></div>
        </div>
        <div class="player-grid">
          <div class="player-main">
            <div class="question-card" style="${styleVars(quiz.category)}">
              <div class="q-meta">
                <span class="q-count">Question <strong>${pad2(state.index + 1)}</strong> / ${pad2(total)}</span>
                <span class="diff diff--${escapeHtml(quiz.difficulty)}">${escapeHtml(quiz.difficulty)}</span>
              </div>
              <h1 class="question-text">${escapeHtml(question.prompt)}</h1>
              <div class="q-tools">
                ${speakButton({ text: question.prompt, label: 'Hear question', variant: 'coral' })}
                <span class="kbd-hint">Press <kbd>S</kbd> to listen</span>
              </div>
            </div>
            <div class="answers" id="answers" role="group" aria-label="Answer choices">
              ${question.options.map((option, index) => answerOptionHtml(option, index)).join('')}
            </div>
            <div class="feedback-slot" id="feedback-slot" aria-live="polite"></div>
          </div>
          <aside class="player-side" aria-label="Session score">
            <div class="score-card">
              <div class="eyebrow">This session</div>
              <div class="score-live">
                <span class="score-live__num" id="live-correct">${state.live.correct}</span>
                <span class="score-live__label">correct<br>so far</span>
              </div>
              <div class="score-lines">
                <div class="mini-row"><span>Answered</span><strong id="live-answered">${answered} / ${total}</strong></div>
                <div class="mini-row"><span>Personal best</span><strong>${best}</strong></div>
                <div class="mini-row"><span>Voice</span><strong>${escapeHtml(voice)}</strong></div>
              </div>
              <p class="side-tip">${icon('headphones')}<span>Every answer has its own play button — tap one to hear it before you choose. Keys <span class="kbd-range"><kbd>1</kbd>–<kbd>${Math.min(question.options.length, 9)}</kbd></span> pick an answer, <kbd>S</kbd> reads the question.</span></p>
            </div>
          </aside>
        </div>
      </section>`;
    updateTimerDisplay();
  }

  function findAnswerEl(optionId) {
    return $$('#answers .answer').find((el) => el.dataset.optionId === optionId) || null;
  }

  async function selectAnswer(optionId) {
    if (state.answering || state.answerState || state.view !== 'player') return;
    const quiz = state.activeQuiz;
    const attempt = state.attempt;
    if (!quiz || !attempt) return;
    const question = quiz.questions[state.index];
    if (!question || !question.options.some((option) => option.id === optionId)) return;

    state.answering = true;
    const picked = findAnswerEl(optionId);
    if (picked) picked.classList.add('is-picked');
    $$('#answers .answer-main').forEach((button) => { button.disabled = true; });

    try {
      const result = await api(`/api/attempts/${encodeURIComponent(attempt.id)}/answers`, {
        method: 'POST',
        body: { question_id: question.id, selected_option_id: optionId },
      });
      state.answering = false;
      state.answerState = result;
      state.live.answered = result.answered_count;
      state.live.correct = result.correct_count;
      if (result.completed) {
        state.attempt.completed = true;
        state.attempt.completedSummary = result.attempt;
      }
      applyAnswerState(question, result);
    } catch (error) {
      state.answering = false;
      if (picked) picked.classList.remove('is-picked');
      $$('#answers .answer-main').forEach((button) => { button.disabled = false; });
      showToast(error.message, 'error');
    }
  }

  function applyAnswerState(question, result) {
    $$('#answers .answer').forEach((el) => {
      const optionId = el.dataset.optionId;
      const isCorrectOption = optionId === result.correct_option_id;
      const isSelected = optionId === result.selected_option_id;
      const main = el.querySelector('.answer-main');
      const mark = el.querySelector('.answer-mark');
      el.classList.remove('is-picked');
      el.classList.add('is-locked');
      if (main) main.disabled = true;
      if (isCorrectOption) {
        el.classList.add('is-correct');
        if (mark) mark.innerHTML = icon('check');
      } else if (isSelected) {
        el.classList.add('is-wrong');
        if (mark) mark.innerHTML = icon('x');
      } else {
        el.classList.add('is-faded');
      }
    });

    const liveCorrect = $('#live-correct');
    const liveAnswered = $('#live-answered');
    const fill = $('#player-progress');
    const track = $('.progress-track');
    if (liveCorrect) liveCorrect.textContent = String(result.correct_count);
    if (liveAnswered) liveAnswered.textContent = `${result.answered_count} / ${result.total_questions}`;
    if (fill) fill.style.width = `${result.total_questions ? (result.answered_count / result.total_questions) * 100 : 0}%`;
    if (track) track.setAttribute('aria-valuenow', String(result.answered_count));

    renderFeedback(question, result);
    const panel = $('#feedback-slot .feedback-panel');
    if (panel && window.matchMedia('(max-width: 780px)').matches) {
      panel.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
    }
  }

  function renderFeedback(question, result) {
    const slot = $('#feedback-slot');
    if (!slot) return;
    const ok = result.is_correct;
    const correctOption = question.options.find((option) => option.id === result.correct_option_id);
    const correctText = correctOption ? correctOption.text : '';
    const isLast = state.index + 1 >= state.activeQuiz.questions.length;
    const title = ok
      ? PRAISE[state.index % PRAISE.length]
      : `Not quite — the answer is “${correctText}.”`;
    const hasExplanation = Boolean(result.explanation && result.explanation.trim());
    const speakWhy = hasExplanation
      ? result.explanation
      : ok
        ? `Correct. ${correctText}.`
        : `The correct answer is ${correctText}.`;
    const bodyText = hasExplanation
      ? escapeHtml(result.explanation)
      : ok
        ? 'Nice work. Keep the streak going.'
        : 'Have a listen to the right answer, then carry on.';

    slot.innerHTML = `
      <div class="feedback-panel ${ok ? 'is-correct' : 'is-wrong'}">
        <div class="feedback-top">
          <div class="feedback-heading">
            <span class="feedback-icon" aria-hidden="true">${icon(ok ? 'check' : 'x')}</span>
            <div>
              <span class="feedback-kicker">${ok ? 'Correct' : 'Not quite'}</span>
              <h3 class="feedback-title">${escapeHtml(title)}</h3>
            </div>
          </div>
          ${speakButton({ text: speakWhy, label: 'Hear why', variant: 'soft' })}
        </div>
        <p class="feedback-body">${bodyText}</p>
        <div class="feedback-actions">
          <button class="btn btn-ink" type="button" data-action="next-question">${isLast ? 'See results' : 'Next question'} ${icon('arrowRight')}</button>
        </div>
      </div>`;
  }

  function triggerQuestionSpeak() {
    if (state.view !== 'player' || !state.activeQuiz) return;
    const button = $('.q-tools [data-speak]');
    if (button) onSpeakClick(button);
  }

  async function nextQuestion() {
    if (!state.answerState || state.transitioning) return;
    const quiz = state.activeQuiz;
    const attempt = state.attempt;
    if (!quiz || !attempt) return;
    if (state.index + 1 >= quiz.questions.length) {
      state.transitioning = true;
      try {
        await showResults(attempt.id);
      } finally {
        state.transitioning = false;
      }
      return;
    }
    state.index += 1;
    state.answerState = null;
    state.answering = false;
    stopSpeaking();
    renderPlayer();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------------------------------
     Results
     ------------------------------------------------------------------------ */

  function resultHeading(score) {
    if (score >= 100) {
      return {
        title: 'A perfect <em>round.</em>',
        sub: 'Every answer, right on cue. Replay any question below, or come back and try a different quiz.',
      };
    }
    if (score >= 85) {
      return {
        title: 'You made that look <em>easy.</em>',
        sub: 'Nearly flawless. Replay the ones you missed below to lock them in for good.',
      };
    }
    if (score >= 70) {
      return {
        title: 'Nicely <em>done.</em>',
        sub: 'You have the big picture. Hear the explanations for the tricky ones and those facts will stick.',
      };
    }
    if (score >= 50) {
      return {
        title: 'Good <em>progress.</em>',
        sub: 'The basics are there. Give the explanations a listen, then run it back for a higher score.',
      };
    }
    return {
      title: 'A little more <em>listening.</em>',
      sub: 'No rush. Press play on the explanations below, let Piper talk you through it, then try again.',
    };
  }

  function reviewCardHtml(answer, index) {
    const options = (answer.options || []).map((option, optionIndex) => {
      const isCorrect = option.id === answer.correct_option_id;
      const isSelected = option.id === answer.selected_option_id;
      const classes = ['review-option'];
      if (isCorrect) classes.push('is-correct');
      else if (isSelected) classes.push('is-wrong');
      else classes.push('is-neutral');
      const tags = [];
      if (isCorrect) tags.push('<span class="pill-tag pill-tag--correct">Correct answer</span>');
      if (isSelected) tags.push('<span class="pill-tag pill-tag--yours">Your pick</span>');
      return `
        <div class="${classes.join(' ')}">
          <span class="letter" aria-hidden="true">${LETTERS[optionIndex] || optionIndex + 1}</span>
          <span class="opt-text">${escapeHtml(option.text)}</span>
          <span class="opt-tags">${tags.join('')}</span>
          ${speakButton({ text: option.text, label: '', variant: 'icon' })}
        </div>`;
    }).join('');

    const correctOption = (answer.options || []).find((option) => option.id === answer.correct_option_id);
    const correctText = correctOption ? correctOption.text : '';
    const hasExplanation = Boolean(answer.explanation && answer.explanation.trim());
    const whyText = hasExplanation ? answer.explanation : `The correct answer is ${correctText}.`;
    const whyLabel = hasExplanation ? 'Why' : 'Answer';

    return `
      <article class="review-card ${answer.is_correct ? 'is-correct' : 'is-wrong'}" style="--i:${index};">
        <div class="review-top">
          <span class="review-num" aria-hidden="true">${pad2(index + 1)}</span>
          <div class="review-q">
            <span class="review-status">${answer.is_correct ? `${icon('check')} Correct` : `${icon('x')} Your answer was incorrect`}</span>
            <h3>${escapeHtml(answer.prompt)}</h3>
          </div>
          ${speakButton({ text: answer.prompt, label: '', variant: 'icon' })}
        </div>
        <div class="review-options">${options}</div>
        <div class="review-explain">
          <div class="review-explain__copy">
            <span class="why">${whyLabel}</span>
            <p>${escapeHtml(whyText)}</p>
          </div>
          ${speakButton({ text: whyText, label: '', variant: 'icon' })}
        </div>
      </article>`;
  }

  function renderResults() {
    stopSpeaking();
    const result = state.results;
    if (!result) return;
    const answers = result.answers || [];
    const score = Math.round(Number(result.score_percent ?? 0));
    const total = result.total_questions || answers.length;
    const correct = result.correct_answers ?? answers.filter((answer) => answer.is_correct).length;
    const heading = resultHeading(score);
    const style = categoryStyle(result.quiz_category || '');
    const durationText = formatDuration(result.duration_seconds);
    const bestText = result.quiz_best_score !== null && result.quiz_best_score !== undefined
      ? `${formatScore(result.quiz_best_score)}%`
      : '—';
    const dateText = formatDate(result.completed_at || result.started_at);
    const radius = 82;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference * (1 - Math.max(0, Math.min(100, score)) / 100);
    const chips = [
      result.quiz_category ? `<span class="result-chip result-chip--accent" style="${styleVars(result.quiz_category)}background:${style.soft};border-color:${style.soft};color:${style.ink};">${escapeHtml(result.quiz_category)}</span>` : '',
      result.quiz_difficulty ? `<span class="chip-difficulty result-chip">${escapeHtml(result.quiz_difficulty)}</span>` : '',
      dateText ? `<span class="result-chip">${icon('clock')} ${escapeHtml(dateText)}</span>` : '',
    ].filter(Boolean).join('');

    document.body.dataset.view = 'results';
    setActiveNav(null);
    document.title = `${score}% on ${result.quiz_title} · Aloud`;

    els.app.innerHTML = `
      <section class="results" aria-label="Quiz results">
        <div class="results-hero">
          <div class="results-copy">
            <span class="eyebrow eyebrow--light"><span class="eyebrow-dot"></span> Quiz complete</span>
            <h1 class="results-title">${heading.title}</h1>
            <p class="results-sub">${heading.sub}</p>
            <div class="result-chips">${chips}</div>
            <div class="results-actions">
              ${result.quiz_exists && result.quiz_id ? `<button class="btn btn-lime" type="button" data-action="retry-quiz" data-quiz-id="${escapeHtml(result.quiz_id)}">${icon('refresh')} Try again</button>` : ''}
              <button class="btn btn-ghost-light" type="button" data-action="go-library">${icon('arrowLeft')} Back to library</button>
            </div>
          </div>
          <div class="score-ring-wrap" role="img" aria-label="Score: ${score} percent, ${correct} of ${total} correct">
            <svg class="score-ring" viewBox="0 0 200 200" aria-hidden="true">
              <circle class="score-ring__track" cx="100" cy="100" r="${radius}"></circle>
              <circle class="score-ring__value" id="score-ring-value" cx="100" cy="100" r="${radius}" stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${circumference.toFixed(2)}" data-offset="${offset.toFixed(2)}"></circle>
            </svg>
            <div class="score-ring-center">
              <span class="score-ring__score">${score}%</span>
              <span class="score-ring__caption">${correct} of ${total} correct</span>
            </div>
          </div>
        </div>

        <div class="results-stats">
          <div class="result-stat">
            <span class="result-stat__icon" aria-hidden="true">${icon('check')}</span>
            <div class="result-stat__copy">
              <span class="result-stat__label">Correct answers</span>
              <span class="result-stat__value">${correct} of ${total}</span>
            </div>
          </div>
          <div class="result-stat">
            <span class="result-stat__icon result-stat__icon--coral" aria-hidden="true">${icon('clock')}</span>
            <div class="result-stat__copy">
              <span class="result-stat__label">Time taken</span>
              <span class="result-stat__value">${escapeHtml(durationText)}</span>
            </div>
          </div>
          <div class="result-stat">
            <span class="result-stat__icon result-stat__icon--sky" aria-hidden="true">${icon('trophy')}</span>
            <div class="result-stat__copy">
              <span class="result-stat__label">Best for this quiz</span>
              <span class="result-stat__value">${bestText}</span>
            </div>
          </div>
        </div>

        <div class="review-head">
          <div>
            <span class="eyebrow"><span class="eyebrow-dot"></span> Review</span>
            <h2>Replay the tricky ones.</h2>
          </div>
          <p>Press play on any question, answer, or explanation to hear it read aloud while you review.</p>
        </div>
        <div class="review-list">${answers.map((answer, index) => reviewCardHtml(answer, index)).join('')}</div>
      </section>`;

    requestAnimationFrame(() => {
      const ring = $('#score-ring-value');
      if (ring) ring.style.strokeDashoffset = ring.dataset.offset;
    });
  }

  async function showResults(attemptId) {
    if (!attemptId) return;
    try {
      const detail = await api(`/api/attempts/${encodeURIComponent(attemptId)}`);
      stopSpeaking();
      stopTimer();
      state.results = detail;
      state.view = 'results';
      state.activeQuiz = null;
      state.attempt = null;
      state.answerState = null;
      state.index = 0;
      state.answering = false;
      state.live = { answered: 0, correct: 0 };
      renderResults();
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (error) {
      showToast(error.message, 'error');
    }
  }

  /* ------------------------------------------------------------------------
     Quiz builder
     ------------------------------------------------------------------------ */

  function blankQuestion() {
    return {
      prompt: '',
      options: [{ text: '' }, { text: '' }, { text: '' }, { text: '' }],
      correctIndex: 0,
      explanation: '',
    };
  }

  async function openBuilder(quizId = null) {
    if (state.builder || state.openingBuilder) return;
    let builder;
    if (quizId) {
      state.openingBuilder = true;
      try {
        const full = await api(`/api/quizzes/${encodeURIComponent(quizId)}?answers=true`);
        builder = {
          mode: 'edit',
          quizId: full.id,
          title: full.title,
          description: full.description || '',
          category: full.category,
          difficulty: full.difficulty,
          questions: full.questions.map((question) => {
            const correctIndex = question.options.findIndex((option) => option.id === question.correct_option_id);
            return {
              prompt: question.prompt,
              options: question.options.map((option) => ({ text: option.text })),
              correctIndex: Math.max(0, correctIndex),
              explanation: question.explanation || '',
            };
          }),
          dirty: false,
          saving: false,
          opener: document.activeElement,
        };
      } catch (error) {
        showToast(error.message, 'error');
        return;
      } finally {
        state.openingBuilder = false;
      }
    } else {
      builder = {
        mode: 'create',
        quizId: null,
        title: '',
        description: '',
        category: '',
        difficulty: 'medium',
        questions: [blankQuestion()],
        dirty: false,
        saving: false,
        opener: document.activeElement,
      };
    }
    state.builder = builder;
    stopSpeaking();
    renderBuilderModal();
  }

  function renderBuilderModal() {
    const builder = state.builder;
    if (!builder) return;
    const isEdit = builder.mode === 'edit';
    const existingCategories = Array.from(new Set(state.quizzes.map((quiz) => quiz.category))).sort((a, b) => a.localeCompare(b));
    const datalist = existingCategories.map((category) => `<option value="${escapeHtml(category)}"></option>`).join('');
    const categoryChips = existingCategories.map((category) => `<button class="cat-chip" type="button" data-builder="set-category" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`).join('');

    els.modalRoot.innerHTML = `
      <div class="overlay builder-overlay" data-builder-overlay>
        <div class="modal builder-modal" role="dialog" aria-modal="true" aria-labelledby="builder-title">
          <div class="modal-head">
            <span class="modal-icon" aria-hidden="true">${icon(isEdit ? 'edit' : 'sparkles')}</span>
            <div class="modal-title-wrap">
              <h2 id="builder-title">${isEdit ? 'Edit quiz' : 'Build a quiz'}</h2>
              <p>${isEdit ? 'Polish the questions, answers, or explanations. Changes apply to future attempts.' : 'Write the questions, mark the right answers, and Piper will do the reading.'}</p>
            </div>
            <button class="icon-btn modal-close" type="button" data-builder="close-builder" aria-label="Close builder" title="Close">${icon('x')}</button>
          </div>
          <form class="builder-form" id="builder-form" novalidate>
            <div class="modal-body" id="builder-body">
              <div class="form-error" id="builder-error" role="alert"></div>
              <div class="form-grid">
                <label class="field field--full">
                  <span class="field-label">Quiz title</span>
                  <input class="input" id="builder-title-input" type="text" data-builder-field="title" value="${escapeHtml(builder.title)}" maxlength="80" placeholder="e.g. A whirlwind tour of space" autocomplete="off">
                </label>
                <div class="field">
                  <label class="field-label" for="builder-category-input">Category</label>
                  <input class="input" id="builder-category-input" type="text" data-builder-field="category" value="${escapeHtml(builder.category)}" maxlength="24" placeholder="e.g. Space, Music, Biology" autocomplete="off" list="builder-category-options">
                  <datalist id="builder-category-options">${datalist}</datalist>
                  ${categoryChips ? `<div class="cat-suggest"><span class="cat-suggest__label">Existing:</span>${categoryChips}</div>` : ''}
                </div>
                <div class="field">
                  <span class="field-label">Difficulty</span>
                  <div class="difficulty-seg" role="radiogroup" aria-label="Difficulty">
                    ${['easy', 'medium', 'hard'].map((level) => `
                      <label>
                        <input type="radio" name="builder-difficulty" value="${level}" data-builder-field="difficulty" ${builder.difficulty === level ? 'checked' : ''}>
                        <span>${level[0].toUpperCase()}${level.slice(1)}</span>
                      </label>`).join('')}
                  </div>
                </div>
                <label class="field field--full">
                  <span class="field-label">Short description <em>optional</em></span>
                  <textarea class="input" data-builder-field="description" rows="2" maxlength="200" placeholder="One line that tells people what they're in for.">${escapeHtml(builder.description)}</textarea>
                </label>
              </div>
              <div class="builder-section-head">
                <h3>Questions</h3>
                <span id="builder-q-count"></span>
              </div>
              <div class="q-list" id="builder-questions"></div>
              <div id="builder-add-slot"></div>
            </div>
            <div class="modal-foot">
              <p class="modal-foot__note">${isEdit ? 'Past results keep their original questions and answers as snapshots.' : 'New quizzes are saved to your local library and are ready to play right away.'}</p>
              <div class="modal-foot__actions">
                <button class="btn btn-outline" type="button" data-builder="close-builder">Cancel</button>
                <button class="btn btn-ink" id="builder-save" type="submit">${icon(isEdit ? 'check' : 'sparkles')} <span id="builder-save-label">${isEdit ? 'Save changes' : 'Publish quiz'}</span></button>
              </div>
            </div>
          </form>
        </div>
      </div>`;

    document.body.classList.add('no-scroll');
    renderBuilderQuestions();
    requestAnimationFrame(() => {
      const titleInput = $('#builder-title-input');
      if (titleInput) titleInput.focus();
    });
  }

  function builderQuestionHtml(question, qi) {
    const builder = state.builder;
    const optionsHtml = question.options.map((option, oi) => `
      <div class="builder-opt">
        <label class="correct-radio" title="Mark answer ${LETTERS[oi]} as the correct one">
          <input type="radio" name="correct-${qi}" data-correct-radio data-q="${qi}" data-opt="${oi}" ${question.correctIndex === oi ? 'checked' : ''} aria-label="Mark answer ${LETTERS[oi]} as correct for question ${qi + 1}">
          <span class="radio-dot" aria-hidden="true">${LETTERS[oi]}</span>
        </label>
        <input class="input opt-input" type="text" data-q-field="option" data-q="${qi}" data-opt="${oi}" value="${escapeHtml(option.text)}" maxlength="140" placeholder="Answer ${LETTERS[oi]}" aria-label="Question ${qi + 1}, answer ${LETTERS[oi]}" autocomplete="off">
        <button class="icon-btn icon-btn--danger" type="button" data-builder="remove-opt" data-q="${qi}" data-opt="${oi}" aria-label="Remove answer ${LETTERS[oi]} from question ${qi + 1}" title="Remove answer" ${question.options.length <= 2 ? 'disabled' : ''}>${icon('x')}</button>
      </div>`).join('');

    const addOptionHtml = question.options.length < 6
      ? `<button class="btn btn-soft btn-sm" type="button" data-builder="add-opt" data-q="${qi}">${icon('plus')} Add answer</button>`
      : '<span class="opt-limit-note">Maximum of 6 answers reached.</span>';

    return `
      <section class="builder-q" data-qblock="${qi}" aria-label="Question ${qi + 1}">
        <div class="builder-q-head">
          <div class="builder-q-title"><span class="num">${pad2(qi + 1)}</span> Question ${qi + 1}</div>
          <div class="builder-q-tools">
            <button class="icon-btn" type="button" data-builder="move-up" data-q="${qi}" aria-label="Move question ${qi + 1} up" title="Move up" ${qi === 0 ? 'disabled' : ''}>${icon('arrowUp')}</button>
            <button class="icon-btn" type="button" data-builder="move-down" data-q="${qi}" aria-label="Move question ${qi + 1} down" title="Move down" ${qi === builder.questions.length - 1 ? 'disabled' : ''}>${icon('arrowDown')}</button>
            <button class="icon-btn icon-btn--danger" type="button" data-builder="remove-q" data-q="${qi}" aria-label="Remove question ${qi + 1}" title="Remove question" ${builder.questions.length <= 1 ? 'disabled' : ''}>${icon('trash')}</button>
          </div>
        </div>
        <label class="field">
          <span class="field-label">Question prompt</span>
          <textarea class="input" data-q-field="prompt" data-q="${qi}" rows="2" maxlength="320" placeholder="What do you want to be asked?" aria-label="Question ${qi + 1} prompt">${escapeHtml(question.prompt)}</textarea>
        </label>
        <div class="opt-group">
          <div class="opt-caption">
            <span class="field-label">Answers</span>
            <span class="opt-caption__hint">Tap the letter beside the correct answer</span>
          </div>
          ${optionsHtml}
          <div class="opt-add-row">${addOptionHtml}</div>
        </div>
        <label class="field">
          <span class="field-label">Explanation <em>optional</em></span>
          <textarea class="input" data-q-field="explanation" data-q="${qi}" rows="2" maxlength="400" placeholder="A sentence that helps it stick." aria-label="Question ${qi + 1} explanation">${escapeHtml(question.explanation)}</textarea>
        </label>
      </section>`;
  }

  function renderBuilderQuestions() {
    const builder = state.builder;
    const list = $('#builder-questions');
    if (!builder || !list) return;
    list.innerHTML = builder.questions.map((question, qi) => builderQuestionHtml(question, qi)).join('');
    const count = $('#builder-q-count');
    if (count) count.textContent = `${builder.questions.length} question${builder.questions.length === 1 ? '' : 's'}`;
    const addSlot = $('#builder-add-slot');
    if (addSlot) {
      const atLimit = builder.questions.length >= 20;
      addSlot.innerHTML = atLimit
        ? `<button class="add-question-btn" type="button" id="add-question-btn" disabled>${icon('check')} 20 questions — that's the maximum</button>`
        : `<button class="add-question-btn" type="button" id="add-question-btn" data-builder="add-question">${icon('plus')} Add another question</button>`;
    }
  }

  function focusAfterBuilderRender(selector) {
    requestAnimationFrame(() => {
      const target = $(selector);
      if (!target) return;
      try { target.focus({ preventScroll: false }); } catch (_error) { target.focus(); }
    });
  }

  function hideBuilderError() {
    const banner = $('#builder-error');
    if (banner) banner.classList.remove('is-visible');
  }

  function showBuilderError(message) {
    const banner = $('#builder-error');
    if (!banner) return;
    banner.innerHTML = `${icon('alert')}<span>${escapeHtml(message)}</span>`;
    banner.classList.add('is-visible');
  }

  function clearBuilderInvalid() {
    $$('#modal-root .input.is-invalid').forEach((input) => input.classList.remove('is-invalid'));
    hideBuilderError();
  }

  function syncBuilderFromDom() {
    const builder = state.builder;
    const form = $('#builder-form');
    if (!builder || !form) return;
    const title = form.querySelector('[data-builder-field="title"]');
    const category = form.querySelector('[data-builder-field="category"]');
    const description = form.querySelector('[data-builder-field="description"]');
    const difficulty = form.querySelector('input[name="builder-difficulty"]:checked');
    if (title) builder.title = title.value;
    if (category) builder.category = category.value;
    if (description) builder.description = description.value;
    if (difficulty) builder.difficulty = difficulty.value;
    $$('.builder-q', form).forEach((block) => {
      const qi = Number(block.dataset.qblock);
      const question = builder.questions[qi];
      if (!question) return;
      const prompt = block.querySelector('[data-q-field="prompt"]');
      const explanation = block.querySelector('[data-q-field="explanation"]');
      if (prompt) question.prompt = prompt.value;
      if (explanation) question.explanation = explanation.value;
      $$('input[data-q-field="option"]', block).forEach((input) => {
        const oi = Number(input.dataset.opt);
        if (question.options[oi]) question.options[oi].text = input.value;
      });
      const checked = block.querySelector('input[data-correct-radio]:checked');
      if (checked) question.correctIndex = Number(checked.dataset.opt);
    });
  }

  function validateBuilder() {
    const builder = state.builder;
    const modal = $('#modal-root');
    const fail = (message, element = null) => ({ valid: false, message, element });
    const markAndFail = (message, selector) => fail(message, modal ? $(selector, modal) : null);

    const title = builder.title.trim();
    if (!title) return markAndFail('Give your quiz a title first.', '[data-builder-field="title"]');
    if (title.length < 3) return markAndFail('Titles need at least 3 characters.', '[data-builder-field="title"]');
    if (title.length > 80) return markAndFail('Titles can be at most 80 characters.', '[data-builder-field="title"]');

    const category = builder.category.trim();
    if (!category) return markAndFail('Add a category so your quiz is easy to find.', '[data-builder-field="category"]');
    if (category.length < 2) return markAndFail('Categories need at least 2 characters.', '[data-builder-field="category"]');
    if (category.length > 24) return markAndFail('Categories can be at most 24 characters.', '[data-builder-field="category"]');

    if (builder.description.trim().length > 200) return markAndFail('Descriptions can be at most 200 characters.', '[data-builder-field="description"]');
    if (!builder.questions.length) return fail('Add at least one question.');
    if (builder.questions.length > 20) return fail('A quiz can hold at most 20 questions.');

    for (let qi = 0; qi < builder.questions.length; qi += 1) {
      const question = builder.questions[qi];
      const blockSelector = `.builder-q[data-qblock="${qi}"]`;
      const prompt = question.prompt.trim();
      if (!prompt) return markAndFail(`Question ${qi + 1} needs a prompt.`, `${blockSelector} [data-q-field="prompt"]`);
      if (prompt.length < 3) return markAndFail(`Question ${qi + 1}'s prompt is too short.`, `${blockSelector} [data-q-field="prompt"]`);
      if (prompt.length > 320) return markAndFail(`Question ${qi + 1}'s prompt is too long.`, `${blockSelector} [data-q-field="prompt"]`);

      if (question.options.length < 2) {
        return fail(`Question ${qi + 1} needs at least two answers.`, modal ? $(`${blockSelector} input[data-q-field="option"]`, modal) : null);
      }
      const seen = new Map();
      for (let oi = 0; oi < question.options.length; oi += 1) {
        const text = question.options[oi].text.trim();
        const optionSelector = `${blockSelector} input[data-q-field="option"][data-opt="${oi}"]`;
        if (!text) return markAndFail(`Question ${qi + 1}, answer ${LETTERS[oi]} needs some text.`, optionSelector);
        if (text.length > 140) return markAndFail(`Question ${qi + 1}, answer ${LETTERS[oi]} is too long.`, optionSelector);
        const key = text.toLocaleLowerCase();
        if (seen.has(key)) {
          return markAndFail(`Question ${qi + 1} has two identical answers. Make each one different.`, optionSelector);
        }
        seen.set(key, oi);
      }
      if (question.correctIndex < 0 || question.correctIndex >= question.options.length) {
        return markAndFail(`Choose the correct answer for question ${qi + 1}.`, `${blockSelector} input[data-correct-radio]`);
      }
      if (question.explanation.trim().length > 400) {
        return markAndFail(`Question ${qi + 1}'s explanation is too long.`, `${blockSelector} [data-q-field="explanation"]`);
      }
    }

    return {
      valid: true,
      payload: {
        title,
        description: builder.description.trim(),
        category,
        difficulty: builder.difficulty,
        questions: builder.questions.map((question) => ({
          prompt: question.prompt.trim(),
          options: question.options.map((option) => option.text.trim()),
          correct_index: question.correctIndex,
          explanation: question.explanation.trim(),
        })),
      },
    };
  }

  function setBuilderSaving(saving) {
    const saveButton = $('#builder-save');
    const saveLabel = $('#builder-save-label');
    if (saveButton) saveButton.disabled = saving;
    if (saveLabel && state.builder) {
      saveLabel.textContent = saving ? 'Saving…' : state.builder.mode === 'edit' ? 'Save changes' : 'Publish quiz';
    }
    $$('#modal-root [data-builder="close-builder"]').forEach((button) => { button.disabled = saving; });
  }

  function closeBuilderModal() {
    const opener = state.builder && state.builder.opener;
    els.modalRoot.innerHTML = '';
    state.builder = null;
    if (!state.confirmResolver) document.body.classList.remove('no-scroll');
    if (opener && opener.isConnected) {
      try { opener.focus({ preventScroll: true }); } catch (_error) { /* ignore */ }
    }
  }

  async function requestCloseBuilder() {
    const builder = state.builder;
    if (!builder || builder.saving) return;
    if (builder.dirty) {
      const ok = await confirmAction({
        title: 'Discard this quiz?',
        message: 'Your unsaved questions and answers will be lost.',
        confirmLabel: 'Discard changes',
        cancelLabel: 'Keep editing',
        danger: true,
      });
      if (!ok) return;
    }
    closeBuilderModal();
  }

  async function submitBuilder() {
    const builder = state.builder;
    if (!builder || builder.saving) return;
    clearBuilderInvalid();
    syncBuilderFromDom();
    const validation = validateBuilder();
    if (!validation.valid) {
      showBuilderError(validation.message);
      if (validation.element) {
        validation.element.classList.add('is-invalid');
        validation.element.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        window.setTimeout(() => {
          if (validation.element.isConnected) {
            try { validation.element.focus({ preventScroll: true }); } catch (_error) { /* ignore */ }
          }
        }, 80);
      } else {
        const banner = $('#builder-error');
        if (banner) banner.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
      return;
    }

    builder.saving = true;
    setBuilderSaving(true);
    const wasEdit = builder.mode === 'edit';
    const savedQuizId = builder.quizId;
    try {
      if (wasEdit) {
        await api(`/api/quizzes/${encodeURIComponent(savedQuizId)}`, { method: 'PUT', body: validation.payload });
      } else {
        await api('/api/quizzes', { method: 'POST', body: validation.payload });
      }
      builder.dirty = false;
      builder.saving = false;
      closeBuilderModal();
      showToast(wasEdit ? 'Changes saved.' : 'Quiz published. Ready when you are.', 'success');
      // Clear any search/category filter so the freshly saved quiz is visible in the library.
      state.filters.category = 'all';
      state.filters.search = '';
      if (state.view === 'home' && $('#library')) {
        const search = $('#quiz-search');
        if (search) search.value = '';
        await refreshHomeInPlace();
      } else {
        await showHome({ scrollTo: '#library' });
      }
    } catch (error) {
      builder.saving = false;
      setBuilderSaving(false);
      showBuilderError(error.message);
      const banner = $('#builder-error');
      if (banner) banner.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }

  async function handleBuilderClick(button) {
    const builder = state.builder;
    if (!builder) return;
    const command = button.dataset.builder;
    const qi = Number(button.dataset.q);
    const oi = Number(button.dataset.opt);

    switch (command) {
      case 'close-builder':
        await requestCloseBuilder();
        break;
      case 'set-category': {
        const category = button.dataset.category || '';
        const input = $('#builder-category-input');
        if (input) {
          input.value = category;
          input.classList.remove('is-invalid');
        }
        builder.category = category;
        builder.dirty = true;
        hideBuilderError();
        break;
      }
      case 'add-question': {
        if (builder.questions.length >= 20) {
          showToast('A quiz can hold up to 20 questions.', 'info');
          break;
        }
        builder.questions.push(blankQuestion());
        builder.dirty = true;
        hideBuilderError();
        renderBuilderQuestions();
        focusAfterBuilderRender(`[data-q-field="prompt"][data-q="${builder.questions.length - 1}"]`);
        break;
      }
      case 'remove-q': {
        if (builder.questions.length <= 1 || !builder.questions[qi]) break;
        builder.questions.splice(qi, 1);
        builder.dirty = true;
        hideBuilderError();
        renderBuilderQuestions();
        focusAfterBuilderRender('#add-question-btn');
        break;
      }
      case 'move-up': {
        if (qi <= 0 || !builder.questions[qi]) break;
        [builder.questions[qi - 1], builder.questions[qi]] = [builder.questions[qi], builder.questions[qi - 1]];
        builder.dirty = true;
        hideBuilderError();
        renderBuilderQuestions();
        focusAfterBuilderRender(`[data-builder="move-up"][data-q="${qi - 1}"]`);
        break;
      }
      case 'move-down': {
        if (qi >= builder.questions.length - 1 || !builder.questions[qi]) break;
        [builder.questions[qi + 1], builder.questions[qi]] = [builder.questions[qi], builder.questions[qi + 1]];
        builder.dirty = true;
        hideBuilderError();
        renderBuilderQuestions();
        focusAfterBuilderRender(`[data-builder="move-down"][data-q="${qi + 1}"]`);
        break;
      }
      case 'add-opt': {
        const question = builder.questions[qi];
        if (!question || question.options.length >= 6) break;
        question.options.push({ text: '' });
        builder.dirty = true;
        hideBuilderError();
        const newIndex = question.options.length - 1;
        renderBuilderQuestions();
        focusAfterBuilderRender(`input[data-q-field="option"][data-q="${qi}"][data-opt="${newIndex}"]`);
        break;
      }
      case 'remove-opt': {
        const question = builder.questions[qi];
        if (!question || question.options.length <= 2 || oi < 0 || oi >= question.options.length) break;
        question.options.splice(oi, 1);
        if (question.correctIndex === oi) question.correctIndex = 0;
        else if (question.correctIndex > oi) question.correctIndex -= 1;
        builder.dirty = true;
        hideBuilderError();
        const focusIndex = Math.min(oi, question.options.length - 1);
        renderBuilderQuestions();
        focusAfterBuilderRender(`input[data-q-field="option"][data-q="${qi}"][data-opt="${focusIndex}"]`);
        break;
      }
      default:
        break;
    }
  }

  async function deleteQuiz(quizId) {
    const quiz = state.quizzes.find((item) => item.id === quizId);
    if (!quiz) return;
    const ok = await confirmAction({
      title: `Delete “${quiz.title}”?`,
      message: 'It will disappear from your library. Past attempts stay in your progress with their original questions and answers.',
      confirmLabel: 'Delete quiz',
      cancelLabel: 'Keep it',
      danger: true,
      iconName: 'trash',
    });
    if (!ok) return;
    try {
      await api(`/api/quizzes/${encodeURIComponent(quizId)}`, { method: 'DELETE' });
      showToast(`“${quiz.title}” was deleted.`, 'success');
      if (state.view === 'home' && $('#library')) await refreshHomeInPlace();
      else await showHome({ scrollTo: '#library' });
    } catch (error) {
      showToast(error.message, 'error');
    }
  }

  /* ------------------------------------------------------------------------
     Event handling
     ------------------------------------------------------------------------ */

  async function handleAction(element) {
    const action = element.dataset.action;
    switch (action) {
      case 'browse-quizzes':
        setActiveNav('library');
        scrollToSection('#library');
        break;
      case 'new-quiz':
        await handleNewQuizAction();
        break;
      case 'start-quiz':
        await beginQuiz(element.dataset.quizId);
        break;
      case 'edit-quiz':
        await openBuilder(element.dataset.quizId);
        break;
      case 'delete-quiz':
        await deleteQuiz(element.dataset.quizId);
        break;
      case 'filter-category':
        state.filters.category = element.dataset.category || 'all';
        renderFilterChips();
        renderQuizGrid();
        setActiveNav('library');
        break;
      case 'clear-filters': {
        state.filters.category = 'all';
        state.filters.search = '';
        const search = $('#quiz-search');
        if (search) search.value = '';
        renderFilterChips();
        renderQuizGrid();
        break;
      }
      case 'start-random': {
        if (!state.quizzes.length) {
          await openBuilder(null);
          break;
        }
        const pick = state.quizzes[Math.floor(Math.random() * state.quizzes.length)];
        await beginQuiz(pick.id);
        break;
      }
      case 'retry-home':
        await showHome();
        break;
      case 'leave-quiz':
      case 'go-library':
        await leaveQuiz();
        break;
      case 'select-answer':
        await selectAnswer(element.dataset.optionId);
        break;
      case 'next-question':
        await nextQuestion();
        break;
      case 'retry-quiz':
        await beginQuiz(element.dataset.quizId);
        break;
      case 'view-attempt':
        await showResults(element.dataset.attemptId);
        break;
      default:
        break;
    }
  }

  async function onDocumentClick(event) {
    try {
      const confirmButton = event.target.closest('[data-confirm]');
      if (confirmButton) {
        event.preventDefault();
        resolveConfirm(confirmButton.dataset.confirm === 'ok');
        return;
      }
      if (event.target.matches('[data-confirm-overlay]')) {
        resolveConfirm(false);
        return;
      }
      const speakTarget = event.target.closest('[data-speak]');
      if (speakTarget) {
        event.preventDefault();
        onSpeakClick(speakTarget);
        return;
      }
      const builderButton = event.target.closest('[data-builder]');
      if (builderButton) {
        event.preventDefault();
        await handleBuilderClick(builderButton);
        return;
      }
      if (event.target.matches('[data-builder-overlay]')) {
        await requestCloseBuilder();
        return;
      }
      const navTarget = event.target.closest('[data-nav]');
      if (navTarget) {
        event.preventDefault();
        await handleNav(navTarget.dataset.nav);
        return;
      }
      const actionTarget = event.target.closest('[data-action]');
      if (actionTarget) {
        event.preventDefault();
        await handleAction(actionTarget);
      }
    } catch (error) {
      console.error(error);
      showToast('Something went wrong. Please try again.', 'error');
    }
  }

  function onDocumentInput(event) {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    if (target.id === 'quiz-search') {
      state.filters.search = target.value;
      setActiveNav('library');
      renderQuizGrid();
      return;
    }

    const builder = state.builder;
    if (!builder) return;

    if (target.dataset.builderField) {
      const field = target.dataset.builderField;
      if (field === 'difficulty') {
        if (target.type === 'radio' && target.checked) builder.difficulty = target.value;
      } else if (field === 'title' || field === 'description' || field === 'category') {
        builder[field] = target.value;
      }
      builder.dirty = true;
      target.classList.remove('is-invalid');
      hideBuilderError();
      return;
    }

    if (target.dataset.qField) {
      const qi = Number(target.dataset.q);
      const question = builder.questions[qi];
      if (!question) return;
      const field = target.dataset.qField;
      if (field === 'prompt') question.prompt = target.value;
      else if (field === 'explanation') question.explanation = target.value;
      else if (field === 'option') {
        const option = question.options[Number(target.dataset.opt)];
        if (option) option.text = target.value;
      }
      builder.dirty = true;
      target.classList.remove('is-invalid');
      hideBuilderError();
    }
  }

  function onDocumentChange(event) {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const builder = state.builder;
    if (!builder) return;

    if (target.matches('input[data-correct-radio]')) {
      const question = builder.questions[Number(target.dataset.q)];
      if (!question) return;
      question.correctIndex = Number(target.dataset.opt);
      builder.dirty = true;
      const block = target.closest('.builder-q');
      if (block) $$('.input.is-invalid', block).forEach((input) => input.classList.remove('is-invalid'));
      hideBuilderError();
      return;
    }
    if (target.dataset.builderField === 'difficulty' && target.type === 'radio' && target.checked) {
      builder.difficulty = target.value;
      builder.dirty = true;
      hideBuilderError();
    }
  }

  function trapFocus(event, dialog) {
    const focusable = $$('button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])', dialog)
      .filter((el) => el.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function onDocumentKeydown(event) {
    const confirmOpen = Boolean($('#confirm-root .confirm-modal'));
    if (event.key === 'Escape') {
      if (confirmOpen) {
        event.preventDefault();
        resolveConfirm(false);
        return;
      }
      if (state.builder) {
        event.preventDefault();
        requestCloseBuilder();
        return;
      }
    }
    if (event.key === 'Tab') {
      const dialog = confirmOpen
        ? $('#confirm-root .confirm-modal')
        : state.builder
          ? $('#modal-root .modal')
          : null;
      if (dialog) trapFocus(event, dialog);
      return;
    }

    const target = event.target;
    const isTyping = target instanceof HTMLElement && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);
    if (state.builder) {
      // Keep Enter inside a single-line field from publishing a half-written quiz.
      if (event.key === 'Enter' && target instanceof HTMLElement && target.tagName === 'INPUT' && !target.dataset.correctRadio) {
        event.preventDefault();
      }
      return;
    }
    if (confirmOpen || isTyping) return;
    if (state.view !== 'player') return;

    const key = event.key.toLowerCase();
    if (key === 's') {
      event.preventDefault();
      triggerQuestionSpeak();
      return;
    }
    const onButton = target instanceof HTMLElement && target.closest('button, a');
    if (event.key === 'Enter' && state.answerState && !state.answering && !onButton) {
      event.preventDefault();
      const nextButton = $('[data-action="next-question"]');
      if (nextButton) nextButton.click();
      return;
    }
    if (/^[1-9]$/.test(event.key) && !state.answerState && !state.answering) {
      const question = state.activeQuiz && state.activeQuiz.questions[state.index];
      const option = question && question.options[Number(event.key) - 1];
      if (option) {
        event.preventDefault();
        selectAnswer(option.id);
      }
    }
  }

  function onDocumentSubmit(event) {
    if (event.target instanceof HTMLElement && event.target.id === 'builder-form') {
      event.preventDefault();
      submitBuilder();
    }
  }

  function bindEvents() {
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('input', onDocumentInput);
    document.addEventListener('change', onDocumentChange);
    document.addEventListener('keydown', onDocumentKeydown);
    document.addEventListener('submit', onDocumentSubmit);
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    window.addEventListener('beforeunload', (event) => {
      if (state.view === 'player' && state.attempt && !state.attempt.completed) {
        event.preventDefault();
        event.returnValue = '';
      }
    });
    els.audio.addEventListener('ended', onAudioEnded);
    els.audio.addEventListener('error', onAudioError);
  }

  function init() {
    els = {
      app: $('#app'),
      modalRoot: $('#modal-root'),
      confirmRoot: $('#confirm-root'),
      toastRoot: $('#toast-root'),
      audio: $('#tts-audio'),
      header: $('.site-header'),
      ttsStatus: $('#tts-status'),
      ttsStatusText: $('#tts-status-text'),
    };
    bindEvents();
    showHome();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();