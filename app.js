/* ============================================================
   StreakKeeper — App Logic
   ============================================================ */

// ── State ────────────────────────────────────────────────────
const STATE_KEY = 'streakkeeper_v2';
let state = {
  days: 0,
  startDate: null,
  log: [],
  bestStreak: 0,
  goal: null,
};

// ── Milestones ───────────────────────────────────────────────
const MILESTONES = [
  { days: 7,   emoji: '🌱', name: 'First Week',  msg: 'One full week down. You\'re building something real!' },
  { days: 14,  emoji: '💪', name: '2 Weeks',     msg: 'Two weeks of consistency. That\'s discipline!' },
  { days: 21,  emoji: '🔥', name: '21 Days',     msg: 'Science says habits form in 21 days. You did it!' },
  { days: 30,  emoji: '🏅', name: '1 Month',     msg: 'A full month! You\'re unstoppable.' },
  { days: 50,  emoji: '⚡', name: '50 Days',     msg: '50 days of showing up. Legendary.' },
  { days: 100, emoji: '🏆', name: '100 Days',    msg: '100 DAYS! You are a different person now.' },
  { days: 200, emoji: '👑', name: '200 Days',    msg: 'Two hundred days. You are royalty.' },
  { days: 365, emoji: '🌟', name: 'One Year',    msg: 'A FULL YEAR. Hall of Fame. Absolute legend.' },
];

// Daily motivational quotes (rotates by day-of-year)
const DAILY_QUOTES = [
  '"The secret of getting ahead is getting started." — Mark Twain',
  '"Small daily improvements lead to stunning results." — Unknown',
  '"Do something today that your future self will thank you for." — Unknown',
  '"Fall seven times, stand up eight." — Japanese Proverb',
  '"Discipline is choosing between what you want now and what you want most." — Unknown',
  '"You don\'t have to be great to start, but you have to start to be great." — Zig Ziglar',
  '"The comeback is always stronger than the setback." — Unknown',
  '"Progress, not perfection." — Unknown',
  '"Every day you show up is a win." — Unknown',
  '"Consistency is the key that unlocks the door to success." — Unknown',
  '"One day or day one. You decide." — Unknown',
  '"The pain of discipline is less than the pain of regret." — Unknown',
  '"Push yourself, because no one else is going to do it for you." — Unknown',
  '"Today is day one. Make it count." — Unknown',
  '"Your future self is watching you right now through your memories." — Aubrey Marcus',
];

// Quotes for reset motivation
const RESET_QUOTES = [
  '"The comeback is always stronger than the setback." — Unknown',
  '"Fall seven times, stand up eight." — Japanese Proverb',
  '"Every day is a new beginning." — Unknown',
  '"You didn\'t come this far to only come this far." — Unknown',
  '"Progress, not perfection." — Unknown',
  '"Today is day one. Make it count." — Unknown',
  '"The best time to start was yesterday. The next best time is now." — Unknown',
];

// ── Load State ───────────────────────────────────────────────
function loadState() {
  try {
    const saved = localStorage.getItem(STATE_KEY);
    if (saved) state = JSON.parse(saved);
  } catch (e) { /* fresh start */ }
}

function saveState() {
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

// ── DOM Refs ─────────────────────────────────────────────────
const dayNumber       = document.getElementById('day-number');
const heroSince       = document.getElementById('hero-since');
const ringProgress    = document.getElementById('ring-progress');
const progressFill    = document.getElementById('progress-fill');
const progressGlow    = document.getElementById('progress-glow');
const progressTarget  = document.getElementById('progress-target');
const badgesGrid      = document.getElementById('badges-grid');
const logList         = document.getElementById('log-list');
const streakBadge     = document.getElementById('streak-badge');
const confettiCanvas  = document.getElementById('confetti-canvas');
const motivOverlay    = document.getElementById('motivation-overlay');
const motivCard       = document.getElementById('motivation-card');
const quoteText       = document.getElementById('quote-text');
const milestoneOverlay= document.getElementById('milestone-overlay');
const milestoneEmoji  = document.getElementById('milestone-emoji');
const milestoneTitle  = document.getElementById('milestone-title');
const milestoneMsg    = document.getElementById('milestone-msg');
const counterRing     = document.getElementById('counter-ring');
const bestStreakVal   = document.getElementById('best-streak-val');
const goalVal         = document.getElementById('goal-val');
const goalCard        = document.getElementById('goal-card');
const goalOverlay     = document.getElementById('goal-overlay');
const goalInput       = document.getElementById('goal-input');
const goalProgressWrap= document.getElementById('goal-progress-wrap');
const goalProgressFill= document.getElementById('goal-progress-fill');
const goalProgressLabel=document.getElementById('goal-progress-label');
const dailyQuoteText  = document.getElementById('daily-quote-text');

// Inject SVG gradient
document.querySelector('.ring-svg').insertAdjacentHTML('afterbegin', `
  <defs>
    <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%"   stop-color="#7c5cfc"/>
      <stop offset="100%" stop-color="#fc5c7d"/>
    </linearGradient>
  </defs>
`);

// ── Confetti Engine ──────────────────────────────────────────
const ctx = confettiCanvas.getContext('2d');
let confettiParticles = [];
let confettiAnim = null;

function resizeCanvas() {
  confettiCanvas.width  = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function launchConfetti(count = 80) {
  const colors = ['#7c5cfc','#fc5c7d','#f7c948','#2ddc84','#fff','#b0aaff'];
  for (let i = 0; i < count; i++) {
    confettiParticles.push({
      x: Math.random() * confettiCanvas.width,
      y: -10,
      vx: (Math.random() - 0.5) * 6,
      vy: Math.random() * 3 + 2,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      opacity: 1,
      shape: Math.random() > 0.5 ? 'rect' : 'circle',
    });
  }
  if (!confettiAnim) runConfetti();
}

function runConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiParticles = confettiParticles.filter(p => p.opacity > 0.01);
  confettiParticles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.08;
    p.rotation += p.rotationSpeed;
    p.opacity -= 0.006;
    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation * Math.PI / 180);
    ctx.fillStyle = p.color;
    if (p.shape === 'rect') {
      ctx.fillRect(-p.size/2, -p.size/4, p.size, p.size/2);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size/2, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
  });
  if (confettiParticles.length > 0) {
    confettiAnim = requestAnimationFrame(runConfetti);
  } else {
    confettiAnim = null;
  }
}

// ── UI: Ring Progress ─────────────────────────────────────────
function getNextMilestone(days) {
  return MILESTONES.find(m => m.days > days) || MILESTONES[MILESTONES.length - 1];
}

function getPrevMilestone(days) {
  let prev = null;
  for (const m of MILESTONES) {
    if (m.days <= days) prev = m;
  }
  return prev;
}

function updateRing(days) {
  const next  = getNextMilestone(days);
  const prev  = getPrevMilestone(days);
  const start = prev ? prev.days : 0;
  const end   = next.days;
  const pct   = Math.min((days - start) / (end - start), 1);
  const circumference = 628; // 2 * π * 100
  const offset = circumference * (1 - pct);
  ringProgress.style.strokeDashoffset = offset;
  // progress bar
  progressFill.style.width = (pct * 100) + '%';
  progressGlow.style.opacity = pct > 0.1 ? '1' : '0';
  progressTarget.textContent = `at ${end} days`;
}

// ── UI: Badges ────────────────────────────────────────────────
function renderBadges(days) {
  badgesGrid.innerHTML = '';
  MILESTONES.forEach(m => {
    const item = document.createElement('div');
    const unlocked = days >= m.days;
    item.className = 'badge-item ' + (unlocked ? 'unlocked' : 'locked');
    item.title = unlocked ? m.name : `Unlock at ${m.days} days`;
    item.innerHTML = `
      <span class="badge-emoji">${unlocked ? m.emoji : '🔒'}</span>
      <div class="badge-days">${m.days}d</div>
      <div class="badge-name">${unlocked ? m.name : '???'}</div>
    `;
    badgesGrid.appendChild(item);
  });
}

// ── UI: Log ───────────────────────────────────────────────────
function renderLog() {
  if (state.log.length === 0) {
    logList.innerHTML = '<li class="log-empty">No activity yet. Add your first day!</li>';
    return;
  }
  logList.innerHTML = '';
  [...state.log].reverse().slice(0, 20).forEach(entry => {
    const li = document.createElement('li');
    li.className = 'log-item';
    li.innerHTML = `
      <span class="log-icon">${entry.icon}</span>
      <span class="log-text">${entry.text}</span>
      <span class="log-time">${entry.time}</span>
    `;
    logList.appendChild(li);
  });
}

function addLog(icon, text) {
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  state.log.push({ icon, text, time });
  if (state.log.length > 50) state.log.shift();
}

// ── UI: Since Label ───────────────────────────────────────────
function updateSince() {
  if (!state.startDate) {
    heroSince.textContent = 'Start your journey today';
    return;
  }
  const start = new Date(state.startDate);
  const opts = { year: 'numeric', month: 'long', day: 'numeric' };
  heroSince.textContent = `Since ${start.toLocaleDateString(undefined, opts)}`;
}

// ── UI: Streak Badge ──────────────────────────────────────────
function updateStreakBadge(days) {
  const m = getPrevMilestone(days);
  streakBadge.textContent = m ? `${m.emoji} ${m.name}` : `Day ${days}`;
}

// ── Full Render ───────────────────────────────────────────────
function render() {
  const days = state.days;
  dayNumber.textContent = days;
  updateRing(days);
  renderBadges(days);
  renderLog();
  updateSince();
  updateStreakBadge(days);
  // Best Streak
  bestStreakVal.textContent = state.bestStreak || 0;
  // Goal
  if (state.goal) {
    goalVal.textContent = state.goal + 'd';
    goalProgressWrap.classList.remove('hidden');
    const pct = Math.min(days / state.goal, 1);
    goalProgressFill.style.width = (pct * 100) + '%';
    goalProgressLabel.textContent = `${days} / ${state.goal} days`;
  } else {
    goalVal.textContent = '—';
    goalProgressWrap.classList.add('hidden');
  }
  // Daily quote (index by day of year so it changes daily)
  const now = new Date();
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  dailyQuoteText.textContent = DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
}

// ── Pulse Ring Helper ─────────────────────────────────────────
function pulseRing() {
  counterRing.classList.remove('pulse');
  void counterRing.offsetWidth;
  counterRing.classList.add('pulse');
  counterRing.addEventListener('animationend', () => {
    counterRing.classList.remove('pulse');
  }, { once: true });
}

// ── Check Milestone ───────────────────────────────────────────
function checkMilestone(oldDays, newDays) {
  for (const m of MILESTONES) {
    if (oldDays < m.days && newDays >= m.days) {
      return m;
    }
  }
  return null;
}

// ── Show Milestone Overlay ────────────────────────────────────
function showMilestoneOverlay(m) {
  milestoneEmoji.textContent = m.emoji;
  milestoneTitle.textContent = m.name + '!';
  milestoneMsg.textContent   = m.msg;
  milestoneOverlay.classList.remove('hidden');
  launchConfetti(120);
}

// ── Show Reset Overlay ────────────────────────────────────────
function showResetOverlay() {
  const q = RESET_QUOTES[Math.floor(Math.random() * RESET_QUOTES.length)];
  quoteText.textContent = q;
  motivOverlay.classList.remove('hidden');
  // shake the overlaycard a tiny bit before showing
  motivCard.style.animation = 'none';
  void motivCard.offsetWidth;
  motivCard.style.animation = '';
}

// ── Add Days ──────────────────────────────────────────────────
function addDays(n) {
  const oldDays = state.days;
  if (!state.startDate) state.startDate = new Date().toISOString();
  state.days += n;
  // Update best streak
  if (state.days > (state.bestStreak || 0)) state.bestStreak = state.days;
  const milestone = checkMilestone(oldDays, state.days);
  // Check goal reached
  const goalReached = state.goal && oldDays < state.goal && state.days >= state.goal;
  addLog('📅', `Added ${n} day${n > 1 ? 's' : ''} → now at ${state.days} days`);
  saveState();
  render();
  pulseRing();
  if (milestone) {
    setTimeout(() => showMilestoneOverlay(milestone), 400);
    launchConfetti(80);
  }
  if (goalReached) {
    setTimeout(() => {
      milestoneEmoji.textContent = '🎯';
      milestoneTitle.textContent = 'Goal Smashed!';
      milestoneMsg.textContent = `You hit your ${state.goal}-day goal! Set a new one and keep going!`;
      milestoneOverlay.classList.remove('hidden');
      launchConfetti(150);
    }, milestone ? 2000 : 400);
  }
}

// ── Reset ─────────────────────────────────────────────────────
function doReset() {
  // Shake the ring
  counterRing.classList.add('shake');
  counterRing.addEventListener('animationend', () => counterRing.classList.remove('shake'), { once: true });

  addLog('↺', `Reset from ${state.days} days — starting fresh!`);
  state.days = 0;
  state.startDate = null;
  saveState();
  render();
  setTimeout(() => showResetOverlay(), 300);
}

// ── Event Listeners ───────────────────────────────────────────
document.getElementById('add-one-btn').addEventListener('click', () => {
  addDays(1);
});

document.getElementById('reset-btn').addEventListener('click', () => {
  doReset();
});

document.getElementById('overlay-close-btn').addEventListener('click', () => {
  motivOverlay.classList.add('hidden');
});

document.getElementById('milestone-close-btn').addEventListener('click', () => {
  milestoneOverlay.classList.add('hidden');
});

// ── Goal Modal ───────────────────────────────────────────────
function openGoalModal() {
  goalInput.value = state.goal || '';
  goalOverlay.classList.remove('hidden');
  setTimeout(() => goalInput.focus(), 300);
}
function closeGoalModal() {
  goalOverlay.classList.add('hidden');
}
goalCard.addEventListener('click', openGoalModal);
goalCard.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') openGoalModal(); });

document.getElementById('goal-save-btn').addEventListener('click', () => {
  const val = parseInt(goalInput.value, 10);
  if (!val || val < 1) return;
  state.goal = val;
  addLog('🎯', `Set a new goal: ${val} days`);
  saveState();
  render();
  closeGoalModal();
});

document.getElementById('goal-clear-btn').addEventListener('click', () => {
  state.goal = null;
  addLog('🗑️', 'Goal cleared');
  saveState();
  render();
  closeGoalModal();
});

document.getElementById('goal-close-btn').addEventListener('click', closeGoalModal);

goalOverlay.addEventListener('click', e => {
  if (e.target === goalOverlay) closeGoalModal();
});

goalInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('goal-save-btn').click();
});

// Close overlays on backdrop click
motivOverlay.addEventListener('click', (e) => {
  if (e.target === motivOverlay) motivOverlay.classList.add('hidden');
});
milestoneOverlay.addEventListener('click', (e) => {
  if (e.target === milestoneOverlay) milestoneOverlay.classList.add('hidden');
});

// ── Animated Particles BG ─────────────────────────────────────
(function initParticles() {
  const bg = document.getElementById('particles-bg');
  for (let i = 0; i < 18; i++) {
    const star = document.createElement('div');
    const size = Math.random() * 3 + 1;
    const x    = Math.random() * 100;
    const y    = Math.random() * 100;
    const dur  = 4 + Math.random() * 8;
    const del  = Math.random() * 8;
    star.style.cssText = `
      position:absolute;
      width:${size}px; height:${size}px;
      border-radius:50%;
      background:rgba(255,255,255,${0.1 + Math.random()*0.3});
      left:${x}%; top:${y}%;
      animation: twinkle ${dur}s ${del}s ease-in-out infinite alternate;
    `;
    bg.appendChild(star);
  }
  const style = document.createElement('style');
  style.textContent = `
    @keyframes twinkle {
      from { opacity: 0.1; transform: scale(0.8); }
      to   { opacity: 0.8; transform: scale(1.4); }
    }
  `;
  document.head.appendChild(style);
})();

// ── Init ──────────────────────────────────────────────────────
loadState();
render();
