/* DB Consulting — lightweight interactions */

(function () {
  "use strict";

  const header = document.getElementById("header");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const backToTop = document.getElementById("backToTop");
  const yearEl = document.getElementById("year");
  const contactForm = document.getElementById("contactForm");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Hero rotating layouts */
  const hero = document.getElementById("home");
  const heroSlides = hero ? Array.from(hero.querySelectorAll(".hero-slide")) : [];
  const heroDots = hero ? Array.from(hero.querySelectorAll(".hero-dot")) : [];
  const heroPauseBtn = document.getElementById("heroPause");
  const heroPrevBtn = document.getElementById("heroPrev");
  const heroNextBtn = document.getElementById("heroNext");
  let heroIndex = 0;
  let heroTimer = null;
  let heroPaused = false;
  const HERO_INTERVAL = 6500;

  const restartDotProgress = () => {
    heroDots.forEach((dot) => {
      const bar = dot.querySelector("span");
      if (!bar) return;
      bar.style.animation = "none";
      void bar.offsetWidth;
      bar.style.animation = "";
    });
  };

  const setHeroSlide = (nextIndex) => {
    if (!heroSlides.length) return;
    const total = heroSlides.length;
    const next = ((nextIndex % total) + total) % total;
    if (next === heroIndex && heroSlides[next].classList.contains("is-active")) {
      restartDotProgress();
      return;
    }

    const current = heroSlides[heroIndex];
    const incoming = heroSlides[next];

    current.classList.remove("is-active");
    current.classList.add("is-leaving");
    current.setAttribute("aria-hidden", "true");

    incoming.classList.add("is-active");
    incoming.classList.remove("is-leaving");
    incoming.setAttribute("aria-hidden", "false");

    window.setTimeout(() => {
      current.classList.remove("is-leaving");
    }, 900);

    heroDots.forEach((dot, i) => {
      const active = i === next;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });

    hero?.classList.toggle("hero-light", incoming.getAttribute("data-layout") === "board");
    header?.classList.toggle("on-light-hero", incoming.getAttribute("data-layout") === "board");

    heroIndex = next;
    restartDotProgress();
  };

  const nextHero = () => setHeroSlide(heroIndex + 1);
  const prevHero = () => setHeroSlide(heroIndex - 1);

  const stopHero = () => {
    if (heroTimer) {
      clearInterval(heroTimer);
      heroTimer = null;
    }
  };

  const startHero = () => {
    stopHero();
    if (heroPaused || heroSlides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    heroTimer = setInterval(nextHero, HERO_INTERVAL);
  };

  heroDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const i = Number(dot.getAttribute("data-index"));
      setHeroSlide(i);
      startHero();
    });
  });

  heroPrevBtn?.addEventListener("click", () => {
    prevHero();
    startHero();
  });

  heroNextBtn?.addEventListener("click", () => {
    nextHero();
    startHero();
  });

  heroPauseBtn?.addEventListener("click", () => {
    heroPaused = !heroPaused;
    hero?.classList.toggle("paused", heroPaused);
    heroPauseBtn.setAttribute("aria-pressed", heroPaused ? "true" : "false");
    heroPauseBtn.setAttribute("aria-label", heroPaused ? "Play slideshow" : "Pause slideshow");
    if (heroPaused) stopHero();
    else startHero();
  });

  hero?.addEventListener("mouseenter", stopHero);
  hero?.addEventListener("mouseleave", () => {
    if (!heroPaused) startHero();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopHero();
    else if (!heroPaused) startHero();
  });

  startHero();

  /* Sticky header state */
  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    header?.classList.toggle("scrolled", y > 40);
    backToTop?.classList.toggle("visible", y > 500);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile nav */
  const closeMenu = () => {
    navToggle?.setAttribute("aria-expanded", "false");
    navMenu?.classList.remove("open");
    header?.classList.remove("menu-open");
    document.body.style.overflow = "";
  };

  const openMenu = () => {
    navToggle?.setAttribute("aria-expanded", "true");
    navMenu?.classList.add("open");
    header?.classList.add("menu-open");
    document.body.style.overflow = "hidden";
  };

  navToggle?.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    if (expanded) closeMenu();
    else openMenu();
  });

  navMenu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  /* Back to top */
  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* Scroll reveal */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* Gallery — stage + thumbnails */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const galleryThumbs = [...document.querySelectorAll(".gallery-thumb")];
  const galleryStage = document.getElementById("galleryStage");
  const galleryStageBtn = document.getElementById("galleryStageBtn");
  const galleryStageImg = document.getElementById("galleryStageImg");
  const galleryStageLabel = document.getElementById("galleryStageLabel");
  const galleryStageTitle = document.getElementById("galleryStageTitle");
  let activeThumb = galleryThumbs.find((t) => t.classList.contains("is-active")) || galleryThumbs[0];

  const activateThumb = (thumb, { animate = true } = {}) => {
    if (!thumb) return;
    activeThumb = thumb;
    galleryThumbs.forEach((t) => {
      const on = t === thumb;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });

    const src = thumb.getAttribute("data-src") || "";
    const title = thumb.getAttribute("data-title") || "";
    const label = thumb.getAttribute("data-label") || "";
    const alt = thumb.getAttribute("data-alt") || title;

    const apply = () => {
      if (galleryStageImg) {
        galleryStageImg.src = src;
        galleryStageImg.alt = alt;
      }
      if (galleryStageLabel) galleryStageLabel.textContent = label;
      if (galleryStageTitle) galleryStageTitle.textContent = title;
      galleryStage?.classList.remove("is-switching");
    };

    if (animate && galleryStage) {
      galleryStage.classList.add("is-switching");
      window.setTimeout(apply, 180);
    } else {
      apply();
    }
  };

  galleryThumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => activateThumb(thumb));
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter") || "all";

      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      const visible = [];
      galleryThumbs.forEach((item) => {
        const cat = item.getAttribute("data-category");
        const show = filter === "all" || cat === filter;
        item.classList.toggle("is-hidden", !show);
        if (show) visible.push(item);
      });

      const next = visible.includes(activeThumb) ? activeThumb : visible[0];
      if (next) activateThumb(next, { animate: true });
    });
  });

  /* Lightbox */
  let lastFocused = null;

  const openLightbox = (src, caption, alt) => {
    if (!lightbox || !lightboxImg) return;
    lastFocused = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || caption || "Project image";
    if (lightboxCaption) lightboxCaption.textContent = caption || "";
    lightbox.removeAttribute("hidden");
    requestAnimationFrame(() => lightbox.classList.add("open"));
    document.body.style.overflow = "hidden";
    lightboxClose?.focus();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(() => {
      lightbox.setAttribute("hidden", "");
      if (lightboxImg) lightboxImg.removeAttribute("src");
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }, 280);
  };

  const openActiveLightbox = () => {
    const thumb = activeThumb;
    if (!thumb) return;
    openLightbox(
      thumb.getAttribute("data-src"),
      thumb.getAttribute("data-caption") || "",
      thumb.getAttribute("data-alt") || ""
    );
  };

  galleryStageBtn?.addEventListener("click", openActiveLightbox);

  lightboxClose?.addEventListener("click", closeLightbox);

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (lightbox?.classList.contains("open")) closeLightbox();
      if (navMenu?.classList.contains("open")) closeMenu();
    }
  });

  /* Contact form validation */
  const validators = {
    name: (v) => (v.trim().length >= 2 ? "" : "Please enter your name."),
    email: (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
        ? ""
        : "Enter a valid email address.",
    phone: (v) =>
      v.replace(/\D/g, "").length >= 10
        ? ""
        : "Enter a valid phone number.",
    service: (v) => (v ? "" : "Select a service."),
    message: (v) =>
      v.trim().length >= 10 ? "" : "Please add a bit more detail (10+ characters).",
  };

  const showError = (field, message) => {
    const input = contactForm?.elements.namedItem(field);
    const msg = contactForm?.querySelector(`.error-msg[data-for="${field}"]`);
    if (input && "classList" in input) {
      input.classList.toggle("error", Boolean(message));
    }
    if (msg) msg.textContent = message;
  };

  const validateField = (field) => {
    const el = contactForm?.elements.namedItem(field);
    if (!el || !("value" in el)) return true;
    const fn = validators[field];
    if (!fn) return true;
    const err = fn(String(el.value));
    showError(field, err);
    return !err;
  };

  contactForm?.addEventListener("blur", (e) => {
    const t = e.target;
    if (t && t.name && validators[t.name]) validateField(t.name);
  }, true);

  contactForm?.addEventListener("input", (e) => {
    const t = e.target;
    if (t && t.name && t.classList.contains("error")) validateField(t.name);
  });

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = Object.keys(validators);
    const ok = fields.map(validateField).every(Boolean);
    const success = document.getElementById("formSuccess");

    if (!ok) {
      const firstInvalid = fields.find((f) => {
        const el = contactForm.elements.namedItem(f);
        return el && "classList" in el && el.classList.contains("error");
      });
      const el = firstInvalid && contactForm.elements.namedItem(firstInvalid);
      if (el && "focus" in el) el.focus();
      return;
    }

    contactForm.reset();
    fields.forEach((f) => showError(f, ""));
    if (success) {
      success.hidden = false;
      success.focus?.();
      setTimeout(() => {
        success.hidden = true;
      }, 6000);
    }
  });
  /* Service atelier preview */
  const serviceAtelier = document.getElementById("serviceAtelier");
  if (serviceAtelier) {
    const railItems = Array.from(serviceAtelier.querySelectorAll(".service-rail-item"));
    const stage = serviceAtelier.querySelector(".service-stage");
    const stageImg = document.getElementById("serviceStageImg");
    const stageTitle = document.getElementById("serviceStageTitle");
    const stageCopy = document.getElementById("serviceStageCopy");
    const stageTag = document.getElementById("serviceStageTag");
    let switchTimer = null;

    const activateService = (btn) => {
      if (!btn || btn.classList.contains("is-active")) return;

      railItems.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });

      const nextImg = btn.getAttribute("data-img") || "";
      const nextTitle = btn.getAttribute("data-title") || "";
      const nextCopy = btn.getAttribute("data-copy") || "";
      const nextTag = btn.getAttribute("data-tag") || "";

      stage?.classList.add("is-switching");
      window.clearTimeout(switchTimer);
      switchTimer = window.setTimeout(() => {
        if (stageImg) {
          stageImg.src = nextImg;
          stageImg.alt = nextTitle;
        }
        if (stageTitle) stageTitle.textContent = nextTitle;
        if (stageCopy) stageCopy.textContent = nextCopy;
        if (stageTag) stageTag.textContent = nextTag;
        stage?.classList.remove("is-switching");
      }, 220);
    };

    railItems.forEach((btn) => {
      btn.addEventListener("mouseenter", () => activateService(btn));
      btn.addEventListener("focus", () => activateService(btn));
      btn.addEventListener("click", () => activateService(btn));
    });
  }

  /* Process journey preview */
  const processJourney = document.getElementById("processJourney");
  if (processJourney) {
    const tabs = Array.from(processJourney.querySelectorAll(".process-tab"));
    const stage = document.getElementById("processStage");
    const stageImg = document.getElementById("processStageImg");
    const stageKicker = document.getElementById("processStageKicker");
    const stageTitle = document.getElementById("processStageTitle");
    const stageText = document.getElementById("processStageText");
    let switchTimer = null;
    let activeIndex = 0;

    const activateStep = (btn) => {
      if (!btn) return;
      const index = tabs.indexOf(btn);
      if (index < 0) return;
      if (btn.classList.contains("is-active") && index === activeIndex) return;

      tabs.forEach((tab) => {
        const on = tab === btn;
        tab.classList.toggle("is-active", on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
      });

      activeIndex = index;

      const nextImg = btn.getAttribute("data-img") || "";
      const nextAlt = btn.getAttribute("data-alt") || "";
      const nextTitle = btn.getAttribute("data-title") || "";
      const nextCopy = btn.getAttribute("data-copy") || "";
      const nextKicker = btn.getAttribute("data-kicker") || "";

      stage?.classList.add("is-switching");
      window.clearTimeout(switchTimer);
      switchTimer = window.setTimeout(() => {
        if (stageImg) {
          stageImg.src = nextImg;
          stageImg.alt = nextAlt || nextTitle;
        }
        if (stageKicker) stageKicker.textContent = nextKicker;
        if (stageTitle) stageTitle.textContent = nextTitle;
        if (stageText) stageText.textContent = nextCopy;
        stage?.classList.remove("is-switching");
      }, 220);
    };

    tabs.forEach((btn) => {
      btn.addEventListener("mouseenter", () => activateStep(btn));
      btn.addEventListener("focus", () => activateStep(btn));
      btn.addEventListener("click", () => activateStep(btn));
    });
  }
})();
