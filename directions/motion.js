// Lean progressive motion, bold depth parallax, whole-scene sticky Rooster spotlight,
// ambient tint, tactile pointer tilt, theme toggle, and Lagos WAT clock.
// Strictly transform and opacity only. Zero libraries. Zero layout thrash.
(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  // --- 1. Theme toggle (Light is ALWAYS default; dark only when explicitly chosen & saved) ---
  function isDark() {
    return root.dataset.theme === "dark";
  }

  function syncThemeUI() {
    const dark = isDark();
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(dark));
    });
    if (themeMeta) {
      themeMeta.setAttribute("content", dark ? "#090a0d" : "#ffffff");
    }
  }

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = isDark() ? "light" : "dark";
      if (next === "dark") {
        root.dataset.theme = "dark";
      } else {
        delete root.dataset.theme;
      }
      try {
        localStorage.setItem("theme", next);
      } catch {}
      syncThemeUI();
    });
  });
  syncThemeUI();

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

  // --- 3b. Lightweight scroll-spy for sidebar navigation ---
  const spyLinks = Array.from(document.querySelectorAll("[data-nav-spy]"));
  if ("IntersectionObserver" in window && spyLinks.length) {
    const spyTargets = spyLinks
      .map((a) => ({ link: a, id: a.dataset.navSpy, el: document.getElementById(a.dataset.navSpy) }))
      .filter((x) => x.el);
    const setActiveSpy = (id) => {
      spyLinks.forEach((a) => {
        if (a.dataset.navSpy === id) {
          a.setAttribute("aria-current", "location");
        } else {
          a.removeAttribute("aria-current");
        }
      });
    };
    const spyObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSpy(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: 0.01 }
    );
    spyTargets.forEach((t) => spyObs.observe(t.el));
  }

  // Stop all motion if user prefers reduced motion
  if (reducedMotion.matches) return;

  // --- 3. Parallax + whole-scene sticky Rooster spotlight + ambient colour ---
  const parallaxNodes = Array.from(document.querySelectorAll("[data-parallax]"));
  const roosterTrack = document.querySelector("[data-rooster-track]");
  const roosterGlow = document.querySelector("[data-rooster-glow]");
  const phoneActors = Array.from(document.querySelectorAll("[data-phone-actor]"));
  const chapterTabs = Array.from(document.querySelectorAll("[data-rooster-tab]"));
  const chapterNote = document.querySelector("[data-rooster-caption]");
  const tintZones = Array.from(document.querySelectorAll("[data-tint-zone]"));
  const tintLayers = new Map();
  document.querySelectorAll("[data-tint-layer]").forEach((el) => {
    const key = el.dataset.tintLayer;
    if (!tintLayers.has(key)) tintLayers.set(key, []);
    tintLayers.get(key).push(el);
  });

  const CHAPTER_CAPTIONS = [
    "Daily chats, voice notes and group polls in one clean thread.",
    "Full-bleed Status updates shared only with the people you choose.",
    "Team rooms, shared files and Rooster AI built into the same app.",
  ];

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let itemCache = [];
  let trackCache = null;
  let activeChapter = -1;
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

  function setChapter(idx) {
    if (idx === activeChapter) return;
    activeChapter = idx;

    phoneActors.forEach((actor, i) => {
      if (i === idx) {
        actor.dataset.state = "active";
      } else if (i < idx) {
        actor.dataset.state = "back-left";
      } else {
        actor.dataset.state = "back-right";
      }
    });

    chapterTabs.forEach((tab, i) => {
      tab.setAttribute("aria-pressed", i === idx ? "true" : "false");
    });

    if (chapterNote && CHAPTER_CAPTIONS[idx]) {
      chapterNote.textContent = CHAPTER_CAPTIONS[idx];
    }

    if (roosterGlow) {
      const shiftX = idx === 0 ? -90 : idx === 1 ? 0 : 90;
      roosterGlow.dataset.shiftX = String(shiftX);
    }
  }

  function rebuildCache() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    const damp = vw < 880 ? 0.52 : 1;

    itemCache = parallaxNodes.map((el) => {
      const anchor = el.closest("[data-parallax-group]") || el.parentElement || el;
      return {
        el,
        speed: parseFloat(el.dataset.parallax || "0") * damp,
        isGlow: el.hasAttribute("data-rooster-glow"),
        inRooster: Boolean(el.closest("[data-rooster-track]")),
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
      setChapter(0);
    }
  }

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
            tintLayers.forEach((layers, key) => {
              const op = key === next ? "1" : "0";
              layers.forEach((layer) => {
                layer.style.opacity = op;
              });
            });
          }
        }
      },
      { rootMargin: "-18% 0px -28% 0px", threshold: [0.1, 0.35, 0.65] }
    );
    tintZones.forEach((z) => zoneObserver.observe(z));
  }

  let rafId = 0;

  function renderScroll() {
    rafId = 0;
    const scrollY = window.scrollY;
    const viewMid = scrollY + vh * 0.5;

    let trackP = 0;
    if (trackCache) {
      const raw = (scrollY - trackCache.top) / trackCache.span;
      trackP = Math.max(0, Math.min(1, raw));
      const idx = trackP < 0.34 ? 0 : trackP < 0.68 ? 1 : 2;
      setChapter(idx);
    }

    for (let i = 0; i < itemCache.length; i++) {
      const item = itemCache[i];
      if (item.top + item.height < scrollY - 260 || item.top > scrollY + vh + 260) continue;
      let progress;
      if (item.inRooster && trackCache) {
        // Map full sticky pass cleanly from -1 to +1
        progress = trackP * 2 - 1;
      } else {
        const itemMid = item.top + item.height * 0.5;
        progress = Math.max(-1, Math.min(1, (viewMid - itemMid) / (vh * 0.55 + item.height * 0.35)));
      }
      const y = (progress * item.speed).toFixed(2);
      if (item.isGlow) {
        const x = parseFloat(item.el.dataset.shiftX || "0");
        item.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      } else {
        item.el.style.transform = `translate3d(0, ${y}px, 0)`;
      }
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

  // --- 4. Tactile pointer lean on project plates (fine pointers only) ---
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
          targetY = nx * 4.2;
          targetX = -ny * 3.6;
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
