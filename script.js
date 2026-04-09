/* ===================================================================
   NOVASHIFT — script.js
   State Management, Navigation, Validation, Animations
   =================================================================== */

// ── GLOBAL STATE ──────────────────────────────────────────────────
const state = {
  name: '',
  email: '',
  destination: '',
  timePeriod: 'past',
  day: '',
  month: '',
  year: '',
  stability: 90,
  days: 5,
  hours: 6,
  returnSame: true,
  returnLocation: '',
  currentScreen: 'welcome',
};

// ── SCREEN MAP (ID ↔ logical name) ────────────────────────────────
const SCREENS = {
  'welcome':          'screen-welcome',
  'identity':         'screen-identity',
  'identity-confirm': 'screen-identity-confirm',
  'destination':      'screen-destination',
  'time':             'screen-time',
  'safety':           'screen-safety',
  'duration':         'screen-duration',
  'return':           'screen-return',
  'summary':          'screen-summary',
  'error-email':      'screen-error-email',
  'error-loctime':    'screen-error-loctime',
  'launch':           'screen-launch',
  'arrival':          'screen-arrival',
};

// ── NAVIGATION ────────────────────────────────────────────────────
function goTo(screenName, skipPre = false) {
  if (!SCREENS[screenName]) return console.warn('Unknown screen:', screenName);

  const current = document.querySelector('.screen.active');
  const next    = document.getElementById(SCREENS[screenName]);
  if (!next || current === next) return;

  // Pre-populate destination screens with current state
  if (!skipPre) prepareScreen(screenName);

  // Exit animation on current
  if (current) {
    current.classList.add('exiting');
    setTimeout(() => {
      current.classList.remove('active', 'exiting');
    }, 300);
  }

  // Enter next after slight delay for smoother transition
  setTimeout(() => {
    next.classList.add('active');
    state.currentScreen = screenName;
  }, 180);
}

// ── PREP SCREENS WITH STATE DATA ─────────────────────────────────
function prepareScreen(name) {
  switch (name) {
    case 'identity': {
      // Bug #1 fix: clear inputs and reset helper text each time screen loads
      const nameInput  = document.getElementById('input-name');
      const emailInput = document.getElementById('input-email');
      const nameHelper = document.getElementById('name-helper');
      const emailHelper= document.getElementById('email-helper');
      if (nameInput)  { nameInput.value  = state.name;  nameInput.classList.remove('success','error'); }
      if (emailInput) { emailInput.value = state.email; emailInput.classList.remove('success','error'); }
      // Only reset helper text to default blue if the field is currently empty
      if (nameInput && !nameInput.value) {
        if (nameHelper) { nameHelper.className = 'helper-text info'; nameHelper.textContent = 'Your name will be encoded into the temporal manifest.'; }
      } else if (nameInput && nameInput.value) {
        validateName();
      }
      if (emailInput && !emailInput.value) {
        if (emailHelper) { emailHelper.className = 'helper-text info'; emailHelper.textContent = 'Used for timeline event notifications and emergency retrieval.'; }
      } else if (emailInput && emailInput.value) {
        validateEmail();
      }
      break;
    }

    case 'identity-confirm':
      setText('confirm-name',  state.name  || '—');
      setText('confirm-email', state.email || '—');
      break;

    case 'safety':
      computeStability();
      break;

    case 'summary':
      populateSummary();
      break;

    case 'arrival':
      populateArrival();
      break;

    case 'error-email':
      setText('err-email-display', state.email || '(empty)');
      break;

    case 'error-loctime':
      setText('err-loc-display', state.destination || '(unknown destination)');
      break;
  }
}

// ── HELPERS ───────────────────────────────────────────────────────
function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function setHTML(id, val) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = val;
}

// ── STARFIELD GENERATOR ───────────────────────────────────────────
function generateStars() {
  const sf = document.getElementById('starfield');
  for (let i = 0; i < 180; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    const size = Math.random() * 2.5 + 0.5;
    star.style.cssText = `
      width:${size}px; height:${size}px;
      top:${Math.random() * 100}%;
      left:${Math.random() * 100}%;
      --dur:${(Math.random() * 5 + 2).toFixed(1)}s;
      --delay:${(Math.random() * 4).toFixed(1)}s;
      --min-op:${(Math.random() * 0.15 + 0.05).toFixed(2)};
      --max-op:${(Math.random() * 0.5 + 0.4).toFixed(2)};
    `;
    sf.appendChild(star);
  }
}

// ── ANIMATE WELCOME BAR ───────────────────────────────────────────
function animateWelcomeBar() {
  const bar = document.getElementById('welcome-bar');
  if (!bar) return;
  let w = 0;
  const iv = setInterval(() => {
    w += 1.5;
    if (w >= 65) { clearInterval(iv); }
    bar.style.width = w + '%';
  }, 30);
}

// ── START JOURNEY ─────────────────────────────────────────────────
function startJourney() {
  const btn = document.getElementById('btn-start');
  btn.textContent = '⚡  Initiating…';
  btn.disabled = true;
  btn.style.opacity = '0.7';
  setTimeout(() => {
    btn.textContent = '⚡  Start Time Travel';
    btn.disabled = false;
    btn.style.opacity = '';
    goTo('identity');
  }, 900);
}

// ── POPULATE DAYS DROPDOWN (max days per month) ───────────────────
function populateDayDropdown() {
  const sel = document.getElementById('sel-day');
  if (!sel) return;
  for (let i = 1; i <= 31; i++) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = String(i).padStart(2, '0');
    sel.appendChild(opt);
  }
}

// Returns max days for a given month (1-based). Uses year for Feb leap check.
function maxDaysInMonth(monthIndex, year) {
  // monthIndex: 1=Jan,...,12=Dec
  if (monthIndex === 0) return 31; // no month selected
  const days = [31,28,31,30,31,30,31,31,30,31,30,31];
  let max = days[monthIndex - 1];
  // Leap year check for February
  if (monthIndex === 2) {
    const y = parseInt(year) || 2000;
    if ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) max = 29;
  }
  return max;
}

// Update the day dropdown to only show valid days for selected month/year
function updateDayOptions() {
  const monthSel = document.getElementById('sel-month');
  const daySel   = document.getElementById('sel-day');
  const yearVal  = document.getElementById('input-year')?.value;
  if (!monthSel || !daySel) return;
  const monthIdx = monthSel.selectedIndex; // 0 = blank, 1 = Jan...
  const max = maxDaysInMonth(monthIdx, yearVal);
  const currentDay = parseInt(daySel.value) || 0;
  
  // Clear and Rebuild
  daySel.innerHTML = '<option value="">—</option>';
  for (let i = 1; i <= max; i++) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = String(i).padStart(2, '0');
    daySel.appendChild(opt);
  }
  
  // Restore previously selected day if it is still valid
  if (currentDay > 0 && currentDay <= max) {
    daySel.value = currentDay;
  } else {
    daySel.value = '';
  }
}

// ── VALIDATION: NAME ──────────────────────────────────────────────
function validateName() {
  const input  = document.getElementById('input-name');
  const helper = document.getElementById('name-helper');
  state.name = input.value.trim();

  if (state.name.length === 0) {
    input.classList.remove('success', 'error');
    helper.className = 'helper-text info';
    helper.textContent = 'Your name will be encoded into the temporal manifest.';
  } else if (state.name.length < 2) {
    input.classList.add('error'); input.classList.remove('success');
    helper.className = 'helper-text error';
    helper.textContent = '⚠ Name must be at least 2 characters.';
  } else {
    input.classList.add('success'); input.classList.remove('error');
    helper.className = 'helper-text success';
    helper.textContent = `✅ Hello, ${state.name}! Identity accepted.`;
  }
}

// ── VALIDATION: EMAIL ─────────────────────────────────────────────
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail() {
  const input  = document.getElementById('input-email');
  const helper = document.getElementById('email-helper');
  state.email  = input.value.trim();

  if (state.email.length === 0) {
    input.classList.remove('success', 'error');
    helper.className = 'helper-text info';
    helper.textContent = 'Used for timeline event notifications and emergency retrieval.';
  } else if (!EMAIL_RE.test(state.email)) {
    input.classList.add('error'); input.classList.remove('success');
    helper.className = 'helper-text error';
    helper.textContent = '⚠ Format: name@domain.com — check for typos.';
  } else {
    input.classList.add('success'); input.classList.remove('error');
    helper.className = 'helper-text success';
    helper.textContent = '✅ Email verified. Identity beacon created.';
  }
}

// ── PROCEED FROM IDENTITY ─────────────────────────────────────────
function proceedFromIdentity() {
  state.name  = document.getElementById('input-name').value.trim();
  state.email = document.getElementById('input-email').value.trim();

  if (!state.name || state.name.length < 2) {
    shakeElement('input-name');
    showToast('Please enter your full name to continue.', 'warn');
    return;
  }

  if (!EMAIL_RE.test(state.email)) {
    shakeElement('input-email');
    goTo('error-email');
    return;
  }

  goTo('identity-confirm');
}

// ── DESTINATION ───────────────────────────────────────────────────
const LOCATIONS = [
  'Ancient Rome, Italy',
  'Renaissance Florence, Italy',
  'Edo Period, Japan',
  'Victorian London, England',
  'Mughal Empire, India',
  'Moon Colony Alpha, 2180',
  'New Tokyo, 2150',
];

function filterSuggestions(val) {
  const list   = document.getElementById('suggestion-list');
  const items  = list.querySelectorAll('.suggestion-item');
  const q      = val.toLowerCase();
  let   visible = 0;

  items.forEach(item => {
    if (!q || item.textContent.toLowerCase().includes(q)) {
      item.style.display = '';
      visible++;
    } else {
      item.style.display = 'none';
    }
  });

  list.classList.toggle('open', visible > 0 && val.length > 0);
  state.destination = val;
}

function openSuggestions() {
  const list = document.getElementById('suggestion-list');
  const val  = document.getElementById('input-location').value;
  if (val.length === 0) list.classList.add('open');
}

function closeSuggestions() {
  setTimeout(() => {
    document.getElementById('suggestion-list').classList.remove('open');
  }, 200);
}

function selectLocation(loc) {
  document.getElementById('input-location').value = loc;
  state.destination = loc;
  document.getElementById('suggestion-list').classList.remove('open');
}

function proceedFromDestination() {
  state.destination = document.getElementById('input-location').value.trim();
  if (!state.destination) {
    shakeElement('input-location');
    showToast('Please enter or select a destination.', 'warn');
    return;
  }
  goTo('time');
}

// ── TIME SELECTION ────────────────────────────────────────────────
function setTimePeriod(period) {
  state.timePeriod = period;
  document.getElementById('toggle-past').classList.toggle('active', period === 'past');
  document.getElementById('toggle-future').classList.toggle('active', period === 'future');
  const yearInput = document.getElementById('input-year');
  if (period === 'past') {
    yearInput.placeholder = 'e.g. 1750, 44 BC...';
    yearInput.max = new Date().getFullYear();
    yearInput.min = 1;
  } else {
    yearInput.placeholder = 'e.g. 2150, 3000...';
    yearInput.min = new Date().getFullYear() + 1;
    yearInput.max = 3000;
  }
}

function onSliderChange(val) {
  document.getElementById('slider-year-display').textContent = val;
  document.getElementById('input-year').value = val;
  state.year = val;
  const helper = document.getElementById('year-helper');
  helper.textContent = `⚡ Year ${val} CE selected. Timeline stability analysis will run next.`;
  helper.className = 'helper-text info';
}

function onYearChange(val) {
  state.year = val;
  if (val >= 1 && val <= 3000) {
    const slider = document.getElementById('timeline-slider');
    slider.value = Math.min(Math.max(val, 0), 3000);
    document.getElementById('slider-year-display').textContent = val;
  }
}

function proceedFromTime() {
  state.year  = document.getElementById('input-year').value.trim() ||
                document.getElementById('timeline-slider').value;
  state.month = document.getElementById('sel-month').value;
  state.day   = document.getElementById('sel-day').value;

  if (!state.year || state.year.trim() === '') {
    shakeElement('input-year');
    showToast('Please select or enter a target year.', 'warn');
    return;
  }

  // Bug #2 fix: validate that both month and day are selected
  if (!state.month || state.month === '— Month —' || !state.day) {
    shakeElement('sel-month');
    shakeElement('sel-day');
    showToast('Please select both a month and a valid day.', 'warn');
    return;
  }

  const monthSel = document.getElementById('sel-month');
  const monthIdx = monthSel.selectedIndex; // 1-based after blank
  const maxDay   = maxDaysInMonth(monthIdx, state.year);
  if (parseInt(state.day) > maxDay) {
    shakeElement('sel-day');
    showToast(`⚠ Day ${state.day} doesn't exist in the selected month.`, 'warn');
    return;
  }

  // Check for location-time paradox (simulated)
  const paradoxPairs = [
    { loc: 'New Tokyo', yearMax: 2100 },
    { loc: 'Moon Colony', yearMax: 2090 },
  ];
  const yr = parseInt(state.year);
  for (const p of paradoxPairs) {
    if (state.destination && state.destination.includes(p.loc.split(',')[0]) && yr < p.yearMax) {
      setTimeout(() => goTo('error-loctime'), 400);
      showToast('⚠ Paradox risk detected!', 'warn');
      return;
    }
  }

  goTo('safety');
}

// ── STABILITY CALCULATION ─────────────────────────────────────────
function computeStability() {
  const yr  = parseInt(state.year) || 2000;
  const now = new Date().getFullYear();
  const dist = Math.abs(yr - now);

  // Farther = more variance = lower stability (60–98%)
  const raw = Math.max(60, 98 - Math.floor(dist / 30));
  // Add slight randomness
  state.stability = raw + Math.floor(Math.random() * 5 - 2);
  state.stability = Math.min(98, Math.max(58, state.stability));

  const circle = document.getElementById('stability-arc');
  const number = document.getElementById('stability-number');
  const warning= document.getElementById('stability-warning');
  const msg    = document.getElementById('stability-msg');
  const paradox= document.getElementById('paradox-risk');
  const flux   = document.getElementById('flux-variance');

  // SVG circumference for r=78: ~490
  const circ   = 2 * Math.PI * 78;
  const offset = circ - (state.stability / 100) * circ;

  setTimeout(() => {
    circle.style.strokeDashoffset = offset;

    if (state.stability >= 85) {
      circle.style.stroke = '#00ff99';
      number.style.color  = 'var(--green)';
      warning.className   = 'warning-box ok';
      warning.children[0].textContent = '✅';
      msg.textContent = 'Timeline stability is excellent. No paradox risks detected. Safe to proceed with displacement.';
      paradox.style.color = 'var(--green)'; paradox.textContent = 'LOW';
      flux.textContent = `±0.0${Math.floor(Math.random()*9)+1}%`;
    } else if (state.stability >= 70) {
      circle.style.stroke = 'var(--gold)';
      number.style.color  = 'var(--gold)';
      warning.className   = 'warning-box warn';
      warning.children[0].textContent = '⚠️';
      msg.textContent = 'Moderate timeline instability detected. Proceed with caution; avoid interactions with key historical figures.';
      paradox.style.color = 'var(--orange)'; paradox.textContent = 'MEDIUM';
      flux.textContent = `±${(Math.random()*0.5+0.1).toFixed(2)}%`;
    } else {
      circle.style.stroke = 'var(--red)';
      number.style.color  = 'var(--red)';
      warning.className   = 'warning-box danger';
      warning.children[0].textContent = '🚨';
      msg.textContent = 'CRITICAL: High temporal instability detected! Travel is extremely risky. We strongly advise returning and choosing a different time period.';
      paradox.style.color = 'var(--red)'; paradox.textContent = 'HIGH';
      flux.textContent = `±${(Math.random()*2+0.5).toFixed(2)}%`;
    }

    number.textContent = state.stability + '%';
  }, 300);
}

function proceedFromSafety() {
  if (state.stability < 65) {
    if (!confirm('WARNING: Very low timeline stability. Proceed at your own risk?')) return;
  }
  goTo('duration');
}

// ── DURATION ──────────────────────────────────────────────────────
function updateDayDisplay(val) {
  state.days = parseInt(val);
  document.getElementById('days-display').textContent = val;
  updateDurationSummary();
}

function updateHourDisplay(val) {
  // Bug #3 fix: clamp to 24 max
  const v = Math.min(parseInt(val), 24);
  state.hours = v;
  document.getElementById('hours-display').textContent = v;
  updateDurationSummary();
}

function updateDurationSummary() {
  const txt = document.getElementById('duration-summary-text');
  const days  = state.days;
  const hours = state.hours;
  const totalHours = days * 24 + hours;

  let energy = 'sufficient';
  if (totalHours > 400) energy = 'at peak capacity';
  else if (totalHours > 600) energy = 'critically strained';

  txt.textContent = `Total stay: ${days} day${days !== 1 ? 's' : ''} and ${hours} hour${hours !== 1 ? 's' : ''}. Quantum field reserves are ${energy} for this duration.`;
}

function proceedFromDuration() {
  state.days  = parseInt(document.getElementById('days-slider').value);
  state.hours = parseInt(document.getElementById('hours-slider').value);
  goTo('return');
}

// ── RETURN OPTION ─────────────────────────────────────────────────
function toggleReturnOption() {
  state.returnSame = !state.returnSame;
  const cb      = document.getElementById('return-same-cb');
  const vis     = cb.querySelector('.checkbox-visual');
  const altSec  = document.getElementById('alternate-return-section');

  cb.classList.toggle('checked', state.returnSame);
  vis.textContent = state.returnSame ? '✓' : '';
  altSec.style.display = state.returnSame ? 'none' : 'block';
}

function proceedFromReturn() {
  if (!state.returnSame) {
    state.returnLocation = document.getElementById('input-return-location').value.trim();
    // Bug #4 fix: also collect return time
    state.returnTime = document.getElementById('input-return-time')?.value.trim() || '';
    if (!state.returnLocation) {
      shakeElement('input-return-location');
      showToast('Please enter an alternate return location.', 'warn');
      return;
    }
  }
  goTo('summary');
}

// ── POPULATE SUMMARY ──────────────────────────────────────────────
function populateSummary() {
  const monthNames = ['','January','February','March','April','May','June','July','August','September','October','November','December'];
  const monthIdx   = document.getElementById('sel-month')?.selectedIndex || 0;
  const monthName  = monthNames[monthIdx] || '—';
  const day        = document.getElementById('sel-day')?.value || '—';

  setText('sum-name',        state.name        || '—');
  setText('sum-email',       state.email       || '—');
  setText('sum-destination', state.destination || '—');
  setText('sum-year',        `${day} ${monthName} ${state.year || '—'} (${state.timePeriod === 'past' ? 'Past' : 'Future'})`);
  setText('sum-duration',    `${state.days} days, ${state.hours} hours`);
  
  let returnText = state.returnSame ? 'Current location & time' : (state.returnLocation || '—');
  if (!state.returnSame && state.returnTime) returnText += ` at ${state.returnTime}`;
  setText('sum-return',      returnText);
  
  setText('sum-stability',   state.stability + '% — ' + (state.stability >= 85 ? '🟢 Excellent' : state.stability >= 70 ? '🟡 Moderate' : '🔴 Critical'));
}

// ── INITIATE TRAVEL → LAUNCH SCREEN ──────────────────────────────
function initiateTravel() {
  goTo('launch', true);
  setTimeout(runLaunchSequence, 400);
}

// ── LAUNCH SEQUENCE ───────────────────────────────────────────────
// Bug #5 fix: show 🚀 rocket first, run progress phases, then 3-2-1 countdown
// only in the last 3 seconds before jump.
function runLaunchSequence() {
  const phases = [
    { label: 'QUANTUM CORE CHARGING',    progress: 15, color: 'var(--purple)' },
    { label: 'TEMPORAL FIELD ALIGNMENT', progress: 30, color: 'var(--purple)' },
    { label: 'CHRONON INJECTION',        progress: 50, color: 'var(--cyan)' },
    { label: 'SPACETIME FOLD INITIATED', progress: 68, color: 'var(--cyan)' },
    { label: 'DISPLACEMENT LOCKED',      progress: 82, color: 'var(--gold)' },
    { label: 'QUANTUM LEAP ENGAGED',     progress: 95, color: 'var(--gold)' },
    { label: '🚀 JUMP COMPLETE',         progress: 100, color: 'var(--green)' },
  ];

  const logEl       = document.getElementById('launch-log');
  const phaseText   = document.getElementById('launch-phase-text');
  const progressEl  = document.getElementById('launch-progress');
  const progressLbl = document.getElementById('launch-progress-label');
  const countdownEl = document.getElementById('countdown-number');

  // Step 1: Show rocket symbol immediately (not countdown)
  countdownEl.textContent = '🚀';
  countdownEl.style.fontSize = '80px';  // make rocket a bit larger

  // Step 2: Run all progress phases over ~8 seconds
  // Total phase time = 7 phases × 950ms + 400ms lead = ~7050ms
  const PHASE_DELAY   = 950;   // ms between phases
  const PHASE_LEAD    = 400;   // ms before first phase starts
  const TOTAL_PHASES  = phases.length;
  const PHASE_TOTAL_MS = (TOTAL_PHASES) * PHASE_DELAY + PHASE_LEAD;

  phases.forEach((phase, i) => {
    setTimeout(() => {
      progressEl.style.width = phase.progress + '%';
      progressEl.style.background = `linear-gradient(90deg, var(--purple), ${phase.color})`;
      progressLbl.textContent = `${phase.label} — ${phase.progress}%`;
      phaseText.textContent = phase.label;

      const logLine = document.createElement('div');
      logLine.style.color = phase.color;
      logLine.textContent = `> ${phase.label}... OK`;
      logEl.appendChild(logLine);
      logEl.scrollTop = logEl.scrollHeight;
    }, PHASE_LEAD + (i + 1) * PHASE_DELAY);
  });

  // Step 3: After all phases done, start 3-2-1 countdown
  // Countdown starts right after last phase completes → 3 seconds before jump
  const COUNTDOWN_START = PHASE_TOTAL_MS + 400;
  countdownEl.style.fontSize = ''; // reset size

  setTimeout(() => {
    // Launch final phase is already logged; switch display to countdown
    countdownEl.textContent = '3';
    countdownEl.style.fontSize = '';
    let count = 3;
    const countIv = setInterval(() => {
      count--;
      if (count <= 0) {
        countdownEl.textContent = '🚀';
        clearInterval(countIv);
        // Go to arrival after 1s
        setTimeout(() => goTo('arrival'), 1000);
      } else {
        countdownEl.textContent = count;
      }
    }, 1000);
  }, COUNTDOWN_START);
}

// ── POPULATE ARRIVAL ──────────────────────────────────────────────
function populateArrival() {
  const monthNames = ['','January','February','March','April','May','June','July','August','September','October','November','December'];
  const monthIdx   = document.getElementById('sel-month')?.selectedIndex || 0;
  const monthName  = monthNames[monthIdx] || '';

  setText('arr-destination', state.destination || '—');
  setText('arr-year',        `${monthName} ${state.year || '—'} (${state.timePeriod === 'past' ? 'Past Timeline' : 'Future Timeline'})`);
  setText('arr-duration',    `${state.days} days, ${state.hours} hours`);
  
  let arrReturnText = state.returnSame ? 'Original Origin' : (state.returnLocation || 'Custom');
  if (!state.returnSame && state.returnTime) arrReturnText += ` at ${state.returnTime}`;
  setText('arr-return',      `${arrReturnText} — LOCKED ✅`);
  
  setText('arr-stability',   state.stability + '%');
}

// ── EXPLORE / RETURN HOME ─────────────────────────────────────────
function exploreAction() {
  showToast('🔍 Activating temporal explorer mode… Good luck, Traveler!', 'success');
}

function returnHome() {
  showToast('🏠 Initiating return beacon… Materializing at origin in 3 seconds.', 'info');
  setTimeout(() => {
    resetState();
    goTo('welcome');
  }, 2000);
}

// ── RESET STATE ───────────────────────────────────────────────────
function resetState() {
  state.name = ''; state.email = ''; state.destination = '';
  state.timePeriod = 'past'; state.day = ''; state.month = '';
  state.year = ''; state.stability = 90; state.days = 5;
  state.hours = 6; state.returnSame = true; state.returnLocation = ''; state.returnTime = '';

  // Reset form values
  ['input-name','input-email','input-location','input-year','input-return-location','input-return-time'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.value = ''; el.classList.remove('success','error'); }
  });

  // Reset helper texts to default blue info state
  const nameHelper = document.getElementById('name-helper');
  if (nameHelper) { nameHelper.className = 'helper-text info'; nameHelper.textContent = 'Your name will be encoded into the temporal manifest.'; }
  const emailHelper = document.getElementById('email-helper');
  if (emailHelper) { emailHelper.className = 'helper-text info'; emailHelper.textContent = 'Used for timeline event notifications and emergency retrieval.'; }

  const daysSl = document.getElementById('days-slider');
  const hoursSl= document.getElementById('hours-slider');
  if (daysSl) { daysSl.value = 5; document.getElementById('days-display').textContent = '5'; updateSliderFill(daysSl); }
  if (hoursSl){ hoursSl.value = 6; document.getElementById('hours-display').textContent = '6'; updateSliderFill(hoursSl); }

  const lineSl = document.getElementById('timeline-slider');
  if (lineSl) { lineSl.value = 2024; document.getElementById('slider-year-display').textContent = '2024'; updateSliderFill(lineSl); }

  const cbSec = document.getElementById('alternate-return-section');
  if (cbSec) cbSec.style.display = 'none';
  const cbEl = document.getElementById('return-same-cb');
  if (cbEl) { cbEl.classList.add('checked'); cbEl.querySelector('.checkbox-visual').textContent = '✓'; }

  document.getElementById('launch-log').innerHTML =
    '<div style="color:var(--green);">> NovaShift OS v4.7.2 — BOOT OK</div>' +
    '<div>> Initializing quantum field emitters...</div>';
  document.getElementById('launch-progress').style.width = '0%';
  document.getElementById('countdown-number').textContent = '🚀';
}

// ── SHAKE ANIMATION (error feedback) ─────────────────────────────
function shakeElement(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.animation = 'error-shake 0.45s ease';
  el.addEventListener('animationend', () => { el.style.animation = ''; }, { once: true });
}

// ── TOAST NOTIFICATION ────────────────────────────────────────────
let toastTimeout;
function showToast(msg, type = 'info') {
  let toast = document.getElementById('ns-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'ns-toast';
    toast.style.cssText = `
      position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%) translateY(10px);
      background: rgba(6, 22, 45, 0.95); border-radius: 50px; padding: 12px 28px;
      font-family: 'Rajdhani', sans-serif; font-size: 14px; font-weight: 600;
      backdrop-filter: blur(16px); z-index: 9999;
      transition: all 0.3s cubic-bezier(0.4,0,0.2,1);
      opacity: 0; max-width: 90vw; text-align: center; pointer-events: none;
    `;
    document.body.appendChild(toast);
  }

  const colors = {
    info:    { border: 'rgba(0,212,255,0.4)',   color: '#00d4ff' },
    warn:    { border: 'rgba(255,145,68,0.4)',   color: '#ff9144' },
    success: { border: 'rgba(0,255,153,0.4)',    color: '#00ff99' },
    error:   { border: 'rgba(255,68,102,0.4)',   color: '#ff4466' },
  };
  const c = colors[type] || colors.info;
  toast.style.border = `1px solid ${c.border}`;
  toast.style.color  = c.color;
  toast.style.boxShadow = `0 4px 20px rgba(0,0,0,0.5), 0 0 20px ${c.border}`;
  toast.textContent  = msg;

  clearTimeout(toastTimeout);
  toast.style.opacity = '1';
  toast.style.transform = 'translateX(-50%) translateY(0)';

  toastTimeout = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(10px)';
  }, 3200);
}

// ── SLIDER TRACK FILL (visual) ────────────────────────────────────
function updateSliderFill(slider) {
  const min = parseFloat(slider.min) || 0;
  const max = parseFloat(slider.max) || 100;
  const val = parseFloat(slider.value);
  const pct = ((val - min) / (max - min)) * 100;
  slider.style.background =
    `linear-gradient(90deg, rgba(0,212,255,0.5) ${pct}%, rgba(255,255,255,0.08) ${pct}%)`;
}

function initSliders() {
  document.querySelectorAll('input[type="range"]').forEach(sl => {
    updateSliderFill(sl);
    sl.addEventListener('input', () => updateSliderFill(sl));
  });
}

// ── KEYBOARD NAVIGATION SUPPORT ───────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const cur = state.currentScreen;
    if (cur === 'identity')    proceedFromIdentity();
    if (cur === 'destination') proceedFromDestination();
    if (cur === 'time')        proceedFromTime();
    if (cur === 'duration')    proceedFromDuration();
    if (cur === 'return')      proceedFromReturn();
  }
  if (e.key === 'Escape') {
    const backMap = {
      'identity':         'welcome',
      'identity-confirm': 'identity',
      'destination':      'identity-confirm',
      'time':             'destination',
      'safety':           'time',
      'duration':         'safety',
      'return':           'duration',
      'summary':          'return',
    };
    if (backMap[state.currentScreen]) goTo(backMap[state.currentScreen]);
  }
});

// ── INIT ──────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  generateStars();
  populateDayDropdown();
  initSliders();
  animateWelcomeBar();

  // Set initial slider range hints
  const slider = document.getElementById('timeline-slider');
  if (slider) updateSliderFill(slider);
  onSliderChange(slider?.value || 2024);

  updateDurationSummary();

  // Bug #2 fix: update valid days when month or year changes
  const monthSel = document.getElementById('sel-month');
  const yearInput = document.getElementById('input-year');
  if (monthSel) monthSel.addEventListener('change', updateDayOptions);
  if (yearInput) yearInput.addEventListener('input', updateDayOptions);

  // Bug #2 fix: slider fill on init — ensure thumb matches track position
  document.querySelectorAll('input[type="range"]').forEach(sl => updateSliderFill(sl));
});
