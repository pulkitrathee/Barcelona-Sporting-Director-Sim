(() => {
  'use strict';
  const interactiveCards = '.task-card, .sponsor-card, .player-list-item, .world-player-card, .f-slot, .picker-item';
  const layers = ['modal-overlay', 'profile-modal', 'picker-overlay', 'results-overlay'];
  let currentDialog = null;
  let scheduled = false;
  const previousFocus = new WeakMap();

  function refresh() {
    scheduled = false;
    document.querySelectorAll(interactiveCards).forEach(card => {
      const disabled = card.classList.contains('locked') || card.classList.contains('over-budget');
      card.setAttribute('role', 'button');
      card.tabIndex = disabled ? -1 : 0;
      card.setAttribute('aria-disabled', String(disabled));
      if (card.matches('.sponsor-card, .player-list-item, .world-player-card')) {
        card.setAttribute('aria-pressed', String(card.classList.contains('selected') || card.classList.contains('signed')));
      }
    });
    document.querySelectorAll('.formation-btn, .pos-filter-btn').forEach(button => {
      button.setAttribute('aria-pressed', String(button.classList.contains('active')));
    });
    const dialogs = layers.map(id => document.getElementById(id)).filter(el => el && !el.classList.contains('hidden'));
    const sponsorResult = document.querySelector('.sponsor-result-overlay');
    if (sponsorResult) dialogs.push(sponsorResult);
    const top = dialogs.at(-1) || null;
    document.querySelectorAll('body > header, body > main, body > footer').forEach(el => { el.inert = !!top; });
    dialogs.forEach(el => { el.inert = el !== top; });
    if (top === currentDialog) return;
    if (currentDialog) {
      const oldFocus = previousFocus.get(currentDialog);
      if (oldFocus?.isConnected && (!top || top.contains(oldFocus))) oldFocus.focus();
    }
    if (top && !top.contains(document.activeElement)) {
      previousFocus.set(top, document.activeElement);
      top.tabIndex = -1;
      (top.querySelector('button:not(:disabled), [tabindex="0"], input') || top).focus();
    }
    currentDialog = top;
  }
  function scheduleRefresh() {
    if (!scheduled) { scheduled = true; queueMicrotask(refresh); }
  }
  new MutationObserver(scheduleRefresh).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  document.addEventListener('keydown', event => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches(interactiveCards)) {
      event.preventDefault();
      if (event.target.getAttribute('aria-disabled') !== 'true') event.target.click();
    }
    if (!currentDialog) return;
    if (event.key === 'Escape') {
      const close = currentDialog.querySelector('#result-continue-btn, .modal-close');
      if (close) { event.preventDefault(); close.click(); }
    }
    if (event.key !== 'Tab') return;
    const controls = [...currentDialog.querySelectorAll('button:not(:disabled), input, a[href], [tabindex="0"]')].filter(el => el.getClientRects().length && !el.closest('[inert]'));
    const first = controls[0], last = controls.at(-1);
    if (!first) { event.preventDefault(); currentDialog.focus(); return; }
    if (event.shiftKey && (document.activeElement === first || document.activeElement === currentDialog)) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === currentDialog)) {
      event.preventDefault(); first.focus();
    }
  });
  refresh();
})();
