'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authManager } from '../lib/auth';

function PasswordField({ name, label, hint, creating }) {
  const [visible, setVisible] = useState(false);
  const action = visible ? 'Hide' : 'Show';
  return (
    <div className="field-group">
      <label htmlFor={name}>{label}</label>
      <div className="password-field">
        <input
          id={name}
          name={name}
          type={visible ? 'text' : 'password'}
          required
          minLength={creating ? 4 : undefined}
          autoComplete={creating ? 'new-password' : 'current-password'}
          placeholder={
            name === 'confirm'
              ? 'Enter your password again'
              : creating
                ? 'Choose a password'
                : 'Enter your password'
          }
          aria-describedby={hint ? 'password-hint' : undefined}
        />
        <button
          type="button"
          className="password-toggle"
          aria-controls={name}
          aria-pressed={visible}
          aria-label={action + ' ' + label.toLowerCase()}
          onClick={() => setVisible(!visible)}
        >
          {action}
        </button>
      </div>
      {hint && (
        <p id="password-hint" className="field-hint">
          {hint}
        </p>
      )}
    </div>
  );
}

export default function DirectorForm() {
  const router = useRouter();
  const [tab, setTab] = useState('login');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const tabButtons = useRef({});
  const inputs = useRef({});
  const signup = tab === 'signup';
  function selectTab(name, focus) {
    setError('');
    setTab(name);
    if (focus) requestAnimationFrame(() => inputs.current[name]?.focus());
  }
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (signup && data.get('password') !== data.get('confirm')) {
      setError('Passwords do not match. Please try again.');
      form.elements.confirm.focus();
      return;
    }
    setError('');
    setPending(true);
    try {
      if (signup) await authManager.signup(data.get('identity'), data.get('email'), data.get('password'));
      else await authManager.login(data.get('identity'), data.get('password'));
      router.push('/');
    } catch (cause) {
      setError(cause.message);
      setPending(false);
    }
  }
  return (
    <section className="login-panel" aria-labelledby="form-title">
      <div className="auth-tabs" role="tablist" aria-label="Director account">
        {['login', 'signup'].map((name) => (
          <button
            key={name}
            ref={(el) => {
              tabButtons.current[name] = el;
            }}
            type="button"
            id={'tab-' + name}
            role="tab"
            aria-selected={tab === name}
            aria-controls={'panel-' + name}
            tabIndex={tab === name ? 0 : -1}
            disabled={pending}
            onClick={() => selectTab(name)}
            onKeyDown={(event) => {
              const next = {
                Home: 'login',
                End: 'signup',
                ArrowLeft: signup ? 'login' : 'signup',
                ArrowRight: signup ? 'login' : 'signup',
              }[event.key];
              if (next) {
                event.preventDefault();
                selectTab(next);
                tabButtons.current[next].focus();
              }
            }}
          >
            {name === 'login' ? 'Sign in' : 'Create an account'}
          </button>
        ))}
      </div>
      <div className="form-heading">
        <h2 id="form-title">{signup ? 'Your chapter starts here.' : 'Welcome back.'}</h2>
        <p>{signup ? 'Create your director profile and take your seat.' : 'Your next season is waiting.'}</p>
      </div>
      {error && (
        <div className="auth-alert" role="alert">
          {error}
        </div>
      )}
      <div id={'panel-' + tab} role="tabpanel" aria-labelledby={'tab-' + tab}>
        <form key={tab} method="post" className="auth-form" onSubmit={submit}>
          <div className="field-group">
            <label htmlFor="identity">{signup ? 'Director name' : 'Director name or email'}</label>
            <input
              id="identity"
              name="identity"
              ref={(el) => {
                inputs.current[tab] = el;
              }}
              required
              autoCapitalize="none"
              autoComplete="username"
              spellCheck={false}
              minLength={signup ? 2 : undefined}
              maxLength={signup ? 30 : undefined}
              placeholder={signup ? 'How should we call you?' : 'Your name or email'}
            />
          </div>
          {signup && (
            <div className="field-group">
              <label htmlFor="email">
                Email <span className="optional">(optional)</span>
              </label>
              <input
                id="email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
              />
            </div>
          )}
          <PasswordField
            name="password"
            label="Password"
            creating={signup}
            hint={signup ? 'Use at least 4 characters.' : undefined}
          />
          {signup && <PasswordField name="confirm" label="Confirm password" creating />}
          <button disabled={pending} className="button button-primary auth-submit">
            {signup ? 'Create your account' : 'Sign in'} <span aria-hidden="true">↗</span>
          </button>
          <p className="auth-switch">
            {signup ? 'Already a director?' : 'New to the club?'}{' '}
            <button
              type="button"
              disabled={pending}
              onClick={() => selectTab(signup ? 'login' : 'signup', true)}
            >
              {signup ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </form>
      </div>
      <div className="guest-option">
        <span>Or get straight to the game</span>
        <Link href="/" className="guest-button">
          Continue as a guest <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <p className="local-note">Your profile and career stats are saved in this browser.</p>
    </section>
  );
}
