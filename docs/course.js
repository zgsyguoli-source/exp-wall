(function () {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* 1. Splash Opening Curtain (Logo Cutout) */
  const splash = document.getElementById("splash-screen");
  const splashSkip = document.getElementById("splash-skip");
  if (splash) {
    let dismissed = false;
    const dismissSplash = (immediate) => {
      if (dismissed) return;
      dismissed = true;
      if (immediate || prefersReducedMotion) {
        splash.classList.add("is-done");
        return;
      }
      splash.classList.add("is-leaving");
      setTimeout(() => {
        splash.classList.add("is-done");
      }, 650);
    };

    if (prefersReducedMotion) {
      dismissSplash(true);
    } else {
      const autoTimer = setTimeout(() => dismissSplash(false), 1650);
      if (splashSkip) {
        splashSkip.addEventListener("click", () => {
          clearTimeout(autoTimer);
          dismissSplash(false);
        });
      }
      splash.addEventListener("click", (e) => {
        if (e.target === splash) {
          clearTimeout(autoTimer);
          dismissSplash(false);
        }
      });
      document.addEventListener("keydown", function onEsc(e) {
        if (e.key === "Escape") {
          clearTimeout(autoTimer);
          dismissSplash(false);
          document.removeEventListener("keydown", onEsc);
        }
      });
    }
  }

  /* 2. Sticky Glass Header (dachuiai Sticky Header) */
  const header = document.getElementById("site-header");
  if (header) {
    const syncHeader = () => {
      header.classList.toggle("is-compact", window.scrollY > 24);
    };
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
  }

  /* 3. Mobile Nav Toggle */
  const navToggle = document.getElementById("mobile-toggle");
  const navLinks = document.getElementById("nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* 4. Light Hero Fluid Background WebGL Shader (dachuiai Fluid Background) */
  const fluidCanvas = document.getElementById("hero-fluid");
  if (fluidCanvas && !prefersReducedMotion) {
    const gl = fluidCanvas.getContext("webgl", { antialias: false, alpha: false });
    if (gl) {
      const VERT = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }";
      const FRAG = `precision highp float;
        uniform vec2 res, mouse; uniform float t; uniform vec3 c0, c1, c2, c3;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
          return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a * n(p); p = p * 2.02 + 7.; a *= .5; } return v; }
        void main(){
          vec2 uv = gl_FragCoord.xy / res;
          vec2 p = uv * vec2(res.x / res.y, 1.) * 1.45;
          p += (mouse - .5) * .2;
          vec2 q = vec2(fbm(p + t * .045), fbm(p + vec2(5.2, 1.3) - t * .035));
          vec2 r = vec2(fbm(p + 3.2 * q + vec2(1.7, 9.2) + t * .06), fbm(p + 3.2 * q + vec2(8.3, 2.8) - t * .05));
          float f = fbm(p + 2.8 * r);
          vec3 col = mix(c0, c1, smoothstep(.2, .65, f));
          col = mix(col, c2, smoothstep(.38, .85, length(q)));
          col = mix(col, c3, smoothstep(.58, .96, r.x * f * 1.55));
          col += .012 * (h(gl_FragCoord.xy + t) - .5);
          gl_FragColor = vec4(col, 1.);
        }`;
      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        return sh;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const U = (s) => gl.getUniformLocation(prog, s);
      const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
      // Light modern business palette: pure white -> cool mist -> ice blue -> warm champagne tint
      ["#FFFFFF", "#EEF4FF", "#DBEAFE", "#FEF3C7"].forEach((hex, idx) => {
        gl.uniform3fv(U("c" + idx), hexToRgb(hex));
      });

      const m = { x: 0.5, y: 0.5, gx: 0.5, gy: 0.5 };
      let raf = 0;
      let running = false;
      let t = 32;

      const draw = () => {
        m.x += (m.gx - m.x) * 0.04;
        m.y += (m.gy - m.y) * 0.04;
        gl.uniform2f(U("res"), fluidCanvas.width, fluidCanvas.height);
        gl.uniform2f(U("mouse"), m.x, m.y);
        gl.uniform1f(U("t"), t);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      const tick = () => {
        raf = requestAnimationFrame(tick);
        t += 0.014;
        draw();
      };

      const resize = () => {
        const r = fluidCanvas.getBoundingClientRect();
        fluidCanvas.width = Math.max(1, Math.floor(r.width * 0.45));
        fluidCanvas.height = Math.max(1, Math.floor(r.height * 0.45));
        gl.viewport(0, 0, fluidCanvas.width, fluidCanvas.height);
        draw();
      };

      const heroSection = fluidCanvas.parentElement;
      if (heroSection && canHoverPointer) {
        heroSection.addEventListener(
          "pointermove",
          (e) => {
            if (e.pointerType === "touch") return;
            const r = fluidCanvas.getBoundingClientRect();
            m.gx = (e.clientX - r.left) / Math.max(1, r.width);
            m.gy = 1 - (e.clientY - r.top) / Math.max(1, r.height);
          },
          { passive: true }
        );
      }

      if ("ResizeObserver" in window) {
        new ResizeObserver(resize).observe(fluidCanvas);
      } else {
        window.addEventListener("resize", resize);
      }
      resize();

      const io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !running) {
          running = true;
          raf = requestAnimationFrame(tick);
        } else if (!entry.isIntersecting && running) {
          running = false;
          cancelAnimationFrame(raf);
        }
      });
      io.observe(fluidCanvas);
    }
  }

  /* 5. Magnetic Primary CTA (dachuiai Magnetic) — Smooth rAF Lerp */
  if (canHoverPointer && !prefersReducedMotion) {
    document.querySelectorAll("[data-magnetic]").forEach((area) => {
      const target = area.firstElementChild;
      if (!target) return;
      const range = Number(area.getAttribute("data-range")) || 140;
      const strength = Number(area.getAttribute("data-strength")) || 0.32;
      let tx = 0;
      let ty = 0;
      let ts = 1;
      let cx = 0;
      let cy = 0;
      let cs = 1;
      let rafId = 0;

      const animate = () => {
        cx += (tx - cx) * 0.24;
        cy += (ty - cy) * 0.24;
        cs += (ts - cs) * 0.24;
        target.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) scale(${cs.toFixed(4)})`;
        if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05 || Math.abs(ts - cs) > 0.0005) {
          rafId = requestAnimationFrame(animate);
        } else {
          cx = tx;
          cy = ty;
          cs = ts;
          target.style.transform =
            tx === 0 && ty === 0 && ts === 1
              ? ""
              : `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${ts.toFixed(4)})`;
          rafId = 0;
        }
      };

      const wake = () => {
        if (!rafId) rafId = requestAnimationFrame(animate);
      };

      const reset = () => {
        tx = 0;
        ty = 0;
        ts = 1;
        wake();
      };

      target.style.transition = "box-shadow 0.25s ease, background-color 0.2s ease, border-color 0.2s ease";
      target.style.willChange = "transform";

      window.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType === "touch") return;
          const a = area.getBoundingClientRect();
          if (
            e.clientX < a.left - range ||
            e.clientX > a.right + range ||
            e.clientY < a.top - range ||
            e.clientY > a.bottom + range
          ) {
            if (tx !== 0 || ty !== 0 || ts !== 1) reset();
            return;
          }
          const r = area.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const k = Math.max(0, 1 - Math.hypot(dx, dy) / (range + r.width / 2));
          tx = dx * strength * Math.min(1, k * 2);
          ty = dy * strength * Math.min(1, k * 2);
          ts = 1 + 0.035 * k;
          wake();
        },
        { passive: true }
      );
      document.documentElement.addEventListener("pointerleave", reset);
    });

    /* 5b. Magnetic Card Attraction — 60fps rAF Lerp (No Jitter / No Lag) */
    document.querySelectorAll(".lift-card").forEach((card) => {
      const maxShift = card.classList.contains("tier-card") ? 10 : 7;
      let tx = 0;
      let ty = 0;
      let cx = 0;
      let cy = 0;
      let rafId = 0;
      let enterTimer = 0;

      const step = () => {
        cx += (tx - cx) * 0.22;
        cy += (ty - cy) * 0.22;
        card.style.setProperty("--card-tx", `${cx.toFixed(2)}px`);
        card.style.setProperty("--card-ty", `${cy.toFixed(2)}px`);
        if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) {
          rafId = requestAnimationFrame(step);
        } else {
          cx = tx;
          cy = ty;
          card.style.setProperty("--card-tx", `${tx.toFixed(2)}px`);
          card.style.setProperty("--card-ty", `${ty.toFixed(2)}px`);
          rafId = 0;
        }
      };

      const wake = () => {
        if (!rafId) rafId = requestAnimationFrame(step);
      };

      card.addEventListener("pointerenter", () => {
        card.classList.add("is-entering");
        clearTimeout(enterTimer);
        enterTimer = setTimeout(() => card.classList.remove("is-entering"), 240);
      });

      card.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType === "touch") return;
          const r = card.getBoundingClientRect();
          const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
          const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
          tx = Math.max(-1, Math.min(1, nx)) * maxShift;
          ty = Math.max(-1, Math.min(1, ny)) * maxShift;
          wake();
        },
        { passive: true }
      );

      card.addEventListener("pointerleave", () => {
        clearTimeout(enterTimer);
        card.classList.remove("is-entering");
        tx = 0;
        ty = 0;
        wake();
      });
    });
  }

  /* 6. Count Up KPI Numbers (dachuiai Count Up) */
  const kpiContainer = document.getElementById("hero-kpis");
  if (kpiContainer) {
    const kpis = Array.from(kpiContainer.querySelectorAll("[data-countup]"));
    let hasRun = false;
    const runCountUp = () => {
      if (hasRun) return;
      hasRun = true;
      kpis.forEach((el, idx) => {
        const target = Number(el.getAttribute("data-countup")) || 0;
        const suffix = el.getAttribute("data-suffix") || "";
        if (prefersReducedMotion) {
          el.textContent = target + suffix;
          return;
        }
        const duration = 1250;
        const delay = idx * 80;
        const start = performance.now() + delay;
        const tick = (now) => {
          const x = Math.min(1, Math.max(0, (now - start) / duration));
          const eased = 1 - Math.pow(1 - x, 4);
          el.textContent = Math.round(target * eased) + suffix;
          if (x < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    };

    if ("IntersectionObserver" in window) {
      const kpiIo = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            runCountUp();
            kpiIo.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      kpiIo.observe(kpiContainer);
    } else {
      runCountUp();
    }
  }

  /* 7. Scroll Reveal + Stagger (dachuiai Scroll Reveal) */
  const revealNodes = document.querySelectorAll("[data-reveal]");
  if (revealNodes.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealNodes.forEach((el) => el.classList.add("is-revealed"));
    } else {
      const revealIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const delay = Number(entry.target.getAttribute("data-stagger")) || 0;
            if (delay) entry.target.style.transitionDelay = delay + "ms";
            entry.target.classList.add("is-revealed");
            revealIo.unobserve(entry.target);
          });
        },
        { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
      );
      revealNodes.forEach((el) => revealIo.observe(el));
    }
  }

  /* 8. Day 1 / Day 2 Sliding Tabs (dachuiai Tabs) */
  const tabsBar = document.querySelector(".tabs-bar");
  const tabBtns = Array.from(document.querySelectorAll(".tab-btn[data-day]"));
  const dayPanels = Array.from(document.querySelectorAll(".day-panel[data-day]"));
  const tabIndicator = tabsBar ? tabsBar.querySelector(".tabs-indicator") : null;

  const moveTabIndicator = (btn) => {
    if (!tabIndicator || !btn) return;
    tabIndicator.style.transform = `translateX(${btn.offsetLeft}px) scaleX(${btn.offsetWidth / 100})`;
  };

  const activateTab = (btn) => {
    const target = btn.getAttribute("data-day");
    tabBtns.forEach((b) => {
      const isCurrent = b === btn;
      b.classList.toggle("active", isCurrent);
      b.setAttribute("aria-selected", String(isCurrent));
    });
    dayPanels.forEach((p) => {
      p.classList.toggle("active", p.getAttribute("data-day") === target);
    });
    moveTabIndicator(btn);
  };

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => activateTab(btn));
    btn.addEventListener("keydown", (e) => {
      const n = tabBtns.length;
      let next = null;
      if (e.key === "ArrowRight") next = (idx + 1) % n;
      else if (e.key === "ArrowLeft") next = (idx - 1 + n) % n;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = n - 1;
      if (next !== null) {
        e.preventDefault();
        activateTab(tabBtns[next]);
        tabBtns[next].focus();
      }
    });
  });

  if (tabBtns.length) {
    requestAnimationFrame(() => moveTabIndicator(tabBtns.find((b) => b.classList.contains("active")) || tabBtns[0]));
    window.addEventListener("resize", () => {
      const current = tabBtns.find((b) => b.classList.contains("active")) || tabBtns[0];
      moveTabIndicator(current);
    });
  }

  /* 9. WorkBuddy Skills Filter */
  const filterPills = document.querySelectorAll(".filter-pill[data-filter]");
  const skillCards = document.querySelectorAll(".skill-card[data-tier]");
  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const filter = pill.getAttribute("data-filter");
      filterPills.forEach((p) => p.classList.toggle("active", p === pill));
      skillCards.forEach((card) => {
        const tier = card.getAttribute("data-tier");
        card.style.display = filter === "all" || filter === tier ? "" : "none";
      });
    });
  });

  /* 10. Skill Modal Preview + Copy + Download */
  const modal = document.getElementById("skill-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalCode = document.getElementById("modal-code");
  const modalCopyBtn = document.getElementById("modal-copy");
  const modalDownloadLink = document.getElementById("modal-download");
  const modalCloseBtn = document.getElementById("modal-close");

  let activeContent = "";

  async function openSkillPreview(title, mdPath, zipPath) {
    if (!modal) return;
    modalTitle.textContent = title + " · SKILL.md";
    modalCode.textContent = "正在加载 Skill 内容...";
    modalDownloadLink.href = zipPath;
    modal.showModal();

    try {
      const res = await fetch(mdPath);
      if (!res.ok) throw new Error("HTTP " + res.status);
      activeContent = await res.text();
      modalCode.textContent = activeContent;
    } catch {
      activeContent =
        "提示：当前通过本地 file:// 打开页面时，浏览器安全策略会限制直接读取本地文件。\n请直接点击下方「下载 Skill 安装包 (.zip)」或在部署后的 GitHub Pages 网址查看在线预览。\n\n文件路径：" +
        mdPath;
      modalCode.textContent = activeContent;
    }
  }

  document.querySelectorAll("[data-preview-md]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const title = btn.getAttribute("data-skill-title") || "WorkBuddy Skill";
      const mdPath = btn.getAttribute("data-preview-md");
      const zipPath = btn.getAttribute("data-zip-path") || mdPath;
      openSkillPreview(title, mdPath, zipPath);
    });
  });

  if (modalCloseBtn && modal) {
    modalCloseBtn.addEventListener("click", () => modal.close());
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.close();
    });
  }

  if (modalCopyBtn) {
    modalCopyBtn.addEventListener("click", async () => {
      if (!activeContent) return;
      try {
        await navigator.clipboard.writeText(activeContent);
        const oldText = modalCopyBtn.textContent;
        modalCopyBtn.textContent = "已复制全部内容 ✓";
        setTimeout(() => {
          modalCopyBtn.textContent = oldText;
        }, 1800);
      } catch {
        modalCopyBtn.textContent = "请手动全选复制";
      }
    });
  }

  document.querySelectorAll("[data-copy-prompt]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy-prompt") || "";
      try {
        await navigator.clipboard.writeText(text);
        const old = btn.textContent;
        btn.textContent = "已复制示范词 ✓";
        setTimeout(() => {
          btn.textContent = old;
        }, 1600);
      } catch {
        // ignore
      }
    });
  });

  /* 11. FAQ Accordion */
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      faqItems.forEach((other) => {
        other.classList.remove("is-open");
        const otherBtn = other.querySelector(".faq-trigger");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* 12. Back to Top Progress Ring (dachuiai Back to Top) */
  const bttBtn = document.getElementById("back-to-top");
  const bttRing = document.getElementById("btt-progress");
  if (bttBtn && bttRing) {
    const C = 2 * Math.PI * 21;
    bttRing.style.strokeDasharray = String(C);
    bttRing.style.strokeDashoffset = String(C);

    const syncBtt = () => {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const show = y > 400;
      bttBtn.classList.toggle("is-visible", show);
      bttBtn.setAttribute("aria-hidden", String(!show));
      bttBtn.tabIndex = show ? 0 : -1;
      bttRing.style.strokeDashoffset = String(C * (1 - Math.min(1, y / max)));
    };
    syncBtt();
    window.addEventListener("scroll", syncBtt, { passive: true });
    window.addEventListener("resize", syncBtt, { passive: true });

    bttBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }
})();
