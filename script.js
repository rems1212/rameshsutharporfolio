const initialHash = window.location.hash;
const isReload = performance.getEntriesByType("navigation")[0]?.type === "reload";
const isMobileViewport = window.matchMedia("(max-width: 650px)").matches;
const welcomeSequenceEnabled = !isMobileViewport && (isReload || !initialHash || initialHash === "#home");
const welcomeReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const welcomeScrollPrompt = document.querySelector(".welcome-scroll-prompt");
const mobileViewTip = document.querySelector("#mobile-view-tip");
let mobileViewTipDismissed = !isMobileViewport || !mobileViewTip || typeof mobileViewTip.showModal !== "function";

if (isMobileViewport && mobileViewTip && typeof mobileViewTip.showModal === "function") {
  mobileViewTipDismissed = false;
  mobileViewTip.addEventListener("close", () => {
    mobileViewTipDismissed = true;
    document.dispatchEvent(new Event("portfolio:mobile-view-tip-dismissed"));
  }, { once: true });
  mobileViewTip.querySelector("[data-close-mobile-view-tip]")?.addEventListener("click", () => mobileViewTip.close());
  mobileViewTip.showModal();
}

const whenMobileViewTipDismissed = (callback) => {
  if (mobileViewTipDismissed) callback();
  else document.addEventListener("portfolio:mobile-view-tip-dismissed", callback, { once: true });
};

const heroRoleText = document.querySelector("#hero-role-text");
const heroRoleLines = [
  "MERN stack full-stack developer building scalable and dynamic web applications.",
  "WordPress & Shopify developer building modern websites and stores.",
  "UI/UX designer crafting intuitive, user-friendly and visually engaging digital experiences.",
  "Front-end developer building responsive, interactive and modern web interfaces.",
  "Interactive web developer creating engaging and immersive digital experiences.",
  "Video creator specializing in professional shooting and visual storytelling.",
  "Video editor transforming raw footage into engaging visual stories.",
  "Graphic designer creating impactful visuals and creative brand identities.",
  "Social media manager building digital presence and growing brands online.",
  "Creative developer and digital creator from Vadodara, India."
];

if (heroRoleText) {
  const heroRoleReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let heroRoleIndex = 0;

  const renderHeroRoleWords = (text) => {
    const words = text.trim().split(/\s+/);
    heroRoleText.innerHTML = `<span class="hero-role-line">${words.map((word, index) =>
      `<span class="hero-role-word" style="animation-delay:${index * 28}ms">${word}</span>`
    ).join("")}</span>`;
  };

  whenMobileViewTipDismissed(() => {
    renderHeroRoleWords(heroRoleLines[0]);

    if (!heroRoleReducedMotion) {
      window.setInterval(() => {
        heroRoleText.classList.add("is-changing");
        const wordCount = heroRoleText.querySelectorAll(".hero-role-word").length;
        window.setTimeout(() => {
          heroRoleIndex = (heroRoleIndex + 1) % heroRoleLines.length;
          heroRoleText.classList.remove("is-changing");
          renderHeroRoleWords(heroRoleLines[heroRoleIndex]);
        }, 520 + wordCount * 28);
      }, 3000);
    }
  });
}

const heroName = document.querySelector("#hero-title");
const heroNameLines = heroName ? [...heroName.querySelectorAll(".hero-name-line")] : [];

if (heroNameLines.length && !welcomeReducedMotion) {
  let heroNameAnimationTimer;
  let heroNameSwipeStarted = false;
  let heroNameSwipeInProgress = false;
  let heroNameSwipeFinished = false;
  let heroNameWelcomeReady = !welcomeSequenceEnabled;
  let heroNameAnimationActive = false;
  let heroNameHasLifted = false;
  const isHeroNameFullyInView = () => {
    const bounds = heroName.getBoundingClientRect();
    return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
  };
  const resetHeroNameAnimation = () => {
    window.clearTimeout(heroNameAnimationTimer);
    heroNameLines.forEach((line) => line.classList.remove("is-arriving", "is-swiping"));
    heroNameAnimationActive = false;
  };
  const startHeroNameAnimation = () => {
    resetHeroNameAnimation();
    heroNameAnimationActive = true;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        heroNameLines.forEach((line) => line.classList.add("is-arriving"));
        heroNameAnimationTimer = window.setTimeout(resetHeroNameAnimation, 3600);
      });
    });
  };
  const startHeroNameLiftWhenReady = () => {
    if (!heroNameSwipeFinished || !heroNameWelcomeReady || heroNameHasLifted || !isHeroNameFullyInView()) return;
    heroNameHasLifted = true;
    startHeroNameAnimation();
  };
  const startHeroNameSwipe = () => {
    if (heroNameSwipeStarted) return;
    heroNameSwipeStarted = true;
    heroNameSwipeInProgress = true;
    resetHeroNameAnimation();
    heroNameLines.forEach((line) => line.classList.add("is-swiping"));
  };
  const finishHeroNameSwipe = (event) => {
    if (event.animationName !== "hero-name-wipe" || event.target !== heroNameLines[heroNameLines.length - 1]) return;
    heroNameSwipeInProgress = false;
    heroNameSwipeFinished = true;
    resetHeroNameAnimation();
    startHeroNameLiftWhenReady();
  };

  heroNameLines[heroNameLines.length - 1].addEventListener("animationend", finishHeroNameSwipe);
  document.addEventListener("portfolio:welcome-complete", () => {
    heroNameWelcomeReady = !document.body.classList.contains("welcome-active");
    startHeroNameLiftWhenReady();
  }, { once: true });
  if ("IntersectionObserver" in window) {
    const heroNameObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const heroNameFitsInView = isHeroNameFullyInView();
        if (entry.isIntersecting && heroNameFitsInView && !document.body.classList.contains("welcome-active")) {
          heroNameWelcomeReady = true;
          if (heroNameSwipeFinished) {
            if (!heroNameHasLifted) startHeroNameLiftWhenReady();
            else if (!heroNameAnimationActive) startHeroNameAnimation();
          }
        } else if (!heroNameSwipeInProgress && (!heroNameHasLifted || !entry.isIntersecting)) {
          resetHeroNameAnimation();
        }
      });
    }, { threshold: [0, 1], rootMargin: "0px" });
    heroNameObserver.observe(heroName);
  } else {
    window.addEventListener("scroll", startHeroNameLiftWhenReady, { passive: true });
    window.addEventListener("resize", startHeroNameLiftWhenReady);
  }
  whenMobileViewTipDismissed(startHeroNameSwipe);
}

if (welcomeSequenceEnabled) document.body.classList.add("welcome-header-pending");

if (isReload || !initialHash) {
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}#home`);
}

if (welcomeSequenceEnabled && !welcomeReducedMotion) {
  document.body.classList.add("welcome-active", "welcome-sequence-enabled");
  if (welcomeScrollPrompt) {
    document.documentElement.classList.add("welcome-scroll-locked");
    document.body.classList.add("welcome-scroll-locked");

    const preventWelcomeScroll = (event) => event.preventDefault();
    const preventWelcomeScrollKeys = (event) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ", "Spacebar"].includes(event.key)) {
        event.preventDefault();
      }
    };
    const keepWelcomeAtTop = () => {
      if (window.scrollY <= 0) return;
      const previousScrollBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, 0);
      document.documentElement.style.scrollBehavior = previousScrollBehavior;
    };
    const unlockWelcomeScroll = () => {
      document.documentElement.classList.remove("welcome-scroll-locked");
      document.body.classList.remove("welcome-scroll-locked");
      window.removeEventListener("wheel", preventWelcomeScroll);
      window.removeEventListener("touchmove", preventWelcomeScroll);
      window.removeEventListener("keydown", preventWelcomeScrollKeys);
      window.removeEventListener("scroll", keepWelcomeAtTop);
      window.clearTimeout(welcomeScrollFallback);
    };
    const welcomePromptAnimationEnd = (event) => {
      if (event.animationName === "welcome-prompt-in") unlockWelcomeScroll();
    };
    const welcomeScrollFallback = window.setTimeout(unlockWelcomeScroll, 5000);
    window.addEventListener("wheel", preventWelcomeScroll, { passive: false });
    window.addEventListener("touchmove", preventWelcomeScroll, { passive: false });
    window.addEventListener("keydown", preventWelcomeScrollKeys);
    window.addEventListener("scroll", keepWelcomeAtTop, { passive: true });
    welcomeScrollPrompt.addEventListener("animationend", welcomePromptAnimationEnd);
    welcomeScrollPrompt.addEventListener("animationcancel", unlockWelcomeScroll, { once: true });
    document.querySelector(".skip-link")?.addEventListener("click", unlockWelcomeScroll, { once: true });
  }
}

if (welcomeSequenceEnabled) {
  const previousScrollRestoration = window.history.scrollRestoration;
  if (isReload) {
    window.history.scrollRestoration = "manual";
    window.addEventListener("pagehide", () => {
      window.history.scrollRestoration = previousScrollRestoration;
    }, { once: true });
  }
  window.addEventListener("pageshow", () => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    window.requestAnimationFrame(() => {
      document.documentElement.style.removeProperty("scroll-behavior");
    });
  }, { once: true });
}

const experiences = [
  {
    dates: "MAR 2026 — PRESENT",
    role: "Front-End & WordPress Developer",
    company: "Ashvya Services Pvt. Ltd.",
    logo: "assets/company-logos/ashvya-services.webp",
    logoAlt: "Ashvya Services logo",
    summary: "Developed WordPress and front-end websites, including scroll animations and ongoing client updates.",
    highlights: [
      { value: "Responsive websites", label: "10+" },
      { value: "Frontend / WordPress Developer", label: "Front-end delivery" },
      { value: "HTML · CSS · JavaScript", label: "React.js · Bootstrap · Tailwind CSS · WordPress · GSAP · ScrollTrigger" }
    ],
    details: [
      "Designed, developed and deployed 10+ responsive websites using WordPress and modern front-end technologies.",
      "Built interactive interfaces using HTML, CSS, JavaScript, React.js, Bootstrap and Tailwind CSS.",
      "Created scrolling, timeline and interactive animations using GSAP and ScrollTrigger.",
      "Managed client meetings, requirements, feedback, development, testing, deployment and ongoing updates.",
      "Redesigned existing websites and delivered regular updates based on ongoing client requirements.",
      "Maintained regular communication with old and recurring clients to ensure timely support and project follow-ups."
    ]
  },
  {
    dates: "SEP 2025 — FEB 2026",
    role: "WordPress Developer",
    company: "Maskoid Technology · Vadodara",
    logo: "assets/optimized/company-logos/maskoid.webp",
    logoAlt: "Maskoid logo",
    summary: "Built and customized WordPress websites for local and recurring clients.",
    highlights: [
      { value: "5–7", label: "client websites" },
      { value: "WordPress", label: "custom features" },
      { value: "Ongoing", label: "client support" }
    ],
    details: [
      "Developed and delivered static and dynamic websites for 5–7 clients.",
      "Implemented WordPress customizations and practical features through code.",
      "Redesigned existing websites and delivered ongoing updates according to client requirements.",
      "Maintained regular communication with old and recurring clients for feedback, revisions and support."
    ]
  },
  {
    dates: "JAN 2025 — AUG 2025",
    role: "Front-End / MERN Stack Developer",
    company: "Taruna Technology · Vadodara",
    logo: "assets/optimized/company-logos/taruna-technology.webp",
    logoAlt: "Taruna Technology logo",
    logoClass: "experience-logo--taruna",
    summary: "Built responsive websites and worked on MERN modules for canteen, quotation and inventory use.",
    highlights: [
      { value: "20+", label: "client website deliveries" },
      { value: "MERN Stack", label: "MongoDB · Express.js · React.js · Node.js" },
      { value: "HTML · CSS · JavaScript", label: "Bootstrap · responsive websites" }
    ],
    details: [
      "Built custom, responsive websites using HTML, CSS, Bootstrap and JavaScript.",
      "Designed complete website structures and modern interfaces for client projects.",
      "Developed functional MERN stack modules for canteen, quotation and inventory applications.",
      "Delivered and demonstrated websites for 20+ clients, while coordinating communication and projects."
    ]
  }
];

const skillGroups = [
  { title: "Frontend", skills: ["HTML5", "CSS3", "SCSS", "JavaScript", "React.js", "Bootstrap", "Tailwind CSS"] },
  { title: "CMS & commerce", skills: ["WordPress", "Shopify"] },
  { title: "Backend & database", skills: ["Node.js", "Express.js", "Python", "REST APIs", "MongoDB"] },
  { title: "Authentication", skills: ["JWT", "OTP Verification", "Password Hashing", "Role-Based Access Control"] },
  { title: "Animation & 3D", skills: ["GSAP", "ScrollTrigger", "Three.js", "React Three Fiber"] },
  { title: "Automation & AI", skills: ["n8n", "Workflow Automation", "AI API Integration", "ChatGPT", "Gemini", "Google AI Studio", "DeepSeek", "Antigravity", "Lovable AI", "Bolt AI", "Replit AI", "Blackbox AI"] },
  { title: "Tools & design", skills: ["GitHub", "Postman", "VS Code", "Cursor", "Figma", "Canva", "Adobe Illustrator", "CapCut"] },
  { title: "Delivery & collaboration", skills: ["Responsive Web Design", "Deployment", "GoDaddy", "Hostinger", "Vercel", "Railway", "Netlify", "Google Cloud", "Resend", "Client Communication", "Project Coordination"] }
];

const projects = [
  {
    title: "AI-Powered Chatbot",
    type: "MERN STACK · AI INTEGRATION",
    description: "A conversational web interface for sending messages and showing chatbot responses.",
    image: "chatbot.svg",
    imageAlt: "Illustration of an AI chat conversation interface",
    details: ["Implemented frontend and backend communication.", "Worked on state management and AI response workflows."],
    technologies: ["React.js", "Node.js", "Express.js", "MongoDB", "REST APIs", "AI API Integration"]
  },
  {
    title: "Automated Workflow & Notification System",
    type: "N8N · WORKFLOW AUTOMATION",
    description: "Connected form submissions to practical follow-up and data-capture automations.",
    image: "workflow.svg",
    imageAlt: "Illustration of a form connected to automated follow-up steps",
    details: ["Automated email and WhatsApp notifications after form submissions.", "Connected forms with Excel spreadsheets for automatic data collection and processing.", "Explored n8n integrations and plugins for personal AI chatbot workflows."],
    technologies: ["n8n", "Forms", "Excel", "Email", "WhatsApp", "AI Integrations"]
  },
  {
    title: "Python-Based HR Resume Screening System",
    type: "PYTHON · AUTOMATION & PRACTICE",
    description: "A Python utility for extracting resume details and organising candidate information.",
    image: "resume-screening.svg",
    imageAlt: "Illustration of resumes being reviewed in an HR screening workflow",
    details: ["Practiced resume data extraction and document processing.", "Applied Python fundamentals to candidate information handling."],
    technologies: ["Python", "File Handling", "Data Processing", "Automation"]
  },
  {
    title: "Python Utility & Management Applications",
    type: "PYTHON · PERSONAL PRACTICE",
    description: "A collection of Python apps and utilities for everyday tasks and data handling.",
    image: "python-utilities.svg",
    imageAlt: "Illustration of task, weather and expense-tracking utilities",
    details: ["Built a task manager, to-do app, weather checker, authentication system and file organizer.", "Created password manager, web scanner and expense tracker utilities.", "Strengthened programming logic, file handling, API usage and data management skills."],
    technologies: ["Python", "File Handling", "APIs", "Data Management"]
  },
  {
    title: "Interactive Scrolling & Animation Websites",
    type: "ADVANCED FRONT-END · CREATIVE WEB",
    description: "Website layouts using scroll-based motion, timelines and 3D interactions.",
    image: "interactive-web.svg",
    imageAlt: "Illustration of an animated website page with layered content",
    details: ["Built scroll-based layouts, timeline animations and scroll-triggered transitions.", "Explored 3D effects and smooth interactive page experiences."],
    technologies: ["HTML", "CSS", "JavaScript", "GSAP", "ScrollTrigger", "Three.js"]
  },
  {
    title: "Water Supply Management System",
    type: "ACADEMIC GROUP PROJECT · 2025",
    description: "A group project for managing water-supply orders, with a responsive interface and account flows.",
    image: "water-supply.svg",
    imageAlt: "Illustration of water-supply orders and delivery status",
    details: ["Developed the complete frontend and responsive user interface.", "Implemented user registration, login and signup interfaces.", "Developed frontend functionality for creating and managing water-supply orders.", "Independently handled the complete frontend development and UI implementation as part of the team."],
    technologies: ["React.js", "Vite", "Tailwind CSS", "CSS"]
  }
];

const education = [
  { dates: "OCT 2023 — MAY 2025", title: "Master of Computer Applications", institution: "GTU – Government of MCA College, Ahmedabad", result: "Graduated in 2025 · CGPA: 7.75" },
  { dates: "OCT 2018 — MAY 2021", title: "Bachelor of Commerce", institution: "The Maharaja Sayajirao University of Baroda · Vadodara", result: "Graduated in 2021 · Grade: C" },
  { dates: "JUN 2017 — APR 2018", title: "Class 12 (Commerce)", institution: "Shree VidhyaMandir Vidhyalay · Vadodara", result: "Result: 60%" },
  { dates: "JUN 2015 — APR 2016", title: "Class 10", institution: "Shree VidhyaMandir Vidhyalay · Vadodara", result: "Result: 60%" }
];

const renderExperience = () => {
  const container = document.querySelector("#experience-list");
  if (!container) return;
  const orderedExperiences = [...experiences].reverse();
  container.innerHTML = orderedExperiences.map((item, index) => {
    const remainingSteps = orderedExperiences.length - index;
    const isFinalStep = index === orderedExperiences.length - 1;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finalStepScreens = reduceMotion ? 1 : 10;
    const trailingScreens = finalStepScreens - 1;
    const stepHeight = isFinalStep
      ? finalStepScreens * 100
      : (remainingSteps + trailingScreens) * 100;
    const stepOverlap = isFinalStep ? 0 : (remainingSteps - 1 + trailingScreens) * 100;
    return `
    <div class="experience-step${isFinalStep ? " experience-step--final" : ""}" style="--experience-order: ${index + 1}; --experience-step-height: ${stepHeight}vh; --experience-step-overlap: -${stepOverlap}vh; --experience-step-height-svh: ${stepHeight}svh; --experience-step-overlap-svh: -${stepOverlap}svh">
      <article class="experience-item reveal" data-reveal>
        <div class="experience-card-head">
          <span class="experience-date">${item.dates}</span>
          <span class="experience-index" aria-hidden="true">${String(index + 1).padStart(2, "0")} <i>/</i> ${String(orderedExperiences.length).padStart(2, "0")}</span>
        </div>
        <div class="experience-role-row">
          <div class="experience-role-copy">
            <h3 class="experience-role">${item.role}</h3>
            <p class="experience-company">${item.company}</p>
          </div>
          <img class="experience-logo ${item.logoClass || ""}" src="${item.logo}" alt="${item.logoAlt}" loading="lazy" decoding="async">
        </div>
        <p class="experience-summary">${item.summary}</p>
        <ul class="experience-details">${item.details.map((detail) => `<li>${detail}</li>`).join("")}</ul>
        <div class="experience-highlights" aria-label="Role highlights">
          ${item.highlights.map((highlight) => `<div class="experience-highlight"><strong>${highlight.value}</strong><span>${highlight.label}</span></div>`).join("")}
        </div>
      </article>
      ${isFinalStep ? '<span id="skills" class="skills-portal-anchor" aria-hidden="true"></span>' : ""}
    </div>
  `;
  }).join("");
};

const renderSkills = () => {
  const container = document.querySelector("#skills-list");
  if (!container) return;
  container.innerHTML = skillGroups.map((group, index) => `
    <article class="skill-group" aria-label="${group.title} skills">
      <div class="skill-tag-face skill-tag-back" aria-hidden="true"></div>
      <div class="skill-tag-face skill-tag-front">
        <div class="skill-tag-copy">
          <div class="skill-group-top"><span class="skill-index">TOOLKIT / ${String(index + 1).padStart(2, "0")}</span><span class="skill-card-symbol" aria-hidden="true">✳</span></div>
          <h3>${group.title}</h3>
          <div class="skill-tags">${group.skills.map((skill) => `<span>${skill}</span>`).join("")}</div>
          <div class="skill-card-bottom"><span>SKILLS</span><span>${String(group.skills.length).padStart(2, "0")} ITEMS</span></div>
        </div>
      </div>
    </article>
  `).join("");
};

const renderProjects = () => {
  const projectSource = document.querySelector("#project-modal-source");
  const container = projectSource?.content.querySelector("#projects-list");
  if (!container) return;
  container.innerHTML = projects.map((project, index) => `
    <article class="project-card reveal" data-reveal>
      <div class="project-card-copy">
        <div class="project-card-top"><span class="project-card-index">${String(index + 2).padStart(2, "0")} / PROJECT</span><span class="project-card-type">${project.type}</span></div>
        <h3>${project.title}</h3>
        <p>${project.description}</p>
        <details><summary>Project details</summary><ul>${project.details.map((detail) => `<li>${detail}</li>`).join("")}</ul></details>
        <div class="project-tags">${project.technologies.map((technology) => `<span>${technology}</span>`).join("")}</div>
      </div>
      <figure class="project-card-visual">
        <img class="project-card-image" src="assets/project-previews/${project.image}" alt="${project.imageAlt}" loading="lazy" decoding="async">
        <figcaption>CONCEPT VISUAL</figcaption>
      </figure>
    </article>
  `).join("");
};

const renderEducation = () => {
  const container = document.querySelector("#education-list");
  if (!container) return;
  const chronologicalEducation = [...education].reverse();
  container.innerHTML = chronologicalEducation.map((item) => `
    <article class="education-item reveal" data-reveal>
      <span class="education-dates">${item.dates}</span>
      <h3>${item.title}</h3>
      <p class="education-institution">${item.institution}</p>
      <p class="education-result">${item.result}</p>
    </article>
  `).join("");
  const journeyStages = document.querySelector("#education-stages");
  if (journeyStages) {
    journeyStages.innerHTML = chronologicalEducation.map((item, index) => `
      <article class="education-panel education-stage-panel" data-stage-index="${index}">
        <div class="education-stage-copy">
          <p class="education-stage-index">${String(index + 1).padStart(2, "0")} / 04</p>
          <span class="education-dates">${item.dates}</span>
          <h3>${item.title}</h3>
          <p class="education-institution">${item.institution}</p>
          <p class="education-result">${item.result}</p>
        </div>
      </article>
    `).join("");
  }
};

renderExperience();
renderSkills();
renderProjects();
const projectModal = document.querySelector("#project-modal");
const projectModalContent = projectModal?.querySelector("#project-modal-content");
const projectModalCount = projectModal?.querySelector("#project-modal-count");
const openProjectsButton = document.querySelector("[data-open-projects]");
const closeProjectsButton = projectModal?.querySelector("[data-close-projects]");
const projectSource = document.querySelector("#project-modal-source");

if (projectModal && projectModalContent && openProjectsButton && closeProjectsButton && projectSource) {
  const projectModalContentNodes = projectSource.content.cloneNode(true);
  projectModalContentNodes.querySelectorAll("[data-reveal]").forEach((element) => {
    element.classList.add("is-visible");
    element.removeAttribute("data-reveal");
  });

  projectModalContent.append(projectModalContentNodes);
  if (projectModalCount) {
    projectModalCount.textContent = `${String(projects.length + 1).padStart(2, "0")} PROJECTS`;
  }
  openProjectsButton.setAttribute("aria-expanded", "false");
  openProjectsButton.addEventListener("click", () => {
    projectModalContent.scrollTop = 0;
    projectModal.showModal();
    openProjectsButton.setAttribute("aria-expanded", "true");
  });
  closeProjectsButton.addEventListener("click", () => projectModal.close());
  projectModal.addEventListener("close", () => openProjectsButton.setAttribute("aria-expanded", "false"));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && projectModal.open) {
      event.preventDefault();
      projectModal.close();
    }
  });
  projectModal.addEventListener("click", (event) => {
    if (event.target === projectModal) projectModal.close();
  });
}
document.querySelectorAll(".clift-slider").forEach((slider) => {
  const slides = [...slider.querySelectorAll(".clift-slide")];
  const dots = [...slider.querySelectorAll(".clift-slider-dot")];
  const count = slider.querySelector(".clift-slider-count");
  const previousButton = slider.querySelector("[data-previous-slide]");
  const nextButton = slider.querySelector("[data-next-slide]");
  if (!slides.length || dots.length !== slides.length || !count || !previousButton || !nextButton) return;

  let activeIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
  if (activeIndex < 0) activeIndex = 0;
  let rotationTimer;
  let pointerInside = false;
  let focusInside = false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
      dots[slideIndex].setAttribute("aria-current", String(isActive));
    });
    count.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
  };

  const stopRotation = () => {
    window.clearInterval(rotationTimer);
    rotationTimer = undefined;
  };
  const startRotation = () => {
    if (rotationTimer || pointerInside || focusInside || document.hidden || reducedMotion.matches) return;
    rotationTimer = window.setInterval(() => showSlide(activeIndex + 1), 2000);
  };

  slider.addEventListener("pointerenter", () => {
    pointerInside = true;
    stopRotation();
  });
  slider.addEventListener("pointerleave", () => {
    pointerInside = false;
    startRotation();
  });
  slider.addEventListener("focusin", () => {
    focusInside = true;
    stopRotation();
  });
  slider.addEventListener("focusout", (event) => {
    if (event.relatedTarget instanceof Node && slider.contains(event.relatedTarget)) return;
    focusInside = false;
    startRotation();
  });
  previousButton.addEventListener("click", () => showSlide(activeIndex - 1));
  nextButton.addEventListener("click", () => showSlide(activeIndex + 1));
  dots.forEach((dot, index) => dot.addEventListener("click", () => showSlide(index)));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopRotation();
    else startRotation();
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) stopRotation();
    else startRotation();
  });
  showSlide(activeIndex);
  startRotation();
});
const graphicsModal = document.querySelector("#graphics-modal");
const graphicsGallery = document.querySelector("#graphics-gallery");
const openGraphicsButton = document.querySelector("[data-open-graphics]");
const closeGraphicsButton = graphicsModal?.querySelector("[data-close-graphics]");
const graphicsLightbox = document.querySelector("#graphics-lightbox");
const closeGraphicsPreviewButton = graphicsLightbox?.querySelector("[data-close-graphics-preview]");
const graphicsPreviewImage = graphicsLightbox?.querySelector("#graphics-preview-image");
const graphicsPreviewCaption = graphicsLightbox?.querySelector("#graphics-preview-caption");
const graphicsPreviewCount = graphicsLightbox?.querySelector("#graphics-lightbox-count");
const previousGraphicButton = graphicsLightbox?.querySelector("[data-previous-graphic]");
const nextGraphicButton = graphicsLightbox?.querySelector("[data-next-graphic]");
const graphicDesigns = [
  { file: "1.jpeg", title: "Architecture portfolio — Dinesh Suthar" },
  { file: "2.jpeg", title: "Crystal Cube Architects — logo" },
  { file: "3.jpeg", title: "Crystal Cube Interiors — campaign" },
  { file: "AFC.jpeg", title: "Greece — travel campaign" },
  { file: "ASef.jpeg", title: "Singapore, Malaysia & cruise — travel campaign" },
  { file: "AWSF.jpeg", title: "CVR Interior — services showcase" },
  { file: "caw.jpeg", title: "KV Designs — travel rewards campaign" },
  { file: "CD.jpeg", title: "KV Designs — points and travel guide" },
  { file: "cdwec.jpeg", title: "KV Designs — brand campaign" },
  { file: "CEW.jpeg", title: "Goa — travel campaign" },
  { file: "CWS.jpeg", title: "Vietnam — travel campaign" },
  { file: "d.webp", title: "Crystal Cube Architects — contact card" },
  { file: "df.webp", title: "Alu Core Interior — logo" },
  { file: "ewf.jpeg", title: "Bangkok — travel campaign" },
  { file: "f.jpeg", title: "NCVR Interior — contact design" },
  { file: "FE.jpeg", title: "NCVR Interior — services showcase" },
  { file: "FWE.jpeg", title: "Bali — travel campaign" },
  { file: "heritage-modern-peacock.jpg", title: "Heritage-modern peacock logo concept" },
  { file: "r.webp", title: "Alu Core Interior — contact card" },
  { file: "rrrr.jpeg", title: "Crystal Cube Architects — Yoga Day poster" },
  { file: "rtr.jpeg", title: "Vietnam — travel campaign, variation" },
  { file: "S.jpeg", title: "CVR Interior — brand identity" },
  { file: "sde.webp", title: "Alu Core Interior — brand presentation" },
  { file: "sdf.jpeg", title: "Crystal Cube Architects — Ganesh festival poster" },
  { file: "sdvgga.jpeg", title: "Bangkok — travel campaign, variation" },
  { file: "sdwd.webp", title: "Alu Core Interior — services showcase" },
  { file: "swd.webp", title: "Alu Core Interior — services design" },
  { file: "tt.jpeg", title: "Crystal Cube Architects — logo study" },
  { file: "yhjntnb.jpeg", title: "Bangkok and Pattaya — travel campaign" }
];

if (graphicsModal && graphicsGallery && openGraphicsButton && closeGraphicsButton &&
    graphicsLightbox && closeGraphicsPreviewButton && graphicsPreviewImage &&
    graphicsPreviewCaption && graphicsPreviewCount && previousGraphicButton && nextGraphicButton) {
  let activeGraphicIndex = 0;
  const graphicImagePath = (file) => file.endsWith(".webp")
    ? `assets/optimized/graphics/${file}`
    : `assets/graphics/${file}`;

  const showGraphic = (index) => {
    activeGraphicIndex = (index + graphicDesigns.length) % graphicDesigns.length;
    const design = graphicDesigns[activeGraphicIndex];
    graphicsPreviewImage.src = graphicImagePath(design.file);
    graphicsPreviewImage.alt = design.title;
    graphicsPreviewCaption.textContent = design.title;
    graphicsPreviewCount.textContent = `${String(activeGraphicIndex + 1).padStart(2, "0")} / ${String(graphicDesigns.length).padStart(2, "0")}`;
  };

  graphicDesigns.forEach((design, index) => {
    const card = document.createElement("button");
    card.className = "graphics-gallery-card";
    card.type = "button";
    card.setAttribute("aria-label", `View ${design.title} full size`);

    const image = document.createElement("img");
    image.src = graphicImagePath(design.file);
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";

    const title = document.createElement("span");
    title.className = "graphics-gallery-card-title";
    title.textContent = design.title;

    card.append(image, title);
    card.addEventListener("click", () => {
      showGraphic(index);
      graphicsLightbox.showModal();
    });
    graphicsGallery.append(card);
  });

  openGraphicsButton.setAttribute("aria-expanded", "false");
  openGraphicsButton.addEventListener("click", () => {
    graphicsModal.showModal();
    openGraphicsButton.setAttribute("aria-expanded", "true");
  });
  closeGraphicsButton.addEventListener("click", () => graphicsModal.close());
  graphicsModal.addEventListener("close", () => openGraphicsButton.setAttribute("aria-expanded", "false"));
  closeGraphicsPreviewButton.addEventListener("click", () => graphicsLightbox.close());
  previousGraphicButton.addEventListener("click", () => showGraphic(activeGraphicIndex - 1));
  nextGraphicButton.addEventListener("click", () => showGraphic(activeGraphicIndex + 1));
  graphicsModal.addEventListener("click", (event) => {
    if (event.target === graphicsModal) graphicsModal.close();
  });
  graphicsLightbox.addEventListener("click", (event) => {
    if (event.target === graphicsLightbox) graphicsLightbox.close();
  });
  graphicsLightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showGraphic(activeGraphicIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showGraphic(activeGraphicIndex + 1);
    }
  });
}
const websitesModal = document.querySelector("#websites-modal");
const websitesGallery = document.querySelector("#websites-gallery");
const websitesCount = document.querySelector("#websites-modal-count");
const openWebsitesButton = document.querySelector("[data-open-websites]");
const closeWebsitesButton = websitesModal?.querySelector("[data-close-websites]");
const websiteProjects = [
  { title: "Ambrus Infratech", image: "ambrus-infratech.png", url: "https://ambrusinfratech.com/" },
  { title: "Gujarat Hazardous Waste Management & Co.", image: "gujarat-hazardous-waste.png", url: "https://gujarathazardwestmanagementandco.com/" },
  { title: "Nasmah Builds", image: "nasmah-builds.png", url: "https://nasmahbuilds.com/" },
  { title: "Spark Surgical & Engineering", image: "spark-surgical.png", url: "https://sparksurgicalandengg.in/" },
  { title: "Trupti Sales Agency", image: "trupti-sales-agency.png", url: "https://truptisalesagency.com" },
  { title: "Ayesha Tours", image: "ayesha-tours.png", url: "https://ayeshatours.com" },
  { title: "Hayat Builder", image: "hayat-builder.png", url: "https://hayatbuilder.com" },
  { title: "Vayoraa", image: "vayoraa.png", url: "https://vayoraa.in" },
  { title: "HM Infrastructure", image: "hm-infrastructure.png", url: "https://hminfrastructure.in" },
  { title: "Asian Career Education", image: "asian-career-education.png", url: "https://Asiancareeredu.com" },
  { title: "Hotel Prime SIP", image: "hotel-prime-sip.png", url: "https://hoterprimesip.com" },
  { title: "Rosylay Naturals", image: "rosylay-naturals.png", url: "https://www.rosylaynaturalsglobal.in/" },
  { title: "J Space Interior", image: "j-space-interior.png", url: "https://jspaceinterior.netlify.app/" },
  { title: "Paankhi Interior", image: "paankhi-interior.png", url: "https://paankhiinterior.netlify.app/" },
  { title: "Radheyy Properties", image: "radheyy-properties.png", url: "https://radheyyproperties.netlify.app" },
  { title: "NCVR Interior", image: "ncvr-interior.png", url: "https://ncvrinterior.netlify.app" },
  { title: "Wind Solar Panel", image: "wind-solar-panel.png", url: "https://windsolarpannel.netlify.app" },
  { title: "Alter Architects", image: "alter-architects.png", url: "https://alterarchitect.netlify.app" },
  { title: "Car Decore", image: "car-decore.png", url: "https://cardecore.netlify.app" },
  { title: "Kahf Design Studio", image: "kahf-design-studio.png", url: "https://kahfdesignstudios.netlify.app/" },
  { title: "Muskan Mobility", image: "muskan-mobility.png", url: "https://muskanmobility.com/" },
  { title: "Prishtimi Mishti Industries", image: "prishtimi-mishti-industries.png", url: "https://prishtimishtiindustries.com/" },
  { title: "Ava Health", image: "ava-health.png", url: "https://avahealth.co.in/" },
  { title: "Shree Shyam Eco Systems", image: "shreeshyam-ecosystems.png", url: "https://shreeshyamecosystems.com/" },
  { title: "Swamini Exim", image: "swamini-exim.png", url: "https://swaminiexim.com/" },
  { title: "Trustome Livelihood Foundation", image: "trustome-livelihood.png", url: "https://trustomelivelihood.org/" },
  { title: "Evolvify Wellness", image: "evolvify-wellness.png", url: "https://evolvifywellness.com/" },
  { title: "Pharmorics", image: "pharmorics.png", url: "https://pharmorics.com" },
  { title: "Cyberfiction", image: "cyberfiction.png", url: "" },
  { title: "Defender", image: "defender.png", url: "" },
  { title: "AI Productivity Landing Page", image: "ai-productivity-landing-page.png", url: "" },
  { title: "Roar Group Hospitality", image: "roar-group-hospitality.svg", imageAlt: "Roar Group Hospitality preview concept; the original screenshot was not supplied", url: "https://Roargrouphospitality.in" }
];

if (websitesModal && websitesGallery && websitesCount && openWebsitesButton && closeWebsitesButton) {
  websiteProjects.forEach((site) => {
    const card = document.createElement("article");
    card.className = "website-preview-card";

    const image = document.createElement("img");
    image.className = "website-preview-image";
    image.src = site.image.endsWith(".svg")
      ? `assets/website-previews/${site.image}`
      : `assets/optimized/website-previews/${site.image.replace(/\.png$/i, ".webp")}`;
    image.alt = site.imageAlt || `${site.title} homepage preview`;
    image.loading = "lazy";
    image.decoding = "async";

    const details = document.createElement("div");
    details.className = "website-preview-details";

    const title = document.createElement("h3");
    title.className = "website-preview-title";
    title.textContent = site.title;

    const link = document.createElement(site.url ? "a" : "button");
    link.className = "website-preview-link";
    if (site.url) {
      link.href = site.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "View website";
      link.setAttribute("aria-label", `View ${site.title} website in a new tab`);
    } else {
      link.type = "button";
      link.disabled = true;
      link.textContent = "Link unavailable";
      link.setAttribute("aria-label", `No website link provided for ${site.title}`);
    }

    details.append(title, link);
    card.append(image, details);
    websitesGallery.append(card);
  });

  websitesCount.textContent = `${String(websiteProjects.length).padStart(2, "0")} SITE PREVIEWS`;
  openWebsitesButton.setAttribute("aria-expanded", "false");
  openWebsitesButton.addEventListener("click", () => {
    websitesGallery.scrollTop = 0;
    websitesModal.showModal();
    openWebsitesButton.setAttribute("aria-expanded", "true");
  });
  closeWebsitesButton.addEventListener("click", () => websitesModal.close());
  websitesModal.addEventListener("close", () => openWebsitesButton.setAttribute("aria-expanded", "false"));
  websitesModal.addEventListener("click", (event) => {
    if (event.target === websitesModal) websitesModal.close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && websitesModal.open) {
      event.preventDefault();
      websitesModal.close();
    }
  });
}
const videoWorkModal = document.querySelector("#video-work-modal");
const videoWorkGallery = document.querySelector("#video-work-gallery");
const videoWorkCount = document.querySelector("#video-work-modal-count");
const openVideoWorkButton = document.querySelector("[data-open-videos]");
const closeVideoWorkButton = videoWorkModal?.querySelector("[data-close-videos]");
const videoProjects = [
  { title: "AK Interior & Construction Co.", category: "INTERIOR SHOWCASE", file: "ak_interior_and_constructionco_05d1f072241d4c71bd7d74845eb0a06e.mp4" },
  { title: "Crystal Cube Architects", category: "ARCHITECTURE FILM", file: "crystal_cube__architects_edef5f35d52543878ffd99d8f64b31be.mp4" },
  { title: "NCVR Interior", category: "INTERIOR SHOWCASE", file: "ncvr_interior_17dd5030e71d4fd8a8bac349ea477368.mp4" },
  { title: "Studio One by Ask Decor", category: "INTERIOR REEL / 01", file: "studioonebyaskdecor_4afb2b59e444496f8743c9b8ebb7a08c.mp4", fastStartFile: "studioonebyaskdecor_4afb2b59e444496f8743c9b8ebb7a08c.mp4" },
  { title: "Studio One by Ask Decor", category: "INTERIOR REEL / 02", file: "studioonebyaskdecor_4ff70046b5b5463bb3d702c7d857f8f4.mp4", fastStartFile: "studioonebyaskdecor_4ff70046b5b5463bb3d702c7d857f8f4.mp4" },
  { title: "Studio One by Ask Decor", category: "INTERIOR REEL / 03", file: "studioonebyaskdecor_8c12bb9e769d44f882bcf5b990776348.mp4", fastStartFile: "studioonebyaskdecor_8c12bb9e769d44f882bcf5b990776348.mp4" },
  { title: "Studio One by Ask Decor", category: "INTERIOR REEL / 04", file: "studioonebyaskdecor_784b6e2f303b45d9bf7a0433df0757e4.mp4", fastStartFile: "studioonebyaskdecor_784b6e2f303b45d9bf7a0433df0757e4.mp4" },
  { title: "Studio One by Ask Decor", category: "INTERIOR REEL / 05", file: "studioonebyaskdecor_168811c4467640378e9f23417eeb3b9f.mp4" },
  { title: "Studio One by Ask Decor", category: "INTERIOR REEL / 06", file: "studioonebyaskdecor_be4cf1ec0791479a98ba55a1c1b3bd8e.mp4", fastStartFile: "studioonebyaskdecor_be4cf1ec0791479a98ba55a1c1b3bd8e.mp4" },
  { title: "Studio One by Ask Decor", category: "INTERIOR REEL / 07", file: "studioonebyaskdecor_d1a511ada202416997cfccf882adaea9.mp4" }
];

if (videoWorkModal && videoWorkGallery && videoWorkCount && openVideoWorkButton && closeVideoWorkButton) {
  const previewVideos = videoProjects.map((project, index) => {
    const card = document.createElement("article");
    card.className = "video-work-card";
    const media = document.createElement("div");
    media.className = "video-work-media";
    const video = document.createElement("video");
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    video.controls = true;
    video.preload = "none";
    video.dataset.videoSrc = project.fastStartFile
      ? `assets/video-work-optimized/${project.fastStartFile}`
      : `assets/video-work/${project.file}`;
    video.setAttribute("aria-label", `Muted video preview: ${project.title}, ${project.category.toLowerCase()}`);
    const badge = document.createElement("span");
    badge.className = "video-work-badge";
    badge.textContent = "MUTED PREVIEW";

    const details = document.createElement("div");
    details.className = "video-work-details";
    const number = document.createElement("span");
    number.className = "video-work-index";
    number.textContent = `VIDEO / ${String(index + 1).padStart(2, "0")}`;
    const title = document.createElement("h3");
    title.className = "video-work-title";
    title.textContent = project.title;
    const category = document.createElement("p");
    category.className = "video-work-category";
    category.textContent = project.category;
    const status = document.createElement("p");
    status.className = "video-work-status";
    status.textContent = "Muted autoplay when visible";

    video.addEventListener("playing", () => {
      if (videoWorkModal.open && card.classList.contains("is-in-view")) status.textContent = "Playing muted";
    });
    video.addEventListener("error", () => {
      if (videoWorkModal.open && card.classList.contains("is-in-view")) {
        status.textContent = "Preview unavailable — check the video file or try again.";
      }
    });
    media.append(video, badge);
    details.append(number, title, category, status);
    card.append(media, details);
    videoWorkGallery.append(card);
    return { card, video, status };
  });

  let videoPreviewObserver;
  const startVideoPreview = ({ card, video, status }) => {
    card.classList.add("is-in-view");
    if (!video.hasAttribute("src")) {
      video.src = video.dataset.videoSrc;
      video.load();
    }
    status.textContent = "Starting muted preview…";
    const playback = video.play();
    if (playback && typeof playback.then === "function") {
      playback.then(() => {
        if (videoWorkModal.open && card.classList.contains("is-in-view")) status.textContent = "Playing muted";
      }).catch(() => {
        if (videoWorkModal.open && card.classList.contains("is-in-view") && video.paused) {
          status.textContent = "Playback paused — press play to resume muted.";
        }
      });
    }
  };
  const stopVideoPreviews = () => {
    videoPreviewObserver?.disconnect();
    videoPreviewObserver = undefined;
    previewVideos.forEach(({ card, video, status }) => {
      card.classList.remove("is-in-view");
      video.pause();
      video.removeAttribute("src");
      video.load();
      status.textContent = "Muted autoplay when visible";
    });
  };
  const startVisibleVideoPreviews = () => {
    if ("IntersectionObserver" in window) {
      videoPreviewObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const preview = previewVideos.find(({ card }) => card === entry.target);
          if (!preview) return;
          if (entry.isIntersecting) {
            if (!preview.card.classList.contains("is-in-view")) startVideoPreview(preview);
          }
          else {
            preview.card.classList.remove("is-in-view");
            preview.video.pause();
            if (preview.video.hasAttribute("src")) preview.status.textContent = "Paused off-screen · muted";
          }
        });
      }, { root: videoWorkGallery, threshold: 0.25 });
      previewVideos.forEach(({ card }) => videoPreviewObserver.observe(card));
      return;
    }
    previewVideos.forEach(startVideoPreview);
  };

  videoWorkCount.textContent = `${String(videoProjects.length).padStart(2, "0")} VIDEO CUTS`;
  openVideoWorkButton.setAttribute("aria-expanded", "false");
  openVideoWorkButton.addEventListener("click", () => {
    videoWorkGallery.scrollTop = 0;
    videoWorkModal.showModal();
    openVideoWorkButton.setAttribute("aria-expanded", "true");
    startVisibleVideoPreviews();
  });
  closeVideoWorkButton.addEventListener("click", () => videoWorkModal.close());
  videoWorkModal.addEventListener("close", () => {
    openVideoWorkButton.setAttribute("aria-expanded", "false");
    stopVideoPreviews();
  });
  videoWorkModal.addEventListener("click", (event) => {
    if (event.target === videoWorkModal) videoWorkModal.close();
  });
}
const languageList = document.querySelector("#language-list");
if (languageList) languageList.innerHTML = ["English", "Hindi", "Gujarati"].map((language) => `<span>${language}</span>`).join("");
const interestGallery = document.querySelector(".interest-gallery");
if (interestGallery) {
  const interestCards = [...interestGallery.querySelectorAll(".interest-card")];
  const hasHoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  interestCards.forEach((card) => {
    card.addEventListener("focus", () => {
      card.setAttribute("aria-expanded", "true");
      if (card.matches(":focus-visible")) interestGallery.classList.add("has-keyboard-focus");
    });
    card.addEventListener("blur", () => {
      if (!card.classList.contains("is-active")) card.setAttribute("aria-expanded", "false");
      if (!interestCards.some((interestCard) => interestCard.matches(":focus-visible"))) {
        interestGallery.classList.remove("has-keyboard-focus");
      }
    });
  });

  if (hasHoverPointer) {
    let openTimer = null;
    let closeTimer = null;

    const clearInterestTimers = () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(closeTimer);
      openTimer = null;
      closeTimer = null;
    };

    const setPointerActiveCard = (card) => {
      interestGallery.classList.add("is-pointer-active");
      interestCards.forEach((interestCard) => {
        const isActive = interestCard === card;
        interestCard.classList.toggle("is-pointer-active", isActive);
        interestCard.setAttribute("aria-expanded", String(isActive || interestCard.matches(":focus-visible")));
      });
    };

    const clearPointerActiveCard = () => {
      interestGallery.classList.remove("is-pointer-active");
      interestCards.forEach((card) => {
        card.classList.remove("is-pointer-active");
        card.setAttribute("aria-expanded", String(card.matches(":focus-visible")));
      });
    };

    interestCards.forEach((card) => {
      card.addEventListener("pointerenter", () => {
        window.clearTimeout(openTimer);
        window.clearTimeout(closeTimer);

        if (card.classList.contains("is-pointer-active")) return;
        openTimer = window.setTimeout(() => setPointerActiveCard(card), 55);
      });

      card.addEventListener("pointerleave", (event) => {
        const nextCard = event.relatedTarget instanceof Element
          ? event.relatedTarget.closest(".interest-card")
          : null;

        if (nextCard && interestGallery.contains(nextCard)) {
          window.clearTimeout(closeTimer);
          return;
        }

        window.clearTimeout(openTimer);
        window.clearTimeout(closeTimer);
        closeTimer = window.setTimeout(clearPointerActiveCard, 180);
      });
    });

    interestGallery.addEventListener("pointerleave", () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(clearPointerActiveCard, 220);
    });
    interestGallery.addEventListener("pointerenter", () => clearInterestTimers());
  } else {
    const clearActiveInterest = () => {
      interestGallery.classList.remove("has-active");
      interestCards.forEach((card) => {
        card.classList.remove("is-active");
        card.setAttribute("aria-expanded", "false");
      });
    };

    interestCards.forEach((card) => {
      card.addEventListener("click", () => {
        const shouldExpand = !card.classList.contains("is-active");
        clearActiveInterest();
        if (shouldExpand) {
          interestGallery.classList.add("has-active");
          card.classList.add("is-active");
          card.setAttribute("aria-expanded", "true");
        }
      });
    });

    document.addEventListener("click", (event) => {
      if (!interestGallery.contains(event.target)) clearActiveInterest();
    });
  }
}
const experienceSteps = [...document.querySelectorAll(".experience-step")];
const experienceSection = document.querySelector("#journey");
const journeyPortalSkillCardsStartProgress = .38;
const positionExperienceCards = () => {
  experienceSteps.forEach((step) => {
    const item = step.querySelector(".experience-item");
    if (!item) return;
    const stickyTop = Math.max(0, (window.innerHeight - item.offsetHeight) / 2);
    item.style.setProperty("--experience-sticky-top", `${stickyTop}px`);
  });

  const finalStep = experienceSteps[experienceSteps.length - 1];
  const finalCard = finalStep?.querySelector(".experience-item");
  const skillsAnchor = finalStep?.querySelector(".skills-portal-anchor");
  if (!finalStep || !finalCard || !skillsAnchor) return;
  const stickyTop = Number.parseFloat(finalCard.style.getPropertyValue("--experience-sticky-top"));
  const stepTop = finalStep.getBoundingClientRect().top + window.scrollY;
  const stageHeight = document.querySelector(".journey-portal-stage")?.clientHeight || window.innerHeight;
  const startScroll = stepTop - stickyTop + stageHeight * .08;
  const endScroll = stepTop + finalStep.offsetHeight - finalCard.offsetHeight - stickyTop;
  skillsAnchor.style.top = `${startScroll + (endScroll - startScroll) * journeyPortalSkillCardsStartProgress - stepTop}px`;
};
const updateExperienceStack = () => {
  const viewportHeight = window.innerHeight;
  const compactLayout = window.innerWidth <= 650;
  const sectionBounds = experienceSection?.getBoundingClientRect();
  if (!sectionBounds || sectionBounds.top >= viewportHeight || sectionBounds.bottom <= 0) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cards = experienceSteps.map((step) => {
    const item = step.querySelector(".experience-item");
    if (!item) return null;
    const stickyTop = Number.parseFloat(item.style.getPropertyValue("--experience-sticky-top"));
    const top = step.getBoundingClientRect().top;
    const resolvedStickyTop = Number.isFinite(stickyTop) ? stickyTop : viewportHeight / 2;
    const entryDistance = Math.max(1, viewportHeight - resolvedStickyTop);
    const entryProgress = Math.min(1, Math.max(0, (viewportHeight - top) / entryDistance));
    return { item, entryProgress };
  });
  let stackDepth = 0;
  for (let index = cards.length - 1; index >= 0; index -= 1) {
    const card = cards[index];
    if (!card) continue;
    const scale = reduceMotion || compactLayout ? 1 : 1.18 - card.entryProgress * 0.18 + stackDepth * 0.012;
    const offsetY = reduceMotion || compactLayout ? 0 : (1 - card.entryProgress) * 30 + stackDepth * 7;
    card.item.style.setProperty("--experience-scale", scale.toFixed(3));
    card.item.style.setProperty("--experience-offset-y", `${offsetY.toFixed(1)}px`);
    stackDepth += reduceMotion ? 0 : card.entryProgress;
  }
};
positionExperienceCards();
updateExperienceStack();
window.addEventListener("resize", () => {
  positionExperienceCards();
  updateExperienceStack();
}, { passive: true });
document.fonts.ready.then(() => {
  positionExperienceCards();
  updateExperienceStack();
});
renderEducation();

const skillsTrack = document.querySelector("#skills-list");
const skillsCards = [...(skillsTrack?.querySelectorAll(".skill-group") ?? [])];

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const headerContact = document.querySelector(".header-contact");
const headerActions = document.querySelector(".header-actions");
const headerResumePreview = headerActions?.querySelector(".header-resume-preview");
const headerContactToggle = headerContact?.querySelector(".header-cta");
const headerSupportsHover = window.matchMedia("(hover: hover) and (pointer: fine)");
const mobileHeaderQuery = window.matchMedia("(max-width: 1100px)");
const setHeaderContactOpen = (open) => {
  if (!headerContact || !headerContactToggle) return;
  headerContact.classList.toggle("is-open", open);
  headerContactToggle.setAttribute("aria-expanded", String(open));
  if (!open && document.activeElement === headerContactToggle && !headerContactToggle.matches(":focus-visible")) {
    headerContactToggle.blur();
  }
};

const positionHeaderActions = () => {
  const destination = mobileHeaderQuery.matches ? primaryNav : headerActions;
  if (!destination) return;
  if (headerResumePreview && headerResumePreview.parentElement !== destination) {
    if (destination === headerActions && menuToggle?.parentElement === destination) {
      destination.insertBefore(headerResumePreview, menuToggle);
    } else {
      destination.append(headerResumePreview);
    }
  }
  if (headerContact && headerContact.parentElement !== destination) {
    if (destination === headerActions && menuToggle?.parentElement === destination) {
      destination.insertBefore(headerContact, menuToggle);
    } else {
      destination.append(headerContact);
    }
  }
  setHeaderContactOpen(false);
};

positionHeaderActions();
mobileHeaderQuery.addEventListener("change", positionHeaderActions);

headerContact?.addEventListener("pointerenter", () => {
  if (headerSupportsHover.matches) setHeaderContactOpen(true);
});
headerContact?.addEventListener("pointerleave", () => {
  if (headerSupportsHover.matches && !headerContactToggle?.matches(":focus-visible")) {
    setHeaderContactOpen(false);
    if (document.activeElement === headerContactToggle) headerContactToggle.blur();
  }
});
headerContact?.addEventListener("focusin", (event) => {
  if (event.target !== headerContactToggle) setHeaderContactOpen(true);
});
headerContact?.addEventListener("focusout", (event) => {
  if (!headerContact.contains(event.relatedTarget)) setHeaderContactOpen(false);
});
headerContactToggle?.addEventListener("click", (event) => {
  const isExpanded = headerContactToggle.getAttribute("aria-expanded") === "true";
  if (headerSupportsHover.matches && event.detail > 0) {
    setHeaderContactOpen(true);
  } else {
    setHeaderContactOpen(!isExpanded);
  }
});
headerContact?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    setHeaderContactOpen(false);
    if (mobileHeaderQuery.matches) {
      menuToggle?.setAttribute("aria-expanded", "false");
      primaryNav?.classList.remove("is-open");
    }
  });
});
document.addEventListener("pointerdown", (event) => {
  if (headerContact && !headerContact.contains(event.target)) setHeaderContactOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && headerContact?.classList.contains("is-open")) {
    setHeaderContactOpen(false);
    headerContactToggle?.focus();
  }
});

menuToggle?.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  setHeaderContactOpen(false);
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  primaryNav?.classList.toggle("is-open", !isExpanded);
});

primaryNav?.querySelectorAll(":scope > a").forEach((link) => {
  link.addEventListener("click", () => {
    setHeaderContactOpen(false);
    menuToggle?.setAttribute("aria-expanded", "false");
    primaryNav.classList.remove("is-open");
  });
});

const experienceCounter = document.querySelector(".experience-counter-grid");

if (experienceCounter) {
  const start = new Date(experienceCounter.dataset.experienceStart);
  const unitElements = {
    years: experienceCounter.querySelector('[data-experience-unit="years"]'),
    months: experienceCounter.querySelector('[data-experience-unit="months"]'),
    days: experienceCounter.querySelector('[data-experience-unit="days"]'),
    hours: experienceCounter.querySelector('[data-experience-unit="hours"]'),
    minutes: experienceCounter.querySelector('[data-experience-unit="minutes"]'),
    seconds: experienceCounter.querySelector('[data-experience-unit="seconds"]')
  };

  const getCalendarElapsed = (from, to) => {
    const startTime = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate(), from.getHours(), from.getMinutes(), from.getSeconds());
    const nowTime = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate(), to.getHours(), to.getMinutes(), to.getSeconds());

    if (nowTime < startTime) {
      return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    let years = to.getFullYear() - from.getFullYear();
    let yearCursor = new Date(startTime);
    yearCursor = new Date(Date.UTC(yearCursor.getUTCFullYear() + years, yearCursor.getUTCMonth(), yearCursor.getUTCDate(), yearCursor.getUTCHours(), yearCursor.getUTCMinutes(), yearCursor.getUTCSeconds()));
    if (yearCursor.getTime() > nowTime) {
      years -= 1;
      yearCursor = new Date(Date.UTC(from.getFullYear() + years, from.getMonth(), from.getDate(), from.getHours(), from.getMinutes(), from.getSeconds()));
    }

    let months = (to.getFullYear() - yearCursor.getUTCFullYear()) * 12 + to.getMonth() - yearCursor.getUTCMonth();
    let monthCursor = new Date(Date.UTC(yearCursor.getUTCFullYear(), yearCursor.getUTCMonth() + months, yearCursor.getUTCDate(), yearCursor.getUTCHours(), yearCursor.getUTCMinutes(), yearCursor.getUTCSeconds()));
    if (monthCursor.getTime() > nowTime) {
      months -= 1;
      monthCursor = new Date(Date.UTC(yearCursor.getUTCFullYear(), yearCursor.getUTCMonth() + months, yearCursor.getUTCDate(), yearCursor.getUTCHours(), yearCursor.getUTCMinutes(), yearCursor.getUTCSeconds()));
    }

    let remaining = nowTime - monthCursor.getTime();
    const dayLength = 24 * 60 * 60 * 1000;
    const days = Math.floor(remaining / dayLength);
    remaining %= dayLength;
    const hours = Math.floor(remaining / (60 * 60 * 1000));
    remaining %= 60 * 60 * 1000;
    const minutes = Math.floor(remaining / (60 * 1000));
    remaining %= 60 * 1000;
    const seconds = Math.floor(remaining / 1000);

    return { years, months, days, hours, minutes, seconds };
  };

  const updateExperienceCounter = () => {
    const elapsed = getCalendarElapsed(start, new Date());
    const values = {
      years: String(elapsed.years).padStart(1, "0"),
      months: String(elapsed.months).padStart(1, "0"),
      days: String(elapsed.days).padStart(1, "0"),
      hours: String(elapsed.hours).padStart(2, "0"),
      minutes: String(elapsed.minutes).padStart(2, "0"),
      seconds: String(elapsed.seconds).padStart(2, "0")
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    Object.entries(values).forEach(([unit, value]) => {
      const element = unitElements[unit];
      if (!element) return;
      const currentValue = element.dataset.currentValue || element.textContent;
      if (currentValue === value) return;
      if (reduceMotion) {
        element.textContent = value;
        element.dataset.currentValue = value;
        return;
      }

      const oldValue = currentValue;
      element.classList.remove("is-counter-changing");
      void element.offsetWidth;
      element.classList.add("is-counter-changing");
      element.innerHTML = `<span class="experience-old">${oldValue}</span><span class="experience-new">${value}</span>`;
      element.dataset.currentValue = value;
      window.setTimeout(() => {
        element.textContent = value;
        element.classList.remove("is-counter-changing");
      }, 360);
    });
  };

  updateExperienceCounter();
  window.setInterval(updateExperienceCounter, 1000);
}

const proofStrip = document.querySelector(".proof-strip");
const proofCounters = [...(proofStrip?.querySelectorAll("[data-count]") || [])];
const formatProofCount = (counter, value) =>
  String(value).padStart(Number(counter.dataset.countDigits) || 1, "0");

if (proofCounters.length) {
  const finishProofCounts = () => {
    proofCounters.forEach((counter) => {
      counter.textContent = formatProofCount(counter, Number(counter.dataset.count));
    });
  };

  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finishProofCounts();
  } else {
    const proofCountObserver = new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const startTime = performance.now();
      const duration = 1200;
      const updateProofCounts = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        proofCounters.forEach((counter) => {
          const target = Number(counter.dataset.count);
          counter.textContent = formatProofCount(counter, Math.round(target * easedProgress));
        });
        if (progress < 1) requestAnimationFrame(updateProofCounts);
      };
      requestAnimationFrame(updateProofCounts);
    }, { threshold: 0.3 });
    proofCountObserver.observe(proofStrip);
  }
}

const titleRevealHeadings = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ? []
  : [...document.querySelectorAll("[data-title-reveal]")];

titleRevealHeadings.forEach((heading) => {
  const accessibleName = heading.innerText.replace(/\s+/g, " ").trim();
  const textWalker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let letterIndex = 0;
  while (textWalker.nextNode()) textNodes.push(textWalker.currentNode);

  textNodes.forEach((textNode) => {
    const fragment = document.createDocumentFragment();
    const tokens = (textNode.nodeValue ?? "").match(/\s+|[^\s]+/gu) ?? [];
    tokens.forEach((token) => {
      if (/^\s+$/u.test(token)) {
        fragment.append(document.createTextNode(token));
        return;
      }

      const word = document.createElement("span");
      word.className = "title-word";
      Array.from(token).forEach((character) => {
        const letter = document.createElement("span");
        letter.className = "title-letter";
        letter.setAttribute("aria-hidden", "true");
        letter.style.setProperty("--title-letter-delay", `${letterIndex * 0.04}s`);
        letter.textContent = character;
        word.append(letter);
        letterIndex += 1;
      });
      fragment.append(word);
    });
    textNode.replaceWith(fragment);
  });

  heading.setAttribute("aria-label", accessibleName);
  heading.classList.add("title-reveal-ready");
});

const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 })
  : null;

const revealTargets = [
 ...document.querySelectorAll("[data-reveal]"),
 ...titleRevealHeadings.filter((heading) => heading.id !== "projects-title" && !heading.closest(".process-screen-intro"))
];
revealTargets.forEach((element) => {
  if (revealObserver) revealObserver.observe(element);
  else element.classList.add("is-visible");
});

const progressFill = document.querySelector("#scroll-progress-fill");
const siteHeader = document.querySelector(".site-header");
const backToTopControl = document.querySelector(".back-to-top-control");
backToTopControl?.addEventListener("click", (event) => {
  event.preventDefault();
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  window.scrollTo({ top: 0, behavior });
});
const headerLightSurfaceStart = document.querySelector("#projects");
const headerJourneySurface = document.querySelector("#journey");
const workflowSection = document.querySelector("#process");
const workflowScene = workflowSection?.querySelector(".process-scene");
const workflowArt = workflowSection?.querySelector(".process-art");
const workflowTornEdge = workflowScene?.querySelector(".process-torn-edge");
const workflowIntroPanel = document.querySelector(".education-intro-panel");
const workflowPhoto = workflowSection?.querySelector(".process-photo");
const workflowScreen = workflowSection?.querySelector(".process-screen-panel");
const workflowScreenLayer = workflowSection?.querySelector(".process-screen-layer");
const workflowScreenCover = workflowSection?.querySelector(".process-screen-cover");
const workflowIntro = workflowSection?.querySelector(".process-screen-intro");
const workflowIntroTitle = workflowIntro?.querySelector("h2.title-reveal-ready");
const workflowSteps = [...(workflowSection?.querySelectorAll(".process-screen-step") ?? [])];
const workflowReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const workflowScreenBounds = { left: 372, top: 150, width: 622, height: 315 };
const clampProgress = (value) => Math.max(0, Math.min(1, value));
const easeProgress = (value) => value * value * (3 - 2 * value);
const positionWorkflowTornEdge = () => {
  if (!workflowScene || !workflowArt || !workflowTornEdge || !workflowIntroPanel) return;
  const stageWidth = workflowScene.clientWidth;
  if (!stageWidth) return;
  const edgeWidth = workflowTornEdge.getBoundingClientRect().width;
  const imageRight = workflowArt.getBoundingClientRect().right;
  const panelLeft = workflowIntroPanel.getBoundingClientRect().left;
  const visibleImageRight = Math.min(
    imageRight,
    panelLeft,
  );
  const edgeUnderlap = edgeWidth * 0.25;
  workflowTornEdge.style.transform = `translate3d(${visibleImageRight - edgeWidth + edgeUnderlap}px,0,0)`;
};
const welcomeSequence = document.querySelector(".welcome-sequence");
const welcomeStage = welcomeSequence?.querySelector(".welcome-stage");
const welcomeImage = welcomeSequence?.querySelector(".welcome-image");
const welcomeShade = welcomeSequence?.querySelector(".welcome-shade");
const welcomeLiveHero = welcomeSequence?.querySelector(".welcome-live-hero");
const welcomeCopy = welcomeSequence?.querySelector(".welcome-copy");
const sourceHero = document.querySelector("#home");
const welcomeMonitorBounds = { left: 0.339, top: 0.401, width: 0.322, height: 0.239 };
let welcomeHandoffCompleted = false;
const completeWelcomeHandoff = () => {
  if (welcomeHandoffCompleted) return;
  welcomeHandoffCompleted = true;
  document.dispatchEvent(new Event("portfolio:welcome-complete"));
};
if (welcomeSequenceEnabled && !welcomeReducedMotion && sourceHero && welcomeLiveHero) {
  const heroClone = sourceHero.cloneNode(true);
  heroClone.removeAttribute("id");
  heroClone.removeAttribute("aria-labelledby");
  heroClone.setAttribute("aria-hidden", "true");
  heroClone.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
  heroClone.querySelectorAll("[data-reveal]").forEach((element) => {
    element.classList.add("is-visible");
    element.removeAttribute("data-reveal");
  });
  heroClone.querySelectorAll("a, button").forEach((element) => element.setAttribute("tabindex", "-1"));
  welcomeLiveHero.append(heroClone);
} else {
  welcomeLiveHero?.remove();
}
const updateWelcomeSequence = () => {
  if (!welcomeSequenceEnabled || welcomeReducedMotion || !welcomeSequence || !welcomeStage || !welcomeImage?.naturalWidth || !welcomeLiveHero) return;
  const stageWidth = welcomeStage.clientWidth;
  const stageHeight = welcomeStage.clientHeight;
  if (!stageWidth || !stageHeight) return;
  const sectionBounds = welcomeSequence.getBoundingClientRect();
  if (sectionBounds.top >= stageHeight) return;
  if (sectionBounds.bottom <= 0) {
    welcomeStage.style.visibility = "hidden";
    document.body.classList.remove("welcome-active");
    completeWelcomeHandoff();
    return;
  }

  const scrollDistance = Math.max(welcomeSequence.offsetHeight - stageHeight, 1);
  const progress = clampProgress(-sectionBounds.top / scrollDistance);
  const easedProgress = easeProgress(progress);
  const imageScale = Math.max(stageWidth / welcomeImage.naturalWidth, stageHeight / welcomeImage.naturalHeight);
  const imageOffsetX = (stageWidth - welcomeImage.naturalWidth * imageScale) / 2;
  const imageOffsetY = (stageHeight - welcomeImage.naturalHeight * imageScale) / 2;
  const monitorLeft = imageOffsetX + welcomeMonitorBounds.left * welcomeImage.naturalWidth * imageScale;
  const monitorTop = imageOffsetY + welcomeMonitorBounds.top * welcomeImage.naturalHeight * imageScale;
  const monitorWidth = welcomeMonitorBounds.width * welcomeImage.naturalWidth * imageScale;
  const monitorHeight = welcomeMonitorBounds.height * welcomeImage.naturalHeight * imageScale;
  const targetScale = Math.max(stageWidth / monitorWidth, stageHeight / monitorHeight);
  const scale = 1 + (targetScale - 1) * easedProgress;
  const monitorCenterX = monitorLeft + monitorWidth / 2;
  const monitorCenterY = monitorTop + monitorHeight / 2;
  const focusX = stageWidth / 2 + (monitorCenterX - stageWidth / 2) * (1 - easedProgress);
  const focusY = stageHeight / 2 + (monitorCenterY - stageHeight / 2) * (1 - easedProgress);
  const translateX = focusX - monitorCenterX * scale;
  const translateY = focusY - monitorCenterY * scale;
  const projectedMonitorLeft = translateX + monitorLeft * scale;
  const projectedMonitorTop = translateY + monitorTop * scale;
  const projectedMonitorWidth = monitorWidth * scale;
  const projectedMonitorHeight = monitorHeight * scale;
  const liveHeroMorph = easeProgress(clampProgress((progress - 0.82) / 0.18));
  const liveHeroX = projectedMonitorLeft * (1 - liveHeroMorph);
  const liveHeroY = projectedMonitorTop * (1 - liveHeroMorph);
  const liveHeroWidth = projectedMonitorWidth + (stageWidth - projectedMonitorWidth) * liveHeroMorph;
  const liveHeroHeight = projectedMonitorHeight + (stageHeight - projectedMonitorHeight) * liveHeroMorph;
  const liveHeroScaleX = liveHeroWidth / stageWidth;
  const liveHeroScaleY = liveHeroHeight / stageHeight;
  const handoffProgress = easeProgress(clampProgress((progress - 0.9) / 0.1));
  const introImageOpacity = 1 - handoffProgress;

  welcomeImage.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
  welcomeImage.style.opacity = `${introImageOpacity}`;
  if (welcomeShade) welcomeShade.style.opacity = `${introImageOpacity}`;
  welcomeLiveHero.style.transform = `translate3d(${liveHeroX}px, ${liveHeroY}px, 0) scale(${liveHeroScaleX}, ${liveHeroScaleY})`;
  if (welcomeCopy) {
    welcomeCopy.style.opacity = `${1 - clampProgress(progress / 0.2)}`;
    welcomeCopy.style.transform = `translate3d(0, ${-18 * easedProgress}px, 0)`;
  }
  welcomeStage.style.visibility = progress < 1 ? "visible" : "hidden";
  document.body.classList.toggle("welcome-active", progress < 1);
  if (progress >= 1) completeWelcomeHandoff();
};
if (welcomeImage) {
  if (welcomeImage.complete && welcomeImage.naturalWidth) updateWelcomeSequence();
  else {
    welcomeImage.addEventListener("load", updateWelcomeSequence, { once: true });
    welcomeImage.addEventListener("error", () => console.error(`The welcome image failed to load: ${welcomeImage.currentSrc || welcomeImage.src}`), { once: true });
  }
}
window.addEventListener("resize", updateWelcomeSequence, { passive: true });
let workflowPhaseDistance = 0;
let educationScrollDistance = 0;
let educationPanelCount = 0;
const educationEntryRatio = 0.58;
const educationIntroHoldRatio = 0.08;
const educationStepRatio = 0.38;
const educationTransitionRatio = 0.38;
const updateWorkflowScene = () => {
  if (!workflowSection?.classList.contains("process-scroll-ready") || !workflowScene || !workflowArt || !workflowTornEdge || !workflowPhoto?.naturalWidth || !workflowScreen || !workflowScreenLayer || !workflowScreenCover || !workflowIntro) return;
  const stageWidth = workflowScene.clientWidth;
  const stageHeight = workflowScene.clientHeight;
  if (!stageWidth || !stageHeight) return;
  const sectionBounds = workflowSection.getBoundingClientRect();
  if (sectionBounds.top >= stageHeight) {
    workflowIntro.classList.remove("is-active");
    workflowIntroTitle?.classList.remove("is-visible");
    return;
  }
  if (sectionBounds.bottom <= 0) return;
  const imageScale = Math.max(stageWidth / workflowPhoto.naturalWidth, stageHeight / workflowPhoto.naturalHeight);
  const imageOffsetX = (stageWidth - workflowPhoto.naturalWidth * imageScale) / 2;
  const imageOffsetY = (stageHeight - workflowPhoto.naturalHeight * imageScale) / 2;
  const screenLeft = imageOffsetX + workflowScreenBounds.left * imageScale;
  const screenTop = imageOffsetY + workflowScreenBounds.top * imageScale;
  const screenWidth = workflowScreenBounds.width * imageScale;
  const screenHeight = workflowScreenBounds.height * imageScale;
  const zoomScale = Math.max(stageWidth / screenWidth, stageHeight / screenHeight);
  const sceneDistance = Math.max(0, -sectionBounds.top);
  const progress = workflowPhaseDistance
    ? clampProgress(sceneDistance / workflowPhaseDistance)
    : 0;
  const educationProgress = educationScrollDistance
    ? clampProgress((sceneDistance - workflowPhaseDistance) / educationScrollDistance)
    : 0;
  workflowScene.classList.toggle("is-education-active", educationProgress > 0.001);
  const imageSlide = stageWidth * clampProgress(educationProgress * educationScrollDistance / (stageWidth * educationEntryRatio));
  const zoomOutProgress = easeProgress(clampProgress((progress - 0.72) / 0.18));
  const scale = zoomScale + (1 - zoomScale) * zoomOutProgress;
  const focusedTranslateX = stageWidth / 2 - (screenLeft + screenWidth / 2) * zoomScale;
  const focusedTranslateY = stageHeight / 2 - (screenTop + screenHeight / 2) * zoomScale;
  const translateX = focusedTranslateX * (1 - zoomOutProgress) - imageSlide;
  const translateY = focusedTranslateY * (1 - zoomOutProgress);
  const transform = `matrix(${scale}, 0, 0, ${scale}, ${translateX}, ${translateY})`;

  workflowArt.style.transform = transform;
  workflowScreenLayer.style.transform = transform;
  workflowScreen.style.left = `${screenLeft}px`;
  workflowScreen.style.top = `${screenTop}px`;
  workflowScreen.style.width = `${screenWidth}px`;
  workflowScreen.style.height = `${screenHeight}px`;
  const compactTextScale = stageWidth <= 650 ? 1.18 : 1;
  workflowScreen.style.setProperty("--process-title-size", `${Math.min(72, stageWidth * 0.085) * compactTextScale / scale}px`);
  workflowScreen.style.setProperty("--process-index-size", `${Math.min(14, stageWidth * 0.032) * (stageWidth <= 650 ? 1.2 : 1) / scale}px`);
  workflowScreen.style.setProperty("--process-body-size", `${Math.min(18, stageWidth * 0.042) * (stageWidth <= 650 ? 1.08 : 1) / scale}px`);
  workflowScreen.style.setProperty("--process-copy-width", `${stageWidth * 0.88 / scale}px`);
  workflowScreenCover.style.opacity = `${1 - zoomOutProgress}`;

  const introActive = progress < 0.12;
  const stepProgress = clampProgress((progress - 0.12) / 0.68);
  const activeStep = Math.min(workflowSteps.length - 1, Math.floor(easeProgress(stepProgress) * workflowSteps.length));
  const introWasActive = workflowIntro.classList.contains("is-active");
  workflowIntro.classList.toggle("is-active", introActive);
  if (introActive && workflowIntroTitle && (!introWasActive || !workflowIntroTitle.classList.contains("is-visible"))) {
    workflowIntroTitle.classList.remove("is-visible");
    window.requestAnimationFrame(() => {
      if (workflowIntro.classList.contains("is-active")) workflowIntroTitle.classList.add("is-visible");
    });
  }
  workflowSteps.forEach((step, index) => step.classList.toggle("is-active", !introActive && index === activeStep));
};
const setupWorkflowScene = () => {
  if (!workflowSection || !workflowPhoto?.naturalWidth || !workflowIntro || !workflowSteps.length || workflowReducedMotion) return;
  workflowSection.classList.add("process-scroll-ready");
  updateWorkflowScene();
};
if (workflowPhoto) {
  if (workflowPhoto.complete && workflowPhoto.naturalWidth) setupWorkflowScene();
  else {
    workflowPhoto.addEventListener("load", setupWorkflowScene, { once: true });
    workflowPhoto.addEventListener("error", () => console.error("The process desk image failed to load; the text workflow remains visible."), { once: true });
  }
}
window.addEventListener("resize", updateWorkflowScene, { passive: true });

const educationSection = document.querySelector("#education");
const educationStage = educationSection?.querySelector(".education-stage");
const educationTrack = educationSection?.querySelector("#education-track");
const educationStages = educationSection?.querySelector("#education-stages");
const educationJourney = educationSection?.querySelector(".education-journey");
const educationWalker = educationSection?.querySelector(".education-walker");
const educationWalkerImage = educationWalker?.querySelector("img");
const educationPanels = [...(educationTrack?.children ?? [])].flatMap((panel) =>
  panel === educationStages ? [...panel.children] : [panel]);
const educationReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const updateEducationJourney = () => {
  if (!educationSection?.classList.contains("education-scroll-ready") || !workflowSection || !educationStage || !educationTrack || !educationWalker || !educationPanels.length) return;
  const sectionBounds = workflowSection.getBoundingClientRect();
  if (sectionBounds.top >= window.innerHeight || sectionBounds.bottom <= 0) return;
  const stageWidth = educationStage.clientWidth;
  const stageHeight = educationStage.clientHeight;
  if (!stageWidth || !stageHeight || !educationScrollDistance) return;

  const sceneDistance = Math.max(0, -sectionBounds.top);
  const progress = clampProgress((sceneDistance - workflowPhaseDistance) / educationScrollDistance);
  const educationDistance = progress * educationScrollDistance;
  const entryDistance = stageWidth * educationEntryRatio;
  const introHoldDistance = stageWidth * educationIntroHoldRatio;
  const transitionDistance = stageWidth * educationTransitionRatio;
  const stageDistance = stageWidth * educationStepRatio;
  let trackPosition = -1 + easeProgress(clampProgress(educationDistance / entryDistance));
  if (educationDistance >= entryDistance) {
    trackPosition = 0;
    const stageProgress = educationDistance - entryDistance - introHoldDistance;
    if (stageProgress > 0) {
      const stepIndex = Math.min(educationPanelCount - 2, Math.floor(stageProgress / stageDistance));
      const stepProgress = stageProgress - stepIndex * stageDistance;
      const stepTransitionProgress = clampProgress(stepProgress / transitionDistance);
      trackPosition = stepIndex + easeProgress(stepTransitionProgress);
    }
  }
  educationTrack.style.transform = `translate3d(${-stageWidth * trackPosition}px, 0, 0)`;
  educationPanels.forEach((panel, index) => {
    panel.classList.toggle("is-active", index === Math.max(0, Math.min(educationPanels.length - 1, Math.round(trackPosition))));
  });
  if (progress > 0.001) positionWorkflowTornEdge();

  const growthProgress = clampProgress(trackPosition / (educationPanelCount - 1));
  const walkerProgress = growthProgress;
  const compactLayout = stageWidth < 650;
  const targetHeight = stageHeight * (compactLayout ? 0.35 + growthProgress * 0.37 : 0.48 + growthProgress * 0.4);
  const walkerWidth = Math.min(targetHeight * 0.42, stageWidth * (compactLayout ? 0.78 : 0.84));
  const walkerHeight = walkerWidth / 0.42;
  const centerX = stageWidth * (compactLayout ? 0.38 + walkerProgress * 0.28 : 0.55 + walkerProgress * 0.3);
  const viewportWidth = window.innerWidth;
  const pageGutter = viewportWidth <= 650
    ? viewportWidth * 0.05
    : viewportWidth <= 900
      ? viewportWidth * 0.04
      : Math.max(viewportWidth * 0.055, (viewportWidth - 1240) / 2);
  const visibleWalkerWidth = walkerHeight * educationWalkerImage.naturalWidth / educationWalkerImage.naturalHeight;
  const finalCenterX = stageWidth * (compactLayout ? 0.66 : 0.85);
  const alignedCenterX = centerX + (stageWidth - pageGutter - visibleWalkerWidth / 2 - finalCenterX) * walkerProgress;
  const walkerLeft = Math.max(0, Math.min(stageWidth - walkerWidth, alignedCenterX - walkerWidth / 2));
  educationWalker.style.width = `${walkerWidth}px`;
  educationWalker.style.height = `${walkerHeight}px`;
  educationWalker.style.left = `${walkerLeft}px`;
  educationWalker.style.bottom = `${Math.max(0, Math.sin(trackPosition * Math.PI * 4) * stageHeight * 0.008)}px`;
  educationWalker.style.opacity = `${clampProgress((educationDistance - entryDistance) / (stageWidth * 0.08))}`;
};

const measureEducationJourney = () => {
  if (!educationSection || !educationJourney || !workflowSection || !workflowScene || !educationStage || !educationTrack || !educationStages || educationPanels.length < 2 || educationReducedMotion) return;
  const stageWidth = educationStage.clientWidth;
  const stageHeight = educationStage.clientHeight;
  if (!stageWidth || !stageHeight) return;

  educationPanelCount = educationPanels.length;
  educationPanels.forEach((panel) => {
    panel.style.flexBasis = `${stageWidth}px`;
    panel.style.width = `${stageWidth}px`;
  });
  educationStages.style.width = `${stageWidth * (educationPanelCount - 1)}px`;
  educationStages.style.flexBasis = educationStages.style.width;
  educationScrollDistance = stageWidth * (educationEntryRatio + educationIntroHoldRatio + (educationPanelCount - 1) * educationStepRatio);
  workflowPhaseDistance = stageHeight * 3.6;
  educationTrack.style.width = `${stageWidth * educationPanelCount}px`;
  workflowSection.style.height = `${stageHeight + workflowPhaseDistance + educationScrollDistance}px`;
  updateWorkflowScene();
  updateEducationJourney();
};

const setupEducationJourney = () => {
  if (!workflowPhoto?.naturalWidth || !educationWalkerImage?.naturalWidth || !workflowSection || !workflowScene || !educationSection || !educationJourney || educationReducedMotion) return;
  if (!workflowSection?.classList.contains("process-scroll-ready")) setupWorkflowScene();
  if (!workflowSection.classList.contains("process-scroll-ready")) return;
  educationSection.classList.add("education-scroll-ready");
  educationSection.style.height = "0px";
  if (educationJourney.parentElement !== workflowScene) workflowScene.append(educationJourney);
  measureEducationJourney();
};

if (workflowPhoto && educationWalkerImage && !educationReducedMotion) {
  const waitForEducationImages = () => {
    if (workflowPhoto.naturalWidth && educationWalkerImage.naturalWidth) setupEducationJourney();
  };
  [workflowPhoto, educationWalkerImage].forEach((image) => {
    if (!image.complete) image.addEventListener("load", waitForEducationImages, { once: true });
  });
  educationWalkerImage.addEventListener("error", () => console.error(`The education walker failed to load: ${educationWalkerImage.currentSrc || educationWalkerImage.src}`), { once: true });
  waitForEducationImages();
}
window.addEventListener("resize", measureEducationJourney, { passive: true });

const desktopExit = document.querySelector(".desktop-exit");
const desktopExitStage = desktopExit?.querySelector(".desktop-exit-stage");
const desktopExitImage = desktopExit?.querySelector(".desktop-exit-image");
const desktopExitScreenPreview = desktopExitStage?.querySelector(".desktop-exit-screen-preview");
const desktopExitLive = desktopExit?.querySelector(".desktop-exit-live");
const desktopExitContact = desktopExitLive?.querySelector(".desktop-exit-contact");
const desktopExitThanks = desktopExitStage?.querySelector(".desktop-exit-thanks");
const desktopExitScreenBounds = { left: 0.338, top: 0.401, width: 0.324, height: 0.242 };
const desktopExitReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktopExitStatic = window.matchMedia("(max-width: 1200px)");

const updateDesktopExit = () => {
  if (!desktopExit || !desktopExitStage || !desktopExitImage?.naturalWidth || !desktopExitLive || !desktopExitContact) return;
  const stageWidth = desktopExitStage.clientWidth;
  const stageHeight = desktopExitStage.clientHeight;
  if (!stageWidth || !stageHeight) return;
  const sectionBounds = desktopExit.getBoundingClientRect();
  if (sectionBounds.top >= stageHeight || sectionBounds.bottom <= 0) return;

  const isStatic = desktopExitReducedMotion || desktopExitStatic.matches;
  if (isStatic) {
    desktopExitImage.style.removeProperty("width");
    desktopExitImage.style.removeProperty("height");
    desktopExitImage.style.removeProperty("transform");
    desktopExitLive.style.removeProperty("transform");
    desktopExitContact.style.removeProperty("transform");
    if (desktopExitScreenPreview && desktopExitStatic.matches) {
      const imageBounds = desktopExitImage.getBoundingClientRect();
      const stageBounds = desktopExitStage.getBoundingClientRect();
      desktopExitScreenPreview.style.left = `${imageBounds.left - stageBounds.left + imageBounds.width * desktopExitScreenBounds.left}px`;
      desktopExitScreenPreview.style.top = `${imageBounds.top - stageBounds.top + imageBounds.height * desktopExitScreenBounds.top}px`;
      desktopExitScreenPreview.style.width = `${imageBounds.width * desktopExitScreenBounds.width}px`;
      desktopExitScreenPreview.style.height = `${imageBounds.height * desktopExitScreenBounds.height}px`;
    }
    if (desktopExitThanks) {
      const titleTop = desktopExitThanks.getBoundingClientRect().top;
      const titleIsVisible = desktopExitThanks.classList.contains("is-visible");
      if (titleTop <= window.innerHeight * 0.96) desktopExitThanks.classList.add("is-visible");
      else if (titleIsVisible && titleTop > window.innerHeight * 1.06) desktopExitThanks.classList.remove("is-visible");
    }
    return;
  }

  const imageFit = Math.max(stageWidth / desktopExitImage.naturalWidth, stageHeight / desktopExitImage.naturalHeight);
  const imageWidth = desktopExitImage.naturalWidth * imageFit;
  const imageHeight = desktopExitImage.naturalHeight * imageFit;
  const imageOffsetX = (stageWidth - imageWidth) / 2;
  const imageOffsetY = (stageHeight - imageHeight) / 2;
  const screenLeftInImage = desktopExitScreenBounds.left * imageWidth;
  const screenTopInImage = desktopExitScreenBounds.top * imageHeight;
  const screenWidth = desktopExitScreenBounds.width * imageWidth;
  const screenHeight = desktopExitScreenBounds.height * imageHeight;
  const zoomScale = Math.max(stageWidth / screenWidth, stageHeight / screenHeight);
  const scrollDistance = Math.max(desktopExit.offsetHeight - stageHeight, 1);
  const progress = clampProgress(-sectionBounds.top / scrollDistance);
  if (desktopExitThanks) {
    const titleIsVisible = desktopExitThanks.classList.contains("is-visible");
    const shouldShowTitle = progress >= 0.9 || (titleIsVisible && progress > 0.86);
    desktopExitThanks.classList.toggle("is-visible", shouldShowTitle);
  }
  const easedProgress = easeProgress(progress);
  const scale = zoomScale + (1 - zoomScale) * easedProgress;
  const screenCenterInImageX = screenLeftInImage + screenWidth / 2;
  const screenCenterInImageY = screenTopInImage + screenHeight / 2;
  const screenCenterX = imageOffsetX + screenCenterInImageX;
  const screenCenterY = imageOffsetY + screenCenterInImageY;
  const focusX = stageWidth / 2 + (screenCenterX - stageWidth / 2) * easedProgress;
  const focusY = stageHeight / 2 + (screenCenterY - stageHeight / 2) * easedProgress;
  const translateX = focusX - screenCenterInImageX * scale;
  const translateY = focusY - screenCenterInImageY * scale;

  desktopExitImage.style.width = `${imageWidth}px`;
  desktopExitImage.style.height = `${imageHeight}px`;
  desktopExitImage.style.transform = `matrix(${scale}, 0, 0, ${scale}, ${translateX}, ${translateY})`;

  const projectedLeft = translateX + screenLeftInImage * scale;
  const projectedTop = translateY + screenTopInImage * scale;
  const projectedWidth = screenWidth * scale;
  const projectedHeight = screenHeight * scale;
  const scaleX = projectedWidth / stageWidth;
  const scaleY = projectedHeight / stageHeight;
  desktopExitLive.style.transform = `translate3d(${projectedLeft}px, ${projectedTop}px, 0) scale(${scaleX}, ${scaleY})`;
  desktopExitContact.style.transform = `scaleX(${scaleY / scaleX})`;
};

if (desktopExitImage) {
  if (desktopExitImage.complete && desktopExitImage.naturalWidth) updateDesktopExit();
  else {
    desktopExitImage.addEventListener("load", updateDesktopExit, { once: true });
    desktopExitImage.addEventListener("error", () => console.error(`The desktop exit image failed to load: ${desktopExitImage.currentSrc || desktopExitImage.src}`), { once: true });
  }
}
window.addEventListener("resize", updateDesktopExit, { passive: true });

const doorTransition = document.querySelector(".door-transition");
const doorTransitionStage = doorTransition?.querySelector(".door-transition-stage");
const doorTransitionImage = doorTransition?.querySelector(".door-transition-image");
const doorTransitionCopy = doorTransition?.querySelector(".door-transition-copy");
const doorTransitionHeading = doorTransitionCopy?.querySelector("#projects-title");
const doorTransitionWordmark = doorTransition?.querySelector(".door-transition-wordmark");
const doorTransitionCards = doorTransition?.querySelector(".door-transition-cards");
const doorOpeningBounds = { left: 0.455, top: 0.326, width: 0.089, height: 0.393 };
const sectionHandoffScale = .88;
const doorZoomScrollRange = 0.91;
const doorCardsInteractiveOpacity = 0.45;
const doorReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const journeyPortal = document.querySelector(".journey-portal");
const journeyPortalStage = journeyPortal?.querySelector(".journey-portal-stage");
const journeyPortalImage = journeyPortal?.querySelector(".journey-portal-image");
const journeyPortalCopy = journeyPortal?.querySelector(".journey-portal-copy");
const journeyPortalCopyInner = journeyPortalCopy?.querySelector(".journey-portal-copy-inner");
const journeyPortalMobileTitle = journeyPortal?.querySelector(".journey-portal-mobile-title");
const journeyPortalCopyParts = [
  ...(journeyPortalCopy?.querySelectorAll(
    ".journey-portal-copy-kicker, .journey-portal-copy-eyebrow, .journey-portal-copy-title, .journey-portal-copy-aside"
  ) ?? [])
];
const journeyPortalSkills = journeyPortal?.querySelector(".journey-portal-skills");
const journeyPortalSkillCardStagingTransform = "translate3d(12px, 0, 0) rotateY(90deg) scale(1)";
const journeyPortalSkillCards = skillsCards.map((card) => {
  const clone = card.cloneNode(true);
  clone.removeAttribute("style");
  clone.classList.remove("is-centered");
  clone.style.transform = journeyPortalSkillCardStagingTransform;
  if (clone.querySelectorAll(".skill-tags span").length >= 9) clone.classList.add("is-dense");
  return clone;
});
const journeySection = experienceSection;
const journeyTimeline = journeySection?.querySelector(".timeline");
const journeyPortalReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeJourneyPortalProgress = (value) => value * value * value * (value * (value * 6 - 15) + 10);
const easeOutJourneyPortalProgress = (value) => 1 - Math.pow(1 - value, 3);
let journeyPortalCardRects = null;
let journeyPortalScrollRange = null;
journeyPortalSkills?.replaceChildren(...journeyPortalSkillCards);

const resetJourneyPortalCards = () => {
  journeyTimeline?.style.removeProperty("opacity");
  journeyTimeline?.style.removeProperty("will-change");
  experienceSteps.forEach((step) => {
    const item = step.querySelector(".experience-item");
    if (!item) return;
    [
      "position", "top", "right", "bottom", "left", "width", "height", "margin",
      "box-sizing", "transform", "transform-origin", "opacity", "filter",
      "clip-path", "transition", "pointer-events", "will-change"
    ].forEach((property) => item.style.removeProperty(property));
  });
};

const resetJourneyPortalCopy = () => {
  journeyPortalCopy?.classList.remove("is-active");
  journeyPortalMobileTitle?.classList.remove("is-visible");
  ["opacity", "transform"].forEach((property) => journeyPortalCopyInner?.style.removeProperty(property));
  journeyPortalCopyParts.forEach((part) => {
    ["opacity", "transform"].forEach((property) => part.style.removeProperty(property));
  });
};

const updateDoorTransition = () => {
  if (!doorTransition || !doorTransitionStage || !doorTransitionImage?.naturalWidth) return;
  const stageWidth = doorTransitionStage.clientWidth;
  const stageHeight = doorTransitionStage.clientHeight;
  if (!stageWidth || !stageHeight) return;
  const sectionBounds = doorTransition.getBoundingClientRect();
  if (sectionBounds.top >= stageHeight || sectionBounds.bottom <= 0) {
    document.body.classList.remove("project-cards-visible");
    return;
  }

  if (doorReducedMotion) {
    doorTransitionStage.style.removeProperty("--door-zoom-progress");
    doorTransitionImage.style.removeProperty("width");
    doorTransitionImage.style.removeProperty("height");
    doorTransitionImage.style.removeProperty("transform");
    [doorTransitionCopy, doorTransitionWordmark].forEach((text) => {
      text?.style.removeProperty("opacity");
      text?.style.removeProperty("transform");
    });
    doorTransitionCards?.classList.add("is-visible", "is-active");
    if (doorTransitionCards) doorTransitionCards.inert = false;
    document.body.classList.add("project-cards-visible");
    return;
  }

  const scrollDistance = Math.max(doorTransition.offsetHeight - stageHeight, 1);
  const entranceProgress = clampProgress((stageHeight - sectionBounds.top) / stageHeight);
  const entranceScale = sectionHandoffScale + (1 - sectionHandoffScale) * easeProgress(entranceProgress);
  const sectionProgress = clampProgress(-sectionBounds.top / scrollDistance);
  const progress = clampProgress(sectionProgress / doorZoomScrollRange);
  const easedProgress = easeProgress(progress);
  const imageFit = Math.max(stageWidth / doorTransitionImage.naturalWidth, stageHeight / doorTransitionImage.naturalHeight);
  const imageWidth = doorTransitionImage.naturalWidth * imageFit;
  const imageHeight = doorTransitionImage.naturalHeight * imageFit;
  const imageOffsetX = (stageWidth - imageWidth) / 2;
  const imageOffsetY = (stageHeight - imageHeight) / 2;
  const openingWidth = doorOpeningBounds.width * imageWidth;
  const openingHeight = doorOpeningBounds.height * imageHeight;
  const zoomScale = Math.max(stageWidth / openingWidth, stageHeight / openingHeight) * 1.24;
  const openingCenterX = (doorOpeningBounds.left + doorOpeningBounds.width / 2) * imageWidth;
  const openingCenterY = (doorOpeningBounds.top + doorOpeningBounds.height / 2) * imageHeight;
  const targetX = stageWidth / 2 - openingCenterX * zoomScale;
  const targetY = stageHeight / 2 - openingCenterY * zoomScale;
  const zoomScaleProgress = 1 + (zoomScale - 1) * easedProgress;
  const zoomTranslateX = imageOffsetX + (targetX - imageOffsetX) * easedProgress;
  const zoomTranslateY = imageOffsetY + (targetY - imageOffsetY) * easedProgress;
  const scale = zoomScaleProgress * entranceScale;
  const translateX = stageWidth / 2 + (zoomTranslateX - stageWidth / 2) * entranceScale;
  const translateY = stageHeight / 2 + (zoomTranslateY - stageHeight / 2) * entranceScale;
  const wordmarkOpacity = 1 - clampProgress(easedProgress / 0.58);
  const headingOpacity = clampProgress((easedProgress - 0.72) / 0.16);
  const headingOffset = 18 * (1 - headingOpacity);
  const cardsOpacity = clampProgress((easedProgress - 0.62) / 0.34);

  doorTransitionImage.style.width = `${imageWidth}px`;
  doorTransitionImage.style.height = `${imageHeight}px`;
  doorTransitionImage.style.transform = `matrix(${scale}, 0, 0, ${scale}, ${translateX}, ${translateY})`;
  doorTransitionStage.style.setProperty("--door-zoom-progress", String(easedProgress));
  if (doorTransitionCopy) {
    doorTransitionCopy.style.opacity = String(headingOpacity);
    doorTransitionCopy.style.transform = `translate3d(0, ${headingOffset}px, 0) translateX(-50%)`;
  }
  doorTransitionHeading?.classList.toggle("is-visible", headingOpacity > 0.01);
  if (doorTransitionWordmark) {
    doorTransitionWordmark.style.opacity = String(wordmarkOpacity);
    doorTransitionWordmark.style.transform = `translate3d(0, ${-24 * easedProgress}px, 0)`;
  }
  if (doorTransitionCards) {
    doorTransitionCards.style.opacity = String(cardsOpacity);
    doorTransitionCards.style.transform = `translateY(${18 * (1 - cardsOpacity)}px) scale(${0.98 + 0.02 * cardsOpacity})`;
    doorTransitionCards.classList.toggle("is-visible", cardsOpacity > 0.01);
    doorTransitionCards.classList.toggle("is-active", cardsOpacity >= doorCardsInteractiveOpacity);
    doorTransitionCards.inert = cardsOpacity < doorCardsInteractiveOpacity;
    document.body.classList.toggle("project-cards-visible", cardsOpacity > 0.01);
  }
};

const updateJourneyPortal = () => {
  if (!journeyPortal) return;
  if (journeyPortalReducedMotion) {
    if (journeyPortal.style.visibility === "hidden" && journeyPortalCardRects === null && journeyPortalScrollRange === null) return;
    journeyPortal.style.opacity = "0";
    journeyPortal.style.visibility = "hidden";
    journeyPortal.style.removeProperty("transform");
    journeySection?.classList.remove("is-portal-exiting");
    resetJourneyPortalCopy();
    journeyTimeline?.classList.remove("is-portal-foreground");
    resetJourneyPortalCards();
    journeyPortalCardRects = null;
    journeyPortalScrollRange = null;
    return;
  }

  const finalStep = experienceSteps[experienceSteps.length - 1];
  const finalCard = finalStep?.querySelector(".experience-item");
  const stageWidth = journeyPortalStage?.clientWidth || window.innerWidth;
  const stageHeight = journeyPortalStage?.clientHeight || window.innerHeight;
  if (!finalStep || !finalCard || !stageWidth || !stageHeight || !journeySection) return;
  const journeyBounds = journeySection.getBoundingClientRect();
  if (journeyBounds.top >= stageHeight && !journeyPortalCardRects) return;
  if (journeyBounds.bottom <= 0 && journeyPortal.style.visibility === "hidden") return;

  const stickyTop = Number.parseFloat(finalCard.style.getPropertyValue("--experience-sticky-top"));
  const resolvedStickyTop = Number.isFinite(stickyTop) ? stickyTop : (window.innerHeight - finalCard.offsetHeight) / 2;
  const stepTop = finalStep.getBoundingClientRect().top + window.scrollY;
  const startScroll = journeyPortalScrollRange?.start ?? stepTop - resolvedStickyTop + stageHeight * .08;
  const endScroll = journeyPortalScrollRange?.end ?? stepTop + finalStep.offsetHeight - finalCard.offsetHeight - resolvedStickyTop;
  const rawProgress = (window.scrollY - startScroll) / Math.max(endScroll - startScroll, 1);
  if (rawProgress <= 0 && journeyPortalCardRects === null) return;
  const progress = clampProgress(rawProgress);
  const sectionEndScroll = journeyBounds.bottom + window.scrollY;
  const skillCardsStartScroll = startScroll
    + journeyPortalSkillCardsStartProgress * (endScroll - startScroll);
  const skillCardsEndScroll = Math.max(skillCardsStartScroll + 1, sectionEndScroll - stageHeight);
  const portalExitStartScroll = skillCardsEndScroll;
  const portalExitDistance = Math.max(sectionEndScroll - portalExitStartScroll, 1);
  const portalExitOffset = Math.min(
    Math.max(window.scrollY - portalExitStartScroll, 0),
    portalExitDistance
  );
  const portalExitProgress = portalExitOffset / portalExitDistance;
  const portalExitScale = 1 + (sectionHandoffScale - 1) * portalExitProgress;
  const sectionIsVisible = rawProgress > 0
    && (journeyBounds.bottom > 0 || progress < 1);
  const easedProgress = easeProgress(progress);
  const portalProgress = progress;
  const portalZoomProgress = clampProgress(portalProgress / .26);
  const easedPortalZoomProgress = easeOutJourneyPortalProgress(portalZoomProgress);
  const portalFadeIn = easeOutJourneyPortalProgress(clampProgress(portalProgress / .12));
  let portalOpacity = 0;

  if (journeyPortalImage?.naturalWidth) {
    const imageFit = Math.max(
      stageWidth / journeyPortalImage.naturalWidth,
      stageHeight / journeyPortalImage.naturalHeight
    );
    const openingWidth = .427 * journeyPortalImage.naturalWidth * imageFit;
    const openingHeight = .598 * journeyPortalImage.naturalHeight * imageFit;
    const openingScale = Math.max(stageWidth / openingWidth, stageHeight / openingHeight) * 1.12;
    const imageScale = openingScale + (1 - openingScale) * easedPortalZoomProgress;
    journeyPortalImage.style.transform = `scale(${Math.max(1, imageScale * portalExitScale)})`;
    portalOpacity = portalFadeIn;
  }

  journeyPortal.style.opacity = String(sectionIsVisible ? portalOpacity : 0);
  journeyPortal.style.visibility = sectionIsVisible && portalOpacity > 0.001 ? "visible" : "hidden";

  if (!sectionIsVisible) {
    if (journeyPortalCardRects === null && journeyPortal.style.visibility !== "visible") return;
    resetJourneyPortalCopy();
    journeyPortal.style.removeProperty("transform");
    journeySection.classList.remove("is-portal-exiting");
    journeyTimeline?.classList.remove("is-portal-foreground");
    resetJourneyPortalCards();
    if (rawProgress <= 0) {
      journeyPortalCardRects = null;
      journeyPortalScrollRange = null;
    }
    return;
  }

  journeySection.classList.toggle("is-portal-exiting", portalExitProgress > .001);
  journeyPortal.style.transform = `translate3d(0, ${-portalExitOffset}px, 0)`;
  journeyPortalCopy?.classList.toggle("is-active", progress >= .17);
  journeyPortalCopyParts.forEach((part, index) => {
    const revealStart = .17 + index * .015;
    const revealProgress = easeJourneyPortalProgress(clampProgress((progress - revealStart) / .06));
    part.style.opacity = String(revealProgress);
    part.style.transform = `translate3d(0, ${18 * (1 - revealProgress)}px, 0)`;
  });
  const copyExitProgress = easeProgress(clampProgress((progress - .29) / .08));
  if (journeyPortalCopyInner) {
    journeyPortalCopyInner.style.opacity = String(1 - copyExitProgress);
    journeyPortalCopyInner.style.transform = `translate3d(${-12 * copyExitProgress}px, 0, 0) rotateY(${-90 * copyExitProgress}deg)`;
  }

  const skillCardCount = journeyPortalSkillCards.length;
  const skillCardsStartProgress = journeyPortalSkillCardsStartProgress;
  journeyPortalMobileTitle?.classList.toggle(
    "is-visible",
    Boolean(skillCardCount)
      && progress >= skillCardsStartProgress
      && window.matchMedia("(max-width: 940px)").matches
  );
  if (skillCardCount && progress >= skillCardsStartProgress) {
    const skillProgress = clampProgress(
      (window.scrollY - skillCardsStartScroll) / (skillCardsEndScroll - skillCardsStartScroll)
    );
    const skillPosition = skillProgress * skillCardCount;
    const segmentIndex = Math.min(Math.floor(skillPosition), skillCardCount - 1);
    const activeSkillIndex = segmentIndex;
    const segmentProgress = skillPosition - segmentIndex;
    const isEntering = segmentProgress < .38;
    const isLeaving = segmentIndex < skillCardCount - 1 && segmentProgress >= .62;
    const flipProgress = isEntering
      ? 1 - segmentProgress / .38
      : isLeaving
        ? (segmentProgress - .62) / .38
        : 0;
    const easedFlipProgress = easeJourneyPortalProgress(clampProgress(flipProgress));
    const rotationY = isEntering
      ? 90 * easedFlipProgress
      : isLeaving
        ? -90 * easedFlipProgress
        : 0;
    const horizontalDrift = isEntering
      ? 12 * easedFlipProgress
      : isLeaving
        ? -12 * easedFlipProgress
        : 0;
    const cardScale = 1 - .035 * Math.sin(Math.PI * segmentProgress);
    journeyPortalSkillCards.forEach((card, index) => {
      if (index !== activeSkillIndex) {
        card.style.opacity = "0";
        card.style.visibility = "hidden";
        card.style.transform = journeyPortalSkillCardStagingTransform;
        return;
      }

      card.style.opacity = "1";
      card.style.visibility = "visible";
      card.style.transform = `translate3d(${horizontalDrift}px, 0, 0) rotateY(${rotationY}deg) scale(${cardScale * portalExitScale})`;
    });
  } else {
    journeyPortalSkillCards.forEach((card) => {
      card.style.opacity = "0";
      card.style.visibility = "hidden";
      card.style.transform = journeyPortalSkillCardStagingTransform;
    });
  }

  if (!journeyPortalCardRects) {
    journeyPortalScrollRange = { start: startScroll, end: endScroll };
    journeyPortalCardRects = experienceSteps.map((step) => {
      const item = step.querySelector(".experience-item");
      if (!item) return null;
      const rect = item.getBoundingClientRect();
      return { top: rect.top, left: rect.left, width: rect.width, height: rect.height };
    });
  }

  const cardRects = journeyPortalCardRects.filter(Boolean);
  const groupLeft = Math.min(...cardRects.map((rect) => rect.left));
  const groupRight = Math.max(...cardRects.map((rect) => rect.left + rect.width));
  const groupTop = Math.min(...cardRects.map((rect) => rect.top));
  const groupBottom = Math.max(...cardRects.map((rect) => rect.top + rect.height));
  const groupCenterX = (groupLeft + groupRight) / 2;
  const groupCenterY = (groupTop + groupBottom) / 2;
  const translateX = (stageWidth / 2 - groupCenterX) * easedProgress;
  const translateY = (stageHeight / 2 - groupCenterY) * easedProgress;
  const cardScale = 1 - .55 * easedPortalZoomProgress;
  const cardFadeProgress = clampProgress((progress - .06) / .1);
  const cardOpacity = 1 - easeJourneyPortalProgress(cardFadeProgress);
  if (journeyTimeline) {
    journeyTimeline.style.opacity = String(cardOpacity);
    journeyTimeline.style.willChange = "opacity";
  }
  journeyTimeline?.classList.toggle("is-portal-foreground", sectionIsVisible && cardOpacity > .001);
  experienceSteps.forEach((step, index) => {
    const item = step.querySelector(".experience-item");
    const rect = journeyPortalCardRects[index];
    if (!item || !rect || !rect.width || !rect.height) return;

    item.style.position = "fixed";
    item.style.top = `${rect.top}px`;
    item.style.left = `${rect.left}px`;
    item.style.width = `${rect.width}px`;
    item.style.height = `${rect.height}px`;
    item.style.margin = "0";
    item.style.boxSizing = "border-box";
    item.style.transformOrigin = `${groupCenterX - rect.left}px ${groupCenterY - rect.top}px`;
    item.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${cardScale})`;
    item.style.opacity = "1";
    item.style.filter = "none";
    item.style.transition = "none";
    item.style.pointerEvents = "none";
    item.style.willChange = "transform";
  });
};

if (journeyPortalImage) {
  if (journeyPortalImage.complete && journeyPortalImage.naturalWidth) updateJourneyPortal();
  else {
    journeyPortalImage.addEventListener("load", updateJourneyPortal, { once: true });
    journeyPortalImage.addEventListener("error", () => console.error(`The journey portal image failed to load: ${journeyPortalImage.currentSrc || journeyPortalImage.src}`), { once: true });
  }
}

if (doorTransitionImage) {
  if (doorTransitionImage.complete && doorTransitionImage.naturalWidth) updateDoorTransition();
  else {
    doorTransitionImage.addEventListener("load", updateDoorTransition, { once: true });
    doorTransitionImage.addEventListener("error", () => console.error(`The door transition image failed to load: ${doorTransitionImage.currentSrc || doorTransitionImage.src}`), { once: true });
  }
}
window.addEventListener("resize", updateDoorTransition, { passive: true });

window.addEventListener("resize", () => {
  resetJourneyPortalCards();
  journeyPortalCardRects = null;
  journeyPortalScrollRange = null;
  updateJourneyPortal();
}, { passive: true });

const parallaxStory = document.querySelector(".parallax-story");
const parallaxStage = document.querySelector(".parallax-stage");
const parallaxClouds = [...document.querySelectorAll(".parallax-cloud")];
let headerLastScrollY = window.scrollY;
if (siteHeader && headerLastScrollY > 8) siteHeader.classList.add("is-scrolled");

const updateHeaderSurface = () => {
  if (!siteHeader || !headerLightSurfaceStart) return;
  const headerBottom = siteHeader.offsetHeight;
  const journeyBounds = headerJourneySurface?.getBoundingClientRect();
  const isJourneySurface = journeyBounds
    ? journeyBounds.top <= headerBottom && journeyBounds.bottom > headerBottom
    : false;
  const isProjectsSurface = headerLightSurfaceStart.getBoundingClientRect().top <= headerBottom;
  siteHeader.classList.toggle("is-light-surface", isJourneySurface || isProjectsSurface);
};

const updateParallaxClouds = () => {
  if (!parallaxStory || !parallaxStage || !parallaxClouds.length) return;
  const sectionBounds = parallaxStory.getBoundingClientRect();
  if (sectionBounds.top >= window.innerHeight || sectionBounds.bottom <= 0) return;
  const scrollDistance = Math.max(parallaxStory.offsetHeight - parallaxStage.offsetHeight, 1);
  const scrollProgress = Math.min(Math.max(-sectionBounds.top, 0), scrollDistance);
  const cloudTravel = Math.min(scrollProgress * 0.38, parallaxStage.offsetHeight * 0.55);
  parallaxClouds.forEach((cloud) => {
    const cloudOffset = `${-cloudTravel * Number(cloud.dataset.cloudSpeed)}px`;
    cloud.style.setProperty("--cloud-offset", cloudOffset);
  });
};

updateParallaxClouds();
window.addEventListener("resize", updateParallaxClouds, { passive: true });

const updateHeaderOnScroll = () => {
  if (!siteHeader) return;
  updateHeaderSurface();
  const currentScrollY = window.scrollY;
  const direction = currentScrollY - headerLastScrollY;
  const homeBounds = sourceHero?.getBoundingClientRect();
  const heroBottomThreshold = sourceHero
    ? sourceHero.offsetTop + sourceHero.offsetHeight
    : 0;
  const hasScrolledPastHero = currentScrollY >= heroBottomThreshold - 24;
  if (welcomeSequenceEnabled && homeBounds?.top <= 0) document.body.classList.remove("welcome-header-pending");
  if (currentScrollY <= 8) {
    siteHeader.classList.remove("is-scrolled", "is-hidden");
    backToTopControl?.classList.remove("is-visible");
    headerLastScrollY = currentScrollY;
    return;
  }
  siteHeader.classList.add("is-scrolled");
  if (direction > 3 || !hasScrolledPastHero) backToTopControl?.classList.remove("is-visible");
  else if (direction < -3) backToTopControl?.classList.add("is-visible");
  if (direction > 3 && currentScrollY > 72) {
    siteHeader.classList.add("is-hidden");
    setHeaderContactOpen(false);
    menuToggle?.setAttribute("aria-expanded", "false");
    primaryNav?.classList.remove("is-open");
  } else if (direction < -3) {
    siteHeader.classList.remove("is-hidden");
  }
  if (Math.abs(direction) > 3) headerLastScrollY = currentScrollY;
};

window.addEventListener("pageshow", () => {
  headerLastScrollY = window.scrollY;
  updateHeaderSurface();
  if (window.scrollY <= 8) siteHeader?.classList.remove("is-scrolled", "is-hidden");
  else siteHeader?.classList.add("is-scrolled");
  updateWelcomeSequence();
  updateWorkflowScene();
  updateEducationJourney();
  updateParallaxClouds();
  updateDesktopExit();
  updateDoorTransition();
  updateJourneyPortal();
});

let scrollTicking = false;
window.addEventListener("scroll", () => {
  if (scrollTicking) return;
  scrollTicking = true;
  window.requestAnimationFrame(() => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    setActiveNavigation();
    if (progressFill) progressFill.style.width = `${progress}%`;
    updateWelcomeSequence();
    updateHeaderOnScroll();
    updateExperienceStack();
    updateWorkflowScene();
    updateEducationJourney();
    updateParallaxClouds();
    updateDesktopExit();
    updateDoorTransition();
    updateJourneyPortal();
    scrollTicking = false;
  });
}, { passive: true });

const navigationLinks = [...document.querySelectorAll(".primary-nav > a")];
const navigationSections = navigationLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const setActiveNavigation = () => {
  const marker = window.scrollY + window.innerHeight * 0.35;
  let activeId = "";

  navigationSections.forEach((section) => {
      if (section.getBoundingClientRect().top + window.scrollY <= marker) activeId = section.id;
  });

  const homeSection = document.querySelector("#home");
  if (homeSection && marker < homeSection.offsetTop + homeSection.offsetHeight * 0.72) {
    activeId = "";
  }

  navigationLinks.forEach((link) => {
    const active = Boolean(activeId) && link.getAttribute("href") === `#${activeId}`;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
};

setActiveNavigation();
window.addEventListener("resize", setActiveNavigation);

const headerTypewriter = document.querySelector("#header-typewriter");
if (headerTypewriter) {
  const words = "RAMESH SUTHAR · DEVELOPER";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion) {
    headerTypewriter.textContent = words;
  } else {
    let characterCount = 0;
    let deleting = false;

    const runTypewriter = () => {
      if (deleting) {
        characterCount -= 1;
        headerTypewriter.textContent = words.slice(0, characterCount);
        if (characterCount === 0) {
          deleting = false;
          window.setTimeout(runTypewriter, 400);
        } else {
          window.setTimeout(runTypewriter, 38);
        }
        return;
      }

      characterCount += 1;
      headerTypewriter.textContent = words.slice(0, characterCount);
      if (characterCount === words.length) {
        deleting = true;
        window.setTimeout(runTypewriter, 2000);
      } else {
        window.setTimeout(runTypewriter, 65);
      }
    };

    headerTypewriter.textContent = "";
    window.setTimeout(runTypewriter, 450);
  }
}

const buttonTypewriterSelector = [
  ".header-resume",
  ".header-cta",
  ".header-contact-link",
  ".button",
  ".text-link",
  ".folder-open-button",
  ".project-modal-close",
  ".contact-action",
  ".website-preview-link"
].join(", ");
const buttonTypewriterMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const initializeButtonTypewriter = (control) => {
  if (buttonTypewriterMotion.matches || control.dataset.typewriterReady === "true") return;
  control.dataset.typewriterReady = "true";

  if (!control.hasAttribute("aria-label")) {
    const accessibleText = [...control.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE || node.nodeType === Node.ELEMENT_NODE)
      .map((node) => {
        if (node.nodeType === Node.TEXT_NODE) return node.textContent;
        if (node.getAttribute("aria-hidden") === "true" || node.tagName === "SVG") return "";
        return node.textContent;
      })
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (accessibleText) control.setAttribute("aria-label", accessibleText);
  }

  const textWalker = document.createTreeWalker(control, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.textContent.trim()) return NodeFilter.FILTER_REJECT;
      if (node.parentElement?.closest('[aria-hidden="true"], svg, .typewriter-label')) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const textNodes = [];
  while (textWalker.nextNode()) textNodes.push(textWalker.currentNode);

  textNodes.forEach((textNode) => {
    const rawText = textNode.textContent;
    const leadingWhitespace = rawText.match(/^\s*/u)?.[0] ?? "";
    const trailingWhitespace = rawText.match(/\s*$/u)?.[0] ?? "";
    const originalText = rawText.slice(leadingWhitespace.length, rawText.length - trailingWhitespace.length);
    if (!originalText) return;
    const label = document.createElement("span");
    const reservedText = document.createElement("span");
    const animatedText = document.createElement("span");
    label.className = "typewriter-label";
    reservedText.className = "typewriter-label-reserved";
    animatedText.className = "typewriter-label-current";
    reservedText.setAttribute("aria-hidden", "true");
    animatedText.setAttribute("aria-hidden", "true");
    reservedText.textContent = originalText;
    animatedText.textContent = "";
    label.append(reservedText, animatedText);
    const replacement = document.createDocumentFragment();
    if (leadingWhitespace) replacement.append(document.createTextNode(leadingWhitespace));
    replacement.append(label);
    if (trailingWhitespace) replacement.append(document.createTextNode(trailingWhitespace));
    textNode.parentNode.replaceChild(replacement, textNode);

    let characterCount = 0;
    let deleting = false;
    const runTypewriter = () => {
      if (control.matches(":hover, :focus-within")) {
        animatedText.textContent = originalText;
        window.setTimeout(runTypewriter, 250);
        return;
      }

      if (deleting) {
        characterCount -= 1;
        animatedText.textContent = originalText.slice(0, characterCount);
        if (characterCount === 0) {
          deleting = false;
          window.setTimeout(runTypewriter, 400);
        } else {
          window.setTimeout(runTypewriter, 38);
        }
        return;
      }

      characterCount += 1;
      animatedText.textContent = originalText.slice(0, characterCount);
      if (characterCount === originalText.length) {
        deleting = true;
        window.setTimeout(runTypewriter, 2000);
      } else {
        window.setTimeout(runTypewriter, 65);
      }
    };

    window.setTimeout(runTypewriter, 450);
  });
};

document.querySelectorAll(buttonTypewriterSelector).forEach(initializeButtonTypewriter);
const buttonTypewriterObserver = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((node) => {
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      if (node.matches(buttonTypewriterSelector)) initializeButtonTypewriter(node);
      node.querySelectorAll(buttonTypewriterSelector).forEach(initializeButtonTypewriter);
    });
  });
});
buttonTypewriterObserver.observe(document.body, { childList: true, subtree: true });
