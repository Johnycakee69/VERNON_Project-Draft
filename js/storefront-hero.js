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
      this.progressWrap = rootEl.querySelector('[data-hero-progress]');
      this.progressBar = rootEl.querySelector('[data-hero-progress-bar]');
      this.revealEl = rootEl.querySelector('[data-hero-reveal]');

      if (!this.stage || !this.canvas) return;

      this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.frames = new Array(this.options.frameCount).fill(null);
      this.loaded = new Uint8Array(this.options.frameCount);

      this.currentFrame = 0;
      this.targetFrame = 0;
      this.drawnFrameIdx = -1;
      this.desiredFrameIdx = 0;

      this.cssWidth = 0;
      this.cssHeight = 0;
      this.dpr = 1;

      this.rafId = null;
      this.lastTime = 0;
      this.preloadingStarted = false;
      this.destroyed = false;

      this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.isReducedMotion = this.reducedMotionQuery.matches;

      this._onScroll = this._onScroll.bind(this);
      this._onResize = this._onResize.bind(this);
      this._onReducedMotionChange = this._onReducedMotionChange.bind(this);
      this._onSkipClick = this._onSkipClick.bind(this);
      this._tick = this._tick.bind(this);

      this._init();
    }

    _frameUrl(zeroBasedIdx) {
      const num = String(zeroBasedIdx + 1).padStart(3, '0');
      return `${this.options.frameBase}${num}${this.options.frameExt}`;
    }

    _init() {
      this._resizeCanvas();
      this._applyReducedMotionState();

      // Load Frame 1 first with highest priority and paint immediately
      this._loadFrame(0, { highPriority: true }).then(() => {
        if (this.destroyed) return;
        this._drawNearestFrame(Math.round(this.currentFrame), true);
        if (!this.isReducedMotion) {
          this._preloadRemainingFrames();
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

      if (this.skipBtn) {
        this.skipBtn.addEventListener('click', this._onSkipClick);
      }

      if (typeof this.reducedMotionQuery.addEventListener === 'function') {
        this.reducedMotionQuery.addEventListener('change', this._onReducedMotionChange);
      } else if (typeof this.reducedMotionQuery.addListener === 'function') {
        this.reducedMotionQuery.addListener(this._onReducedMotionChange);
      }
    }

    _applyReducedMotionState() {
      this.root.classList.toggle('is-reduced-motion', this.isReducedMotion);
      if (this.isReducedMotion) {
        this._stopLoop();
        this.currentFrame = 0;
        this.targetFrame = 0;
        this.canvas.style.opacity = '1';
        this._syncHeaderState('top');
        if (this.loaded[0]) {
          this._drawNearestFrame(0, true);
        }
      } else {
        const progress = this._getScrollProgress();
        this.targetFrame = progress * (this.options.frameCount - 1);
        this.currentFrame = this.targetFrame;
        this._updateVisualChrome(progress);
        this._drawNearestFrame(Math.round(this.currentFrame), true);
        if (!this.preloadingStarted) {
          this._preloadRemainingFrames();
        }
      }
    }

    _onReducedMotionChange(event) {
      this.isReducedMotion = event.matches;
      this._resizeCanvas();
      this._applyReducedMotionState();
    }

    _loadFrame(index, { highPriority = false } = {}) {
      if (index < 0 || index >= this.options.frameCount) return Promise.resolve(false);
      if (this.frames[index]) {
        return Promise.resolve(Boolean(this.loaded[index]));
      }

      return new Promise(resolve => {
        const img = new Image();
        img.decoding = 'async';
        if (highPriority && 'fetchPriority' in img) {
          img.fetchPriority = 'high';
        }
        this.frames[index] = img;

        const handleLoad = () => {
          if (this.destroyed) return resolve(false);
          this.loaded[index] = 1;

          // If this newly loaded frame improves our current view, paint immediately
          const desired = this.desiredFrameIdx;
          const prevDist = this.drawnFrameIdx >= 0 ? Math.abs(this.drawnFrameIdx - desired) : Infinity;
          const nextDist = Math.abs(index - desired);
          if (nextDist < prevDist || (index === 0 && this.drawnFrameIdx === -1)) {
            this._drawNearestFrame(desired, true);
          }
          resolve(true);
        };

        const handleError = () => {
          resolve(false);
        };

        img.onload = handleLoad;
        img.onerror = handleError;
        img.src = this._frameUrl(index);

        if (img.complete && img.naturalWidth > 0) {
          handleLoad();
        }
      });
    }

    _preloadRemainingFrames() {
      if (this.preloadingStarted || this.destroyed) return;
      this.preloadingStarted = true;

      const total = this.options.frameCount;
      const queue = [];
      const seen = new Set([0]);

      // Pass 0: If page loaded mid-scroll, fetch the active target frame immediately
      const startTarget = clamp(Math.round(this.targetFrame), 0, total - 1);
      if (!seen.has(startTarget)) {
        queue.push(startTarget);
        seen.add(startTarget);
      }

      // Pass 1: Keyframes every 5 frames (plus final frame) for rapid full-timeline scrubbing
      for (let i = 4; i < total; i += 5) {
        queue.push(i);
        seen.add(i);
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
        this._loadFrame(nextIdx).then(worker);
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

    _findNearestLoadedIndex(targetIdx) {
      if (this.loaded[targetIdx]) return targetIdx;

      const maxOffset = this.options.frameCount - 1;
      for (let offset = 1; offset <= maxOffset; offset++) {
        const lower = targetIdx - offset;
        if (lower >= 0 && this.loaded[lower]) return lower;
        const upper = targetIdx + offset;
        if (upper < this.options.frameCount && this.loaded[upper]) return upper;
      }
      return -1;
    }

    _drawNearestFrame(requestedIdx, force = false) {
      const clampedIdx = clamp(requestedIdx, 0, this.options.frameCount - 1);
      this.desiredFrameIdx = clampedIdx;

      const bestIdx = this._findNearestLoadedIndex(clampedIdx);
      if (bestIdx === -1) return;
      if (!force && bestIdx === this.drawnFrameIdx) return;

      const img = this.frames[bestIdx];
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

      this.ctx.fillStyle = '#F6F6F6';
      this.ctx.fillRect(0, 0, cw, ch);
      this.ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      if (this.drawnFrameIdx === -1) {
        this.canvas.style.backgroundImage = 'none';
      }

      this.drawnFrameIdx = bestIdx;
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

      // 5. Coordinate homepage floating header visibility
      if (progress <= 0.08) {
        this._syncHeaderState('top');
      } else if (progress < 0.80) {
        this._syncHeaderState('scrubbing');
      } else {
        this._syncHeaderState('interior');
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
