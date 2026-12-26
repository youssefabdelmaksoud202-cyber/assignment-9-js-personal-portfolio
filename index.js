"use strict";

const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const storage = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
  remove(k) {
    try {
      localStorage.removeItem(k);
    } catch {}
  },
};

const header = $("#header");
const navLinks = $$('.nav-links a[href^="#"]');
const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
const topBtn = $("#scroll-to-top");

function onScroll() {
  let current = "";
  sections.forEach((s) => {
    if (s.getBoundingClientRect().top <= header.offsetHeight + 10)
      current = s.id;
  });
  navLinks.forEach((a) =>
    a.classList.toggle("active", a.getAttribute("href") === `#${current}`),
  );

  const hide = window.scrollY < 300;
  topBtn.classList.toggle("opacity-0", hide);
  topBtn.classList.toggle("invisible", hide);
}
window.addEventListener("scroll", onScroll, { passive: true });
topBtn.addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: "smooth" }),
);
onScroll();

const themeBtn = $("#theme-toggle-button");

function setTheme(theme) {
  const isDark = theme === "dark";
  root.classList.toggle("dark", isDark);
  themeBtn.setAttribute("aria-pressed", String(isDark));
}
setTheme(storage.get("theme") || "dark");

themeBtn.addEventListener("click", () => {
  const theme = root.classList.contains("dark") ? "light" : "dark";
  setTheme(theme);
  storage.set("theme", theme);
});

const filters = $$(".portfolio-filter");
const items = $$(".portfolio-item");
const activeClasses = [
  "active",
  "bg-linear-to-r",
  "from-primary",
  "to-secondary",
  "text-white",
];
const idleClasses = [
  "bg-white",
  "dark:bg-slate-800",
  "text-slate-600",
  "dark:text-slate-300",
  "border",
  "border-slate-300",
  "dark:border-slate-700",
  "hover:bg-slate-100",
  "dark:hover:bg-slate-700",
];

filters.forEach((btn) => {
  btn.addEventListener("click", () => {
    filters.forEach((b) => {
      const on = b === btn;
      activeClasses.forEach((c) => b.classList.toggle(c, on));
      idleClasses.forEach((c) => b.classList.toggle(c, !on));
      b.setAttribute("aria-pressed", String(on));
    });

    const filter = btn.dataset.filter;
    items.forEach((item) => {
      item.hidden = filter !== "all" && item.dataset.category !== filter;
    });
    onScroll();
  });
});

const track = $("#testimonials-carousel");
const cards = $$(".testimonial-card");
const dotsBox = $(".carousel-indicator").parentElement;
let index = 0;
let maxIndex = 0;
let perView = 1;

function updateCarousel() {
  track.style.transform = `translateX(${(index * 100) / perView}%)`;

  [...dotsBox.children].forEach((dot, i) => {
    const on = i === index;
    dot.classList.toggle("bg-accent", on);
    dot.classList.toggle("bg-slate-400", !on);
    dot.classList.toggle("dark:bg-slate-600", !on);
    dot.setAttribute("aria-selected", String(on));
  });
}

function goTo(i) {
  index = i > maxIndex ? 0 : i < 0 ? maxIndex : i;
  updateCarousel();
}

function buildCarousel() {
  perView = Math.max(1, Math.round(track.offsetWidth / cards[0].offsetWidth));
  maxIndex = cards.length - perView;
  index = Math.min(index, maxIndex);

  const template = dotsBox.firstElementChild;
  const dots = Array.from({ length: maxIndex + 1 }, (_, i) => {
    const dot = template.cloneNode();
    dot.dataset.index = i;
    dot.setAttribute("aria-label", `التوصية ${i + 1}`);
    return dot;
  });
  dotsBox.replaceChildren(...dots);
  updateCarousel();
}

$("#next-testimonial").addEventListener("click", () => goTo(index + 1));
$("#prev-testimonial").addEventListener("click", () => goTo(index - 1));
dotsBox.addEventListener("click", (e) => {
  const dot = e.target.closest(".carousel-indicator");
  if (dot) goTo(Number(dot.dataset.index));
});

let startX = 0;
track.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), {
  passive: true,
});
track.addEventListener("touchend", (e) => {
  const diff = e.changedTouches[0].clientX - startX;
  if (Math.abs(diff) > 50) goTo(index + (diff > 0 ? 1 : -1));
});

window.addEventListener("resize", buildCarousel);
buildCarousel();

const sidebar = $("#settings-sidebar");
const gear = $("#settings-toggle");

function setSidebar(open) {
  sidebar.classList.toggle("translate-x-full", !open);
  sidebar.setAttribute("aria-hidden", String(!open));
  sidebar.inert = !open;
  gear.setAttribute("aria-expanded", String(open));
  gear.style.right = open ? `${sidebar.offsetWidth}px` : "";
}
setSidebar(false);

gear.addEventListener("click", () =>
  setSidebar(gear.getAttribute("aria-expanded") !== "true"),
);
$("#close-settings").addEventListener("click", () => setSidebar(false));
document.addEventListener("click", (e) => {
  if (!sidebar.contains(e.target) && !gear.contains(e.target))
    setSidebar(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setSidebar(false);
});

const fontBtns = $$(".font-option");

function setFont(font) {
  fontBtns.forEach((b) => {
    const on = b.dataset.font === font;
    document.body.classList.toggle(`font-${b.dataset.font}`, on);
    b.classList.toggle("active", on);
    b.setAttribute("aria-checked", String(on));
  });
}
fontBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    setFont(btn.dataset.font);
    storage.set("font", btn.dataset.font);
  });
});

const themes = [
  ["#6366f1", "#8b5cf6", "#a855f7"],
  ["#ec4899", "#f43f5e", "#fb7185"],
  ["#10b981", "#059669", "#34d399"],
  ["#3b82f6", "#06b6d4", "#22d3ee"],
  ["#f97316", "#f59e0b", "#fbbf24"],
  ["#ef4444", "#f97316", "#fb923c"],
  ["#14b8a6", "#0ea5e9", "#38bdf8"],
  ["#d946ef", "#a855f7", "#c084fc"],
];
const colorsGrid = $("#theme-colors-grid");
const ringClasses = [
  "ring-2",
  "ring-primary",
  "ring-offset-2",
  "ring-offset-white",
  "dark:ring-offset-slate-900",
];

function setColors(i) {
  ["primary", "secondary", "accent"].forEach((name, n) => {
    root.style.setProperty(`--color-${name}`, themes[i][n]);
  });
  [...colorsGrid.children].forEach((b, n) => {
    ringClasses.forEach((c) => b.classList.toggle(c, n === i));
    b.setAttribute("aria-pressed", String(n === i));
  });
}

themes.forEach(([primary, secondary], i) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className =
    "w-12 h-12 rounded-full cursor-pointer transition-transform hover:scale-110";
  btn.style.background = `linear-gradient(135deg, ${primary}, ${secondary})`;
  btn.setAttribute("aria-label", `لون الثيم ${i + 1}`);
  btn.addEventListener("click", () => {
    setColors(i);
    storage.set("color", i);
  });
  colorsGrid.appendChild(btn);
});

setFont(storage.get("font") || "tajawal");
setColors(themes[storage.get("color")] ? Number(storage.get("color")) : 0);

$("#reset-settings").addEventListener("click", () => {
  storage.remove("font");
  storage.remove("color");
  setFont("tajawal");
  setColors(0);
});
