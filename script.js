const header = document.getElementById("site-header");
const menu = document.getElementById("site-menu");
function syncNav() {
  if (!header || !menu) return;
  const inner = header.querySelector(".header-inner");
  header.classList.add("is-wide");
  const fits = inner.scrollWidth <= inner.clientWidth;
  header.classList.toggle("is-wide", fits);
  if (fits) menu.removeAttribute("popover");
  else menu.setAttribute("popover", "auto");
}
if (header) {
  new ResizeObserver(syncNav).observe(header);
  window.addEventListener("DOMContentLoaded", syncNav);
}

const dialog = document.getElementById("plan-dialog");
const openers = [
  document.getElementById("open-plan-nav"),
  document.getElementById("open-plan-hero"),
  document.getElementById("open-plan-founder"),
];
const closeBtn = document.getElementById("close-plan");
openers.forEach((btn) => btn?.addEventListener("click", () => dialog?.showModal()));
closeBtn?.addEventListener("click", () => dialog?.close());

const form = document.getElementById("plan-form");
const status = document.getElementById("o-status");
if (form && status) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.querySelector(":invalid")?.focus();
      status.textContent = "Please fill in your name, clinic, and work email.";
      return;
    }
    status.textContent = `Growth plan queued for ${form.elements.clinic.value.trim()}! Delivered within 72 hours.`;
    form.reset();
  });
}


// === Scroll Progress, Video Reel Toggle & GSAP ScrollTrigger Choreography ===
(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress bar (compositor-only scaleX)
  const updateScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    doc.style.setProperty("--scroll-progress", pct.toFixed(4));
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  // Video reel Pause/Play control (WCAG 2.2.2)
  const video = document.getElementById("showcase-video");
  const toggleBtn = document.querySelector("[data-video-toggle]");
  if (video && toggleBtn) {
    if (prefersReduced) {
      video.pause();
      toggleBtn.textContent = "Play reel";
    }
    toggleBtn.addEventListener("click", () => {
      if (video.paused) {
        video.play().catch(() => {});
        toggleBtn.textContent = "Pause reel";
      } else {
        video.pause();
        toggleBtn.textContent = "Play reel";
      }
    });
  }

  // GSAP 3 + ScrollTrigger choreography gated by prefers-reduced-motion
  if (typeof window.gsap === "undefined" || typeof window.ScrollTrigger === "undefined") {
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // Editorial hero entrance
    const heroTargets = document.querySelectorAll(
      ".hero .eyebrow, .hero .pill, .hero h1, .hero .hero-lead, .hero .hero-actions, .hero .hero-cta, .hero .hero-meta"
    );
    if (heroTargets.length) {
      gsap.from(heroTargets, {
        y: 18,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }

    // Subtle hero media parallax
    const heroMedia = document.querySelector(".hero-bg, .hero-media img, .hero-visual img");
    if (heroMedia) {
      gsap.to(heroMedia, {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }

    // Showcase reel subtle float
    const reelFrame = document.querySelector(".reel-frame");
    if (reelFrame) {
      gsap.from(reelFrame, {
        y: 20,
        opacity: 0,
        duration: 0.75,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: reelFrame,
          start: "top 88%",
          once: true,
        },
      });
    }

    // Section headings
    gsap.utils.toArray("section h2, .section-head h2, .sec-head h2").forEach((heading) => {
      if (heading.closest(".hero")) return;
      gsap.from(heading, {
        y: 16,
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: heading,
          start: "top 88%",
          once: true,
        },
      });
    });

    // Staggered card & grid reveals via ScrollTrigger.batch
    const cardSelector =
      ".card, .disc-card, .method-card, .tier, .tier-card, .price-card, .quote, .quote-card, .phase, .brief, .case, .metric, .box, .trade-card, .model-card, .coach, .coach-card, .faq-item";
    const cards = gsap.utils.toArray(cardSelector);
    if (cards.length) {
      gsap.set(cards, { y: 20, opacity: 0 });
      ScrollTrigger.batch(cards, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "transform,opacity",
          });
        },
      });
    }

    // Metric count-up for numeric KPIs
    gsap.utils.toArray(".metric strong, .stat strong, .kpi strong, .stat-num").forEach((el) => {
      const raw = el.textContent.trim();
      const match = raw.match(/^([^0-9.-]*)([0-9]+(?:\.[0-9]+)?)(.*)$/);
      if (!match) return;
      const [, prefix, numStr, suffix] = match;
      const target = parseFloat(numStr);
      const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
      const counter = { val: 0 };
      gsap.to(counter, {
        val: target,
        duration: 1.15,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          once: true,
        },
        onUpdate: () => {
          el.textContent = `${prefix}${counter.val.toFixed(decimals)}${suffix}`;
        },
      });
    });
  });
})();
