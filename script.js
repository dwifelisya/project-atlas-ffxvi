(() => {
  const game = document.getElementById('game');
  const openingVideo = document.getElementById('openingVideo');
  const menuVideo = document.getElementById('menuVideo');
  const items = [...document.querySelectorAll('.items button')];
  const info = document.getElementById('info');
  const startButton = document.getElementById('startButton');
  const backButton = document.getElementById('backToMenu');
  const page = [...document.querySelectorAll('header, main, footer')];
  let selected = 0;

  function setPageInert(value) {
    page.forEach(element => { element.inert = value; });
    backButton.hidden = value;
  }

  function showScreen(name) {
    game.classList.remove('closed');
    game.dataset.screen = name;
    setPageInert(true);
    if (name === 'menu') {
      menuVideo.play().catch(() => {});
      select(selected, false);
    } else {
      menuVideo.pause();
    }
  }

  function select(index, focus = true) {
    selected = (index + items.length) % items.length;
    items.forEach((item, i) => {
      const active = i === selected;
      item.classList.toggle('active', active);
      item.setAttribute('aria-current', active ? 'true' : 'false');
    });
    info.textContent = items[selected].dataset.info || '';
    if (focus) items[selected].focus({ preventScroll: true });
  }

  function openDestination() {
    const target = items[selected].dataset.go;
    if (!target) return;
    game.classList.add('closed');
    setPageInert(false);
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    backButton.hidden = false;
  }

  items.forEach((item, index) => {
    item.addEventListener('mouseenter', () => select(index, false));
    item.addEventListener('focus', () => select(index, false));
    item.addEventListener('click', () => { select(index, false); openDestination(); });
  });

  startButton.addEventListener('click', () => showScreen('menu'));
  backButton.addEventListener('click', () => showScreen('menu'));

  document.addEventListener('keydown', event => {
    if (event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
    const overlayOpen = !game.classList.contains('closed');
    if (event.key === 'Escape') {
      event.preventDefault();
      if (overlayOpen && game.dataset.screen === 'menu') {
        game.classList.add('closed');
        setPageInert(false);
        backButton.hidden = false;
      } else if (overlayOpen) {
        showScreen('title');
      } else {
        showScreen('menu');
      }
      return;
    }
    if (!overlayOpen) return;
    if (game.dataset.screen === 'title' && event.key === 'Enter') {
      event.preventDefault(); showScreen('menu');
    } else if (game.dataset.screen === 'menu') {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault(); select(selected + (event.key === 'ArrowDown' ? 1 : -1));
      } else if (event.key === 'Enter') {
        event.preventDefault(); openDestination();
      }
    }
  });

  // The opening clip plays once. Native video playback holds its final frame.
  // Reveal the title prompt after the browser has loaded enough of the video.
  function revealTitle() {
    document.getElementById('fill').style.width = '100%';
    showScreen('title');
    openingVideo.play().catch(() => {});
  }
  if (openingVideo.readyState >= 2) {
    revealTitle();
  } else {
    openingVideo.addEventListener('canplay', revealTitle, { once: true });
    openingVideo.addEventListener('error', revealTitle, { once: true });
    window.setTimeout(revealTitle, 3500);
  }

  // Keep the existing assignment search hook intact; cards/data can be added
  // to #assignmentList and #projectList without changing this interaction.
  const searchInput = document.getElementById('searchInput');
  const assignmentList = document.getElementById('assignmentList');
  if (searchInput && assignmentList) {
    searchInput.addEventListener('input', () => {
      const query = searchInput.value.trim().toLowerCase();
      assignmentList.querySelectorAll('.card').forEach(card => {
        card.hidden = !card.textContent.toLowerCase().includes(query);
      });
    });
  }

  // Subtle ember drift, with a reduced-motion fallback.
  const canvas = document.getElementById('embers');
  const ctx = canvas?.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canvas && ctx && !reduceMotion) {
    const embers = Array.from({length: 48}, () => ({
      x: Math.random(), y: Math.random(), size: Math.random() * 1.8 + .5,
      speed: Math.random() * .0007 + .0002, alpha: Math.random() * .45 + .2
    }));
    let frame;
    function draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth, h = window.innerHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr; canvas.height = h * dpr;
        canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      embers.forEach(p => {
        p.y -= p.speed;
        if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
        ctx.fillStyle = `rgba(232,190,116,${p.alpha})`;
        ctx.fillRect(p.x * w, p.y * h, p.size, p.size);
      });
      frame = requestAnimationFrame(draw);
    }
    draw();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else draw();
    });
  }
})();