/* ════════════════════════════════════════════════════════
   script.js — Suhani's Birthday Website
   All interactive features & animations
   ════════════════════════════════════════════════════════ */

'use strict';

/* ── Global State ── */
const STATE = {
  candlesBlown: false,
  isPlaying: false,
  currentQuote: 0,
  typewriterTimer: null,
  typewriterCharTimer: null,
};

/* ════════════════════════════════════════════════════════
   1. LOADING SCREEN
   ════════════════════════════════════════════════════════ */
window.addEventListener('DOMContentLoaded', () => {
  const loader = document.getElementById('loading-screen');
  const main   = document.getElementById('main-content');

  // Wait for loader bar animation (~2.4s) + a short buffer
  setTimeout(() => {
    loader.classList.add('fade-out');
    main.classList.remove('hidden');

    // Init everything after main is visible
    setTimeout(() => {
      loader.style.display = 'none';
      initAll();
    }, 800);
  }, 2800);
});

/* ════════════════════════════════════════════════════════
   2. MASTER INIT
   ════════════════════════════════════════════════════════ */
function initAll() {
  initStarryCanvas();
  initMouseHearts();
  initCountdown();
  initTypewriter();
  initReasonsCards();
  initCake();
  initMusicPlayer();
  initLoveLetter();
  initSurprise();
  initScrollReveal();
  initParallax();
}

/* ════════════════════════════════════════════════════════
   3. STARRY NIGHT + PARTICLE CANVAS
   ════════════════════════════════════════════════════════ */
function initStarryCanvas() {
  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');

  let W = canvas.width  = window.innerWidth;
  let H = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    buildStars();
    buildParticles();
  });

  /* ── Stars ── */
  let stars = [];
  const STAR_COUNT = 220;

  function buildStars() {
    stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.4 + 0.3,
      alpha: Math.random() * 0.7 + 0.1,
      speed: Math.random() * 0.004 + 0.001,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  /* ── Floating Particles (futuristic AI glow dots) ── */
  let particles = [];
  const PARTICLE_COUNT = 55;
  const COLORS = ['#ff4d8d', '#b06aff', '#1a3bff', '#ff87b2', '#d580ff'];

  function buildParticles() {
    particles = Array.from({ length: PARTICLE_COUNT }, () => createParticle());
  }

  function createParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 2.2 + 0.5,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.6 + 0.2,
      life: 0,
      maxLife: Math.random() * 300 + 200,
    };
  }

  buildStars();
  buildParticles();

  /* ── Shooting Stars ── */
  let shooters = [];

  function maybeAddShooter() {
    if (Math.random() < 0.004 && shooters.length < 3) {
      shooters.push({
        x: Math.random() * W * 0.7,
        y: Math.random() * H * 0.4,
        len: Math.random() * 120 + 60,
        speed: Math.random() * 8 + 5,
        alpha: 1,
        angle: Math.PI / 5,
      });
    }
  }

  /* ── Render Loop ── */
  let raf;
  function draw() {
    ctx.clearRect(0, 0, W, H);

    const now = Date.now() / 1000;

    // Draw stars
    for (const s of stars) {
      const a = s.alpha * (0.6 + 0.4 * Math.sin(now * s.speed * 40 + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(248,244,255,${a})`;
      ctx.fill();
    }

    // Draw shooting stars
    maybeAddShooter();
    for (let i = shooters.length - 1; i >= 0; i--) {
      const sh = shooters[i];
      ctx.save();
      ctx.globalAlpha = sh.alpha;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth   = 1.5;
      ctx.beginPath();
      ctx.moveTo(sh.x, sh.y);
      ctx.lineTo(sh.x - Math.cos(sh.angle) * sh.len, sh.y + Math.sin(sh.angle) * sh.len);
      // Gradient tail
      const grad = ctx.createLinearGradient(sh.x, sh.y, sh.x - Math.cos(sh.angle)*sh.len, sh.y + Math.sin(sh.angle)*sh.len);
      grad.addColorStop(0, 'rgba(255,255,255,0.9)');
      grad.addColorStop(1, 'rgba(176,106,255,0)');
      ctx.strokeStyle = grad;
      ctx.stroke();
      ctx.restore();

      sh.x += Math.cos(sh.angle) * sh.speed;
      sh.y += Math.sin(sh.angle) * sh.speed;
      sh.alpha -= 0.018;
      if (sh.alpha <= 0) shooters.splice(i, 1);
    }

    // Draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life++;

      // Fade in/out
      const halfLife = p.maxLife / 2;
      const alpha = p.life < halfLife
        ? (p.life / halfLife) * p.alpha
        : ((p.maxLife - p.life) / halfLife) * p.alpha;

      // Glow
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.shadowBlur  = 10;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.restore();

      if (p.life >= p.maxLife) particles[i] = createParticle();
    }

    raf = requestAnimationFrame(draw);
  }

  draw();

  // Stop RAF when tab is hidden to save resources
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else raf = requestAnimationFrame(draw);
  });
}

/* ════════════════════════════════════════════════════════
   4. FLOATING HEARTS ON MOUSE MOVE
   ════════════════════════════════════════════════════════ */
function initMouseHearts() {
  const container = document.getElementById('floating-hearts-container');
  const heartEmojis = ['❤️', '💕', '💖', '💗', '💝', '🩷', '✨'];
  let lastMove = 0;

  document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastMove < 100) return; // throttle
    lastMove = now;

    const heart = document.createElement('span');
    heart.classList.add('float-heart');
    heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
    heart.style.left = `${e.clientX - 10}px`;
    heart.style.top  = `${e.clientY - 10}px`;
    heart.style.fontSize = `${Math.random() * 0.8 + 0.8}rem`;
    container.appendChild(heart);

    // Remove after animation
    heart.addEventListener('animationend', () => heart.remove());
  });
}

/* ════════════════════════════════════════════════════════
   5. COUNTDOWN TIMER to 4th April
   ════════════════════════════════════════════════════════ */
function initCountdown() {
  const daysEl  = document.getElementById('count-days');
  const hoursEl = document.getElementById('count-hours');
  const minsEl  = document.getElementById('count-mins');
  const secsEl  = document.getElementById('count-secs');
  const status  = document.getElementById('countdown-status');

  function pad(n) { return String(n).padStart(2, '0'); }

  function tick() {
    const now     = new Date();
    // Target: April 4 of the current or next year at midnight
    let target = new Date(now.getFullYear(), 3, 4, 0, 0, 0, 0); // Month is 0-indexed
    if (now >= target) {
      target = new Date(now.getFullYear() + 1, 3, 4, 0, 0, 0, 0);
    }

    const diff = target - now;

    if (diff <= 0) {
      // It's her birthday TODAY!
      daysEl.textContent  = '00';
      hoursEl.textContent = '00';
      minsEl.textContent  = '00';
      secsEl.textContent  = '00';
      status.textContent  = '🎉 Today is the day! Happy Birthday Suhani! 🎉';
      return;
    }

    const days  = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins  = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs  = Math.floor((diff % (1000 * 60)) / 1000);

    daysEl.textContent  = pad(days);
    hoursEl.textContent = pad(hours);
    minsEl.textContent  = pad(mins);
    secsEl.textContent  = pad(secs);

    status.textContent = `${days === 0 ? 'Today is the day!' : `${days} day${days !== 1 ? 's' : ''} until`} 4th April — A date etched in my heart 💕`;
  }

  tick();
  setInterval(tick, 1000);
}

/* ════════════════════════════════════════════════════════
   6. TYPEWRITER LOVE MESSAGES
   ════════════════════════════════════════════════════════ */
const LOVE_QUOTES = [
  "In a world full of chaos, you are my calm.",
  "Every heartbeat of mine whispers your name, Suhani.",
  "You didn't just enter my life — you became my life.",
  "Your smile is the most beautiful thing I've ever seen.",
  "With you, even ordinary days feel like fairytales.",
  "I didn't know what home felt like until I found you.",
  "You are not just my love — you are my whole world.",
  "Happy Birthday to the girl who stole my heart completely.",
  "Loving you is the best thing I have ever done.",
  "You are my yesterday, today, and every tomorrow.",
];

function initTypewriter() {
  const el = document.getElementById('typewriter-text');
  let quoteIdx = 0;
  let charIdx  = 0;
  let deleting = false;
  const TYPING_SPEED  = 55;
  const DELETING_SPEED = 28;
  const PAUSE_AFTER   = 2500;
  const PAUSE_BEFORE  = 600;

  function type() {
    const quote = LOVE_QUOTES[quoteIdx];

    if (!deleting) {
      // Typing
      el.textContent = quote.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === quote.length) {
        // Done typing — pause then delete
        STATE.typewriterCharTimer = setTimeout(() => {
          deleting = true;
          STATE.typewriterCharTimer = setTimeout(type, DELETING_SPEED);
        }, PAUSE_AFTER);
        return;
      }
    } else {
      // Deleting
      el.textContent = quote.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        quoteIdx = (quoteIdx + 1) % LOVE_QUOTES.length;
        STATE.typewriterCharTimer = setTimeout(type, PAUSE_BEFORE);
        return;
      }
    }

    const speed = deleting ? DELETING_SPEED : TYPING_SPEED;
    STATE.typewriterCharTimer = setTimeout(type, speed);
  }

  type();
}

/* ════════════════════════════════════════════════════════
   7. REASONS I LOVE YOU CARDS
   ════════════════════════════════════════════════════════ */
const REASONS = [
  { icon: '😊', title: 'Your Smile',       desc: 'It lights up every room and every corner of my heart.' },
  { icon: '🧠', title: 'Your Intelligence', desc: 'The way your mind works leaves me in constant awe.' },
  { icon: '💫', title: 'Your Kindness',     desc: 'Your compassion for others makes me love you more each day.' },
  { icon: '🎤', title: 'Your Laughter',     desc: 'It is the most beautiful music I've ever heard.' },
  { icon: '🌙', title: 'Your Calm',         desc: 'You are my peace in every storm.' },
  { icon: '🌸', title: 'Your Heart',        desc: 'Big enough to love deeply, strong enough to heal everything.' },
  { icon: '✨', title: 'Your Dreams',       desc: 'Watching you chase your dreams inspires me to be better.' },
  { icon: '🤝', title: 'Your Loyalty',      desc: 'I trust you with everything I am and everything I have.' },
  { icon: '💋', title: 'Your Love',         desc: 'Being loved by you is the greatest privilege of my life.' },
  { icon: '🌟', title: 'Everything',        desc: 'Honestly? Every single thing about you — just you.' },
];

function initReasonsCards() {
  const grid = document.getElementById('reasons-grid');

  REASONS.forEach((r, i) => {
    const card = document.createElement('div');
    card.className = 'reason-card glass-card';
    card.style.transitionDelay = `${i * 0.07}s`;
    card.innerHTML = `
      <span class="reason-icon">${r.icon}</span>
      <span class="reason-num">#${String(i + 1).padStart(2, '0')}</span>
      <p class="reason-title">${r.title}</p>
      <p class="reason-desc">${r.desc}</p>
    `;
    grid.appendChild(card);
  });

  // Observe for scroll-reveal
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.reason-card').forEach(card => observer.observe(card));
}

/* ════════════════════════════════════════════════════════
   8. INTERACTIVE CAKE + CONFETTI
   ════════════════════════════════════════════════════════ */
function initCake() {
  const cakeWrap   = document.getElementById('cake-wrap');
  const flames     = document.querySelectorAll('.flame');
  const instruction = document.getElementById('cake-instruction');

  let blownCount = 0;

  cakeWrap.addEventListener('click', () => {
    if (STATE.candlesBlown) return;

    // Blow out next unlit candle
    const nextFlame = Array.from(flames).find(f => !f.classList.contains('out'));
    if (nextFlame) {
      nextFlame.classList.add('out');
      blownCount++;
    }

    if (blownCount >= flames.length) {
      STATE.candlesBlown = true;
      instruction.textContent = '🎉 Your wish is sent to the stars! May it come true, Suhani! ⭐';
      triggerConfetti();
    } else {
      instruction.textContent = `Keep going! ${flames.length - blownCount} candle${flames.length - blownCount !== 1 ? 's' : ''} left! 🕯️`;
    }
  });

  // Keyboard support
  cakeWrap.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      cakeWrap.click();
    }
  });
}

/* ── Confetti Burst ── */
function triggerConfetti() {
  const container = document.getElementById('confetti-container');
  const colors    = ['#ff4d8d', '#b06aff', '#1a3bff', '#ffde59', '#ff87b2', '#ffffff', '#d580ff'];
  const count     = 160;

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    piece.classList.add('confetti-piece');
    piece.style.left             = `${Math.random() * 100}%`;
    piece.style.top              = `${Math.random() * -20}px`;
    piece.style.background       = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width            = `${Math.random() * 10 + 6}px`;
    piece.style.height           = `${Math.random() * 10 + 6}px`;
    piece.style.borderRadius     = Math.random() > 0.5 ? '50%' : '2px';
    piece.style.animationDuration = `${Math.random() * 2.5 + 1.5}s`;
    piece.style.animationDelay   = `${Math.random() * 0.8}s`;
    container.appendChild(piece);
  }

  // Clean up after animations finish
  setTimeout(() => {
    container.innerHTML = '';
  }, 5000);
}

/* ════════════════════════════════════════════════════════
   9. MUSIC PLAYER
   ════════════════════════════════════════════════════════ */
function initMusicPlayer() {
  const audio       = document.getElementById('audio-player');
  const playBtn     = document.getElementById('play-btn');
  const prevBtn     = document.getElementById('prev-btn');
  const nextBtn     = document.getElementById('next-btn');
  const volSlider   = document.getElementById('volume-slider');
  const progressBar = document.getElementById('progress-bar');
  const progFill    = document.getElementById('progress-fill');
  const vinyl       = document.getElementById('vinyl');

  audio.volume = 0.6;

  function togglePlay() {
    if (audio.src.includes('your-song.mp3') && !audio.src.startsWith('blob')) {
      // No real audio loaded — just animate for demo
      STATE.isPlaying = !STATE.isPlaying;
      playBtn.textContent = STATE.isPlaying ? '⏸' : '▶';
      vinyl.classList.toggle('playing', STATE.isPlaying);
      return;
    }

    if (STATE.isPlaying) {
      audio.pause();
      STATE.isPlaying = false;
    } else {
      audio.play().catch(() => {}); // catch autoplay restriction
      STATE.isPlaying = true;
    }

    playBtn.textContent = STATE.isPlaying ? '⏸' : '▶';
    vinyl.classList.toggle('playing', STATE.isPlaying);
  }

  playBtn.addEventListener('click', togglePlay);

  // Volume
  volSlider.addEventListener('input', () => {
    audio.volume = volSlider.value;
  });

  // Progress bar
  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    progFill.style.width = `${pct}%`;
  });

  progressBar.addEventListener('click', (e) => {
    if (!audio.duration) return;
    const rect = progressBar.getBoundingClientRect();
    const pct  = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * audio.duration;
  });

  // Prev/Next (for multi-song support — placeholders here)
  prevBtn.addEventListener('click', () => {
    if (audio.duration) audio.currentTime = 0;
  });

  nextBtn.addEventListener('click', () => {
    if (audio.duration) { audio.currentTime = 0; audio.pause(); STATE.isPlaying = false; }
    playBtn.textContent = '▶';
    vinyl.classList.remove('playing');
  });

  // Auto-update play state on audio end
  audio.addEventListener('ended', () => {
    STATE.isPlaying = false;
    playBtn.textContent = '▶';
    vinyl.classList.remove('playing');
    progFill.style.width = '0%';
  });
}

/* ════════════════════════════════════════════════════════
   10. LOVE LETTER POPUP
   ════════════════════════════════════════════════════════ */
function initLoveLetter() {
  const overlay  = document.getElementById('love-letter-overlay');
  const openBtn  = document.getElementById('open-letter-btn');
  const closeBtn = document.getElementById('close-letter');

  openBtn.addEventListener('click', () => {
    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  });

  closeBtn.addEventListener('click', closeLetter);

  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeLetter();
  });

  function closeLetter() {
    overlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // Keyboard close
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !overlay.classList.contains('hidden')) closeLetter();
  });
}

/* ════════════════════════════════════════════════════════
   11. SURPRISE BUTTON
   ════════════════════════════════════════════════════════ */
function initSurprise() {
  const surpriseBtn    = document.getElementById('surprise-btn');
  const overlay        = document.getElementById('surprise-overlay');
  const closeBtn       = document.getElementById('close-surprise');
  const rainContainer  = document.getElementById('surprise-hearts-rain');
  const heartEmojis    = ['❤️', '💖', '💕', '🩷', '💗', '💝', '🌸'];

  let rainInterval;

  function startRain() {
    rainInterval = setInterval(() => {
      const h = document.createElement('span');
      h.classList.add('rain-heart');
      h.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
      h.style.left   = `${Math.random() * 100}%`;
      h.style.animationDuration = `${Math.random() * 3 + 2}s`;
      h.style.fontSize = `${Math.random() * 1.5 + 1}rem`;
      h.style.animationDelay = `${Math.random() * 0.5}s`;
      rainContainer.appendChild(h);
      // Remove to avoid DOM bloat
      h.addEventListener('animationend', () => h.remove());
    }, 150);
  }

  function stopRain() {
    clearInterval(rainInterval);
    rainContainer.innerHTML = '';
  }

  surpriseBtn.addEventListener('click', () => {
    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    startRain();
    triggerConfetti();
  });

  closeBtn.addEventListener('click', closeOverlay);

  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeOverlay();
  });

  function closeOverlay() {
    overlay.classList.add('hidden');
    document.body.style.overflow = '';
    stopRain();
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !overlay.classList.contains('hidden')) closeOverlay();
  });
}

/* ════════════════════════════════════════════════════════
   12. SCROLL REVEAL (IntersectionObserver)
   ════════════════════════════════════════════════════════ */
function initScrollReveal() {
  // Apply reveal class to key sections
  const targets = document.querySelectorAll(
    '#countdown-section, #typewriter-section, #gallery-section, ' +
    '#reasons-section, #cake-section, #music-section, ' +
    '.gallery-card, .countdown-cell'
  );

  targets.forEach(el => {
    el.classList.add('reveal');
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        io.unobserve(entry.target); // once only
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(el => io.observe(el));
}

/* ════════════════════════════════════════════════════════
   13. PARALLAX SCROLLING (hero + subtle section offsets)
   ════════════════════════════════════════════════════════ */
function initParallax() {
  const hero = document.getElementById('hero');

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        // Parallax on hero inner content
        const inner = hero.querySelector('.hero-inner');
        if (inner) {
          inner.style.transform = `translateY(${scrollY * 0.22}px)`;
          inner.style.opacity   = Math.max(0, 1 - scrollY / 600);
        }
        ticking = false;
      });
      ticking = true;
    }
  });
}

/* ════════════════════════════════════════════════════════
   UTILITY: Debounce
   ════════════════════════════════════════════════════════ */
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
