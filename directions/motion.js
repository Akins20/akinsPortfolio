// Lean progressive motion, parallax, sticky showcase chapters, ambient tint,
// tactile pointer tilt, theme toggle, and Lagos WAT clock.
// Uses only transform and opacity. Zero dependencies. Zero layout thrash.
(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");

  // --- 1. Theme toggle synced with device preference ---
  function isDark() {
    const pinned = root.dataset.theme;
    if (pinned === "dark") return true;
    if (pinned === "light") return false;
    return colorScheme.matches;
  }

  function syncThemeButtons() {
    const dark = isDark();
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(dark));
    });
  }

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = isDark() ? "light" : "dark";
      root.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch {}
      syncThemeButtons();
    });
  });
  colorScheme.addEventListener("change", syncThemeButtons);
  syncThemeButtons();

  // --- 2. Live Lagos WAT clock ---
  const clocks = document.querySelectorAll("[data-clock]");
  if (clocks.length) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const updateClock = () => {
      const text = fmt.format(new Date());
      clocks.forEach((el) => {
        el.textContent = text;
      });
    };
    updateClock();
    setInterval(updateClock, 30000);
  }

  // Stop here if user prefers reduced motion
  if (reducedMotion.matches) return;

  // --- 3. Cached scroll-linked parallax + sticky Rooster chapters + ambient tint ---
  const parallaxNodes = Array.from(document.querySelectorAll("[data-parallax]"));
  const roosterTrack = document.querySelector("[data-rooster-track]");
  const chapterSlides = Array.from(document.querySelectorAll("[data-rooster-slide]"));
  const chapterTabs = Array.from(document.querySelectorAll("[data-rooster-tab]"));
  const chapterNote = document.querySelector("[data-rooster-caption]");
  const tintZones = Array.from(document.querySelectorAll("[data-tint-zone]"));
  const tintLayers = new Map(
    Array.from(document.querySelectorAll("[data-tint-layer]")).map((el) => [
      el.dataset.tintLayer,
      el,
    ])
  );

  const CHAPTER_CAPTIONS = [
    "Daily chats, voice notes and group polls without clutter.",
    "Status updates shared with the people you choose.",
    "Team channels and Rooster AI built into the same app.",
  ];

  // Geometry cache (recomputed ONLY on resize, never inside scroll frames)
  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let itemCache = [];
  let trackCache = null;
  let activeChapter = 0;
  let currentTint = "";

  function absTop(el) {
    let y = 0;
    let cur = el;
    while (cur) {
      y += cur.offsetTop;
      cur = cur.offsetParent;
    }
    return y;
  }

  function rebuildCache() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    const damp = vw < 880 ? 0.45 : 1;

    itemCache = parallaxNodes.map((el) => {
      const anchor = el.closest("[data-parallax-group]") || el.parentElement || el;
      return {
        el,
        speed: parseFloat(el.dataset.parallax || "0") * damp,
        top: absTop(anchor),
        height: anchor.offsetHeight || vh,
      };
    });

    if (roosterTrack && vw >= 960) {
      const top = absTop(roosterTrack);
      const height = roosterTrack.offsetHeight;
      trackCache = { top, span: Math.max(1, height - vh) };
    } else {
      trackCache = null;
      // Ensure default chapter 0 is cleanly shown on mobile
      setChapter(0);
    }
  }

  function setChapter(idx) {
    if (idx === activeChapter && chapterSlides.length) return;
    activeChapter = idx;
    chapterSlides.forEach((slide, i) => {
      slide.dataset.active = i === idx ? "true" : "false";
    });
    chapterTabs.forEach((tab, i) => {
      tab.setAttribute("aria-pressed", i === idx ? "true" : "false");
    });
    if (chapterNote && CHAPTER_CAPTIONS[idx]) {
      chapterNote.textContent = CHAPTER_CAPTIONS[idx];
    }
  }

  // Clickable chapter controls scroll smoothly to that chapter within the sticky track
  chapterTabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => {
      if (!trackCache) {
        setChapter(idx);
        return;
      }
      const targetProgress = idx === 0 ? 0.08 : idx === 1 ? 0.5 : 0.9;
      const targetY = trackCache.top + trackCache.span * targetProgress;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    });
  });

  // Ambient colour that follows each project section via GPU opacity only
  if ("IntersectionObserver" in window && tintZones.length) {
    const zoneObserver = new IntersectionObserver(
      (entries) => {
        let best = null;
        for (const entry of entries) {
          if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
            best = entry;
          }
        }
        if (best) {
          const next = best.target.dataset.tintZone || "";
          if (next !== currentTint) {
            currentTint = next;
            tintLayers.forEach((layer, key) => {
              layer.style.opacity = key === next ? "1" : "0";
            });
          }
        }
      },
      { rootMargin: "-20% 0px -30% 0px", threshold: [0.15, 0.4, 0.7] }
    );
    tintZones.forEach((z) => zoneObserver.observe(z));
  }

  // Single rAF-coalesced scroll tick (only touches transform)
  let rafId = 0;

  function renderScroll() {
    rafId = 0;
    const scrollY = window.scrollY;
    const viewMid = scrollY + vh * 0.5;

    for (let i = 0; i < itemCache.length; i++) {
      const item = itemCache[i];
      // Skip offscreen elements cleanly
      if (item.top + item.height < scrollY - 220 || item.top > scrollY + vh + 220) continue;
      const itemMid = item.top + item.height * 0.5;
      const progress = Math.max(-1, Math.min(1, (viewMid - itemMid) / (vh * 0.75 + item.height * 0.5)));
      const y = (progress * item.speed).toFixed(2);
      item.el.style.transform = `translate3d(0, ${y}px, 0)`;
    }

    if (trackCache) {
      const raw = (scrollY - trackCache.top) / trackCache.span;
      const p = Math.max(0, Math.min(1, raw));
      const idx = p < 0.36 ? 0 : p < 0.7 ? 1 : 2;
      setChapter(idx);
    }
  }

  function scheduleRender() {
    if (!rafId) rafId = window.requestAnimationFrame(renderScroll);
  }

  rebuildCache();
  setChapter(0);
  renderScroll();

  window.addEventListener("scroll", scheduleRender, { passive: true });

  let resizeTimer = 0;
  window.addEventListener(
    "resize",
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        rebuildCache();
        scheduleRender();
      }, 140);
    },
    { passive: true }
  );
  window.addEventListener("load", () => {
    rebuildCache();
    scheduleRender();
  });

  // --- 4. Subtle tactile pointer lean on project plates (fine pointers only) ---
  if (finePointer.matches) {
    document.querySelectorAll("[data-tilt]").forEach((plate) => {
      let rect = null;
      let tiltRaf = 0;
      let targetX = 0;
      let targetY = 0;

      const applyTilt = () => {
        tiltRaf = 0;
        plate.style.transform = `perspective(1100px) rotateX(${targetX.toFixed(2)}deg) rotateY(${targetY.toFixed(2)}deg)`;
      };

      plate.addEventListener("pointerenter", () => {
        rect = plate.getBoundingClientRect();
      });

      plate.addEventListener(
        "pointermove",
        (e) => {
          if (!rect) rect = plate.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          targetY = nx * 3.6;
          targetX = -ny * 3.2;
          if (!tiltRaf) tiltRaf = window.requestAnimationFrame(applyTilt);
        },
        { passive: true }
      );

      plate.addEventListener("pointerleave", () => {
        rect = null;
        if (tiltRaf) {
          cancelAnimationFrame(tiltRaf);
          tiltRaf = 0;
        }
        plate.style.transform = "";
      });
    });
  }
})();
