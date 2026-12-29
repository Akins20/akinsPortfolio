// Tiny progressive enhancement for theme switch and Lagos clock on preview pages.
(() => {
  const root = document.documentElement;
  const mq = window.matchMedia("(prefers-color-scheme: dark)");

  function isDark() {
    const pinned = root.dataset.theme;
    if (pinned === "dark") return true;
    if (pinned === "light") return false;
    return mq.matches;
  }

  function syncButtons() {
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
      syncButtons();
    });
  });

  mq.addEventListener("change", syncButtons);
  syncButtons();

  // Live Lagos time
  const clocks = document.querySelectorAll("[data-clock]");
  if (clocks.length) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const tick = () => {
      const now = fmt.format(new Date());
      clocks.forEach((el) => {
        el.textContent = now;
      });
    };
    tick();
    setInterval(tick, 30000);
  }
})();
