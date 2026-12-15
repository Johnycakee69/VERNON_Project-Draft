/* ==========================================================================
   VERNON — 3D Scroll-Scrubbed Storefront Hero Engine
   File: js/pages/storefront-hero.js
   Loads on: index.html only
   Reads:    [data-storefront-hero] attributes, 'vernon:themechange' event
   Provides: window.StorefrontHero (auto-initializes on DOM ready)
   ========================================================================== */
(() => {
  'use strict';

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const smoothstep = (edge0, edge1, x) => {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  /* --- 1. Storefront Hero Controller --- */

  class StorefrontHero {
    constructor(rootEl, options = {}) {
      if (!rootEl) return;

      this.root = rootEl;
      this.stage = rootEl.querySelector('[data-hero-stage]');
      this.canvas = rootEl.querySelector('[data-hero-canvas]');
      if (!this.stage || !this.canvas) return;

      this.config = {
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
        preloadConcurrency: 6,
        ...options,
      };

      this.cueWrap = rootEl.querySelector('[data-hero-cue]');
      this.skipBtn = rootEl.querySelector('[data-hero-skip]');
      this.themeBtn = rootEl.querySelector('[data-hero-theme]');
      this.progressWrap = rootEl.querySelector('[data-hero-progress]');
      this.progressBar = rootEl.querySelector('[data-hero-progress-bar]');
      this.revealEl = rootEl.querySelector('[data-hero-reveal]');

      this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      this.frameSets = {
        light: this.createFrameSet(this.config.frameBase),
        dark:  this.createFrameSet(this.config.frameBaseDark),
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

      this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.isReducedMotion = this.reducedMotionQuery.matches;

      this.bindEvents();
      this.init();
    }

    createFrameSet(basePath) {
      return {
        base: basePath,
        frames: new Array(this.config.frameCount).fill(null),
        loaded: new Uint8Array(this.config.frameCount),
        preloadingStarted: false,
      };
    }

    getFrameUrl(index, theme = this.theme) {
      const num = String(index + 1).padStart(3, '0');
      return `${this.frameSets[theme].base}${num}${this.config.frameExt}`;
    }

    init() {
      this.resizeCanvas();
      this.applyReducedMotionState();

      // Prioritize Frame 1 so the storefront renders immediately, then preload the remaining 89 frames
      const initialTheme = this.theme;
      this.loadFrame(0, initialTheme, true).then(() => {
        this.drawNearestFrame(Math.round(this.currentFrame), true);
        if (!this.isReducedMotion) this.preloadThemeFrames(initialTheme);
      });

      if (!this.isReducedMotion) {
        const progress = this.getScrollProgress();
        this.targetFrame = progress * (this.config.frameCount - 1);
        this.currentFrame = this.targetFrame;
        this.updateOverlayChrome(progress);
      }
    }

    /* --- 2. Progressive Frame Preloader (Keyframes First) --- */

    loadFrame(index, theme = this.theme, highPriority = false) {
      if (index < 0 || index >= this.config.frameCount) return Promise.resolve(false);
      const set = this.frameSets[theme];
      if (set.frames[index]) return Promise.resolve(Boolean(set.loaded[index]));

      return new Promise(resolve => {
        const img = new Image();
        img.decoding = 'async';
        if (highPriority && 'fetchPriority' in img) img.fetchPriority = 'high';
        set.frames[index] = img;

        const onLoad = () => {
          set.loaded[index] = 1;
          // Repaint immediately if this newly loaded frame is closer to the user's scroll position
          if (theme === this.theme) {
            const prevDist = this.drawnTheme === theme && this.drawnFrameIdx >= 0
              ? Math.abs(this.drawnFrameIdx - this.desiredFrameIdx)
              : Infinity;
            if (Math.abs(index - this.desiredFrameIdx) < prevDist || this.drawnTheme !== theme) {
              this.drawNearestFrame(this.desiredFrameIdx, true);
            }
          }
          resolve(true);
        };

        img.onload = onLoad;
        img.onerror = () => resolve(false);
        img.src = this.getFrameUrl(index, theme);
        if (img.complete && img.naturalWidth > 0) onLoad();
      });
    }

    preloadThemeFrames(theme = this.theme) {
      const set = this.frameSets[theme];
      if (set.preloadingStarted) return;
      set.preloadingStarted = true;

      const total = this.config.frameCount;
      const queue = [];
      const add = idx => { if (!set.loaded[idx] && !queue.includes(idx)) queue.push(idx); };

      // Load Frame 1, current target, every 5th keyframe, final frame, then fill gaps
      add(0);
      add(clamp(Math.round(this.targetFrame), 0, total - 1));
      for (let i = 4; i < total; i += 5) add(i);
      add(total - 1);
      for (let i = 1; i < total; i++) add(i);

      let cursor = 0;
      const runWorker = () => {
        if (this.isReducedMotion || cursor >= queue.length) return;
        this.loadFrame(queue[cursor++], theme).then(runWorker);
      };

      const workers = Math.min(this.config.preloadConcurrency, queue.length);
      for (let w = 0; w < workers; w++) runWorker();
    }

    /* --- 3. Retina Canvas Sizing & Cover-Fit Drawing --- */

    resizeCanvas() {
      const width = this.stage.clientWidth || window.innerWidth;
      const height = this.stage.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, this.config.maxDpr);
      if (width === this.cssWidth && height === this.cssHeight && dpr === this.dpr) return;

      this.cssWidth = width;
      this.cssHeight = height;
      this.dpr = dpr;
      this.canvas.width = Math.max(1, Math.round(width * dpr));
      this.canvas.height = Math.max(1, Math.round(height * dpr));

      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.imageSmoothingQuality = 'high';
      this.drawNearestFrame(Math.round(this.currentFrame), true);
    }

    // Search outward from requestedIdx so fast scrubbing never flashes an empty canvas
    findNearestLoadedIndex(targetIdx, set) {
      if (set.loaded[targetIdx]) return targetIdx;
      for (let offset = 1; offset < this.config.frameCount; offset++) {
        if (targetIdx - offset >= 0 && set.loaded[targetIdx - offset]) return targetIdx - offset;
        if (targetIdx + offset < this.config.frameCount && set.loaded[targetIdx + offset]) return targetIdx + offset;
      }
      return -1;
    }

    drawNearestFrame(requestedIdx, force = false) {
      const clampedIdx = clamp(requestedIdx, 0, this.config.frameCount - 1);
      this.desiredFrameIdx = clampedIdx;

      const set = this.frameSets[this.theme];
      const bestIdx = this.findNearestLoadedIndex(clampedIdx, set);
      if (bestIdx === -1) return;
      if (!force && bestIdx === this.drawnFrameIdx && this.drawnTheme === this.theme) return;

      const img = set.frames[bestIdx];
      if (!img?.naturalWidth || !this.cssWidth || !this.cssHeight) return;

      // Emulate CSS object-fit: cover centered inside the canvas
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = this.cssWidth / this.cssHeight;
      const drawW = canvasAspect > imgAspect ? this.cssWidth : this.cssHeight * imgAspect;
      const drawH = canvasAspect > imgAspect ? this.cssWidth / imgAspect : this.cssHeight;
      const offsetX = (this.cssWidth - drawW) * 0.5;
      const offsetY = (this.cssHeight - drawH) * 0.5;

      this.ctx.fillStyle = this.theme === 'dark' ? '#18140F' : '#F6F6F6';
      this.ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);
      this.ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      if (this.drawnFrameIdx === -1) this.canvas.style.backgroundImage = 'none';
      this.drawnFrameIdx = bestIdx;
      this.drawnTheme = this.theme;
    }

    /* --- 4. Scroll Tracking & rAF Lerp Scrubbing --- */

    getScrollProgress() {
      const rect = this.root.getBoundingClientRect();
      const stageHeight = this.stage.offsetHeight || window.innerHeight;
      const scrollable = Math.max(this.root.offsetHeight - stageHeight, 1);
      return clamp(-rect.top / scrollable, 0, 1);
    }

    startAnimationLoop() {
      if (this.rafId !== null) return;
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(now => this.lerpToTargetFrame(now));
    }

    // Smoothly eases currentFrame toward targetFrame using frame-rate-independent damping
    lerpToTargetFrame(now) {
      if (this.isReducedMotion) {
        this.rafId = null;
        return;
      }

      const dt = clamp(now - this.lastTime, 4, 50);
      this.lastTime = now;
      const alpha = 1 - Math.pow(1 - this.config.lerpFactor, dt / 16.6667);
      const delta = this.targetFrame - this.currentFrame;

      this.currentFrame = Math.abs(delta) < 0.005 ? this.targetFrame : this.currentFrame + delta * alpha;

      const progress = this.currentFrame / (this.config.frameCount - 1);
      this.drawNearestFrame(Math.round(this.currentFrame));
      this.updateOverlayChrome(progress);

      this.rafId = Math.abs(this.targetFrame - this.currentFrame) >= 0.005
        ? requestAnimationFrame(next => this.lerpToTargetFrame(next))
        : null;
    }

    /* --- 5. Visual Chrome & Header State Sync --- */

    updateOverlayChrome(progress) {
      const { cueFadeEnd, revealStart, revealEnd, canvasExitStart } = this.config;

      // Fade scroll cue, skip button, and theme pill out over the first 15% of scroll
      const cueOpacity = clamp(1 - progress / cueFadeEnd, 0, 1);
      const hidden = cueOpacity <= 0.005 ? 'hidden' : 'visible';
      const pointer = cueOpacity <= 0.05 ? 'none' : 'auto';

      if (this.cueWrap) {
        this.cueWrap.style.opacity = cueOpacity.toFixed(4);
        this.cueWrap.style.transform = `translate3d(0, ${((1 - cueOpacity) * 16).toFixed(2)}px, 0)`;
        this.cueWrap.style.visibility = hidden;
      }
      [this.skipBtn, this.themeBtn].forEach(btn => {
        if (!btn) return;
        btn.style.opacity = cueOpacity.toFixed(4);
        btn.style.visibility = hidden;
        btn.style.pointerEvents = pointer;
      });

      // Bottom progress hairline
      if (this.progressBar) this.progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
      if (this.progressWrap) this.progressWrap.style.opacity = (1 - smoothstep(0.88, 0.97, progress)).toFixed(4);

      // Fade canvas into gallery background over final 8% (0.92 -> 1.0)
      const exitT = progress > canvasExitStart ? clamp((progress - canvasExitStart) / (1 - canvasExitStart), 0, 1) : 0;
      this.canvas.style.opacity = (1 - exitT).toFixed(4);

      // Reveal editorial welcome panel over progress 0.78 -> 0.93
      if (this.revealEl) {
        const revealT = smoothstep(revealStart, revealEnd, progress);
        this.revealEl.style.opacity = revealT.toFixed(4);
        this.revealEl.style.transform = `translate3d(0, ${((1 - revealT) * 28).toFixed(2)}px, 0)`;
        this.revealEl.classList.toggle('is-interactive', revealT > 0.25);
        this.revealEl.setAttribute('aria-hidden', revealT <= 0.05 ? 'true' : 'false');
      }

      // Reveal fixed navbar only after scrolling completes the 3D walkthrough
      const nextState = progress >= 0.95 ? 'interior' : progress <= 0.08 ? 'top' : 'scrubbing';
      if (document.body.dataset.heroState !== nextState) document.body.dataset.heroState = nextState;
    }

    applyReducedMotionState() {
      this.root.classList.toggle('is-reduced-motion', this.isReducedMotion);
      if (this.isReducedMotion) {
        if (this.rafId !== null) cancelAnimationFrame(this.rafId);
        this.rafId = null;
        this.currentFrame = 0;
        this.targetFrame = 0;
        this.canvas.style.opacity = '1';
        document.body.dataset.heroState = 'top';
        if (this.frameSets[this.theme].loaded[0]) this.drawNearestFrame(0, true);
        return;
      }

      const progress = this.getScrollProgress();
      this.targetFrame = progress * (this.config.frameCount - 1);
      this.currentFrame = this.targetFrame;
      this.updateOverlayChrome(progress);
      this.drawNearestFrame(Math.round(this.currentFrame), true);
      if (!this.frameSets[this.theme].preloadingStarted) this.preloadThemeFrames(this.theme);
    }

    /* --- 6. Event Listeners --- */

    bindEvents() {
      const handleScroll = () => {
        if (this.isReducedMotion) return;
        this.targetFrame = this.getScrollProgress() * (this.config.frameCount - 1);
        this.startAnimationLoop();
      };

      const handleResize = () => {
        this.resizeCanvas();
        handleScroll();
      };

      window.addEventListener('scroll', handleScroll, { passive: true });
      window.addEventListener('resize', handleResize, { passive: true });
      window.addEventListener('orientationchange', handleResize, { passive: true });

      // Swap light/dark 90-frame set seamlessly when user clicks Theme toggle
      window.addEventListener('vernon:themechange', event => {
        const nextTheme = event?.detail?.theme === 'dark' ? 'dark' : 'light';
        if (nextTheme === this.theme) return;
        this.theme = nextTheme;
        const targetIdx = clamp(Math.round(this.currentFrame), 0, this.config.frameCount - 1);

        this.loadFrame(targetIdx, nextTheme, true).then(() => {
          if (this.theme !== nextTheme) return;
          this.drawNearestFrame(targetIdx, true);
          if (!this.isReducedMotion) this.preloadThemeFrames(nextTheme);
        });
        this.drawNearestFrame(targetIdx, true);
      });

      this.skipBtn?.addEventListener('click', () => {
        const docTop = window.scrollY + this.root.getBoundingClientRect().top;
        const scrollable = Math.max(this.root.offsetHeight - (this.stage.offsetHeight || window.innerHeight), 1);
        window.scrollTo({ top: docTop + scrollable * 0.96, behavior: this.isReducedMotion ? 'auto' : 'smooth' });
      });

      this.reducedMotionQuery.addEventListener?.('change', event => {
        this.isReducedMotion = event.matches;
        this.resizeCanvas();
        this.applyReducedMotionState();
      });
    }
  }

  window.StorefrontHero = StorefrontHero;

  const mountHeroes = () => {
    document.querySelectorAll('[data-storefront-hero]').forEach(el => {
      if (!el._storefrontHero) el._storefrontHero = new StorefrontHero(el);
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountHeroes, { once: true });
  } else {
    mountHeroes();
  }
})();
