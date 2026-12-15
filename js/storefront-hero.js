/* ==========================================================
   VERNON — Reusable Scroll-Scrubbed 3D Storefront Hero
   Folder: js/storefront-hero.js
   Exports: window.StorefrontHero
   Auto-initializes any element with [data-storefront-hero].

   Features:
   - Retina-aware full-bleed <canvas> (DPR capped at 2) with
     centered cover-fit math on resize & frame updates
   - Progressive frame preloading: Frame 1 loads & renders
     immediately, then keyframes + remaining frames load in
     background with bounded concurrency
   - Nearest-loaded-frame fallback so canvas never blanks
   - Smooth rAF lerp damping (0.14 @ 60fps, frame-rate normalized)
   - Bellroy-inspired scroll cue fading over first 15% of scroll
   - Sunlit #F6F6F6 gallery wall editorial reveal + canvas fade
     over final 8% (progress > 0.92)
   - Full prefers-reduced-motion: reduce support
   ========================================================== */
(() => {
  'use strict';

  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
  const smoothstep = (edge0, edge1, x) => {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  class StorefrontHero {
    /**
     * @param {HTMLElement} rootEl Outer scroll container (~320vh)
     * @param {Object} [options]
     */
    constructor(rootEl, options = {}) {
      if (!rootEl) return;

      this.root = rootEl;
      this.options = {
        frameCount: Number(rootEl.dataset.frameCount) || 90,
        frameBase: rootEl.dataset.frameBase || 'assets/hero-frames/frame_',
        frameBaseDark: rootEl.dataset.frameBaseDark || 'assets/hero-frames-dark/frame_',
        frameExt: rootEl.dataset.frameExt || '.webp',
        lerpFactor: 0.14,
        maxDpr: 2,
        cueFadeEnd: 0.15,
        revealStart: 0.78,
        revealEnd: 0.93,
        canvasExitStart: 0.92,
        canvasExitEnd: 1.0,
        preloadConcurrency: 6,
        ...options,
      };

      this.stage = rootEl.querySelector('[data-hero-stage]');
      this.canvas = rootEl.querySelector('[data-hero-canvas]');
      this.cueWrap = rootEl.querySelector('[data-hero-cue]');
      this.skipBtn = rootEl.querySelector('[data-hero-skip]');
      this.themeBtn = rootEl.querySelector('[data-hero-theme]');
      this.progressWrap = rootEl.querySelector('[data-hero-progress]');
      this.progressBar = rootEl.querySelector('[data-hero-progress-bar]');
      this.revealEl = rootEl.querySelector('[data-hero-reveal]');

      if (!this.stage || !this.canvas) return;

      this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      this.frameSets = {
        light: {
          base: this.options.frameBase,
          frames: new Array(this.options.frameCount).fill(null),
          loaded: new Uint8Array(this.options.frameCount),
          preloadingStarted: false,
        },
        dark: {
          base: this.options.frameBaseDark,
          frames: new Array(this.options.frameCount).fill(null),
          loaded: new Uint8Array(this.options.frameCount),
          preloadingStarted: false,
        },
      };

      this.currentFrame = 0;
      this.targetFrame = 0;
      this.drawnFrameIdx = -1;
      this.drawnTheme = '';
      this.desiredFrameIdx = 0;

      this.cssWidth = 0;
      this.cssHeight = 0;
      this.dpr = 1;

      this.rafId = null;
      this.lastTime = 0;
      this.destroyed = false;

      this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.isReducedMotion = this.reducedMotionQuery.matches;

      this._onScroll = this._onScroll.bind(this);
      this._onResize = this._onResize.bind(this);
      this._onReducedMotionChange = this._onReducedMotionChange.bind(this);
      this._onSkipClick = this._onSkipClick.bind(this);
      this._onThemeChange = this._onThemeChange.bind(this);
      this._tick = this._tick.bind(this);

      this._init();
    }

    _activeSet(theme = this.theme) {
      return this.frameSets[theme] || this.frameSets.light;
    }

    _frameUrl(zeroBasedIdx, theme = this.theme) {
      const num = String(zeroBasedIdx + 1).padStart(3, '0');
      return `${this._activeSet(theme).base}${num}${this.options.frameExt}`;
    }

    _init() {
      this._resizeCanvas();
      this._applyReducedMotionState();

      // Load Frame 1 of active theme first with highest priority and paint immediately
      const startTheme = this.theme;
      this._loadFrame(0, { highPriority: true, theme: startTheme }).then(() => {
        if (this.destroyed) return;
        this._drawNearestFrame(Math.round(this.currentFrame), true);
        if (!this.isReducedMotion) {
          this._preloadRemainingFrames(startTheme);
        }
      });

      // Sync initial scroll position (e.g. if page reloaded mid-scroll)
      if (!this.isReducedMotion) {
        const initialProgress = this._getScrollProgress();
        this.targetFrame = initialProgress * (this.options.frameCount - 1);
        this.currentFrame = this.targetFrame;
        this._updateVisualChrome(initialProgress);
      }

      window.addEventListener('scroll', this._onScroll, { passive: true });
      window.addEventListener('resize', this._onResize, { passive: true });
      window.addEventListener('orientationchange', this._onResize, { passive: true });
      window.addEventListener('vernon:themechange', this._onThemeChange);

      if (this.skipBtn) {
        this.skipBtn.addEventListener('click', this._onSkipClick);
      }

      if (typeof this.reducedMotionQuery.addEventListener === 'function') {
        this.reducedMotionQuery.addEventListener('change', this._onReducedMotionChange);
      } else if (typeof this.reducedMotionQuery.addListener === 'function') {
        this.reducedMotionQuery.addListener(this._onReducedMotionChange);
      }
    }

    _onThemeChange(event) {
      const nextTheme = event?.detail?.theme === 'dark' ? 'dark' : 'light';
      if (nextTheme === this.theme) return;
      this.theme = nextTheme;
      const targetIdx = clamp(Math.round(this.currentFrame), 0, this.options.frameCount - 1);

      // Load the exact current frame in the new theme with high priority, then preload the rest
      this._loadFrame(targetIdx, { highPriority: true, theme: nextTheme }).then(() => {
        if (this.destroyed || this.theme !== nextTheme) return;
        this._drawNearestFrame(targetIdx, true);
        if (!this.isReducedMotion) {
          this._preloadRemainingFrames(nextTheme);
        }
      });

      // If another frame in the new theme is already cached, paint immediately
      this._drawNearestFrame(targetIdx, true);
    }

    _applyReducedMotionState() {
      this.root.classList.toggle('is-reduced-motion', this.isReducedMotion);
      const set = this._activeSet();
      if (this.isReducedMotion) {
        this._stopLoop();
        this.currentFrame = 0;
        this.targetFrame = 0;
        this.canvas.style.opacity = '1';
        this._syncHeaderState('top');
        if (set.loaded[0]) {
          this._drawNearestFrame(0, true);
        }
      } else {
        const progress = this._getScrollProgress();
        this.targetFrame = progress * (this.options.frameCount - 1);
        this.currentFrame = this.targetFrame;
        this._updateVisualChrome(progress);
        this._drawNearestFrame(Math.round(this.currentFrame), true);
        if (!set.preloadingStarted) {
          this._preloadRemainingFrames(this.theme);
        }
      }
    }

    _onReducedMotionChange(event) {
      this.isReducedMotion = event.matches;
      this._resizeCanvas();
      this._applyReducedMotionState();
    }

    _loadFrame(index, { highPriority = false, theme = this.theme } = {}) {
      if (index < 0 || index >= this.options.frameCount) return Promise.resolve(false);
      const set = this._activeSet(theme);
      if (set.frames[index]) {
        return Promise.resolve(Boolean(set.loaded[index]));
      }

      return new Promise(resolve => {
        const img = new Image();
        img.decoding = 'async';
        if (highPriority && 'fetchPriority' in img) {
          img.fetchPriority = 'high';
        }
        set.frames[index] = img;

        const handleLoad = () => {
          if (this.destroyed) return resolve(false);
          set.loaded[index] = 1;

          // If this newly loaded frame belongs to the active theme and improves our current view, paint immediately
          if (theme === this.theme) {
            const desired = this.desiredFrameIdx;
            const prevDist = (this.drawnFrameIdx >= 0 && this.drawnTheme === theme)
              ? Math.abs(this.drawnFrameIdx - desired)
              : Infinity;
            const nextDist = Math.abs(index - desired);
            if (nextDist < prevDist || this.drawnTheme !== theme || (index === 0 && this.drawnFrameIdx === -1)) {
              this._drawNearestFrame(desired, true);
            }
          }
          resolve(true);
        };

        const handleError = () => {
          resolve(false);
        };

        img.onload = handleLoad;
        img.onerror = handleError;
        img.src = this._frameUrl(index, theme);

        if (img.complete && img.naturalWidth > 0) {
          handleLoad();
        }
      });
    }

    _preloadRemainingFrames(theme = this.theme) {
      const set = this._activeSet(theme);
      if (set.preloadingStarted || this.destroyed) return;
      set.preloadingStarted = true;

      const total = this.options.frameCount;
      const queue = [];
      const seen = new Set();

      // Pass 0: Prioritize Frame 1 and current target frame
      const startTarget = clamp(Math.round(this.targetFrame), 0, total - 1);
      [0, startTarget].forEach(idx => {
        if (!seen.has(idx) && !set.loaded[idx]) {
          queue.push(idx);
          seen.add(idx);
        }
      });

      // Pass 1: Keyframes every 5 frames (plus final frame) for rapid full-timeline scrubbing
      for (let i = 4; i < total; i += 5) {
        if (!seen.has(i)) {
          queue.push(i);
          seen.add(i);
        }
      }
      if (!seen.has(total - 1)) {
        queue.push(total - 1);
        seen.add(total - 1);
      }

      // Pass 2: Fill all intermediate frames smoothly
      for (let i = 1; i < total; i++) {
        if (!seen.has(i)) queue.push(i);
      }

      let cursor = 0;
      const worker = () => {
        if (this.destroyed || this.isReducedMotion) return;
        if (cursor >= queue.length) return;
        const nextIdx = queue[cursor++];
        this._loadFrame(nextIdx, { theme }).then(worker);
      };

      const workers = Math.min(this.options.preloadConcurrency, queue.length);
      for (let w = 0; w < workers; w++) {
        worker();
      }
    }

    _resizeCanvas() {
      const width = this.stage.clientWidth || window.innerWidth;
      const height = this.stage.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, this.options.maxDpr);

      if (width === this.cssWidth && height === this.cssHeight && dpr === this.dpr) {
        return;
      }

      this.cssWidth = width;
      this.cssHeight = height;
      this.dpr = dpr;

      this.canvas.width = Math.max(1, Math.round(width * dpr));
      this.canvas.height = Math.max(1, Math.round(height * dpr));

      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.imageSmoothingQuality = 'high';

      this._drawNearestFrame(Math.round(this.currentFrame), true);
    }

    _findNearestLoadedIndex(targetIdx, set = this._activeSet()) {
      if (set.loaded[targetIdx]) return targetIdx;

      const maxOffset = this.options.frameCount - 1;
      for (let offset = 1; offset <= maxOffset; offset++) {
        const lower = targetIdx - offset;
        if (lower >= 0 && set.loaded[lower]) return lower;
        const upper = targetIdx + offset;
        if (upper < this.options.frameCount && set.loaded[upper]) return upper;
      }
      return -1;
    }

    _drawNearestFrame(requestedIdx, force = false) {
      const clampedIdx = clamp(requestedIdx, 0, this.options.frameCount - 1);
      this.desiredFrameIdx = clampedIdx;

      const set = this._activeSet();
      const bestIdx = this._findNearestLoadedIndex(clampedIdx, set);
      if (bestIdx === -1) return;
      if (!force && bestIdx === this.drawnFrameIdx && this.drawnTheme === this.theme) return;

      const img = set.frames[bestIdx];
      if (!img || !img.naturalWidth || !img.naturalHeight) return;

      const cw = this.cssWidth;
      const ch = this.cssHeight;
      if (!cw || !ch) return;

      // Centered cover-fit (object-fit: cover equivalent)
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = cw / ch;
      let drawW;
      let drawH;
      let offsetX;
      let offsetY;

      if (canvasAspect > imgAspect) {
        drawW = cw;
        drawH = cw / imgAspect;
        offsetX = 0;
        offsetY = (ch - drawH) * 0.5;
      } else {
        drawH = ch;
        drawW = ch * imgAspect;
        offsetX = (cw - drawW) * 0.5;
        offsetY = 0;
      }

      this.ctx.fillStyle = this.theme === 'dark' ? '#18140F' : '#F6F6F6';
      this.ctx.fillRect(0, 0, cw, ch);
      this.ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      if (this.drawnFrameIdx === -1) {
        this.canvas.style.backgroundImage = 'none';
      }

      this.drawnFrameIdx = bestIdx;
      this.drawnTheme = this.theme;
    }

    _getScrollProgress() {
      const rect = this.root.getBoundingClientRect();
      const stageHeight = this.stage.offsetHeight || window.innerHeight;
      const scrollable = Math.max(this.root.offsetHeight - stageHeight, 1);
      return clamp(-rect.top / scrollable, 0, 1);
    }

    _onScroll() {
      if (this.isReducedMotion || this.destroyed) return;
      const progress = this._getScrollProgress();
      this.targetFrame = progress * (this.options.frameCount - 1);
      this._startLoop();
    }

    _onResize() {
      if (this.destroyed) return;
      this._resizeCanvas();
      if (!this.isReducedMotion) {
        const progress = this._getScrollProgress();
        this.targetFrame = progress * (this.options.frameCount - 1);
        this._startLoop();
      }
    }

    _onSkipClick() {
      const rect = this.root.getBoundingClientRect();
      const docTop = window.scrollY + rect.top;
      const stageHeight = this.stage.offsetHeight || window.innerHeight;
      const scrollable = Math.max(this.root.offsetHeight - stageHeight, 1);
      // Scroll smoothly right to the sunlit gallery wall editorial reveal
      const destination = docTop + scrollable * 0.96;
      window.scrollTo({
        top: destination,
        behavior: this.isReducedMotion ? 'auto' : 'smooth',
      });
    }

    _startLoop() {
      if (this.rafId !== null || this.destroyed) return;
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this._tick);
    }

    _stopLoop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    _tick(now) {
      if (this.destroyed || this.isReducedMotion) {
        this.rafId = null;
        return;
      }

      const dt = clamp(now - this.lastTime, 4, 50);
      this.lastTime = now;

      // Frame-rate-independent lerp matching 0.14 per 60Hz frame
      const alpha = 1 - Math.pow(1 - this.options.lerpFactor, dt / 16.6667);
      const delta = this.targetFrame - this.currentFrame;

      if (Math.abs(delta) < 0.005) {
        this.currentFrame = this.targetFrame;
      } else {
        this.currentFrame += delta * alpha;
      }

      const dampedProgress = this.currentFrame / (this.options.frameCount - 1);
      this._drawNearestFrame(Math.round(this.currentFrame));
      this._updateVisualChrome(dampedProgress);

      if (Math.abs(this.targetFrame - this.currentFrame) >= 0.005) {
        this.rafId = requestAnimationFrame(this._tick);
      } else {
        this.rafId = null;
      }
    }

    _updateVisualChrome(progress) {
      const { cueFadeEnd, revealStart, revealEnd, canvasExitStart, canvasExitEnd } = this.options;

      // 1. Minimal scroll cue & skip button fade out smoothly during first 15% of scroll
      const cueOpacity = clamp(1 - progress / cueFadeEnd, 0, 1);
      const cueShift = (1 - cueOpacity) * 16;

      if (this.cueWrap) {
        this.cueWrap.style.opacity = cueOpacity.toFixed(4);
        this.cueWrap.style.transform = `translate3d(0, ${cueShift.toFixed(2)}px, 0)`;
        this.cueWrap.style.visibility = cueOpacity <= 0.005 ? 'hidden' : 'visible';
      }

      if (this.skipBtn) {
        this.skipBtn.style.opacity = cueOpacity.toFixed(4);
        this.skipBtn.style.visibility = cueOpacity <= 0.005 ? 'hidden' : 'visible';
        this.skipBtn.style.pointerEvents = cueOpacity <= 0.05 ? 'none' : 'auto';
      }

      if (this.themeBtn) {
        this.themeBtn.style.opacity = cueOpacity.toFixed(4);
        this.themeBtn.style.visibility = cueOpacity <= 0.005 ? 'hidden' : 'visible';
        this.themeBtn.style.pointerEvents = cueOpacity <= 0.05 ? 'none' : 'auto';
      }

      // 2. Whisper-thin bottom progress hairline
      if (this.progressBar) {
        this.progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (this.progressWrap) {
        const barFade = 1 - smoothstep(0.88, 0.97, progress);
        this.progressWrap.style.opacity = barFade.toFixed(4);
      }

      // 3. Seamless sunlit #F6F6F6 exit: fade canvas 1 -> 0 over final 8% (progress > 0.92)
      if (progress > canvasExitStart) {
        const exitT = clamp((progress - canvasExitStart) / (canvasExitEnd - canvasExitStart), 0, 1);
        this.canvas.style.opacity = (1 - exitT).toFixed(4);
      } else {
        this.canvas.style.opacity = '1';
      }

      // 4. Sunlit gallery wall editorial welcome reveal
      if (this.revealEl) {
        const revealT = smoothstep(revealStart, revealEnd, progress);
        const revealY = (1 - revealT) * 28;
        this.revealEl.style.opacity = revealT.toFixed(4);
        this.revealEl.style.transform = `translate3d(0, ${revealY.toFixed(2)}px, 0)`;
        this.revealEl.classList.toggle('is-interactive', revealT > 0.25);
        this.revealEl.setAttribute('aria-hidden', revealT <= 0.05 ? 'true' : 'false');
      }

      // 5. Reveal top navigation bar only after scrolling finishes the frame sequence
      if (progress >= 0.95) {
        this._syncHeaderState('interior');
      } else if (progress <= 0.08) {
        this._syncHeaderState('top');
      } else {
        this._syncHeaderState('scrubbing');
      }
    }

    _syncHeaderState(state) {
      if (document.body.dataset.heroState !== state) {
        document.body.dataset.heroState = state;
      }
    }

    destroy() {
      this.destroyed = true;
      this._stopLoop();
      window.removeEventListener('scroll', this._onScroll);
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('orientationchange', this._onResize);
      window.removeEventListener('vernon:themechange', this._onThemeChange);
      if (this.skipBtn) {
        this.skipBtn.removeEventListener('click', this._onSkipClick);
      }
      if (typeof this.reducedMotionQuery.removeEventListener === 'function') {
        this.reducedMotionQuery.removeEventListener('change', this._onReducedMotionChange);
      }
    }
  }

  // Expose reusable constructor globally
  window.StorefrontHero = StorefrontHero;

  // Auto-mount all [data-storefront-hero] components
  const initAll = () => {
    document.querySelectorAll('[data-storefront-hero]').forEach(el => {
      if (!el._storefrontHero) {
        el._storefrontHero = new StorefrontHero(el);
      }
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll, { once: true });
  } else {
    initAll();
  }
})();
