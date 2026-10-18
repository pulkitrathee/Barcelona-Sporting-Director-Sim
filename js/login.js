(() => {
  'use strict';

  const tabs = [...document.querySelectorAll('[data-tab]')];
  const alert = document.getElementById('auth-alert');
  const title = document.getElementById('form-title');
  const description = document.getElementById('form-description');

  function clearAlert() {
    alert.hidden = true;
    alert.textContent = '';
  }

  function showError(message) {
    alert.textContent = message;
    alert.hidden = false;
  }

  function switchTab(name, focusInput = false) {
    clearAlert();
    tabs.forEach(tab => {
      const active = tab.dataset.tab === name;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    });
    title.textContent = name === 'login' ? 'Welcome back.' : 'Your chapter starts here.';
    description.textContent = name === 'login' ? 'Your next season is waiting.' : 'Create your director profile and take your seat.';
    document.querySelectorAll('[data-password]').forEach(button => setPasswordVisibility(button, false));
    if (focusInput) document.getElementById(name === 'login' ? 'login-identity' : 'signup-username').focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') next = tabs[(index + 1) % tabs.length];
      if (event.key === 'Home') next = tabs[0];
      if (event.key === 'End') next = tabs[tabs.length - 1];
      if (!next) return;
      event.preventDefault();
      switchTab(next.dataset.tab);
      next.focus();
    });
  });
  document.querySelectorAll('[data-switch]').forEach(button => {
    button.addEventListener('click', () => switchTab(button.dataset.switch, true));
  });

  function setPasswordVisibility(button, visible) {
    document.getElementById(button.dataset.password).type = visible ? 'text' : 'password';
    button.textContent = visible ? 'Hide' : 'Show';
    button.setAttribute('aria-pressed', String(visible));
    const label = button.dataset.password === 'signup-confirm' ? 'confirmation password' : 'password';
    button.setAttribute('aria-label', `${visible ? 'Hide' : 'Show'} ${label}`);
  }
  document.querySelectorAll('[data-password]').forEach(button => {
    button.addEventListener('click', () => setPasswordVisibility(button, button.getAttribute('aria-pressed') !== 'true'));
  });

  document.getElementById('form-login').addEventListener('submit', event => {
    event.preventDefault();
    clearAlert();
    try {
      authManager.login(document.getElementById('login-identity').value, document.getElementById('login-password').value);
      window.location.assign('index.html');
    } catch (error) {
      showError(error.message);
    }
  });

  document.getElementById('form-signup').addEventListener('submit', event => {
    event.preventDefault();
    clearAlert();
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm');
    if (password !== confirm.value) {
      showError('Passwords do not match. Please try again.');
      confirm.focus();
      return;
    }
    try {
      authManager.signup(document.getElementById('signup-username').value, document.getElementById('signup-email').value, password);
      window.location.assign('index.html');
    } catch (error) {
      showError(error.message);
    }
  });
})();
