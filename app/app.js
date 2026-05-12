/* Cinematic Motion System
   GSAP + ScrollTrigger + SplitType + Lenis
   Intent: premium, deliberate, immersive motion (no flash).
*/

(() => {
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Lenis smooth scrolling ----------
  let lenis = null;
  function initLenis() {
    if (prefersReduced || typeof Lenis === "undefined") return;
    lenis = new Lenis({
      duration: 1.25,
      smoothWheel: true,
      syncTouch: true,
      touchMultiplier: 1.35,
      wheelMultiplier: 1.0,
      lerp: 0.095,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Bridge Lenis -> ScrollTrigger
    if (window.ScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }

  // ---------- Cursor ----------
  function initCursor() {
    const cursor = document.querySelector(".cursor");
    if (!cursor || prefersReduced) return;

    const dot = cursor.querySelector(".cursor__dot");
    const ring = cursor.querySelector(".cursor__ring");
    const label = cursor.querySelector(".cursor__label");
    if (!dot || !ring || !label) return;

    const toDotX = gsap.quickTo(dot, "x", { duration: 0.18, ease: "power3.out" });
    const toDotY = gsap.quickTo(dot, "y", { duration: 0.18, ease: "power3.out" });
    const toRingX = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3.out" });
    const toRingY = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3.out" });

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;

    window.addEventListener(
      "pointermove",
      (e) => {
        x = e.clientX;
        y = e.clientY;
        toDotX(x);
        toDotY(y);
        toRingX(x);
        toRingY(y);
      },
      { passive: true }
    );

    function setState(next) {
      cursor.setAttribute("data-state", next);
    }

    function setLabel(text) {
      label.textContent = text || "";
      cursor.toggleAttribute("data-has-label", Boolean(text));
    }

    const hoverables = document.querySelectorAll(
      "a, button, .project, .skillCard, .statCard, .tiltCard__frame, .iconBtn"
    );

    hoverables.forEach((el) => {
      el.addEventListener("pointerenter", () => {
        const t = el.getAttribute("data-cursor") || "";
        setLabel(t);
        setState(el.matches("button,.btn,a") ? "link" : "focus");
      });
      el.addEventListener("pointerleave", () => {
        setLabel("");
        setState("idle");
      });
    });
  }

  // ---------- Magnetic buttons ----------
  function initMagnetic() {
    if (prefersReduced) return;
    const magnets = document.querySelectorAll(".magnetic");
    magnets.forEach((el) => {
      let bounds = null;
      const strength = el.classList.contains("btn--sm") ? 0.22 : 0.28;

      const onEnter = () => (bounds = el.getBoundingClientRect());
      const onLeave = () => {
        bounds = null;
        gsap.to(el, {
          x: 0,
          y: 0,
          rotateX: 0,
          rotateY: 0,
          duration: 0.7,
          ease: "expo.out",
        });
      };

      const onMove = (e) => {
        if (!bounds) return;
        const relX = (e.clientX - bounds.left) / bounds.width - 0.5;
        const relY = (e.clientY - bounds.top) / bounds.height - 0.5;
        gsap.to(el, {
          x: relX * bounds.width * strength,
          y: relY * bounds.height * strength,
          rotateY: relX * 6,
          rotateX: -relY * 6,
          duration: 0.45,
          ease: "power3.out",
        });
      };

      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);
      el.addEventListener("pointermove", onMove);
    });
  }

  // ---------- CSS spotlight variables (mx/my) ----------
  function initSpotlightVars() {
    if (prefersReduced) return;
    const targets = document.querySelectorAll(".btn, .skillCard, .project, .statCard");
    targets.forEach((el) => {
      el.addEventListener(
        "pointermove",
        (e) => {
          const r = el.getBoundingClientRect();
          const mx = ((e.clientX - r.left) / r.width) * 100;
          const my = ((e.clientY - r.top) / r.height) * 100;
          el.style.setProperty("--mx", `${mx}%`);
          el.style.setProperty("--my", `${my}%`);
        },
        { passive: true }
      );
    });
  }

  // ---------- SplitType choreography ----------
  function split(el, types = "words,chars") {
    if (!el || typeof SplitType === "undefined") return null;
    return new SplitType(el, { types });
  }

  function initIntro() {
    if (typeof gsap === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: "power3.out" });

    const loader = document.querySelector(".loader");
    const loaderFill = document.querySelector(".loader__fill");
    const heroTitle = document.querySelector(".hero__title");
    const heroTag = document.querySelector(".hero__tag");
    const heroActions = document.querySelector(".hero__actions");
    const heroPanel = document.querySelector(".hero__panel");
    const topbar = document.querySelector(".topbar");

    const titleSplit = split(heroTitle, "words,chars");

    // Prevent FOIT-ish flash for split spans
    if (titleSplit) {
      gsap.set(titleSplit.chars, { opacity: 0, yPercent: 40, filter: "blur(10px)" });
    }

    gsap.set([heroTag, heroActions, heroPanel], { opacity: 0, y: 14, filter: "blur(6px)" });
    gsap.set(topbar, { y: -10, opacity: 0 });

    const tl = gsap.timeline({ delay: 0.1 });

    // Loader (cinematic, fast, not annoying)
    if (loader && loaderFill) {
      tl.set(document.documentElement, { "--loaderP": 0 })
        .to(loaderFill, {
          scaleX: 1,
          duration: 1.15,
          ease: "expo.out",
        })
        .to(
          loader,
          {
            opacity: 0,
            duration: 0.7,
            ease: "power2.out",
            onComplete: () => loader.remove(),
          },
          "-=0.25"
        );
    }

    // Hero entrance
    tl.to(topbar, { y: 0, opacity: 1, duration: 0.8, ease: "power2.out" }, "<0.05");

    if (titleSplit) {
      tl.to(
        titleSplit.chars,
        {
          opacity: 1,
          yPercent: 0,
          duration: 1.15,
          stagger: { each: 0.012, from: "start" },
          filter: "blur(0px)",
          ease: "power4.out",
        },
        "<0.08"
      );
    }

    tl.to(heroTag, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9 }, "-=0.55")
      .to(
        heroActions.children,
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.85,
          stagger: 0.08,
          ease: "power3.out",
        },
        "-=0.55"
      )
      .to(heroPanel, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9 }, "-=0.6");

    // Living background drift (subtle parallax)
    const mesh = document.querySelector(".ambient__mesh");
    const grid = document.querySelector(".ambient__grid");
    const orbs = document.querySelectorAll(".orb");
    if (!prefersReduced) {
      gsap.to(mesh, { yPercent: -2, xPercent: 1, duration: 10, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(grid, { yPercent: 1.5, duration: 12, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(orbs, { yPercent: -2.5, duration: 8, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.35 });
    }
  }

  // ---------- ScrollTrigger system ----------
  function initScrollMotion() {
    if (prefersReduced || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    // Section heads: SplitType titles
    document.querySelectorAll(".sectionHead__title").forEach((title) => {
      const s = split(title, "words");
      if (!s) return;
      gsap.set(s.words, { opacity: 0, yPercent: 30, filter: "blur(10px)" });
      gsap.to(s.words, {
        opacity: 1,
        yPercent: 0,
        filter: "blur(0px)",
        duration: 1.05,
        stagger: 0.05,
        ease: "power4.out",
        scrollTrigger: { trigger: title, start: "top 78%" },
      });
    });

    // Generic reveal (upgrade existing CSS reveals with true timing)
    gsap.utils.toArray(".reveal").forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 18, filter: "blur(10px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1.05,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 84%" },
        }
      );
    });

    // Projects: cinematic stagger + media scale
    document.querySelectorAll(".project").forEach((card) => {
      const media = card.querySelector(".thumb");
      const body = card.querySelector(".project__body");
      const title = card.querySelector(".project__title");
      const tSplit = split(title, "chars");

      const tl = gsap.timeline({
        scrollTrigger: { trigger: card, start: "top 78%", end: "bottom 35%", toggleActions: "play none none reverse" },
      });

      tl.from(card, { y: 28, opacity: 0, filter: "blur(10px)", duration: 1.0, ease: "power3.out" }, 0)
        .from(media, { scale: 1.12, duration: 1.2, ease: "power3.out" }, 0)
        .from(body, { y: 14, opacity: 0, duration: 0.9, ease: "power3.out" }, 0.15);

      if (tSplit) {
        tl.from(tSplit.chars, { opacity: 0, yPercent: 35, filter: "blur(10px)", stagger: 0.01, duration: 0.7 }, 0.25);
      }
    });

    // Timeline: nodes + cards
    gsap.utils.toArray(".tItem").forEach((item, i) => {
      gsap.from(item, {
        y: 18,
        opacity: 0,
        filter: "blur(10px)",
        duration: 0.9,
        ease: "power3.out",
        delay: i * 0.05,
        scrollTrigger: { trigger: item, start: "top 86%" },
      });
    });

    // Parallax orbs / grid (scrub)
    const orbs = gsap.utils.toArray(".orb");
    orbs.forEach((orb, i) => {
      gsap.to(orb, {
        yPercent: -(6 + i * 2),
        xPercent: i % 2 ? 2 : -2,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
    });
    const mesh = document.querySelector(".ambient__mesh");
    if (mesh) {
      gsap.to(mesh, {
        yPercent: -4,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.8 },
      });
    }
  }

  // ---------- Init ----------
  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  ready(() => {
    initLenis();
    initCursor();
    initMagnetic();
    initSpotlightVars();
    initIntro();
    initScrollMotion();
  });
})();

