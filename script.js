/* PROJECT ATLAS — screen navigation, keyboard controls and ambience */
(() => {
  "use strict";

  const screens = [...document.querySelectorAll(".screen")];
  const menuOptions = [...document.querySelectorAll(".menu-option")];
  const beginButton = document.getElementById("begin-button");
  const status = document.getElementById("screen-reader-status");
  const searchInput = document.getElementById("searchInput");
  const assignmentList = document.getElementById("assignmentList");
  const questCount = document.getElementById("quest-count");
  const noResults = document.getElementById("no-results");

  let currentScreen = "title-screen";
  let selectedMenuIndex = 0;

  function showScreen(screenId) {
    const next = document.getElementById(screenId);
    if (!next) return;

    screens.forEach(screen => {
      const isActive = screen === next;
      screen.classList.toggle("active", isActive);
      screen.setAttribute("aria-hidden", String(!isActive));
    });

    currentScreen = screenId;
    status.textContent = `${next.querySelector("h1, h2")?.textContent || "Project Atlas"} screen`;

    if (screenId === "menu-screen") {
      updateMenuSelection(selectedMenuIndex);
      menuOptions[selectedMenuIndex]?.focus({ preventScroll: true });
    } else {
      next.querySelector(".back-button")?.focus({ preventScroll: true });
    }
  }

  function startGame() {
    selectedMenuIndex = 0;
    showScreen("menu-screen");
  }

  function updateMenuSelection(index) {
    selectedMenuIndex = (index + menuOptions.length) % menuOptions.length;
    menuOptions.forEach((option, i) => {
      const selected = i === selectedMenuIndex;
      option.classList.toggle("selected", selected);
      option.setAttribute("aria-current", selected ? "true" : "false");
    });
  }

  function chooseMenuOption(index = selectedMenuIndex) {
    const destination = menuOptions[index]?.dataset.screen;
    if (destination) showScreen(destination);
  }

  beginButton.addEventListener("click", startGame);

  // The title screen also responds to Enter and a click on its open background.
  document.getElementById("title-screen").addEventListener("click", event => {
    if (event.target.closest("button")) return;
    startGame();
  });

  menuOptions.forEach((option, index) => {
    option.addEventListener("mouseenter", () => updateMenuSelection(index));
    option.addEventListener("focus", () => updateMenuSelection(index));
    option.addEventListener("click", () => chooseMenuOption(index));
  });

  document.querySelectorAll('[data-action="menu"]').forEach(button => {
    button.addEventListener("click", () => showScreen("menu-screen"));
  });

  document.querySelectorAll('[data-action="home"]').forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      showScreen("title-screen");
    });
  });

  document.querySelectorAll("[data-inert-link]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      status.textContent = "This is a sample project link. Replace its href with your project URL.";
    });
  });

  document.addEventListener("keydown", event => {
    const typing = event.target.matches("input, textarea, select, [contenteditable='true']");
    if (typing) {
      if (event.key === "Escape") event.target.blur();
      return;
    }

    if (currentScreen === "title-screen") {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        startGame();
      }
      return;
    }

    if (currentScreen === "menu-screen") {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        updateMenuSelection(selectedMenuIndex + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        updateMenuSelection(selectedMenuIndex - 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        chooseMenuOption();
      } else if (event.key === "Escape") {
        event.preventDefault();
        showScreen("title-screen");
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      showScreen("menu-screen");
    }
  });

  // Assignment / quest journal search.
  if (searchInput && assignmentList) {
    const entries = [...assignmentList.querySelectorAll(".journal-entry")];

    function filterEntries() {
      const query = searchInput.value.trim().toLowerCase();
      let visible = 0;

      entries.forEach(entry => {
        const searchable = `${entry.textContent} ${entry.dataset.search || ""}`.toLowerCase();
        const match = searchable.includes(query);
        entry.hidden = !match;
        if (match) visible++;
      });

      questCount.textContent = `${String(visible).padStart(2, "0")} RECORD${visible === 1 ? "" : "S"}`;
      noResults.hidden = visible !== 0;
    }

    searchInput.addEventListener("input", filterEntries);
    document.addEventListener("keydown", event => {
      if (event.key === "/" && currentScreen === "journal-screen" && document.activeElement !== searchInput) {
        event.preventDefault();
        searchInput.focus();
      }
    });
  }

  // Lightweight ambient particles; respects reduced-motion preferences.
  const canvas = document.getElementById("particles");
  const context = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let particles = [];
  let animationFrame;

  function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles = Array.from({ length: Math.min(55, Math.floor(window.innerWidth / 24)) }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: Math.random() * 1.4 + .3,
      speed: Math.random() * .22 + .06,
      alpha: Math.random() * .45 + .12
    }));
  }

  function drawParticles() {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles.forEach(particle => {
      context.beginPath();
      context.fillStyle = `rgba(218, 195, 151, ${particle.alpha})`;
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
      particle.y -= particle.speed;
      particle.x += Math.sin(particle.y * .008) * .12;
      if (particle.y < -5) {
        particle.y = window.innerHeight + 5;
        particle.x = Math.random() * window.innerWidth;
      }
    });
    animationFrame = requestAnimationFrame(drawParticles);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  if (!reduceMotion) drawParticles();
  else {
    context.fillStyle = "rgba(218,195,151,.25)";
    particles.forEach(p => {
      context.beginPath();
      context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      context.fill();
    });
  }

  window.addEventListener("pagehide", () => cancelAnimationFrame(animationFrame));
})();
