// ─── STATE ────────────────────────────────────────────────────────────────────
const state = {
  directorName: '',
  budget: 200,
  remainingBudget: 200,
  sponsor: null,
  sponsorAttempts: 3,
  sponsorProbs: {},     // randomised per game: sponsorId -> prob %
  soldIds: [],
  loanedIds: [],
  signedPlayers: [],
  chosenFormation: '4-3-3',
  slottedPlayers: {},
  tasks: { sponsor: false, sell: false, loan: false, sign: false, formation: false },
};

function randomiseSponsorProbs() {
  state.sponsorProbs = {};
  SPONSORS.forEach(s => {
    state.sponsorProbs[s.id] = Math.floor(Math.random() * 56) + 10; // 10–65
  });
}

// active modal context
let currentTask = null;
let currentPickerSlotIndex = null;

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function initials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function displayAvatar(p) {
  return p.number != null ? p.number : initials(p.name);
}

function posColor(pos) {
  if (pos === 'GK') return '#806933';
  if (['CB', 'RB', 'LB', 'RWB', 'LWB'].includes(pos)) return '#52684f';
  if (['CDM', 'CM', 'CAM', 'RM', 'LM'].includes(pos)) return '#496079';
  return 'var(--primary)';
}

function formatVal(v) { return `€${v}M`; }

function getAvailableSquad() {
  const base = BARCELONA_SQUAD.filter(
    p => !state.soldIds.includes(p.id) && !state.loanedIds.includes(p.id)
  );
  return [...base, ...state.signedPlayers];
}

function getSquadSize() { return getAvailableSquad().length; }

function completedCount() {
  return Object.values(state.tasks).filter(Boolean).length;
}

function isSlotFilled(idx) { return !!state.slottedPlayers[idx]; }

function allSlotsFilled() {
  const formation = FORMATIONS[state.chosenFormation];
  return formation.slots.every(s => !!state.slottedPlayers[s.id]);
}

// ─── DOM REFS ─────────────────────────────────────────────────────────────────
const introScreen   = document.getElementById('intro-screen');
const gameScreen    = document.getElementById('game-screen');
const directorInput = document.getElementById('director-name');
const budgetSlider  = document.getElementById('budget-slider');
const budgetDisplay = document.getElementById('budget-display');
const startBtn      = document.getElementById('start-btn');
const simulateBtn   = document.getElementById('simulate-btn');
const modalOverlay  = document.getElementById('modal-overlay');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalPanel    = document.getElementById('modal-panel');
const modalIcon     = document.getElementById('modal-icon');
const modalTitle    = document.getElementById('modal-title');
const modalBody     = document.getElementById('modal-body');
const modalFooter   = document.getElementById('modal-footer');
const modalClose    = document.getElementById('modal-close');
const resultsOverlay= document.getElementById('results-overlay');
const resultsCard   = document.getElementById('results-card');
const playAgainBtn  = document.getElementById('play-again-btn');
const pickerOverlay = document.getElementById('picker-overlay');
const pickerBackdrop= document.getElementById('picker-backdrop');
const pickerTitle   = document.getElementById('picker-title');
const pickerBody    = document.getElementById('picker-body');
const pickerClose   = document.getElementById('picker-close');
const sfxToggleBtn  = document.getElementById('sfx-toggle');
const sfxIcon       = document.getElementById('sfx-icon');

// Auth & Profile DOM Refs
const introAuthBar    = document.getElementById('intro-auth-bar');
const introAuthStatus = document.getElementById('intro-auth-status');
const introAuthBtn    = document.getElementById('intro-auth-btn');
const hdrAccountBtn   = document.getElementById('hdr-account-btn');
const hdrAccAvatar    = document.getElementById('hdr-acc-avatar');
const hdrAccName      = document.getElementById('hdr-acc-name');

const authModal       = document.getElementById('auth-modal');
const authBackdrop    = document.getElementById('auth-backdrop');
const authClose       = document.getElementById('auth-close');
const tabLogin        = document.getElementById('tab-login');
const tabSignup       = document.getElementById('tab-signup');
const formLogin       = document.getElementById('form-login');
const formSignup      = document.getElementById('form-signup');
const authAlert       = document.getElementById('auth-alert');
const switchToSignup  = document.getElementById('switch-to-signup');
const switchToLogin   = document.getElementById('switch-to-login');
const toggleLoginPw   = document.getElementById('toggle-login-pw');
const toggleSignupPw  = document.getElementById('toggle-signup-pw');

const profileModal    = document.getElementById('profile-modal');
const profileBackdrop = document.getElementById('profile-backdrop');
const profileClose    = document.getElementById('profile-close');
const btnProfileDone  = document.getElementById('btn-profile-done');
const btnLogout       = document.getElementById('btn-logout');

// ─── TACTICAL AUDIO SFX (WEB AUDIO API) ──────────────────────────────────────
const soundFX = {
  enabled: true,
  ctx: null,
  init() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  },
  playTone(freq, type = 'sine', duration = 0.08, gainVal = 0.06) {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch(e) {}
  },
  click() {
    this.playTone(850, 'sine', 0.05, 0.05);
  },
  select() {
    this.playTone(1100, 'triangle', 0.07, 0.06);
  },
  success() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        gain.gain.setValueAtTime(0.06, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.22);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.22);
      });
    } catch(e) {}
  },
  reject() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const now = this.ctx.currentTime;
      [320, 240].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        gain.gain.setValueAtTime(0.045, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.18);
      });
    } catch(e) {}
  },
  simVictory() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const now = this.ctx.currentTime;
      [440, 554.37, 659.25, 880, 1108.73].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        gain.gain.setValueAtTime(0.07, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.1 + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.35);
      });
    } catch(e) {}
  }
};

if (sfxToggleBtn && sfxIcon) {
  sfxToggleBtn.addEventListener('click', () => {
    soundFX.enabled = !soundFX.enabled;
    sfxIcon.textContent = soundFX.enabled ? 'Sound on' : 'Sound off';
    sfxToggleBtn.setAttribute('aria-pressed', String(soundFX.enabled));
    sfxToggleBtn.title = soundFX.enabled ? 'Tactical Audio: ON' : 'Tactical Audio: MUTED';
    if (soundFX.enabled) soundFX.click();
  });
}

// ─── INTRO ────────────────────────────────────────────────────────────────────
function updateSliderTrack() {
  const min = parseInt(budgetSlider.min, 10) || 0;
  const max = parseInt(budgetSlider.max, 10) || 300;
  const val = parseInt(budgetSlider.value, 10);
  const pct = ((val - min) / (max - min)) * 100;
  budgetSlider.style.background = `linear-gradient(90deg, var(--accent) ${pct}%, var(--rule) ${pct}%)`;
}

budgetSlider.addEventListener('input', () => {
  budgetDisplay.textContent = `€${budgetSlider.value}M`;
  updateSliderTrack();
});
updateSliderTrack();

startBtn.addEventListener('click', () => {
  soundFX.click();
  const name = directorInput.value.trim();
  if (!name) { directorInput.focus(); directorInput.style.borderColor = 'var(--error)'; return; }
  directorInput.style.borderColor = '';
  state.directorName = name;
  state.budget = parseInt(budgetSlider.value, 10);
  state.remainingBudget = state.budget;
  startGame();
});

directorInput.addEventListener('keydown', e => { if (e.key === 'Enter') startBtn.click(); });

function startGame() {
  randomiseSponsorProbs();
  introScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');
  document.getElementById('hdr-name').textContent = state.directorName;
  updateHeader();
  refreshTaskCards();
}

// ─── HEADER UPDATES ───────────────────────────────────────────────────────────
function updateHeader() {
  document.getElementById('hdr-budget').textContent = `€${state.remainingBudget}M`;
  const squadEl = document.getElementById('hdr-squad');
  const squadSize = getSquadSize();
  squadEl.textContent = squadSize;
  squadEl.classList.toggle('warn', squadSize < 21);
  document.getElementById('hdr-tasks').textContent = `${completedCount()} / 5`;
  const done = completedCount() === 5 && getSquadSize() >= 21;
  simulateBtn.disabled = !done;
  simulateBtn.classList.toggle('ready', done);
  // update summary row
  updateSummaryRow();
}

function updateSummaryRow() {
  document.getElementById('sum-sponsor-text').textContent = state.sponsor ? state.sponsor.name : 'No sponsor';
  document.getElementById('sum-sell-text').textContent = `${state.soldIds.length} sold`;
  document.getElementById('sum-loan-text').textContent = `${state.loanedIds.length} loaned`;
  document.getElementById('sum-sign-text').textContent = `${state.signedPlayers.length} signed`;
  const fDone = state.tasks.formation;
  document.getElementById('sum-formation-text').textContent = fDone ? state.chosenFormation : 'No formation';
}

// ─── TASK CARDS ───────────────────────────────────────────────────────────────
function refreshTaskCards() {
  const tasks = ['sponsor', 'sell', 'loan', 'sign', 'formation'];
  const order = ['sponsor', 'sell', 'loan', 'sign', 'formation'];

  tasks.forEach((task, i) => {
    const card  = document.getElementById(`card-${task}`);
    const badge = document.getElementById(`badge-${task}`);
    const done  = state.tasks[task];

    // Unlock logic: task i unlocks when task i-1 is done
    const unlocked = i === 0 || state.tasks[order[i - 1]];

    card.classList.toggle('locked', !unlocked);
    card.setAttribute('aria-disabled', String(!unlocked));
    card.tabIndex = unlocked ? 0 : -1;
    card.classList.toggle('done', done);
    badge.className = `task-badge ${done ? 'done' : 'pending'}`;
    badge.textContent = done ? 'Complete ✓' : unlocked ? 'Open task ↗' : 'Up next';
  });

  updateHeader();
}

// ─── TASK CARD CLICKS ────────────────────────────────────────────────────────
document.querySelectorAll('.task-card').forEach(card => {
  card.addEventListener('click', () => {
    if (card.classList.contains('locked')) return;
    soundFX.select();
    const task = card.dataset.task;
    openModal(task);
  });
});

// ─── MODAL OPEN / CLOSE ──────────────────────────────────────────────────────
function openModal(task) {
  removeStaleOverlays();
  currentTask = task;
  const icons = { sponsor:'🏷️', sell:'💸', loan:'🤝', sign:'✍️', formation:'⚽' };
  const titles = {
    sponsor: 'Choose Shirt Sponsor',
    sell:    'Sell Players',
    loan:    'Loan Players Out',
    sign:    'Sign Players',
    formation: 'Set Formation',
  };
  modalIcon.textContent = icons[task];
  modalTitle.textContent = titles[task];
  modalPanel.dataset.task = task;
  modalFooter.innerHTML = '';
  renderModalBody(task);
  modalOverlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function removeStaleOverlays() {
  document.querySelectorAll('.sponsor-result-overlay').forEach(el => el.remove());
}

function closeModal() {
  removeStaleOverlays();
  modalOverlay.classList.add('hidden');
  document.body.style.overflow = '';
  currentTask = null;
}

modalClose.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', closeModal);

// ─── MODAL BODY RENDERERS ─────────────────────────────────────────────────────
function renderModalBody(task) {
  const renderers = { sponsor: renderSponsor, sell: renderSell, loan: renderLoan, sign: renderSign, formation: renderFormation };
  renderers[task]();
}

// ── SPONSOR ──
let selectedSponsorId = null;

function probClass(prob) {
  if (prob >= 70) return 'prob-high';
  if (prob >= 50) return 'prob-mid';
  return 'prob-low';
}

function renderSponsor() {
  selectedSponsorId = state.sponsor ? state.sponsor.id : null;
  modalBody.innerHTML = '';
  modalFooter.innerHTML = '';

  // If already secured
  if (state.tasks.sponsor && state.sponsor) {
    modalBody.innerHTML = `
      <div class="modal-info-bar">✓ Sponsor confirmed: <strong>${state.sponsor.name}</strong> at ${state.sponsor.deal}. €${state.sponsor.dealVal}M added to your transfer budget.</div>
    `;
    modalFooter.appendChild(makeBtn('ghost', 'Close', closeModal));
    return;
  }

  // If out of attempts with no sponsor
  if (state.tasks.sponsor && !state.sponsor) {
    modalBody.innerHTML = `
      <div class="modal-warn-bar">You failed to secure a shirt sponsor. No additional funds have been added to your budget.</div>
    `;
    modalFooter.appendChild(makeBtn('ghost', 'Close', closeModal));
    return;
  }

  // Attempts bar
  const attBar = document.createElement('div');
  attBar.className = 'attempts-bar';
  attBar.id = 'attempts-bar';
  attBar.innerHTML = buildAttemptsBarHTML();
  modalBody.appendChild(attBar);

  // Info
  const info = document.createElement('div');
  info.className = 'modal-info-bar';
  info.style.marginBottom = '14px';
  info.innerHTML = 'Select a sponsor and click <strong>Pitch Deal</strong>. If they reject you, you lose one attempt. The deal value is added to your transfer budget on success.';
  modalBody.appendChild(info);

  // Grid
  const grid = document.createElement('div');
  grid.className = 'sponsor-grid';
  grid.id = 'sponsor-grid';

  SPONSORS.forEach(s => {
    const isSelected = selectedSponsorId === s.id;
    const card = document.createElement('div');
    card.className = `sponsor-card${isSelected ? ' selected' : ''}`;
    card.innerHTML = `
      <div class="sponsor-card-icon">${s.icon}</div>
      <div class="sponsor-card-name">${s.name}</div>
      <div class="sponsor-card-deal">${s.deal}</div>
      <div class="sponsor-card-desc">${s.desc}</div>
      <span class="sponsor-card-prob ${probClass(state.sponsorProbs[s.id])}">${state.sponsorProbs[s.id]}% likely</span>
    `;
    card.addEventListener('click', () => {
      if (state.sponsorAttempts <= 0) return;
      selectedSponsorId = s.id;
      grid.querySelectorAll('.sponsor-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      pitchBtn.disabled = false;
    });
    grid.appendChild(card);
  });

  modalBody.appendChild(grid);

  // Pitch button
  const pitchBtn = makeBtn('primary', 'Pitch Deal →', () => {
    if (!selectedSponsorId || state.sponsorAttempts <= 0) return;
    const sponsor = SPONSORS.find(s => s.id === selectedSponsorId);
    if (!sponsor) return;
    const success = Math.random() * 100 < state.sponsorProbs[sponsor.id];
    state.sponsorAttempts--;

    if (success) {
      state.sponsor = sponsor;
      state.remainingBudget += sponsor.dealVal;
      state.tasks.sponsor = true;
      updateHeader();
      showSponsorResult(true, sponsor, grid, pitchBtn);
    } else {
      showSponsorResult(false, sponsor, grid, pitchBtn);
      if (state.sponsorAttempts <= 0) {
        state.tasks.sponsor = true; // no sponsor but task is done
        updateHeader();
      }
      updateAttemptsBar();
    }
  });
  pitchBtn.disabled = !selectedSponsorId;
  pitchBtn.id = 'pitch-btn';

  modalFooter.appendChild(makeBtn('ghost', 'Cancel', closeModal));
  modalFooter.appendChild(pitchBtn);
}

function buildAttemptsBarHTML() {
  const pips = Array.from({ length: 3 }, (_, i) =>
    `<div class="attempt-pip${i >= state.sponsorAttempts ? ' used' : ''}"></div>`
  ).join('');
  return `
    <span class="attempts-label">Attempts remaining: <strong>${state.sponsorAttempts}</strong></span>
    <div class="attempts-pips">${pips}</div>
  `;
}

function updateAttemptsBar() {
  const bar = document.getElementById('attempts-bar');
  if (bar) bar.innerHTML = buildAttemptsBarHTML();
}

function showSponsorResult(success, sponsor, grid, pitchBtn) {
  const overlay = document.createElement('div');
  overlay.className = 'sponsor-result-overlay';

  const noMore = state.sponsorAttempts <= 0;
  if (success) soundFX.success(); else soundFX.reject();
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'sponsor-result-title');
  overlay.innerHTML = `
    <div class="sponsor-result-card">
      <p class="eyebrow">The negotiation</p>
      <h2 id="sponsor-result-title">${success ? 'A deal for the future.' : 'Not this time.'}</h2>
      <p>${success
        ? `${sponsor.name} will sponsor Barcelona’s shirts for the 2026–27 season. <strong>€${sponsor.dealVal}M</strong> has been added to your transfer budget.`
        : `${sponsor.name} have declined your proposal. ${noMore ? 'No attempts remain. Your season will continue without a shirt sponsor.' : `<strong>${state.sponsorAttempts} attempt${state.sponsorAttempts > 1 ? 's' : ''} remaining.</strong>`}`}</p>
      <button class="btn-primary" id="result-continue-btn">${success || noMore ? 'Continue →' : 'Try another deal →'}</button>
    </div>
  `;

  document.body.appendChild(overlay);
  const continueBtn = overlay.querySelector('#result-continue-btn');
  if (continueBtn) {
    continueBtn.addEventListener('click', () => {
      soundFX.click();
      overlay.remove();
      if (success || state.sponsorAttempts <= 0) {
        closeModal();
        refreshTaskCards();
      }
    });
  }
}

// ── SELL ──
let sellSelected = [];

function applySellSelections() {
  sellSelected.forEach(id => {
    Object.keys(state.slottedPlayers).forEach(slot => {
      const slotted = state.slottedPlayers[slot];
      if (slotted && slotted.id === id) delete state.slottedPlayers[slot];
    });
  });
  const newlySold   = BARCELONA_SQUAD.filter(p => sellSelected.includes(p.id) && !state.soldIds.includes(p.id));
  const newlyUnsold = BARCELONA_SQUAD.filter(p => !sellSelected.includes(p.id) && state.soldIds.includes(p.id));
  newlySold.forEach(p => { state.remainingBudget += p.value; });
  newlyUnsold.forEach(p => { state.remainingBudget -= p.value; });
  state.soldIds = [...sellSelected];
  state.tasks.sell = true;
  if (state.tasks.formation) state.tasks.formation = false;
  closeModal();
  refreshTaskCards();
}

function renderSell() {
  sellSelected = [...state.soldIds];
  modalBody.innerHTML = '';
  modalFooter.innerHTML = '';

  if (state.tasks.sell) {
    const sold = BARCELONA_SQUAD.filter(p => state.soldIds.includes(p.id));
    modalBody.innerHTML = `
      <div class="modal-info-bar">✓ Sales confirmed. ${sold.length ? sold.length + ' player(s) sold.' : 'No players sold.'} You can reopen this task to change selections.</div>
    `;
    modalFooter.appendChild(makeBtn('ghost', 'Close', closeModal));
    modalFooter.appendChild(makeBtn('primary', 'Update Sales', () => {
      applySellSelections();
    }));
    return;
  }

  const info = document.createElement('div');
  info.className = 'modal-info-bar';
  info.id = 'sell-info';
  info.textContent = `Tap players to mark for sale, then press Confirm below. Selected: ${sellSelected.length}`;
  modalBody.appendChild(info);

  const list = document.createElement('div');
  list.className = 'player-list';

  BARCELONA_SQUAD.forEach(p => {
    if (state.loanedIds.includes(p.id)) return;
    const item = buildPlayerListItem(p, sellSelected.includes(p.id), () => {
      if (sellSelected.includes(p.id)) {
        sellSelected = sellSelected.filter(id => id !== p.id);
        item.classList.remove('selected');
      } else {
        sellSelected.push(p.id);
        item.classList.add('selected');
      }
      const tick = item.querySelector('.check-icon');
      if (tick) tick.style.opacity = sellSelected.includes(p.id) ? '1' : '0';
      const infoEl = document.getElementById('sell-info');
      if (infoEl) {
        infoEl.textContent = `Tap players to mark for sale, then press Confirm below. Selected: ${sellSelected.length}`;
      }
    });
    list.appendChild(item);
  });

  modalBody.appendChild(list);

  modalFooter.appendChild(makeBtn('ghost', 'Cancel', closeModal));
  modalFooter.appendChild(makeBtn('primary', 'Confirm Sales →', applySellSelections));
}

// ── LOAN ──
let loanSelected = [];

function renderLoan() {
  loanSelected = [...state.loanedIds];

  modalBody.innerHTML = '';
  modalFooter.innerHTML = '';

  const info = document.createElement('div');
  info.className = 'modal-info-bar';
  info.id = 'loan-info';
  info.textContent = `Loaning is optional. Selected: ${loanSelected.length} player(s).`;
  modalBody.appendChild(info);

  const list = document.createElement('div');
  list.className = 'player-list';

  const eligible = BARCELONA_SQUAD.filter(p => !state.soldIds.includes(p.id));
  eligible.forEach(p => {
    const item = buildPlayerListItem(p, loanSelected.includes(p.id), () => {
      if (loanSelected.includes(p.id)) {
        loanSelected = loanSelected.filter(id => id !== p.id);
        item.classList.remove('selected');
      } else {
        loanSelected.push(p.id);
        item.classList.add('selected');
      }
      item.querySelector('.check-icon').style.opacity = loanSelected.includes(p.id) ? '1' : '0';
      document.getElementById('loan-info').textContent =
        `Loaning is optional. Selected: ${loanSelected.length} player(s).`;
    });
    list.appendChild(item);
  });

  modalBody.appendChild(list);

  modalFooter.appendChild(makeBtn('ghost', 'Cancel', closeModal));
  modalFooter.appendChild(makeBtn('primary', 'Confirm Loans', () => {
    loanSelected.forEach(id => {
      Object.keys(state.slottedPlayers).forEach(slot => {
        if (state.slottedPlayers[slot].id === id) delete state.slottedPlayers[slot];
      });
    });
    state.loanedIds = [...loanSelected];
    state.tasks.loan = true;
    if (state.tasks.formation) state.tasks.formation = false;
    closeModal();
    refreshTaskCards();
  }));
}

// ── SIGN ──
let signSearch = '';
let signPosFilter = 'ALL';
const SIGN_PAGE_SIZE = 80;
let signVisibleLimit = SIGN_PAGE_SIZE;

function renderSign() {
  modalBody.innerHTML = '';
  signVisibleLimit = SIGN_PAGE_SIZE;

  // Budget bar
  const budBar = document.createElement('div');
  budBar.className = 'budget-bar';
  budBar.innerHTML = `
    <span class="budget-bar-label">Remaining Budget</span>
    <span class="budget-bar-val" id="sign-budget-val">€${state.remainingBudget}M</span>
  `;
  modalBody.appendChild(budBar);

  const dataNote = document.createElement('p');
  dataNote.className = 'market-data-note';
  const clubCount = new Set(WORLD_PLAYERS_CLEAN.map(player => player.club)).size;
  const snapshotDate = window.FOOTBALL_DB_META?.generatedAt;
  const date = snapshotDate ? new Date(snapshotDate) : null;
  const updated = date && !Number.isNaN(date.getTime())
    ? ` · Snapshot ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : '';
  dataNote.textContent = `${WORLD_PLAYERS_CLEAN.length} players · ${clubCount} clubs${updated}`;
  modalBody.appendChild(dataNote);
  const rosterNote = document.createElement('p');
  rosterNote.className = 'market-data-note';
  rosterNote.textContent = 'Club labels follow the API snapshot. Players outside your starting squad are available here, including additional Barcelona players.';
  modalBody.appendChild(rosterNote);

  const signInfo = document.createElement('div');
  signInfo.className = 'modal-info-bar';
  signInfo.style.marginBottom = '12px';
  signInfo.textContent = 'Tap a player to make an offer. Join % reflects how likely they are to accept — Spanish players and affordable deals are easier.';
  modalBody.appendChild(signInfo);

  // Controls
  const controls = document.createElement('div');
  controls.className = 'sign-controls';
  const searchEl = document.createElement('input');
  searchEl.type = 'text';
  searchEl.className = 'sign-search';
  searchEl.placeholder = 'Search players or clubs…';
  searchEl.setAttribute('aria-label', 'Search players or clubs');
  searchEl.value = signSearch;
  searchEl.addEventListener('input', () => { signSearch = searchEl.value; signVisibleLimit = SIGN_PAGE_SIZE; renderWorldPlayers(); });
  controls.appendChild(searchEl);
  modalBody.appendChild(controls);

  // Position filters
  const posRow = document.createElement('div');
  posRow.className = 'pos-filter-wrap';
  posRow.style.marginBottom = '12px';
  const positions = ['ALL','GK','CB','RB','LB','CDM','CM','CAM','RW','LW','ST'];
  positions.forEach(pos => {
    const btn = document.createElement('button');
    btn.className = `pos-filter-btn${signPosFilter === pos ? ' active' : ''}`;
    btn.textContent = pos;
    btn.addEventListener('click', () => {
      signPosFilter = pos;
      signVisibleLimit = SIGN_PAGE_SIZE;
      posRow.querySelectorAll('.pos-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderWorldPlayers();
    });
    posRow.appendChild(btn);
  });
  modalBody.appendChild(posRow);

  // Player grid container
  const gridWrap = document.createElement('div');
  gridWrap.id = 'world-grid-wrap';
  modalBody.appendChild(gridWrap);

  // Signed list
  const signedSection = document.createElement('div');
  signedSection.id = 'signed-section';
  modalBody.appendChild(signedSection);

  renderWorldPlayers();
  renderSignedList();

  modalFooter.appendChild(makeBtn('ghost', 'Cancel', closeModal));
  modalFooter.appendChild(makeBtn('primary', 'Confirm Signings', () => {
    state.tasks.sign = true;
    if (state.tasks.formation) state.tasks.formation = false;
    closeModal();
    refreshTaskCards();
  }));
}

function renderWorldPlayers() {
  const wrap = document.getElementById('world-grid-wrap');
  if (!wrap) return;
  const soldLoanedIds = new Set([...state.soldIds, ...state.loanedIds]);
  const signedIds = new Set(state.signedPlayers.map(p => p.id));

  const filtered = WORLD_PLAYERS_CLEAN.filter(p => {
    if (soldLoanedIds.has(p.id)) return false;
    if (signPosFilter !== 'ALL' && p.pos !== signPosFilter) return false;
    if (!matchesPlayerSearch(p, signSearch)) return false;
    return true;
  }).sort((a, b) => b.value - a.value);

  if (!filtered.length) {
    wrap.innerHTML = '<div class="no-results">No players found matching your search.</div>';
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'world-player-grid';

  filtered.slice(0, signVisibleLimit).forEach(p => {
    const isSigned = signedIds.has(p.id);
    const isOver   = !isSigned && p.value > state.remainingBudget;
    const card = document.createElement('div');
    card.className = `world-player-card${isSigned ? ' signed' : ''}${isOver ? ' over-budget' : ''}`;
    const jp = joinProb(p);
    card.innerHTML = `
      <div class="world-player-avatar" style="background:${posColor(p.pos)}">${initials(p.name)}</div>
      <div class="world-player-info">
        <div class="world-player-name">${p.name}</div>
        <div class="world-player-club">${p.club} · ${p.nat}</div>
        ${!isSigned ? `<span class="join-prob ${probClass(jp)}">${jp}% to join</span>` : ''}
      </div>
      <div class="world-player-right">
        <span class="pos-badge" style="background:${posColor(p.pos)}">${p.pos}</span>
        <span class="world-player-val">${formatVal(p.value)}</span>
        ${isSigned ? '<span class="signed-tick">✓</span>' : ''}
      </div>
    `;
    if (!isSigned && !isOver) {
      card.addEventListener('click', () => signPlayer(p));
    } else if (isSigned) {
      card.addEventListener('click', () => unsignPlayer(p.id));
    }
    grid.appendChild(card);
  });

  wrap.innerHTML = '';
  const results = document.createElement('p');
  results.className = 'market-data-note';
  results.setAttribute('role', 'status');
  results.textContent = `Showing ${Math.min(signVisibleLimit, filtered.length)} of ${filtered.length} players`;
  wrap.appendChild(results);
  wrap.appendChild(grid);
  if (filtered.length > signVisibleLimit) {
    const more = makeBtn('ghost', 'Load more players', () => {
      const previousLimit = signVisibleLimit;
      signVisibleLimit += SIGN_PAGE_SIZE;
      renderWorldPlayers();
      const firstNew = wrap.querySelectorAll('.world-player-card')[previousLimit];
      if (firstNew) { firstNew.tabIndex = 0; firstNew.focus({ preventScroll: true }); }
    });
    more.id = 'load-more-players';
    more.style.marginTop = '16px';
    wrap.appendChild(more);
  }
}

const HARD_REJECT_CLUBS = ['Real Madrid'];
function rejectsBarcelona(p) {
  return HARD_REJECT_CLUBS.includes(p.club);
}

function joinProb(p) {
  if (rejectsBarcelona(p)) return 0;
  let prob = 90;
  if (p.value > 120) prob -= 12;
  else if (p.value > 90) prob -= 8;
  else if (p.value > 60) prob -= 4;
  else if (p.value < 20) prob += 5;
  if (p.club === 'Atletico Madrid') prob -= 10;
  if (p.club === 'Espanyol') prob -= 6;
  if (['Bayern', 'Man City', 'PSG'].includes(p.club) && p.value > 80) prob -= 8;
  if (['Liverpool', 'Arsenal', 'Chelsea'].includes(p.club) && p.value > 90) prob -= 6;
  if (p.nat === 'Spain') prob += 4;
  return Math.max(45, Math.min(95, prob));
}

function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.remove('toast-hide');
  t.classList.add('toast-show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => {
    t.classList.remove('toast-show');
    t.classList.add('toast-hide');
  }, 3000);
}

function signPlayer(p) {
  if (rejectsBarcelona(p)) {
    soundFX.reject();
    showToast('This player will not join Barcelona.');
    return;
  }
  const prob = joinProb(p);
  if (Math.random() * 100 >= prob) {
    soundFX.reject();
    showToast(`${p.name} has rejected a move to Barcelona (${prob}% chance).`);
    return;
  }
  if (p.value > state.remainingBudget) return;
  soundFX.success();
  if (p.number == null) {
    const used = new Set([
      ...BARCELONA_SQUAD.map(x => x.number),
      ...state.signedPlayers.map(x => x.number)
    ]);
    const isDefender = ['CB', 'RB', 'LB', 'RWB', 'LWB'].includes(p.pos);
    let n = (isDefender && !used.has(2)) ? 2 : 1;
    while (used.has(n) || (!isDefender && n === 2)) n++;
    p = { ...p, number: n };
  }
  state.signedPlayers.push(p);
  state.remainingBudget -= p.value;
  document.getElementById('sign-budget-val').textContent = `€${state.remainingBudget}M`;
  document.getElementById('sign-budget-val').className = `budget-bar-val${state.remainingBudget < 30 ? ' tight' : ''}`;
  updateHeader();
  renderWorldPlayers();
  renderSignedList();
}

function unsignPlayer(id) {
  soundFX.click();
  const p = state.signedPlayers.find(x => x.id === id);
  if (!p) return;
  state.signedPlayers = state.signedPlayers.filter(x => x.id !== id);
  state.remainingBudget += p.value;
  // remove from formation if slotted
  Object.keys(state.slottedPlayers).forEach(slot => {
    if (state.slottedPlayers[slot].id === id) delete state.slottedPlayers[slot];
  });
  document.getElementById('sign-budget-val').textContent = `€${state.remainingBudget}M`;
  document.getElementById('sign-budget-val').className = 'budget-bar-val';
  updateHeader();
  renderWorldPlayers();
  renderSignedList();
}

function renderSignedList() {
  const sec = document.getElementById('signed-section');
  if (!sec) return;
  sec.innerHTML = '';
  if (!state.signedPlayers.length) return;

  const title = document.createElement('div');
  title.className = 'signed-list-title';
  title.style.marginTop = '16px';
  title.style.marginBottom = '6px';
  title.textContent = `Signed Players (${state.signedPlayers.length}) · €${state.signedPlayers.reduce((sum, player) => sum + player.value, 0)}M spent`;
  sec.appendChild(title);

  const list = document.createElement('div');
  list.className = 'signed-list';
  list.style.marginTop = '0';
  list.style.paddingTop = '0';
  list.style.borderTop = 'none';

  state.signedPlayers.forEach(p => {
    const item = document.createElement('div');
    item.className = 'signed-item';
    item.innerHTML = `
      <span class="pos-badge" style="background:${posColor(p.pos)}">${p.pos}</span>
      <span class="signed-item-name">${p.name}</span>
      <span class="signed-item-val">${formatVal(p.value)}</span>
      <button class="signed-remove" title="Remove">✕</button>
    `;
    item.querySelector('.signed-remove').addEventListener('click', () => unsignPlayer(p.id));
    list.appendChild(item);
  });
  sec.appendChild(list);
}

// ── FORMATION ──
function renderFormation() {
  modalBody.innerHTML = '';

  const info = document.createElement('div');
  info.className = 'modal-info-bar';
  info.style.marginBottom = '14px';
  info.textContent = 'Pick a formation, then click each position slot to assign a player.';
  modalBody.appendChild(info);

  // Layout: pitch (left) + formation picker (right)
  const layout = document.createElement('div');
  layout.className = 'formation-layout';
  layout.id = 'formation-layout';
  modalBody.appendChild(layout);

  renderPitchAndPanel();

  const confirmFBtn = makeBtn('primary', 'Confirm Formation', () => {
    state.tasks.formation = true;
    closeModal();
    refreshTaskCards();
  });
  confirmFBtn.id = 'confirm-formation-btn';
  confirmFBtn.disabled = !allSlotsFilled();

  modalFooter.appendChild(makeBtn('ghost', 'Cancel', closeModal));
  modalFooter.appendChild(confirmFBtn);
}

function renderPitchAndPanel() {
  const layout = document.getElementById('formation-layout');
  if (!layout) return;
  layout.innerHTML = '';

  const pitchWrap = buildPitch();
  layout.appendChild(pitchWrap);

  // Formation buttons — right column
  const fCol = document.createElement('div');
  fCol.className = 'formation-col';
  Object.keys(FORMATIONS).forEach(fname => {
    const btn = document.createElement('button');
    btn.className = `formation-btn${state.chosenFormation === fname ? ' active' : ''}`;
    btn.textContent = fname;
    btn.addEventListener('click', () => {
      if (state.chosenFormation !== fname) {
        state.chosenFormation = fname;
        state.slottedPlayers = {};
      }
      renderPitchAndPanel();
      updateFormationConfirmBtn();
    });
    fCol.appendChild(btn);
  });
  layout.appendChild(fCol);
}

function buildPitch() {
  const wrap = document.createElement('div');
  wrap.className = 'pitch-wrap';

  // Markings
  const cl = document.createElement('div');
  cl.className = 'pitch-center-line';
  wrap.appendChild(cl);
  const cc = document.createElement('div');
  cc.className = 'pitch-center-circle';
  wrap.appendChild(cc);
  const pt = document.createElement('div');
  pt.className = 'pitch-pen-top';
  wrap.appendChild(pt);
  const pb = document.createElement('div');
  pb.className = 'pitch-pen-bot';
  wrap.appendChild(pb);

  const formation = FORMATIONS[state.chosenFormation];
  formation.slots.forEach(slot => {
    const player = state.slottedPlayers[slot.id];
    const el = document.createElement('div');
    el.className = `f-slot${player ? ' filled' : ''}`;
    el.style.left = `${slot.x}%`;
    el.style.top  = `${slot.y}%`;

    const circle = document.createElement('div');
    circle.className = 'f-slot-circle';
    circle.style.background = player ? posColor(player.pos) : '';
    circle.textContent = player ? displayAvatar(player) : slot.label;

    const label = document.createElement('span');
    label.className = 'f-slot-label';
    label.textContent = player ? player.name.split(' ').pop() : slot.type;

    el.appendChild(circle);
    el.appendChild(label);

    el.addEventListener('click', () => openPlayerPicker(slot));
    wrap.appendChild(el);
  });

  return wrap;
}

function openPlayerPicker(slot) {
  currentPickerSlotIndex = slot.id;
  const compat = SLOT_COMPAT[slot.type] || [];
  const squad = getAvailableSquad();
  const slottedPlayerIds = new Set(
    Object.entries(state.slottedPlayers)
      .filter(([k]) => parseInt(k, 10) !== slot.id)
      .map(([, p]) => p.id)
  );

  const eligible = squad.filter(p => compat.includes(p.pos) && !slottedPlayerIds.has(p.id));
  const current  = state.slottedPlayers[slot.id];

  pickerTitle.textContent = `${slot.type} Slot — Select Player`;
  pickerBody.innerHTML = '';

  if (current) {
    const removeBtn = document.createElement('button');
    removeBtn.className = 'btn-ghost';
    removeBtn.style.cssText = 'width:100%;margin-bottom:8px;height:36px;font-size:16px;';
    removeBtn.textContent = `✕ Remove ${current.name}`;
    removeBtn.addEventListener('click', () => {
      delete state.slottedPlayers[slot.id];
      closePicker();
      renderPitchAndPanel();
      updateFormationConfirmBtn();
    });
    pickerBody.appendChild(removeBtn);
  }

  if (!eligible.length) {
    const none = document.createElement('div');
    none.className = 'picker-none';
    none.textContent = `No available ${slot.type}-compatible players in your squad.`;
    pickerBody.appendChild(none);
  } else {
    eligible.forEach(p => {
      const item = document.createElement('div');
      item.className = 'picker-item';
      item.innerHTML = `
        <div class="player-avatar" style="background:${posColor(p.pos)};width:32px;height:32px;font-size:14px">${displayAvatar(p)}</div>
        <span class="picker-item-name">${p.name}</span>
        <span class="picker-item-meta">${p.pos} · ${p.nat} · ${formatVal(p.value)}</span>
      `;
      item.addEventListener('click', () => {
        soundFX.select();
        state.slottedPlayers[slot.id] = p;
        closePicker();
        renderPitchAndPanel();
        updateFormationConfirmBtn();
      });
      pickerBody.appendChild(item);
    });
  }

  pickerOverlay.classList.remove('hidden');
}

function updateFormationConfirmBtn() {
  const btn = document.getElementById('confirm-formation-btn');
  if (btn) btn.disabled = !allSlotsFilled();
}

function closePicker() {
  pickerOverlay.classList.add('hidden');
  currentPickerSlotIndex = null;
}

pickerClose.addEventListener('click', closePicker);
pickerBackdrop.addEventListener('click', closePicker);

// ─── SIMULATE SEASON ─────────────────────────────────────────────────────────
simulateBtn.addEventListener('click', () => {
  if (completedCount() < 5) return;
  if (getSquadSize() < 21) {
    soundFX.reject();
    showToast(`Squad too small — need at least 21 players (currently ${getSquadSize()}).`);
    return;
  }
  soundFX.simVictory();
  const result = simulate();
  renderResults(result);
  resultsOverlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
});

function posFitMultiplier(playerPos, slotType) {
  if (playerPos === slotType) return 1.0;
  const GK  = ['GK'];
  const DEF = ['CB','RB','LB','RWB','LWB'];
  const MID = ['CDM','CM','CAM','RM','LM'];
  const FWD = ['ST','RW','LW'];
  const grp = p => GK.includes(p) ? 'GK' : DEF.includes(p) ? 'DEF' : MID.includes(p) ? 'MID' : 'FWD';
  const pg = grp(playerPos), sg = grp(slotType);
  if (pg === 'GK' || sg === 'GK') return 0.05; // GK out of goal or outfielder in goal
  if (pg === sg) return 0.85;                   // same group, slightly wrong slot
  const adjacent = (pg==='DEF'&&sg==='MID') || (pg==='MID'&&sg==='DEF') ||
                   (pg==='MID'&&sg==='FWD') || (pg==='FWD'&&sg==='MID');
  if (adjacent) return 0.45;
  return 0.15; // defender at striker or vice versa
}

function trophyChance(base, points, floor = 0.03, ceiling = 0.75) {
  const formBoost = (points - 60) / 100;
  return Math.max(floor, Math.min(ceiling, base + formBoost));
}

function simulate() {
  const slots = FORMATIONS[state.chosenFormation].slots;
  const xiPairs = slots.map(s => ({ slot: s, player: state.slottedPlayers[s.id] })).filter(x => x.player);
  const xi = xiPairs.map(x => x.player);

  // Effective value — reduced for out-of-position players
  const xiValue = xiPairs.reduce((sum, { slot, player }) =>
    sum + player.value * posFitMultiplier(player.pos, slot.type), 0);

  // Points formula: 10–90, ~€750M effective value = title contender
  const MAX_VAL = 750;
  const clamped = Math.min(MAX_VAL, Math.max(0, xiValue));
  const base = 10 + (clamped / MAX_VAL) * 80;
  const rand = (Math.random() - 0.5) * 10;
  const points = Math.round(Math.min(90, Math.max(10, base + rand)));

  // League position
  let position;
  if      (points >= 83) position = '1st Place 🏆';
  else if (points >= 78) position = '2nd Place';
  else if (points >= 73) position = '3rd Place';
  else if (points >= 67) position = '4th Place';
  else if (points >= 61) position = '6th Place';
  else if (points >= 50) position = '8th Place';
  else if (points >= 38) position = '12th Place';
  else if (points >= 25) position = '17th Place';
  else                   position = 'Relegation zone 😬';

  // One-season trophies. Stronger league seasons raise cup/title odds.
  const trophies = [];
  if (position.startsWith('1st')) trophies.push('La Liga 🏆');
  if (Math.random() < trophyChance(0.24, points, 0.08, 0.55)) trophies.push('Copa del Rey 🏆');
  if (Math.random() < trophyChance(0.18, points, 0.06, 0.48)) trophies.push('Supercopa de Espana 🏆');

  const inChampionsLeague = points >= 67;
  const inEuropaLeague = !inChampionsLeague && points >= 50;
  const inConferenceLeague = !inChampionsLeague && !inEuropaLeague && points >= 38;
  const wonUcl = inChampionsLeague && Math.random() < trophyChance(0.12, points, 0.03, 0.42);
  const wonEuropa = inEuropaLeague && Math.random() < trophyChance(0.14, points, 0.04, 0.36);
  const wonConference = inConferenceLeague && Math.random() < trophyChance(0.12, points, 0.03, 0.28);
  if (wonUcl) trophies.push('UEFA Champions League 🏆');
  if (wonEuropa) trophies.push('UEFA Europa League 🏆');
  if (wonConference) trophies.push('UEFA Conference League 🏆');

  const wonEuropeanFinal = wonUcl || wonEuropa || wonConference;
  if (wonEuropeanFinal && Math.random() < trophyChance(0.32, points, 0.12, 0.65)) trophies.push('UEFA Super Cup 🏆');
  if (wonUcl && Math.random() < trophyChance(0.20, points, 0.08, 0.50)) trophies.push('FIFA Intercontinental Cup 🏆');
  if (wonUcl && Math.random() < trophyChance(0.10, points, 0.04, 0.32)) trophies.push('FIFA Club World Cup 🏆');
  if (points >= 80 && Math.random() < 0.14) trophies.push('Joan Gamper Trophy 🏆');

  // Top scorer — weighted random attacker (higher value = more likely, but not guaranteed)
  const fwdPositions = ['ST', 'RW', 'LW', 'CAM'];
  const attackers = xi.filter(p => fwdPositions.includes(p.pos));
  const pool = attackers.length ? attackers : xi;
  const totalWeight = pool.reduce((s, p) => s + p.value, 0);
  let rnd = Math.random() * totalWeight;
  const scorer = pool.find(p => (rnd -= p.value) <= 0) || pool[pool.length - 1];
  const goals = Math.round(10 + ((points - 55) / 30) * 16 + (Math.random() * 6 - 3));

  if (typeof authManager !== 'undefined') {
    authManager.recordSeason(points, position, trophies);
  }

  return { points, position, trophies, scorer, goals, xi };
}

// ─── RESULTS CARD ────────────────────────────────────────────────────────────
function renderResults(result) {
  const sold = BARCELONA_SQUAD.filter(p => state.soldIds.includes(p.id));
  const loaned = BARCELONA_SQUAD.filter(p => state.loanedIds.includes(p.id));
  const formation = FORMATIONS[state.chosenFormation];

  const slotOrder = formation.slots;

  const trophyHtml = result.trophies.length
    ? result.trophies.map(t => `<span class="rc-trophy">${t}</span>`).join('')
    : '<span class="rc-no-trophy">No trophies this season</span>';

  const spent = state.signedPlayers.reduce((sum, player) => sum + player.value, 0);

  const signedIds = new Set(state.signedPlayers.map(p => p.id));
  const soldTags2   = sold.map(p => `<span class="rc-player-tag sold">${p.name}</span>`).join('');
  const loanedTags2 = loaned.map(p => `<span class="rc-player-tag loaned">${p.name}</span>`).join('');
  const signedTags2 = state.signedPlayers.length
    ? state.signedPlayers.map(p => `<span class="rc-player-tag signed">${p.name} · ${formatVal(p.value)}</span>`).join('')
    : '<span class="muted">None</span>';

  // XI rows — highlight signed players green
  const xiRowsColored = slotOrder.map(s => {
    const p = result.xi.find(x => x.id === state.slottedPlayers[s.id]?.id);
    if (!p) return '';
    return `<div class="rc-xi-player"><span class="rc-xi-pos">${s.type}</span>${p.name}</div>`;
  }).join('');

  resultsCard.innerHTML = `
    <div class="rc-header" style="position:relative">
      <span class="rc-header-twitter">@flameosumeet</span>
      <div class="rc-header-top">
        <img src="crest.svg" class="rc-crest-img" alt="FCB" onerror="this.style.display='none'">
        <div>
          <div class="rc-header-title">The Blaugrana Simulator</div>
          <div class="rc-header-sub">2026–27 LA LIGA SEASON</div>
        </div>
      </div>
      <div class="rc-points-row">
        <div class="rc-points">${result.points}</div>
        <div>
          <div class="rc-points-label">POINTS</div>
          <div class="rc-position">${result.position}</div>
        </div>
      </div>
    </div>

    <div class="rc-body">
      <div class="rc-section">
        <div class="rc-section-title">Season Highlights</div>
        <div class="rc-stat-row">
          <span class="rc-stat-label">Top Goalscorer</span>
          <span class="rc-stat-value">${result.scorer?.name ?? '—'} — ${result.goals} goals</span>
        </div>
        <div class="rc-stat-row">
          <span class="rc-stat-label">Shirt Sponsor</span>
          <span class="rc-stat-value">${state.sponsor?.name ?? 'None'} ${state.sponsor ? `(${state.sponsor.deal})` : ''}</span>
        </div>
      </div>

      <div class="rc-section">
        <div class="rc-section-title">Trophies</div>
        <div class="rc-trophy-row">${trophyHtml}</div>
      </div>

      <div class="rc-divider"></div>

      <div class="rc-section">
        <div class="rc-section-title">Starting XI · ${state.chosenFormation}</div>
        <div class="rc-xi-grid">${xiRowsColored}</div>
      </div>

      <div class="rc-divider"></div>

      <div class="rc-section">
        <div class="rc-section-title">Transfers In · €${spent}M spent</div>
        <div class="rc-transfer-list">${signedTags2}</div>
      </div>

      ${sold.length ? `
      <div class="rc-section">
        <div class="rc-section-title">Sold · ${sold.length} player${sold.length !== 1 ? 's' : ''}</div>
        <div class="rc-transfer-list">${soldTags2}</div>
      </div>` : ''}

      ${loaned.length ? `
      <div class="rc-section">
        <div class="rc-section-title">Loaned Out · ${loaned.length} player${loaned.length !== 1 ? 's' : ''}</div>
        <div class="rc-transfer-list">${loanedTags2}</div>
      </div>` : ''}
    </div>

    <div class="rc-footer">
      <span class="rc-footer-director">Sporting Director: ${state.directorName}</span>
    </div>
  `;
}

// ─── PLAY AGAIN ───────────────────────────────────────────────────────────────
playAgainBtn.addEventListener('click', () => {
  soundFX.click();
  // Reset state
  state.directorName = '';
  state.budget = 200;
  state.remainingBudget = 200;
  state.sponsor = null;
  state.sponsorAttempts = 3;
  state.sponsorProbs = {};
  state.soldIds = [];
  state.loanedIds = [];
  state.signedPlayers = [];
  state.chosenFormation = '4-3-3';
  state.slottedPlayers = {};
  Object.keys(state.tasks).forEach(k => state.tasks[k] = false);
  signSearch = '';
  signPosFilter = 'ALL';

  resultsOverlay.classList.add('hidden');
  gameScreen.classList.add('hidden');
  introScreen.classList.remove('hidden');
  document.body.style.overflow = '';

  // Reset intro form
  directorInput.value = '';
  budgetSlider.value = 200;
  budgetDisplay.textContent = '€200M';
  updateSliderTrack();
});

// ─── BUILDER HELPERS ─────────────────────────────────────────────────────────
function buildPlayerListItem(p, isSelected, onClick) {
  const item = document.createElement('div');
  item.className = `player-list-item${isSelected ? ' selected' : ''}`;
  const color = posColor(p.pos);
  item.innerHTML = `
    <div class="player-avatar" style="background:${color}">${displayAvatar(p)}</div>
    <div class="player-list-info">
      <div class="player-list-name">${p.name}</div>
      <div class="player-list-meta">${p.nat} · Age ${p.age}</div>
    </div>
    <div class="player-list-right">
      <span class="pos-badge" style="background:${color}">${p.pos}</span>
      <span class="player-value">${formatVal(p.value)}</span>
      <span class="check-icon" style="opacity:${isSelected ? '1' : '0'}">✓</span>
    </div>
  `;
  item.addEventListener('click', onClick);
  return item;
}

function makeBtn(type, text, onClick) {
  const btn = document.createElement('button');
  btn.className = type === 'primary' ? 'btn-primary' : 'btn-ghost';
  btn.textContent = text;
  btn.addEventListener('click', onClick);
  return btn;
}

// ─── AUTH & PROFILE UI HANDLERS ──────────────────────────────────────────────
function updateAuthUI() {
  const user = authManager.getCurrentUser();
  if (user) {
    if (introAuthStatus) introAuthStatus.textContent = `Director: ${user.username}`;
    if (introAuthBtn) introAuthBtn.textContent = 'Dossier / Switch';
    if (hdrAccName) hdrAccName.textContent = user.username;
    if (hdrAccAvatar) hdrAccAvatar.textContent = initials(user.username);
    if (directorInput && (!directorInput.value || directorInput.value === 'Deco')) {
      directorInput.value = user.username;
    }
    state.directorName = user.username;
  } else {
    if (introAuthStatus) introAuthStatus.textContent = 'Playing as Guest';
    if (introAuthBtn) introAuthBtn.textContent = 'Log In / Sign Up';
    if (hdrAccName) hdrAccName.textContent = 'Guest';
    if (hdrAccAvatar) hdrAccAvatar.textContent = 'G';
  }
}

function openAuthModal(tab = 'login') {
  if (!authModal) { window.location.assign('login.html'); return; }
  setAuthAlert(null);
  switchAuthTab(tab);
  if (authModal) authModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeAuthModal() {
  if (authModal) authModal.classList.add('hidden');
  document.body.style.overflow = '';
}

function switchAuthTab(tab) {
  setAuthAlert(null);
  if (!tabLogin || !tabSignup || !formLogin || !formSignup) return;
  if (tab === 'login') {
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
    formLogin.classList.remove('hidden');
    formSignup.classList.add('hidden');
    const idInput = document.getElementById('login-identity');
    if (idInput) idInput.focus();
  } else {
    tabSignup.classList.add('active');
    tabLogin.classList.remove('active');
    formSignup.classList.remove('hidden');
    formLogin.classList.add('hidden');
    const unameInput = document.getElementById('signup-username');
    if (unameInput) unameInput.focus();
  }
}

function setAuthAlert(msg, type = 'error') {
  if (!authAlert) return;
  if (!msg) {
    authAlert.className = 'auth-alert hidden';
    authAlert.textContent = '';
    return;
  }
  authAlert.className = `auth-alert ${type}`;
  authAlert.textContent = msg;
}

function openProfileModal() {
  const user = authManager.getCurrentUser();
  if (!user) {
    openAuthModal('login');
    return;
  }
  const avatarEl = document.getElementById('profile-avatar');
  const nameEl = document.getElementById('profile-name');
  if (avatarEl) avatarEl.textContent = initials(user.username);
  if (nameEl) nameEl.textContent = user.username;

  const career = user.career || { seasons: 0, bestPoints: 0, bestPosition: '—', trophies: {} };
  const sEl = document.getElementById('prof-stat-seasons');
  const rEl = document.getElementById('prof-stat-record');
  const tEl = document.getElementById('prof-stat-trophies');
  if (sEl) sEl.textContent = career.seasons || 0;
  if (rEl) rEl.textContent = career.bestPoints ? `${career.bestPoints} pts (${career.bestPosition})` : '—';

  const trophyEntries = Object.entries(career.trophies || {});
  const totalTrophies = trophyEntries.reduce((sum, [, count]) => sum + count, 0);
  if (tEl) tEl.textContent = totalTrophies;

  const cabinetEl = document.getElementById('profile-trophy-cabinet');
  if (cabinetEl) {
    if (!trophyEntries.length) {
      cabinetEl.innerHTML = '<span class="no-trophies-msg">No trophies won yet. Complete and simulate seasons to build your legacy.</span>';
    } else {
      cabinetEl.innerHTML = trophyEntries.map(([tName, count]) => `
        <div class="cabinet-trophy-chip">
          <span>${tName}</span>
          ${count > 1 ? `<span class="cabinet-trophy-count">×${count}</span>` : ''}
        </div>
      `).join('');
    }
  }

  if (profileModal) profileModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeProfileModal() {
  if (profileModal) profileModal.classList.add('hidden');
  document.body.style.overflow = '';
}

// Wire Event Listeners
if (introAuthBtn) {
  introAuthBtn.addEventListener('click', () => {
    soundFX.click();
    if (authManager.getCurrentUser()) {
      openProfileModal();
    } else {
      openAuthModal('login');
    }
  });
}

if (hdrAccountBtn) {
  hdrAccountBtn.addEventListener('click', () => {
    soundFX.click();
    if (authManager.getCurrentUser()) {
      openProfileModal();
    } else {
      openAuthModal('login');
    }
  });
}

if (authClose) authClose.addEventListener('click', closeAuthModal);
if (authBackdrop) authBackdrop.addEventListener('click', closeAuthModal);
if (profileClose) profileClose.addEventListener('click', closeProfileModal);
if (profileBackdrop) profileBackdrop.addEventListener('click', closeProfileModal);
if (btnProfileDone) btnProfileDone.addEventListener('click', closeProfileModal);

if (tabLogin) tabLogin.addEventListener('click', () => { soundFX.click(); switchAuthTab('login'); });
if (tabSignup) tabSignup.addEventListener('click', () => { soundFX.click(); switchAuthTab('signup'); });
if (switchToSignup) switchToSignup.addEventListener('click', () => { soundFX.click(); switchAuthTab('signup'); });
if (switchToLogin) switchToLogin.addEventListener('click', () => { soundFX.click(); switchAuthTab('login'); });

// Password visibility toggles
if (toggleLoginPw) {
  toggleLoginPw.addEventListener('click', () => {
    const pw = document.getElementById('login-password');
    if (pw) pw.type = pw.type === 'password' ? 'text' : 'password';
  });
}
if (toggleSignupPw) {
  toggleSignupPw.addEventListener('click', () => {
    const pw = document.getElementById('signup-password');
    if (pw) pw.type = pw.type === 'password' ? 'text' : 'password';
  });
}

// Login form submit
if (formLogin) {
  formLogin.addEventListener('submit', e => {
    e.preventDefault();
    const idInput = document.getElementById('login-identity');
    const pwInput = document.getElementById('login-password');
    const identity = idInput ? idInput.value : '';
    const pw = pwInput ? pwInput.value : '';
    try {
      const user = authManager.login(identity, pw);
      soundFX.success();
      updateAuthUI();
      closeAuthModal();
      showToast(`Welcome back, Sporting Director ${user.username}!`);
      formLogin.reset();
    } catch (err) {
      soundFX.reject();
      setAuthAlert(err.message, 'error');
    }
  });
}

// Signup form submit
if (formSignup) {
  formSignup.addEventListener('submit', e => {
    e.preventDefault();
    const uInput = document.getElementById('signup-username');
    const eInput = document.getElementById('signup-email');
    const pInput = document.getElementById('signup-password');
    const cInput = document.getElementById('signup-confirm');

    const username = uInput ? uInput.value : '';
    const email = eInput ? eInput.value : '';
    const pw = pInput ? pInput.value : '';
    const confirm = cInput ? cInput.value : '';

    if (pw !== confirm) {
      soundFX.reject();
      setAuthAlert('Passwords do not match.', 'error');
      return;
    }

    try {
      const user = authManager.signup(username, email, pw);
      soundFX.success();
      updateAuthUI();
      closeAuthModal();
      showToast(`Director license issued! Welcome, ${user.username}.`);
      formSignup.reset();
    } catch (err) {
      soundFX.reject();
      setAuthAlert(err.message, 'error');
    }
  });
}

// Logout
if (btnLogout) {
  btnLogout.addEventListener('click', () => {
    soundFX.click();
    authManager.logout();
    updateAuthUI();
    closeProfileModal();
    showToast('Logged out. Playing as Guest.');
  });
}

// Initialize Auth state on load
updateAuthUI();
