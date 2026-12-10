const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function reveal(element, distance = 18, duration = 620) {
  if (!reducedMotion.matches) {
    element.animate(
      [{ opacity: 0.35, translate: "0 " + distance + "px" }, { opacity: 1, translate: "0 0" }],
      { duration, easing: "cubic-bezier(.18,.75,.25,1)" },
    );
  }
}

function connectTabs(container, onHide) {
  const tabList = container.querySelector(":scope > .switcher");
  const tabs = [...tabList.querySelectorAll("button")];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  const navigationKeys = ["ArrowLeft", "ArrowRight", "Home", "End"];

  function select(index, animate = false) {
    tabs.forEach((tab, tabIndex) => {
      const active = tabIndex === index;
      const panel = panels[tabIndex];
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panel.hidden = !active;
      if (!active) onHide(panel);
    });
    if (animate) reveal(panels[index], 6, 290);
  }

  tabList.setAttribute("role", "tablist");
  tabs.forEach((tab, index) => {
    tab.setAttribute("role", "tab");
    panels[index].setAttribute("role", "tabpanel");
    panels[index].setAttribute("aria-labelledby", tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener("click", () => select(index, true));
  });

  tabList.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(event.target);
    if (index === -1 || !navigationKeys.includes(event.key)) return;
    event.preventDefault();
    const destinations = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const next = destinations[event.key];
    select(next, true);
    tabs[next].focus();
  });

  select(0);
  tabList.hidden = false;
  return (id) => {
    const index = panels.findIndex((panel) => panel.id === id);
    if (index === -1) return false;
    select(index);
    return true;
  };
}

const work = document.querySelector("#work");
const showcase = work.querySelector(".showcase");
const iosVideo = showcase.querySelector("video");
const youtube = work.querySelector("[data-youtube]");
const wirePoster = youtube.querySelector("a");
const selectCategory = connectTabs(work, (panel) => {
  if (!panel.contains(iosVideo)) return;
  iosVideo.pause();
  if (youtube.querySelector("iframe")) youtube.replaceChildren(wirePoster);
});
const selectPlatform = connectTabs(showcase, (panel) => {
  if (panel.contains(iosVideo)) iosVideo.pause();
});

function selectFromHash() {
  const hash = window.location.hash;
  const id = hash.slice(1);
  if (selectPlatform(id)) selectCategory("financial");
  else if (!selectCategory(id)) return;
  requestAnimationFrame(() => {
    if (window.location.hash === hash) work.scrollIntoView({ block: "start" });
  });
}

selectFromHash();
window.addEventListener("hashchange", selectFromHash);
document.querySelectorAll(".hero-chip").forEach((link) => {
  link.addEventListener("click", () => {
    if (link.hash === window.location.hash) selectFromHash();
  });
});

showcase.querySelector("[data-play-demo]").addEventListener("click", async (event) => {
  const fallback = event.currentTarget.href;
  event.preventDefault();
  try {
    await iosVideo.play();
    iosVideo.scrollIntoView({ block: "nearest" });
    iosVideo.focus({ preventScroll: true });
  } catch {
    window.location.assign(fallback);
  }
});

wirePoster.addEventListener("click", (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const player = document.createElement("iframe");
  player.title = "Wire restaurant payments demo on YouTube";
  player.src = "https://www.youtube-nocookie.com/embed/" + youtube.dataset.youtube + "?autoplay=1";
  player.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share";
  player.referrerPolicy = "strict-origin-when-cross-origin";
  player.allowFullscreen = true;
  youtube.replaceChildren(player);
  player.focus();
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal(entry.target);
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll("[data-reveal]").forEach((element) => revealObserver.observe(element));

  const videoObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) iosVideo.pause();
  });
  videoObserver.observe(iosVideo);
}

reveal(document.querySelector(".hero-copy"), 16, 780);
reveal(document.querySelector(".portrait"), 26, 950);

const portrait = document.querySelector(".portrait-stage");
const heroArt = document.querySelector(".hero-art");
const header = document.querySelector(".site-header");
const menu = header.querySelector(".menu-button");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const mobileNav = window.matchMedia("(max-width: 680px)");

function setMenuOpen(open) {
  header.toggleAttribute("data-menu-open", open);
  menu.setAttribute("aria-expanded", String(open));
}

header.setAttribute("data-menu-ready", "");
menu.hidden = false;
menu.addEventListener("click", () => setMenuOpen(menu.getAttribute("aria-expanded") === "false"));
mobileNav.addEventListener("change", () => setMenuOpen(false));
document.addEventListener("click", (event) => {
  if (!header.contains(event.target) || event.target.closest(".site-nav a")) setMenuOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.hasAttribute("data-menu-open")) {
    setMenuOpen(false);
    menu.focus();
  }
});
const sections = navLinks.map((link) => document.querySelector(link.hash));
let activeSection = -1;
let lastDepth = -1;
let framePending = false;

function updateScroll() {
  framePending = false;
  header.toggleAttribute("data-scrolled", window.scrollY > 48);
  const marker = Math.min(175, window.innerHeight * 0.24);
  const index = sections.findLastIndex((section) => section.getBoundingClientRect().top <= marker);
  if (index !== activeSection) {
    navLinks[activeSection]?.removeAttribute("aria-current");
    navLinks[index]?.setAttribute("aria-current", "location");
    activeSection = index;
  }
  const depth = reducedMotion.matches ? 0 : Math.min(24, Math.max(0, window.scrollY * 0.052));
  if (depth !== lastDepth) {
    portrait.style.setProperty("--depth", depth.toFixed(2) + "px");
    heroArt.style.setProperty("--display-depth", (-depth * 0.6).toFixed(2) + "px");
    lastDepth = depth;
  }
}

function scheduleScrollUpdate() {
  if (framePending) return;
  framePending = true;
  window.requestAnimationFrame(updateScroll);
}

window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
window.addEventListener("resize", scheduleScrollUpdate);
reducedMotion.addEventListener("change", scheduleScrollUpdate);
updateScroll();
