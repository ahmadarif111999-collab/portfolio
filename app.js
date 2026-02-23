/* ==========================================================
   Ahmed Arif Butt — Interaction script (vanilla JS)
   ========================================================== */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* Theme toggle (persists) */
(function theme() {
  const key = "aab_theme";
  const btn = document.querySelector("[data-theme-toggle]");
  const apply = (mode) => {
    document.documentElement.setAttribute("data-theme", mode);
    btn?.setAttribute("aria-label", `Toggle theme (currently ${mode})`);
  };

  const stored = localStorage.getItem(key);
  if (stored === "light" || stored === "dark") apply(stored);
  else {
    // Default to system preference
    const prefersLight = window.matchMedia?.("(prefers-color-scheme: light)")?.matches;
    apply(prefersLight ? "light" : "dark");
  }

  btn?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const next = cur === "dark" ? "light" : "dark";
    apply(next);
    localStorage.setItem(key, next);
    toast(`Theme: ${next}`);
  });
})();

/* Mobile nav */
(function nav() {
  const toggle = $("[data-nav-toggle]");
  const links = $("[data-nav-links]");
  const linkEls = $$("[data-nav-link]");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  linkEls.forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );
})();

/* Active section highlight */
(function activeLinks() {
  const links = $$("[data-nav-link]");
  const map = new Map(links.map((a) => [a.getAttribute("href"), a]));

  const sections = links
    .map((a) => $(a.getAttribute("href")))
    .filter(Boolean);

  const setActive = (id) => {
    links.forEach((a) => a.classList.remove("active"));
    const a = map.get(`#${id}`);
    if (a) a.classList.add("active");
  };

  const obs = new IntersectionObserver(
    (entries) => {
      // pick most visible
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target?.id) setActive(visible.target.id);
    },
    { rootMargin: "-20% 0px -70% 0px", threshold: [0.05, 0.2, 0.4, 0.6] }
  );

  sections.forEach((s) => obs.observe(s));
})();

/* Reveal on scroll */
(function reveal() {
  const items = $$(".reveal");
  if (!items.length) return;
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => obs.observe(el));
})();

/* Copy-to-clipboard buttons */
(function copy() {
  const els = $$("[data-copy]");
  if (!els.length) return;
  els.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(value);
        toast("Copied!");
      } catch {
        // fallback
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.style.position = "fixed";
        ta.style.left = "-999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        toast("Copied!");
      }
    });
  });
})();

/* Skills filter */
(function skillsFilter() {
  const filters = $$(".filter");
  const tags = $$("[data-skill-grid] .tag");
  if (!filters.length || !tags.length) return;

  const set = (cat) => {
    filters.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.filter === cat)));
    tags.forEach((t) => {
      const match = cat === "all" || t.dataset.cat === cat;
      t.classList.toggle("hidden", !match);
    });
  };

  filters.forEach((b) => b.addEventListener("click", () => set(b.dataset.filter || "all")));
})();

/* Modal */
(function modal() {
  const openBtns = $$("[data-modal-open]");
  const closeBtns = $$("[data-modal-close]");

  const open = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    document.body.style.overflow = "hidden";
    el.querySelector("[data-modal-close]")?.focus();
  };

  const close = () => {
    const openModal = $$(".modal").find((m) => !m.hidden);
    if (!openModal) return;
    openModal.hidden = true;
    document.body.style.overflow = "";
  };

  openBtns.forEach((b) => b.addEventListener("click", () => open(b.dataset.modalOpen)));
  closeBtns.forEach((b) => b.addEventListener("click", close));

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
})();

/* Mailto form */
(function mailtoForm() {
  const form = $("[data-mailto-form]");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = (data.get("name") || "").toString().trim();
    const email = (data.get("email") || "").toString().trim();
    const message = (data.get("message") || "").toString().trim();

    const subject = encodeURIComponent(`Portfolio inquiry — ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n\n— Sent from your portfolio site`
    );

    window.location.href = `mailto:ahmadarif111999@gmail.com?subject=${subject}&body=${body}`;
  });
})();

/* Footer year */
(function year() {
  const el = document.querySelector("[data-year]");
  if (el) el.textContent = new Date().getFullYear();
})();

/* Typewriter */
(function typewriter() {
  const el = document.querySelector("[data-typewriter]");
  if (!el) return;

  let phrases = [];
  try { phrases = JSON.parse(el.getAttribute("data-phrases") || "[]"); }
  catch { phrases = []; }
  if (!phrases.length) return;

  // If reduced motion, just show first phrase
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reduce) return;

  let i = 0;
  let j = 0;
  let deleting = false;

  const tick = () => {
    const full = phrases[i % phrases.length];
    const cur = full.slice(0, j);
    el.textContent = cur;

    if (!deleting && j < full.length) {
      j++;
      setTimeout(tick, 22);
    } else if (!deleting && j === full.length) {
      deleting = true;
      setTimeout(tick, 1000);
    } else if (deleting && j > 0) {
      j--;
      setTimeout(tick, 12);
    } else {
      deleting = false;
      i++;
      setTimeout(tick, 240);
    }
  };

  tick();
})();

/* Toast */
function toast(msg) {
  const el = document.querySelector("[data-toast]");
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (el.hidden = true), 1600);
}