/* =========================================================
   HITT.EXE — GAMIFIED PORTFOLIO — MAIN SCRIPT
   ========================================================= */

'use strict';

/* ─── GLOBAL STATE ──────────────────────────────────────── */
const State = {
  score: 0,
  xp: 0,
  xpMax: 500,
  level: 1,
  skillsCollected: 0,
  skillsTotal: 12,
  hiScore: parseInt(localStorage.getItem('hitt_hiscore') || '0'),
  notifTimer: null,
};

/* ─── UTILITY ───────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function pad(n, len = 6) {
  return String(n).padStart(len, '0');
}

/* ─── CURSOR ────────────────────────────────────────────── */
(function initCursor() {
  const cursor = $('#cursor');
  const trail  = $('#cursor-trail');
  if (!cursor) return;

  let mx = 0, my = 0, tx = 0, ty = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  // Smooth trail
  (function loopTrail() {
    tx += (mx - tx) * 0.14;
    ty += (my - ty) * 0.14;
    trail.style.left = tx + 'px';
    trail.style.top  = ty + 'px';
    requestAnimationFrame(loopTrail);
  })();

  // Enlarge on interactive elements
  const hoverSel = 'a,button,.skill-node,.project-card,.badge-card,.cert-card,.social-card,.stat-card';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverSel)) cursor.classList.add('hover-big');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverSel)) cursor.classList.remove('hover-big');
  });
})();

/* ─── PARTICLES ─────────────────────────────────────────── */
(function initParticles() {
  const wrap = $('#particles');
  if (!wrap) return;
  const count = 28;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const hue = Math.random() > .5 ? '#00ffe7' : '#ffd700';
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      background: ${hue};
      width: ${1 + Math.random() * 2}px;
      height: ${1 + Math.random() * 2}px;
      animation-duration: ${6 + Math.random() * 12}s;
      animation-delay: ${Math.random() * -14}s;
    `;
    wrap.appendChild(p);
  }
})();

/* ─── HUD UPDATER ───────────────────────────────────────── */
function updateHUD() {
  const pct = (State.xp / State.xpMax) * 100;
  const fill   = $('#xpFill');
  const xpText = $('#xpText');
  const score  = $('#scoreDisplay');
  const lvl    = $('#levelDisplay');
  const fScore = $('#finalScore');

  if (fill)   fill.style.width = pct + '%';
  if (xpText) xpText.textContent = State.xp + ' / ' + State.xpMax;
  if (score)  score.textContent  = pad(State.score);
  if (lvl)    lvl.textContent    = pad(State.level, 2);
  if (fScore) fScore.textContent = pad(State.score);
}

/* ─── SCORE / XP ────────────────────────────────────────── */
function addScore(pts, msg, anchorEl, icon = '⚡') {
  if (!pts) return;
  State.score += pts;
  State.xp = Math.min(State.xp + pts, State.xpMax);

  // Level up
  const newLvl = Math.floor(State.xp / (State.xpMax / 10)) + 1;
  if (newLvl > State.level) {
    State.level = newLvl;
    showNotif('⬆ LEVEL UP!', `You reached Level ${pad(State.level, 2)}!`, '🌟');
  }

  updateHUD();

  // Floating popup
  if (anchorEl) {
    const r = anchorEl.getBoundingClientRect();
    const popup = document.createElement('div');
    popup.className = 'score-popup';
    popup.textContent = '+' + pts + ' XP';
    popup.style.left = (r.left + r.width / 2 - 24) + 'px';
    popup.style.top  = (r.top  + window.scrollY - 10) + 'px';
    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), 1700);
  }

  showNotif('XP EARNED', msg, icon);
}

/* ─── NOTIFICATION ──────────────────────────────────────── */
function showNotif(title, body, icon = '⚡') {
  const n  = $('#notification');
  const t  = $('#notifTitle');
  const b  = $('#notifBody');
  const ic = $('#notifIcon');
  if (!n) return;

  if (t)  t.textContent  = title;
  if (b)  b.textContent  = body;
  if (ic) ic.textContent = icon;

  n.classList.add('show');
  clearTimeout(State.notifTimer);
  State.notifTimer = setTimeout(() => n.classList.remove('show'), 3200);
}

/* ─── TYPED TITLE EFFECT ────────────────────────────────── */
(function initTypedTitle() {
  const el = $('#typedTitle');
  if (!el) return;

  const titles = [
    'LVL 3 DEVELOPER',
    'FLUTTER ENGINEER',
    'CS UNDERGRAD (AI)',
    'CLOUD APPRENTICE',
    'PROBLEM SLAYER',
  ];

  let tIdx = 0, cIdx = 0, deleting = false;

  function tick() {
    const current = titles[tIdx];
    if (deleting) {
      el.textContent = current.slice(0, --cIdx);
      if (cIdx === 0) {
        deleting = false;
        tIdx = (tIdx + 1) % titles.length;
        setTimeout(tick, 500);
        return;
      }
      setTimeout(tick, 40);
    } else {
      el.textContent = current.slice(0, ++cIdx);
      if (cIdx === current.length) {
        deleting = true;
        setTimeout(tick, 2200);
        return;
      }
      setTimeout(tick, 80);
    }
  }

  setTimeout(tick, 3200);
})();

/* ─── COUNTER ANIMATION ─────────────────────────────────── */
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const duration = 1800;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const val = Math.round(ease * target);
    el.textContent = val + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

/* ─── SKILL NODES ───────────────────────────────────────── */
(function initSkills() {
  const nodes = $$('.skill-node');
  const collected = new Set();

  nodes.forEach(node => {
    // Animate bar on scroll
    const fill = $('.sn-fill', node);
    const colors = node.dataset.color.split(',');
    if (fill) {
      fill.style.background = `linear-gradient(90deg, ${colors[0]}, ${colors[1]})`;
    }

    node.addEventListener('click', () => {
      const skill = node.dataset.skill;
      if (collected.has(skill)) {
        showNotif('ALREADY IN ARSENAL', skill + ' is already collected!', '⚠');
        return;
      }
      collected.add(skill);
      node.classList.add('collected');
      State.skillsCollected++;

      // Update collection bar
      const pct = (State.skillsCollected / State.skillsTotal) * 100;
      const sfill = $('#skillsFill');
      const scount = $('#skillsCount');
      if (sfill)  sfill.style.width = pct + '%';
      if (scount) scount.textContent = `${State.skillsCollected} / ${State.skillsTotal}`;

      addScore(parseInt(node.dataset.pts), `⚡ SKILL ACQUIRED: ${skill}!`, node, '⚡');
    });
  });
})();

/* ─── PROJECT CARDS ─────────────────────────────────────── */
(function initProjects() {
  $$('.project-card').forEach(card => {
    card.addEventListener('click', () => {
      const pts = parseInt(card.dataset.pts || 0);
      const name = $('.pc-name', card)?.textContent || 'Project';
      addScore(pts, `QUEST SELECTED: ${name}`, card, '🗺');
    });
  });
})();

/* ─── ACHIEVEMENTS ──────────────────────────────────────── */
(function initBadges() {
  $$('.badge-card').forEach(card => {
    card.addEventListener('click', () => {
      const pts = parseInt(card.dataset.pts || 0);
      const name = $('.badge-name', card)?.textContent || 'Badge';
      if (card.classList.contains('locked')) {
        showNotif('LOCKED', 'Keep exploring to unlock this!', '🔒');
        return;
      }
      addScore(pts, `BADGE INSPECTED: ${name}`, card, '🏅');
    });
  });
})();

/* ─── CERTIFICATIONS ────────────────────────────────────── */
(function initCerts() {
  $$('.cert-card').forEach(card => {
    card.addEventListener('click', () => {
      const pts = parseInt(card.dataset.pts || 0);
      const name = $('.cert-name', card)?.textContent || 'Cert';
      if (card.classList.contains('pending')) {
        showNotif('PENDING', 'This certification is in progress!', '⏳');
        return;
      }
      addScore(pts, `POWER-UP VIEWED: ${name}`, card, '🔑');
    });
  });
})();

/* ─── SOCIAL / CONTACT CARDS ────────────────────────────── */
(function initSocial() {
  $$('.social-card').forEach(card => {
    card.addEventListener('click', () => {
      const pts = parseInt(card.dataset.pts || 0);
      const name = $('.sc-name', card)?.textContent || 'Social';
      addScore(pts, `CONNECTION MADE: ${name}`, card, '🔗');
    });
  });

  // Contact form
  const form  = $('#contactForm');
  const btn   = $('#cfSubmit');
  const success = $('#cfSuccess');

  if (btn) {
    btn.addEventListener('click', () => {
      const name  = $('#cfName')?.value.trim();
      const email = $('#cfEmail')?.value.trim();
      const msg   = $('#cfMessage')?.value.trim();

      if (!name || !email || !msg) {
        showNotif('INCOMPLETE', 'Please fill all required fields.', '⚠');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showNotif('INVALID EMAIL', 'Please enter a valid email address.', '⚠');
        return;
      }

      if (success) success.classList.add('show');
      addScore(25, '📨 MESSAGE SENT! +25 XP', btn, '📨');
      setTimeout(() => { if (success) success.classList.remove('show'); }, 5000);
    });
  }
})();

/* ─── SCROLL REVEAL ─────────────────────────────────────── */
(function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');

      // Animate skill bars
      $$('.sn-fill', entry.target).forEach(fill => {
        const node = fill.closest('.skill-node');
        const w = node?.dataset.w || '0';
        setTimeout(() => { fill.style.width = w + '%'; }, 200);
      });

      // Animate counters
      $$('.stat-num[data-target]', entry.target).forEach(animateCounter);

      obs.unobserve(entry.target);
    });
  }, { threshold: 0.1 });

  $$('.reveal').forEach(el => obs.observe(el));
})();

/* ─── HERO COUNTERS (immediate) ─────────────────────────── */
(function initHeroCounters() {
  const obsH = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      $$('.stat-num[data-target]', entry.target).forEach(animateCounter);
      obsH.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  const hero = $('#hero');
  if (hero) obsH.observe(hero);
})();

/* ─── NAV ACTIVE STATE & SIDE PROGRESS ─────────────────── */
(function initScrollSpy() {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');
  const spDots   = $$('.sp-dot');

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;

      navLinks.forEach(l => {
        l.classList.toggle('active', l.getAttribute('href') === '#' + id);
      });
      spDots.forEach(d => {
        d.classList.toggle('active', d.dataset.target === id);
      });
    });
  }, { rootMargin: '-45% 0px -45% 0px' });

  sections.forEach(s => obs.observe(s));
})();

/* ─── HAMBURGER ─────────────────────────────────────────── */
(function initHamburger() {
  const btn = $('#hamburger');
  const nav = $('#mainNav');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    btn.classList.toggle('open');
    nav.classList.toggle('open');
  });

  // Close on nav link click
  $$('.nav-link', nav).forEach(link => {
    link.addEventListener('click', () => {
      btn.classList.remove('open');
      nav.classList.remove('open');
    });
  });
})();

/* ─── WELCOME NOTIFICATION ──────────────────────────────── */
setTimeout(() => {
  showNotif('WELCOME, PLAYER!', 'Explore sections to earn XP and unlock badges!', '🎮');
}, 4500);

/* =========================================================
   MINIGAME ENGINE
   ========================================================= */
const GameEngine = (() => {
  const canvas = /** @type {HTMLCanvasElement} */ ($('#gameCanvas'));
  if (!canvas) return { start() {} };

  const ctx    = canvas.getContext('2d');
  const overlay = $('#gameOverlay');
  const goTitle = $('#goTitle');
  const goSub   = $('#goSub');
  const goBtn   = $('#goBtn');

  // DOM refs
  const bugCountEl   = $('#bugCount');
  const livesEl      = $('#livesDisplay');
  const gameLevelEl  = $('#gameLevel');
  const hiScoreEl    = $('#hiScore');

  if (hiScoreEl) hiScoreEl.textContent = State.hiScore;

  // Game state
  let running  = false;
  let bugCount = 0;
  let lives    = 3;
  let gameLevel = 1;
  let frameId;
  let spawnTimer = 0;
  let spawnRate  = 90; // frames between spawns

  const W = canvas.width;
  const H = canvas.height;

  const player = { x: W / 2 - 16, y: H - 56, w: 32, h: 32, speed: 5.5 };
  let items = [];
  const keys = {};

  // Touch support
  let touchStartX = 0;
  let touchDir    = 0;

  canvas.addEventListener('touchstart',  e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  canvas.addEventListener('touchmove',   e => {
    const dx = e.touches[0].clientX - touchStartX;
    touchDir = dx > 10 ? 1 : dx < -10 ? -1 : 0;
  }, { passive: true });
  canvas.addEventListener('touchend',    () => { touchDir = 0; }, { passive: true });

  document.addEventListener('keydown', e => { keys[e.key] = true; });
  document.addEventListener('keyup',   e => { keys[e.key] = false; });

  function resetGame() {
    bugCount  = 0;
    lives     = 3;
    gameLevel = 1;
    spawnRate = 90;
    items     = [];
    player.x  = W / 2 - 16;
    updateGameUI();
  }

  function updateGameUI() {
    if (bugCountEl)  bugCountEl.textContent  = bugCount;
    if (livesEl)     livesEl.textContent      = '❤'.repeat(Math.max(0, lives));
    if (gameLevelEl) gameLevelEl.textContent  = gameLevel;
    if (hiScoreEl)   hiScoreEl.textContent    = State.hiScore;
  }

  function spawnItem() {
    const isBug   = Math.random() < (0.55 + gameLevel * 0.02);
    const isPower = Math.random() < 0.06;
    items.push({
      x:     8 + Math.random() * (W - 24),
      y:     -24,
      type:  isPower ? 'power' : isBug ? 'bug' : 'virus',
      speed: (2 + Math.random() * 1.5) * (1 + gameLevel * 0.15),
    });
  }

  function drawBackground() {
    ctx.fillStyle = '#050a0f';
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(0,255,231,0.07)';
    ctx.lineWidth   = 0.5;
    const gs = 40;
    for (let x = 0; x < W; x += gs) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += gs) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }

  function drawPlayer() {
    const x = player.x, y = player.y;

    // Glow
    ctx.save();
    ctx.shadowColor = '#00ffe7';
    ctx.shadowBlur  = 12;

    // Ship body
    ctx.fillStyle = '#00ffe7';
    ctx.beginPath();
    ctx.moveTo(x + 16, y);
    ctx.lineTo(x + 28, y + 28);
    ctx.lineTo(x + 16, y + 22);
    ctx.lineTo(x + 4,  y + 28);
    ctx.closePath();
    ctx.fill();

    // Cockpit
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(x + 16, y + 12, 5, 0, Math.PI * 2);
    ctx.fill();

    // Engine flame
    const flame = Math.sin(Date.now() / 60) * 4;
    ctx.fillStyle = '#ff6b35';
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 26);
    ctx.lineTo(x + 16, y + 34 + flame);
    ctx.lineTo(x + 22, y + 26);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  const EMOJI_MAP = { bug: '🐛', virus: '💀', power: '⚡' };

  function drawItem(item) {
    ctx.font = '20px serif';
    ctx.fillText(EMOJI_MAP[item.type] || '?', item.x, item.y + 20);
  }

  function drawHUD() {
    ctx.fillStyle = 'rgba(0,255,231,0.6)';
    ctx.font = '9px "Share Tech Mono"';
    ctx.fillText('← ARROW KEYS / A·D TO MOVE →', W / 2 - 88, H - 8);
  }

  function checkCollision(item) {
    return (
      item.x < player.x + player.w &&
      item.x + 24 > player.x &&
      item.y < player.y + player.h &&
      item.y + 24 > player.y
    );
  }

  function endGame() {
    running = false;
    cancelAnimationFrame(frameId);

    if (bugCount > State.hiScore) {
      State.hiScore = bugCount;
      localStorage.setItem('hitt_hiscore', bugCount);
    }
    updateGameUI();

    // Show overlay
    if (goTitle) goTitle.textContent = bugCount > 0 ? '🏆 GAME OVER' : '💀 GAME OVER';
    if (goSub)   goSub.textContent   = `Bugs squashed: ${bugCount} · XP earned: ${bugCount * 10}`;
    if (goBtn)   goBtn.textContent   = '▶ PLAY AGAIN';
    overlay?.classList.remove('hidden');
  }

  function loop() {
    if (!running) return;
    frameId = requestAnimationFrame(loop);

    drawBackground();

    // Move player
    const spd = player.speed;
    if ((keys['ArrowLeft']  || keys['a'] || touchDir === -1) && player.x > 0)        player.x -= spd;
    if ((keys['ArrowRight'] || keys['d'] || touchDir ===  1) && player.x < W - player.w) player.x += spd;

    drawPlayer();

    // Spawn
    spawnTimer++;
    if (spawnTimer >= spawnRate) {
      spawnItem();
      spawnTimer = 0;
    }

    // Update & draw items
    items = items.filter(item => {
      item.y += item.speed;
      drawItem(item);

      if (checkCollision(item)) {
        if (item.type === 'bug') {
          bugCount++;
          addScore(10, '🐛 BUG SQUASHED! +10 XP', canvas, '🐛');
          // Level up every 10 bugs
          if (bugCount % 10 === 0) {
            gameLevel++;
            spawnRate = Math.max(35, spawnRate - 8);
            showNotif('LEVEL UP!', `Game Level ${gameLevel} — things just got faster!`, '⬆');
          }
          updateGameUI();
        } else if (item.type === 'virus') {
          lives--;
          updateGameUI();
          if (lives <= 0) { endGame(); return false; }
        } else if (item.type === 'power') {
          addScore(25, '⚡ POWER-UP COLLECTED! +25 XP', canvas, '⚡');
        }
        return false;
      }
      return item.y < H + 30;
    });

    drawHUD();
  }

  function start() {
    resetGame();
    overlay?.classList.add('hidden');
    running = true;
    loop();
    addScore(5, '🎮 ARCADE CHALLENGE STARTED!', canvas, '🎮');
  }

  // Wire up button
  if (goBtn) goBtn.addEventListener('click', start);

  return { start };
})();

/* ─── INIT ──────────────────────────────────────────────── */
updateHUD();

/* end of main.js */
