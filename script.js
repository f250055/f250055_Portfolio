/* ==========================================================================
   Mohammad Ali Abdullah — Portfolio Interactions
   ========================================================================== */

(() => {
  const html = document.documentElement;
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
     1. Theme Toggle (Cream <-> Coal)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById("theme-toggle");
  const themeLabel = themeToggle?.querySelector(".theme-toggle-label");
  const savedTheme = localStorage.getItem("ali-portfolio-theme");

  const applyTheme = (theme) => {
    html.setAttribute("data-theme", theme);
    if (themeLabel) themeLabel.textContent = theme === "coal" ? "Cream" : "Coal";
  };

  if (savedTheme === "coal" || savedTheme === "cream") {
    applyTheme(savedTheme);
  } else {
    applyTheme("cream");
  }

  themeToggle?.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "coal" ? "cream" : "coal";
    applyTheme(next);
    localStorage.setItem("ali-portfolio-theme", next);
  });

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("site-nav");

  const closeMenu = () => {
    siteNav?.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
  };

  menuToggle?.addEventListener("click", () => {
    const open = siteNav?.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(Boolean(open)));
  });

  siteNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  /* ------------------------------------------------------------------------
     3. Active Section Highlighting, Scroll Progress & Scroll Reveal
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );
    reveals.forEach((el) => revealObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  const navLinks = Array.from(document.querySelectorAll(".site-nav .nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const progressBar = document.getElementById("scroll-progress");

  let scrollTicking = false;
  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }

    const probe = scrollTop + 180;
    let activeId = "";
    for (const sec of sections) {
      if (sec.offsetTop <= probe) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((lnk) => {
      lnk.classList.toggle("active", Boolean(activeId) && lnk.getAttribute("href") === `#${activeId}`);
    });
    scrollTicking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* ------------------------------------------------------------------------
     4. Daily Goal Tracker — Interactive 30-Day Consistency Wall Preview
     ------------------------------------------------------------------------ */
  const wallGrid = document.getElementById("wall-grid");
  const wallReadout = document.getElementById("wall-readout");

  // Illustrative pattern representing real API statuses returned by /tasks/wall
  const samplePattern = [
    "PERFECT", "PERFECT", "PARTIAL", "PERFECT", "PERFECT", "NONE", "PERFECT", "PERFECT", "PERFECT", "PARTIAL",
    "MISSED", "PERFECT", "PERFECT", "PERFECT", "PARTIAL", "PERFECT", "PERFECT", "PERFECT", "PERFECT", "NONE",
    "PERFECT", "PERFECT", "PARTIAL", "PERFECT", "PERFECT", "PERFECT", "PERFECT", "PARTIAL", "PERFECT", "PERFECT",
  ];

  const statusCounts = {
    PERFECT: "5/5 tasks completed",
    PARTIAL: "3/5 tasks completed",
    MISSED: "0/4 tasks completed",
    NONE: "No tasks logged",
  };

  if (wallGrid) {
    samplePattern.forEach((status, idx) => {
      const cell = document.createElement("button");
      cell.type = "button";
      const dayNumber = idx + 1;
      cell.className = `wall-cell wall-${status.toLowerCase()}`;
      cell.setAttribute("role", "listitem");
      cell.setAttribute("aria-label", `Day ${dayNumber}: ${status} (${statusCounts[status]})`);
      const showInfo = () => {
        if (wallReadout) {
          wallReadout.textContent = `Day ${dayNumber} · ${status} · ${statusCounts[status]}`;
        }
      };
      cell.addEventListener("mouseenter", showInfo);
      cell.addEventListener("focus", showInfo);
      cell.addEventListener("click", showInfo);
      wallGrid.appendChild(cell);
    });
  }

  /* ------------------------------------------------------------------------
     5. Project Category Filter
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      projectCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Project Case Study Modal
     ------------------------------------------------------------------------ */
  const projectsData = {
    "daily-goal-tracker": {
      kicker: "Flagship Backend & Automation",
      title: "Daily Goal Tracker",
      summary:
        "A Spring Boot 4 backend built in Java 17 with PostgreSQL persistence, Spring Data JPA, Spring Mail, and automated GitHub Actions jobs for daily accountability.",
      tags: ["Java 17", "Spring Boot 4.1", "PostgreSQL", "Spring Data JPA", "Spring Mail", "GitHub Actions", "Maven", "JUnit"],
      highlights: [
        "Enforces a 09:00 AM PKT (Asia/Karachi) lock-in cutoff on POST /tasks so daily goals are planned every morning.",
        "Computes completion rates, active streaks (up to 365 days), and a 30-day status wall via GET /tasks/stats and GET /tasks/wall.",
        "Includes AchievementController, AdminController, and AchievementSeeder for milestone tracking.",
        "Runs daily-email.yml on cron ('0 19 * * *' UTC) using the 'github' Spring profile and encrypted secrets to mail daily summaries.",
        "Backed by controller and service tests (TaskControllerTest, AchievementControllerTest, AdminControllerTest, EmailServiceTest, AchievementSeederTest).",
      ],
      role: "Solo author — designed, implemented, tested, and automated end-to-end.",
      repo: "https://github.com/f250055/Daily-Goal-Tracker",
    },
    threatlens: {
      kicker: "Machine Learning & Cybersecurity · Team Project",
      title: "ThreatLens",
      summary:
        "A modular Python ML benchmark comparing nine scikit-learn classifiers across three cybersecurity tasks: network intrusion detection (CSE-CIC-IDS2018), web phishing URLs, and Android malware (Drebin).",
      tags: ["Python", "scikit-learn", "NumPy", "Pandas", "Matplotlib", "Pytest / Unit Tests"],
      highlights: [
        "Leakage-free architecture built around three reusable classes: DataSetManager, ModelBenchmark, and Visualizer.",
        "Shared stratified 80/20 split (random_state=42) with median imputation and standard scaling fitted strictly on training data.",
        "Benchmarked Logistic Regression, KNN, Decision Trees, Random Forest, Gradient Boosting, and SVC — evaluating accuracy, precision, recall, F1, FP, and FN.",
        "Top test F1 scores: Gradient Boosting 0.999 (Network Bot), Random Forest 0.959 (Phishing), Random Forest / SVC 0.944 (Android Malware).",
      ],
      role: "Built the shared DataSetManager class (loading, cleaning, splitting, leakage-free preprocessing), completed the Network Intrusion study (80,463 rows after cleaning), and wrote unit tests for DataSetManager.",
      repo: "https://github.com/nawalali26/ThreatLens",
    },
    mario: {
      kicker: "EL2003 COAL Semester Project · x86 Assembly",
      title: "Super Mario Engine",
      summary:
        "A 16-bit Real Mode DOS side-scrolling platform game (MARIO.COM) written entirely in x86 Assembly using NASM and VGA Mode 13h, running inside DOSBox 0.74-3.",
      tags: ["x86 Assembly", "NASM", "DOSBox", "VGA Mode 13h", "INT 08h / 09h", "Fixed-Point Physics"],
      highlights: [
        "Allocates a separate 64,000-byte off-screen frame buffer segment and blits frames at 30 Hz via REP STOSW / REP MOVSW for flicker-free rendering.",
        "Dual 60×12 level maps (read-only original_map and mutable working_map) enabling instant one-instruction-block resets.",
        "Custom VGA palette (registers 32..48), original bitmap sprites, 9-state jump table machine, Goomba & Koopa AI, and bonus coin pop-up animations.",
        "Cleanly restores original DOS interrupt vectors and PIT channel 0 divisor on every exit path.",
      ],
      role: "Co-author (25F-0055) — implemented video mode & primitives (putpixel, fill_rect), 60×12 level map & validation, original sprites/palette, 64 KB off-screen frame buffer, scrolling camera & tile blitting, and the custom INT 08h 30 Hz timer handler with BIOS chaining.",
      repo: "https://github.com/zaryanalibaig/Super-Mario",
    },
    chess: {
      kicker: "C++ Object-Oriented Programming · Co-Author",
      title: "Chess Game",
      summary:
        "A complete two-player console chess engine in C++ demonstrating clean object-oriented design, polymorphic move rules, and full chess endgame detection.",
      tags: ["C++", "OOP", "Polymorphism", "Windows Console", "Game Logic"],
      highlights: [
        "Abstract base Piece class with virtual isValidmove() and getSymbol() overridden by King, Queen, Rook, Bishop, Knight, and Pawn.",
        "Implements kingside and queenside castling, en passant capture tracking, and legal move highlighting on an 8×8 grid.",
        "Detects check, escape moves, checkmate, and stalemate accurately across turn transitions.",
      ],
      role: "Co-authored the OOP piece architecture, board state handling, and game loop logic.",
      repo: "https://github.com/zaryanalibaig/Chess-Game",
    },
    energymind: {
      kicker: "Data Structures & Algorithms Final Project",
      title: "EnergyMind — Smart Energy Management",
      summary:
        "A C++ building energy balancer that models electrical rooms as an undirected, weighted graph and intelligently recommends relocating heavy appliances to prevent overloads.",
      tags: ["C++", "Graph (Adjacency List)", "BFS", "Max Heap", "Hash Table", "Dynamic Array"],
      highlights: [
        "Represents rooms as vertices and electrical connections as edges; BFS discovers nearby rooms with available capacity in O(V+E).",
        "Uses a Max Heap to prioritize the heaviest eligible device for relocation and a Hash Table for fast lookups.",
        "Sample rebalance scenario shifts a 2.4 kW oven from Kitchen (92% -> 44%) to Office (20% -> 80%).",
      ],
      role: "Designed and built as a DSA semester final project demonstrating real-world graph and heap algorithms.",
      repo: "https://github.com/f250055/Data-Structures-Project",
    },
    python3: {
      kicker: "Programming for AI · Data Analysis",
      title: "NumPy, Pandas & Matplotlib Dashboard",
      summary:
        "An exploratory Python notebook covering vectorized NumPy operations, Pandas data wrangling, multi-panel Matplotlib dashboards, and animated wave plotting.",
      tags: ["Python", "Jupyter", "NumPy", "Pandas", "Matplotlib"],
      highlights: [
        "Produces publication-ready static outputs (dashboard.png, dashboard.pdf) and animated visualization (wave.gif).",
        "Documents solving real NumPy view-vs-copy mutation bugs cleanly using explicit .copy() checks.",
        "Reproducible layout designed for one-click Restart and Run All execution.",
      ],
      role: "Solo assignment project for Programming for AI at FAST-NUCES.",
      repo: "https://github.com/f250055/Python_3",
    },
  };

  const modal = document.getElementById("project-modal");
  const modalKicker = document.getElementById("modal-kicker");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalTags = document.getElementById("modal-tags");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalRole = document.getElementById("modal-role");
  const modalRepo = document.getElementById("modal-repo-link");
  const modalClose = document.getElementById("modal-close");
  const modalDismiss = document.getElementById("modal-dismiss");

  const openModal = (key) => {
    const data = projectsData[key];
    if (!data || !modal) return;
    modalKicker.textContent = data.kicker;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;
    modalTags.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join("");
    modalHighlights.innerHTML = data.highlights.map((h) => `<li>${h}</li>`).join("");
    modalRole.textContent = data.role;
    modalRepo.href = data.repo;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose?.focus();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-open-modal]").forEach((trigger) => {
    trigger.addEventListener("click", () => openModal(trigger.dataset.openModal));
  });

  modalClose?.addEventListener("click", closeModal);
  modalDismiss?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  /* ------------------------------------------------------------------------
     7. Toast & Copy Email
     ------------------------------------------------------------------------ */
  const toast = document.getElementById("toast");
  let toastTimer = null;

  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  };

  const copyBtn = document.getElementById("copy-email");
  copyBtn?.addEventListener("click", async () => {
    const email = copyBtn.dataset.email || "f250055@cfd.nu.edu.pk";
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.textContent = "Copied!";
      showToast(`Copied ${email}`);
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1800);
    } catch {
      showToast(`Email: ${email}`);
    }
  });

  /* ------------------------------------------------------------------------
     8. Contact Form -> Ready-to-Send Gmail Compose + Preview + Mailto + Copy
     ------------------------------------------------------------------------ */
  const RECIPIENT_EMAIL = "f250055@cfd.nu.edu.pk";
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const draftPreview = document.getElementById("draft-preview");
  const draftSubjectEl = document.getElementById("draft-subject");
  const draftBodyEl = document.getElementById("draft-body");
  const draftGmailLink = document.getElementById("draft-gmail-link");
  const draftMailtoLink = document.getElementById("draft-mailto-link");
  const draftCopyBtn = document.getElementById("draft-copy-btn");
  const draftCloseBtn = document.getElementById("draft-close");

  let latestDraftText = "";

  draftCloseBtn?.addEventListener("click", () => {
    if (draftPreview) draftPreview.hidden = true;
  });

  draftCopyBtn?.addEventListener("click", async () => {
    if (!latestDraftText) return;
    try {
      await navigator.clipboard.writeText(latestDraftText);
      draftCopyBtn.textContent = "Copied!";
      showToast("Email draft copied to clipboard");
      setTimeout(() => {
        draftCopyBtn.textContent = "Copy Draft";
      }, 1800);
    } catch {
      showToast("Select and copy the draft text above");
    }
  });

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("sender-name")?.value.trim() || "";
    const email = document.getElementById("sender-email")?.value.trim() || "";
    const message = document.getElementById("sender-message")?.value.trim() || "";

    if (!name || !email || !message) {
      if (formStatus) {
        formStatus.textContent = "Please fill out your name, email, and message.";
        formStatus.className = "form-status error";
      }
      return;
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      if (formStatus) {
        formStatus.textContent = "Please enter a valid email address.";
        formStatus.className = "form-status error";
      }
      return;
    }

    const rawSubject = `Portfolio Inquiry from ${name}`;
    const rawBody = `Hi Mohammad Ali Abdullah,\n\n${message}\n\nBest regards,\n${name}\nReply-to: ${email}`;

    const encodedSubject = encodeURIComponent(rawSubject);
    const encodedBody = encodeURIComponent(rawBody);

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(RECIPIENT_EMAIL)}&su=${encodedSubject}&body=${encodedBody}`;
    const mailtoUrl = `mailto:${RECIPIENT_EMAIL}?subject=${encodedSubject}&body=${encodedBody}`;

    latestDraftText = `To: ${RECIPIENT_EMAIL}\nSubject: ${rawSubject}\n\n${rawBody}`;

    if (draftSubjectEl) draftSubjectEl.textContent = rawSubject;
    if (draftBodyEl) draftBodyEl.textContent = rawBody;
    if (draftGmailLink) draftGmailLink.href = gmailUrl;
    if (draftMailtoLink) draftMailtoLink.href = mailtoUrl;
    if (draftPreview) draftPreview.hidden = false;

    const popup = window.open(gmailUrl, "_blank");
    if (popup) {
      popup.opener = null;
    }
    if (formStatus) {
      formStatus.textContent = popup
        ? "Gmail compose opened in a new tab — review and hit Send."
        : "Your draft is ready below! Click Open in Gmail to send.";
      formStatus.className = "form-status success";
    }
    showToast(popup ? "Gmail compose ready to send" : "Email draft prepared below");
  });
})();
