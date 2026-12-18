(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Year ---------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------- Header scroll state ---------------- */
  const header = document.getElementById("siteHeader");
  const backToTop = document.getElementById("backToTop");

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 12);
    backToTop.classList.toggle("visible", y > 600);
  }
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------------- Mobile nav ---------------- */
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");

  function closeMenu() {
    menuToggle.setAttribute("aria-expanded", "false");
    mobileNav.classList.remove("open");
    document.body.style.overflow = "";
  }
  function openMenu() {
    menuToggle.setAttribute("aria-expanded", "true");
    mobileNav.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  menuToggle.addEventListener("click", () => {
    const isOpen = mobileNav.classList.contains("open");
    isOpen ? closeMenu() : openMenu();
  });
  mobileNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------------- Smooth scroll for in-page links ---------------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* ---------------- Scroll reveal ---------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------------- Active nav link on scroll ---------------- */
  const sections = ["home", "about", "skills", "projects", "journey", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = document.querySelectorAll(".nav-link");

  function setActiveNav() {
    const y = window.scrollY + 120;
    let current = sections[0];
    sections.forEach((sec) => {
      if (sec.offsetTop <= y) current = sec;
    });
    navLinks.forEach((link) => {
      const match = link.getAttribute("href") === "#" + current.id;
      link.style.color = match ? "var(--text)" : "";
    });
  }
  document.addEventListener("scroll", setActiveNav, { passive: true });
  setActiveNav();

  /* ---------------- Custom cursor ---------------- */
  const cursorDot = document.getElementById("cursorDot");
  const cursorRing = document.getElementById("cursorRing");
  const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (hasFinePointer && !reduceMotion) {
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursorDot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    });

    function ringLoop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      cursorRing.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(ringLoop);
    }
    ringLoop();

    document.querySelectorAll("a, button, .chip").forEach((el) => {
      el.addEventListener("mouseenter", () => cursorRing.classList.add("is-active"));
      el.addEventListener("mouseleave", () => cursorRing.classList.remove("is-active"));
    });
  }

  /* ---------------- Magnetic buttons ---------------- */
  if (hasFinePointer && !reduceMotion) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const relX = e.clientX - r.left - r.width / 2;
        const relY = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${relX * 0.18}px, ${relY * 0.3}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ---------------- Subtle card tilt ---------------- */
  if (hasFinePointer && !reduceMotion) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * 1.4).toFixed(2)}deg) rotateY(${(px * 1.4).toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ---------------- Hero network visual ---------------- */
  (function buildHeroNetwork() {
    const svg = document.getElementById("heroSvg");
    if (!svg) return;
    const nodeGroup = document.getElementById("nodeGroup");
    const linkGroup = document.getElementById("linkGroup");
    const cx = 260, cy = 260;
    const count = 10;
    const nodes = [];

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = i % 2 === 0 ? 195 : 230;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      nodes.push({ x, y });
    }

    nodes.forEach((n, i) => {
      // connect neighboring nodes lightly instead of a dense hub, so it reads as a backdrop
      const next = nodes[(i + 1) % nodes.length];
      if (i % 2 === 0) {
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", n.x);
        line.setAttribute("y1", n.y);
        line.setAttribute("x2", next.x);
        line.setAttribute("y2", next.y);
        linkGroup.appendChild(line);
      }
    });

    nodes.forEach((n, i) => {
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", n.x);
      circle.setAttribute("cy", n.y);
      const r = 3 + (i % 3);
      circle.setAttribute("r", r);
      circle.setAttribute("class", "node");
      if (!reduceMotion) {
        const dur = 3 + (i % 4) * 0.6;
        const animate = document.createElementNS("http://www.w3.org/2000/svg", "animate");
        animate.setAttribute("attributeName", "opacity");
        animate.setAttribute("values", "0.4;0.9;0.4");
        animate.setAttribute("dur", dur + "s");
        animate.setAttribute("repeatCount", "indefinite");
        circle.appendChild(animate);
      }
      nodeGroup.appendChild(circle);
    });
  })();

  /* ---------------- Currently exploring — connection canvas ---------------- */
  (function exploringCanvas() {
    const canvas = document.getElementById("exploreCanvas");
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext("2d");
    let width, height, points;
    const section = canvas.closest("section");

    function resize() {
      width = canvas.width = section.clientWidth;
      height = canvas.height = section.clientHeight;
      const count = Math.max(18, Math.floor((width * height) / 45000));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
      }));
    }

    let running = true;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (running = e.isIntersecting));
    });
    io.observe(section);

    function draw() {
      requestAnimationFrame(draw);
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      points.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      });
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const dx = points[i].x - points[j].x;
          const dy = points[i].y - points[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            ctx.strokeStyle = `rgba(139, 92, 246, ${0.14 * (1 - dist / 140)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
      }
      points.forEach((p) => {
        ctx.fillStyle = "rgba(167, 139, 250, 0.5)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    resize();
    draw();
    window.addEventListener("resize", resize);
  })();

  /* ---------------- Hero profile photo fallback ---------------- */
  (function heroPhotoFallback() {
    const img = document.getElementById("profileImg");
    const fallback = document.getElementById("profileFallback");
    if (!img || !fallback) return;

    // No real photo uploaded yet (assets/profile.jpg) — show initials until it exists.
    img.style.display = "none";

    img.addEventListener("load", () => {
      if (img.naturalWidth > 1) {
        img.style.display = "block";
        fallback.style.display = "none";
      }
    });
    img.addEventListener("error", () => {
      img.style.display = "none";
      fallback.style.display = "flex";
    });
  })();
})();