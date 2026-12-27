/* AURUM & CO. — interactions */
(function () {
  "use strict";

  /* Header on scroll */
  const header = document.getElementById("header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile menu */
  const burger = document.getElementById("burger");
  const menu = document.getElementById("mobileMenu");
  if (burger && menu) {
    const setMenu = (open) => {
      burger.classList.toggle("open", open);
      menu.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };
    burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  }

  /* Reveal on scroll */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  /* Counters */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const counters = document.querySelectorAll("[data-count]");
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const decimals = (el.dataset.count.split(".")[1] || "").length;
    if (reduce || isNaN(target)) {
      el.textContent = prefix + target.toFixed(decimals) + suffix;
      return;
    }
    const start = performance.now();
    const dur = 1500;
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      const cio = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); }
        });
      }, { threshold: 0.6 });
      counters.forEach((c) => cio.observe(c));
    } else {
      counters.forEach(animateCount);
    }
  }

  /* Accordion */
  document.querySelectorAll(".acc-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".acc-item");
      const body = item.querySelector(".acc-body");
      const open = item.classList.toggle("open");
      body.style.maxHeight = open ? body.scrollHeight + "px" : "0px";
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* Forms (demo only) */
  document.querySelectorAll("[data-form]").forEach((form) => {
    const status = form.querySelector(".form-status");
    form.addEventListener("input", () => status && status.classList.remove("error"), { passive: true });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const required = Array.from(form.querySelectorAll("[required]"));
      const invalid = required.find((el) => {
        if (el.type === "checkbox") return !el.checked;
        if (!el.value.trim()) return true;
        if (el.type === "email") return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
        return false;
      });
      if (invalid) {
        if (status) {
          status.textContent = "Please complete the required fields — name, email and a short message — so a partner can reply in confidence.";
          status.classList.add("show", "error");
        }
        invalid.focus();
        return;
      }
      const btn = form.querySelector("button[type=submit]");
      if (btn) { btn.disabled = true; btn.style.opacity = ".6"; }
      if (status) {
        status.textContent = "Thank you. Your enquiry has been received — a partner will respond within one business day.";
        status.classList.remove("error");
        status.classList.add("show");
      }
      form.reset();
      setTimeout(() => {
        if (btn) { btn.disabled = false; btn.style.opacity = ""; }
      }, 2500);
    });
  });

  /* Year */
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
