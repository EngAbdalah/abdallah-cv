(() => {
  "use strict";

  const root = document.documentElement;
  const body = document.body;

  /* ========================================================================
     1. Theme Toggle (Persisted + Accessible Label)
     ======================================================================== */
  const themeToggle = document.getElementById("themeToggle");

  function syncThemeMeta(theme) {
    if (!themeToggle) return;
    const isDark = theme === "dark";
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
    themeToggle.setAttribute("aria-pressed", String(!isDark));
  }

  syncThemeMeta(root.getAttribute("data-theme") || "dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (_) {}
      syncThemeMeta(next);
    });
  }

  /* ========================================================================
     2. Footer Year & Print CV Button
     ======================================================================== */
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const printCvBtn = document.getElementById("printCvBtn");
  if (printCvBtn) {
    printCvBtn.addEventListener("click", () => {
      window.print();
    });
  }

  /* ========================================================================
     3. Toast Notification Utility
     ======================================================================== */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  /* ========================================================================
     4. One-Click Copy Email (With Safe Fallback)
     ======================================================================== */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy");
      if (!text) return;

      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch (_) {}
      }

      if (!copied) {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        try {
          copied = document.execCommand("copy");
        } catch (_) {}
        document.body.removeChild(helper);
      }

      showToast(copied ? "Email copied to clipboard" : text);
    });
  });

  /* ========================================================================
     5. Mobile Navigation Drawer
     ======================================================================== */
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const mobileBackdrop = document.getElementById("mobileBackdrop");

  function setDrawerState(open) {
    if (!menuToggle || !mobileDrawer || !mobileBackdrop) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    mobileBackdrop.hidden = !open;
    body.classList.toggle("nav-open", open);
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerState(!isOpen);
    });
  }

  if (mobileBackdrop) {
    mobileBackdrop.addEventListener("click", () => setDrawerState(false));
  }

  document.querySelectorAll("[data-mobile-link]").forEach((link) => {
    link.addEventListener("click", () => setDrawerState(false));
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1080) {
      setDrawerState(false);
    }
  });

  /* ========================================================================
     6. Scroll Progress, Sticky Header, Scrollspy & Back-to-Top
     ======================================================================== */
  const progressBar = document.getElementById("scrollProgress");
  const topbar = document.getElementById("topbar");
  const backToTop = document.getElementById("backToTop");
  const navLinks = Array.from(document.querySelectorAll(".desktop-nav a[data-nav]"));
  const sections = navLinks
    .map((link) => document.getElementById(link.getAttribute("data-nav")))
    .filter(Boolean);

  let scrollTicking = false;

  function updateScrollUI() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );

    if (progressBar) {
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    if (topbar) {
      topbar.classList.toggle("is-scrolled", scrollY > 16);
    }

    if (backToTop) {
      backToTop.hidden = scrollY < 480;
    }

    // Active nav scrollspy
    let activeId = "";
    const offset = 150;
    const contactEl = document.getElementById("contact");
    for (const sec of sections) {
      if (scrollY + offset >= sec.offsetTop) {
        activeId = sec.id;
      }
    }
    if (contactEl && scrollY + offset >= contactEl.offsetTop) {
      activeId = "";
    }

    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("data-nav") === activeId;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );

  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ========================================================================
     7. Filterable Experience, Projects & Skills
     ======================================================================== */
  function setupFilterGroup(buttonAttr, itemSelector, itemAttr) {
    const buttons = document.querySelectorAll(`[${buttonAttr}]`);
    const items = document.querySelectorAll(itemSelector);
    if (!buttons.length || !items.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.getAttribute(buttonAttr);

        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });

        items.forEach((item) => {
          const cat = item.getAttribute(itemAttr);
          const show = selected === "all" || cat === selected;
          item.classList.toggle("is-hidden", !show);
          if (show) {
            item.classList.add("is-visible");
          }
        });
      });
    });
  }

  setupFilterGroup("data-exp-filter", "#experienceTimeline .timeline-item", "data-exp-category");
  setupFilterGroup("data-proj-filter", "#projectsGrid .project-card", "data-proj-category");
  setupFilterGroup("data-skill-filter", "#skillsGrid .skill-card", "data-skill-category");

  /* ========================================================================
     8. Project Technical Overview Modal
     ======================================================================== */
  const projectData = {
    crowdfunding: {
      category: "Full-Stack Web Platform",
      title: "Crowdfunding Platform",
      topic: "Full-Stack Web App",
      summary:
        "A complete full-stack crowdfunding platform built with a decoupled Django REST Framework backend and React frontend, enabling campaign creators and backers to interact seamlessly.",
      capabilities: [
        "JWT token-based authentication with protected user and admin routes.",
        "End-to-end campaign creation, browsing, search, and lifecycle management.",
        "Structured donation flow backed by relational integrity in PostgreSQL.",
        "Administrative controls for moderating campaigns and platform activity."
      ],
      stack: ["Django", "Django REST Framework", "React", "PostgreSQL", "JWT", "REST API"]
    },
    hospital: {
      category: "Odoo ERP Customization",
      title: "Hospital Management System",
      topic: "Odoo / ERP Project",
      summary:
        "A tailored Odoo module suite engineered to coordinate daily clinical and administrative workflows across patients, physicians, and hospital departments.",
      capabilities: [
        "Dynamic XML forms and custom Odoo views aligned with hospital intake workflows.",
        "Smart automated operational stages to reduce manual handoffs and errors.",
        "Centralized patient, doctor, and department records backed by PostgreSQL.",
        "Structured models and role-based access rules suitable for multi-department teams."
      ],
      stack: ["Odoo", "Python", "XML", "PostgreSQL", "Workflow Automation"]
    },
    rpm: {
      category: "B.Sc. Graduation Project · Grade: Excellent",
      title: "Remote Patient Monitoring",
      topic: "General Inquiry",
      summary:
        "Communication and Computer Engineering capstone project at the Faculty of Engineering, Benha University, recognized with an Excellent grade.",
      capabilities: [
        "Designed to give healthcare staff continuous remote visibility into patient status.",
        "Applies communication and computer engineering principles to practical healthcare monitoring.",
        "Completed as part of the B.Sc. program at Benha University (2018 — 2023)."
      ],
      stack: ["Communication & Computer Engineering", "Healthcare Monitoring", "Benha University"]
    }
  };

  const modal = document.getElementById("projectModal");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalClose = document.getElementById("modalClose");
  const modalCta = document.getElementById("modalCta");
  let lastFocused = null;

  function openProjectModal(key) {
    const data = projectData[key];
    if (!data || !modal) return;

    lastFocused = document.activeElement;
    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalCta.setAttribute("data-select-topic", data.topic);

    modalBody.innerHTML = "";

    const overviewBlock = document.createElement("div");
    overviewBlock.innerHTML = `<p class="modal-section-title">Overview</p><p>${data.summary}</p>`;

    const capBlock = document.createElement("div");
    const capHeading = document.createElement("p");
    capHeading.className = "modal-section-title";
    capHeading.textContent = "Key Engineering Highlights";
    const capList = document.createElement("ul");
    data.capabilities.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      capList.appendChild(li);
    });
    capBlock.appendChild(capHeading);
    capBlock.appendChild(capList);

    const stackBlock = document.createElement("div");
    const stackHeading = document.createElement("p");
    stackHeading.className = "modal-section-title";
    stackHeading.textContent = "Technologies & Domain";
    const tagsWrap = document.createElement("div");
    tagsWrap.className = "tags";
    data.stack.forEach((tag) => {
      const span = document.createElement("span");
      span.textContent = tag;
      tagsWrap.appendChild(span);
    });
    stackBlock.appendChild(stackHeading);
    stackBlock.appendChild(tagsWrap);

    modalBody.appendChild(overviewBlock);
    modalBody.appendChild(capBlock);
    modalBody.appendChild(stackBlock);

    modal.hidden = false;
    body.classList.add("modal-open");
    modalClose.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  document.querySelectorAll("[data-open-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openProjectModal(btn.getAttribute("data-open-project"));
    });
  });

  if (modalClose) {
    modalClose.addEventListener("click", closeProjectModal);
  }

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeProjectModal();
    });
  }

  if (modalCta) {
    modalCta.addEventListener("click", () => {
      const topic = modalCta.getAttribute("data-select-topic");
      closeProjectModal();
      preselectInquiryTopic(topic);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProjectModal();
      setDrawerState(false);
    }
  });

  /* ========================================================================
     9. Service / Project -> Contact Topic Pre-selection & Static Inquiry Form
     ======================================================================== */
  const inquiryTopic = document.getElementById("inquiryTopic");
  const senderName = document.getElementById("senderName");
  const senderOrg = document.getElementById("senderOrg");
  const inquiryMessage = document.getElementById("inquiryMessage");
  const inquiryForm = document.getElementById("inquiryForm");
  const sendEmailBtn = document.getElementById("sendEmailBtn");
  const formError = document.getElementById("formError");

  function preselectInquiryTopic(topicValue) {
    if (!inquiryTopic || !topicValue) return;
    const match = Array.from(inquiryTopic.options).find(
      (opt) => opt.value === topicValue
    );
    if (match) {
      inquiryTopic.value = topicValue;
    }
  }

  document.querySelectorAll("[data-select-topic]").forEach((el) => {
    if (el === modalCta) return;
    el.addEventListener("click", () => {
      preselectInquiryTopic(el.getAttribute("data-select-topic"));
      window.setTimeout(() => {
        if (senderName) senderName.focus({ preventScroll: true });
      }, 450);
    });
  });

  function buildInquiryPayload() {
    const topic = inquiryTopic ? inquiryTopic.value.trim() : "General Inquiry";
    const name = senderName ? senderName.value.trim() : "";
    const org = senderOrg ? senderOrg.value.trim() : "";
    const msg = inquiryMessage ? inquiryMessage.value.trim() : "";

    if (!name) {
      if (formError) formError.textContent = "Please enter your name.";
      if (senderName) senderName.focus();
      return null;
    }

    if (!msg) {
      if (formError) formError.textContent = "Please add a short message or project brief.";
      if (inquiryMessage) inquiryMessage.focus();
      return null;
    }

    if (formError) formError.textContent = "";

    const intro = org ? `${name} (${org})` : name;
    const bodyText = `Hi Abdallah,\n\nMy name is ${intro}. I'm reaching out regarding: ${topic}.\n\n${msg}`;
    const subject = `[Portfolio Inquiry] ${topic} — ${name}`;

    return { subject, bodyText };
  }

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const payload = buildInquiryPayload();
      if (!payload) return;
      const waUrl = `https://wa.me/201153110580?text=${encodeURIComponent(payload.bodyText)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
      showToast("Opening WhatsApp with your message...");
    });
  }

  if (sendEmailBtn) {
    sendEmailBtn.addEventListener("click", () => {
      const payload = buildInquiryPayload();
      if (!payload) return;
      const mailto = `mailto:abdalah263200@gmail.com?subject=${encodeURIComponent(
        payload.subject
      )}&body=${encodeURIComponent(payload.bodyText)}`;
      window.location.href = mailto;
      showToast("Opening your email client...");
    });
  }

  /* ========================================================================
     10. Subtle Scroll-Reveal Animations (GPU-only, Reduced-Motion Safe)
     ======================================================================== */
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const revealNodes = document.querySelectorAll(".reveal");

  if (!prefersReduced && "IntersectionObserver" in window && revealNodes.length) {
    root.classList.add("js-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -32px 0px" }
    );

    revealNodes.forEach((node) => observer.observe(node));

    // Safety fallback so above-the-fold items never delay
    window.setTimeout(() => {
      revealNodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.1) {
          node.classList.add("is-visible");
        }
      });
    }, 120);
  } else {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  }
})();
