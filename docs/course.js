(function () {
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

  // Day 1 / Day 2 agenda tabs
  const tabBtns = document.querySelectorAll(".tab-btn[data-day]");
  const dayPanels = document.querySelectorAll(".day-panel[data-day]");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-day");
      tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
      dayPanels.forEach((p) => p.classList.toggle("active", p.getAttribute("data-day") === target));
    });
  });

  // WorkBuddy Skills filter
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

  // Skill Modal Preview + Copy + Download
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
    } catch (err) {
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

  // Copy demo prompt buttons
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
})();
