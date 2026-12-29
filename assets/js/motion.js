// Lean progressive motion engine: depth parallax, sticky Rooster spotlight,
// sidebar + ambient colour tint, tactile pointer tilt, and Journey scroll tracker.
// Strictly transform and opacity only. Zero libraries. Off under prefers-reduced-motion.

export function initMotion() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  // Mark session visited so the sidebar Eli -> Elijah Ogunbiyi intro plays only once per visit
  try {
    sessionStorage.setItem('eli-visited', '1');
  } catch {}

  // Static page tint (e.g. case studies carry their product's colour in the sidebar!)
  const pageTint = document.body.dataset.pageTint || '';
  const tintLayers = new Map();
  document.querySelectorAll('[data-tint-layer]').forEach((el) => {
    const key = el.dataset.tintLayer;
    if (!tintLayers.has(key)) tintLayers.set(key, []);
    tintLayers.get(key).push(el);
  });

  const applyTint = (key) => {
    tintLayers.forEach((layers, name) => {
      const op = name === key ? '1' : '0';
      layers.forEach((layer) => {
        layer.style.opacity = op;
      });
    });
  };
  if (pageTint) applyTint(pageTint);

  // Journey step scroll tracker (works cleanly even when reduced motion is on, purely highlighting active step)
  const journeySteps = Array.from(document.querySelectorAll('[data-journey-step]'));
  const journeyNavLinks = Array.from(document.querySelectorAll('[data-journey-nav]'));
  if ('IntersectionObserver' in window && journeySteps.length) {
    const jObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            journeySteps.forEach((s) => s.setAttribute('data-active', String(s.id === id)));
            journeyNavLinks.forEach((a) => {
              if (a.dataset.journeyNav === id) a.setAttribute('aria-current', 'location');
              else a.removeAttribute('aria-current');
            });
          }
        }
      },
      { rootMargin: '-28% 0px -48% 0px', threshold: 0.05 },
    );
    journeySteps.forEach((s) => jObs.observe(s));
  }

  if (reducedMotion.matches) return;

  const parallaxNodes = Array.from(document.querySelectorAll('[data-parallax]'));
  const roosterTrack = document.querySelector('[data-rooster-track]');
  const roosterGlow = document.querySelector('[data-rooster-glow]');
  const phoneActors = Array.from(document.querySelectorAll('[data-phone-actor]'));
  const chapterTabs = Array.from(document.querySelectorAll('[data-rooster-tab]'));
  const chapterNote = document.querySelector('[data-rooster-caption]');
  const tintZones = Array.from(document.querySelectorAll('[data-tint-zone]'));

  const CHAPTER_CAPTIONS = [
    'Daily chats, voice notes and group polls in one clean thread.',
    'Full-bleed Status updates shared only with the people you choose.',
    'Team rooms, shared files and Rooster AI built into the same app.',
  ];

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let itemCache = [];
  let trackCache = null;
  let activeChapter = -1;
  let currentTint = pageTint;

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
      actor.dataset.state = i === idx ? 'active' : i < idx ? 'back-left' : 'back-right';
    });
    chapterTabs.forEach((tab, i) => {
      tab.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
    });
    if (chapterNote && CHAPTER_CAPTIONS[idx]) {
      chapterNote.textContent = CHAPTER_CAPTIONS[idx];
    }
    if (roosterGlow) {
      roosterGlow.dataset.shiftX = String(idx === 0 ? -90 : idx === 1 ? 0 : 90);
    }
  }

  function rebuildCache() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    const damp = vw < 880 ? 0.52 : 1;

    itemCache = parallaxNodes.map((el) => {
      const anchor = el.closest('[data-parallax-group]') || el.parentElement || el;
      const inRooster = Boolean(el.closest('[data-rooster-track]'));
      const speedScale = vw < 1024 && inRooster ? 0.22 : damp;
      return {
        el,
        speed: parseFloat(el.dataset.parallax || '0') * speedScale,
        isGlow: el.hasAttribute('data-rooster-glow'),
        inRooster,
        top: absTop(anchor),
        height: anchor.offsetHeight || vh,
      };
    });

    if (roosterTrack && vw >= 1024) {
      const top = absTop(roosterTrack);
      const height = roosterTrack.offsetHeight;
      trackCache = { top, span: Math.max(1, height - vh) };
    } else {
      trackCache = null;
      if (phoneActors.length) setChapter(0);
    }
  }

  chapterTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      if (!trackCache) {
        setChapter(idx);
        return;
      }
      const targetProgress = idx === 0 ? 0.08 : idx === 1 ? 0.5 : 0.92;
      window.scrollTo({ top: trackCache.top + trackCache.span * targetProgress, behavior: 'smooth' });
    });
  });

  if ('IntersectionObserver' in window && tintZones.length) {
    const zoneObserver = new IntersectionObserver(
      (entries) => {
        let best = null;
        for (const entry of entries) {
          if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
            best = entry;
          }
        }
        if (best) {
          const next = best.target.dataset.tintZone || '';
          if (next !== currentTint) {
            currentTint = next;
            applyTint(next);
          }
        }
      },
      { rootMargin: '-18% 0px -28% 0px', threshold: [0.1, 0.35, 0.65] },
    );
    tintZones.forEach((z) => zoneObserver.observe(z));
  }

  if (parallaxNodes.length || roosterTrack) {
    let rafId = 0;
    const renderScroll = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const viewMid = scrollY + vh * 0.5;

      let trackP = 0;
      if (trackCache) {
        trackP = Math.max(0, Math.min(1, (scrollY - trackCache.top) / trackCache.span));
        setChapter(trackP < 0.34 ? 0 : trackP < 0.68 ? 1 : 2);
      }

      for (let i = 0; i < itemCache.length; i++) {
        const item = itemCache[i];
        if (item.top + item.height < scrollY - 260 || item.top > scrollY + vh + 260) continue;
        let progress;
        if (item.inRooster && trackCache) {
          progress = trackP * 2 - 1;
        } else {
          const itemMid = item.top + item.height * 0.5;
          progress = Math.max(-1, Math.min(1, (viewMid - itemMid) / (vh * 0.55 + item.height * 0.35)));
        }
        const y = (progress * item.speed).toFixed(2);
        if (item.isGlow) {
          const x = parseFloat(item.el.dataset.shiftX || '0');
          item.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        } else {
          item.el.style.transform = `translate3d(0, ${y}px, 0)`;
        }
      }
    };

    const scheduleRender = () => {
      if (!rafId) rafId = window.requestAnimationFrame(renderScroll);
    };

    rebuildCache();
    if (phoneActors.length) setChapter(0);
    renderScroll();

    window.addEventListener('scroll', scheduleRender, { passive: true });
    let resizeTimer = 0;
    window.addEventListener(
      'resize',
      () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          rebuildCache();
          scheduleRender();
        }, 140);
      },
      { passive: true },
    );
    window.addEventListener('load', () => {
      rebuildCache();
      scheduleRender();
    });
  }

  // Tactile pointer lean on project plates (fine pointers only)
  if (finePointer.matches) {
    document.querySelectorAll('[data-tilt]').forEach((plate) => {
      let rect = null;
      let tiltRaf = 0;
      let targetX = 0;
      let targetY = 0;

      const applyTilt = () => {
        tiltRaf = 0;
        plate.style.transform = `perspective(1100px) rotateX(${targetX.toFixed(2)}deg) rotateY(${targetY.toFixed(2)}deg)`;
      };

      plate.addEventListener('pointerenter', () => {
        rect = plate.getBoundingClientRect();
      });
      plate.addEventListener(
        'pointermove',
        (e) => {
          if (!rect) rect = plate.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          targetY = nx * 4.2;
          targetX = -ny * 3.6;
          if (!tiltRaf) tiltRaf = window.requestAnimationFrame(applyTilt);
        },
        { passive: true },
      );
      plate.addEventListener('pointerleave', () => {
        rect = null;
        if (tiltRaf) {
          cancelAnimationFrame(tiltRaf);
          tiltRaf = 0;
        }
        plate.style.transform = '';
      });
    });
  }
}
