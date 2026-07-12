const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Portionsrechner ---------- */

const BASE_SERVINGS = 12;
let servings = BASE_SERVINGS;

const servingsCountEl = document.getElementById("servings-count");
const amountEls = document.querySelectorAll(".amount");
const decreaseBtn = document.getElementById("decrease");
const increaseBtn = document.getElementById("increase");

function formatAmount(value) {
  const rounded = Math.round(value * 10) / 10;
  return rounded.toString().replace(".", ",");
}

function updateAmounts() {
  const factor = servings / BASE_SERVINGS;
  amountEls.forEach((el) => {
    const base = parseFloat(el.dataset.base.replace(",", "."));
    el.textContent = formatAmount(base * factor);
  });
  servingsCountEl.textContent = servings;
}

decreaseBtn.addEventListener("click", () => {
  if (servings > 2) {
    servings -= 2;
    updateAmounts();
  }
});

increaseBtn.addEventListener("click", () => {
  if (servings < 48) {
    servings += 2;
    updateAmounts();
  }
});

/* ---------- Navigation ---------- */

document.querySelectorAll(".nav-links a").forEach((link) => {
  const href = link.getAttribute("href");
  if (!href || !href.startsWith("#")) return;
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    }
  });
});

const printBtn = document.getElementById("print-btn");
if (printBtn) {
  printBtn.addEventListener("click", () => window.print());
}

/* ---------- Scroll: Navbar-Schatten + Fortschrittsleiste ---------- */

const navbar = document.getElementById("navbar");
const progressBar = document.getElementById("progress-bar");

window.addEventListener("scroll", () => {
  if (navbar) {
    navbar.classList.toggle("scrolled", window.scrollY > 20);
  }
  if (progressBar) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = max > 0 ? (window.scrollY / max) * 100 + "%" : "0";
  }
}, { passive: true });

/* ---------- Scroll-Reveal ---------- */

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
}

/* ---------- Galerie: 3D-Flip auch per Klick/Tastatur ---------- */

document.querySelectorAll(".gallery-card").forEach((card) => {
  card.setAttribute("tabindex", "0");
  card.setAttribute("role", "button");
  card.addEventListener("click", () => card.classList.toggle("flipped"));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      card.classList.toggle("flipped");
    }
  });
});

/* ---------- 3D-Tilt für Karten mit Glanzeffekt ---------- */

if (!prefersReducedMotion) {
  document.querySelectorAll(".tilt").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform =
        `perspective(800px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateY(-4px)`;
      el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });
}

/* ---------- Hero: 3D-Neigung zur Mausposition ---------- */

if (!prefersReducedMotion) {
  const scene = document.getElementById("hero-tilt");
  const hero = document.querySelector(".hero");
  if (scene && hero) {
    let targetX = 0, targetY = 0, currentX = 0, currentY = 0;

    hero.addEventListener("mousemove", (e) => {
      const rect = hero.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });
    hero.addEventListener("mouseleave", () => {
      targetX = 0;
      targetY = 0;
    });

    (function animateTilt() {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      scene.style.transform =
        `rotateY(${(currentX * 14).toFixed(2)}deg) rotateX(${(-currentY * 12).toFixed(2)}deg)`;
      requestAnimationFrame(animateTilt);
    })();
  }
}

/* ---------- Hero: fallende Blätter (Canvas-Partikel) ---------- */

(function initParticles() {
  const canvas = document.getElementById("particles");
  if (!canvas || prefersReducedMotion) return;

  const ctx = canvas.getContext("2d");
  const hero = canvas.parentElement;
  const COLORS = ["#c0392b", "#7d9d5c", "#d9a441", "#b5651d", "#e8b768"];
  const COUNT = 36;
  let width = 0, height = 0;

  function resize() {
    width = canvas.width = hero.offsetWidth;
    height = canvas.height = hero.offsetHeight;
  }

  function makeLeaf(spawnAnywhere) {
    return {
      x: Math.random() * width,
      y: spawnAnywhere ? Math.random() * height : -20,
      size: 4 + Math.random() * 7,
      speed: 0.4 + Math.random() * 0.9,
      sway: 0.4 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.02,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      alpha: 0.3 + Math.random() * 0.4,
    };
  }

  resize();
  window.addEventListener("resize", resize);
  const leaves = Array.from({ length: COUNT }, () => makeLeaf(true));

  (function frame(t) {
    ctx.clearRect(0, 0, width, height);
    for (const leaf of leaves) {
      leaf.y += leaf.speed;
      leaf.x += Math.sin(t / 1000 + leaf.phase) * leaf.sway * 0.4;
      leaf.rot += leaf.rotSpeed;
      if (leaf.y > height + 20) Object.assign(leaf, makeLeaf(false));

      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rot);
      ctx.globalAlpha = leaf.alpha;
      ctx.fillStyle = leaf.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(frame);
  })(0);
})();
