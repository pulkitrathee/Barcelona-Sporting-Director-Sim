import { useState } from 'react';

export default function Setup({ name, setName, onStart }) {
  const [budget, setBudget] = useState(200);
  const percent = budget / 3;
  return (
    <section id="intro-screen" className="wrap" aria-labelledby="intro-title">
      <div className="intro-wrap">
        <div className="intro-copy">
          <p className="eyebrow">
            <span className="season-dot" aria-hidden="true" /> FC Barcelona · Season 2026/27
          </p>
          <h1 id="intro-title" className="intro-title">
            A new season.
            <br />A vision of <em>your own.</em>
          </h1>
          <p className="intro-desc">
            Welcome to the sporting director’s office. Build your squad, find your system, and give the club a
            season to remember.
          </p>
          <div className="intro-details">
            <span className="brand-stripes" aria-hidden="true" />
            <p>
              One transfer window.
              <br />
              <span>Five decisions that shape everything.</span>
            </p>
          </div>
        </div>
        <form
          className="intro-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (name.trim()) onStart(name.trim(), budget);
            else event.currentTarget.elements.director.focus();
          }}
        >
          <p className="eyebrow">Your appointment</p>
          <h2>Take your seat.</h2>
          <p className="setup-description">Set the foundations for your first season.</p>
          <div className="field-group">
            <label className="field-label" htmlFor="director-name">
              Director name
            </label>
            <input
              id="director-name"
              name="director"
              className="field-input"
              placeholder="How should we call you?"
              autoComplete="nickname"
              maxLength={30}
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="budget-slider">
              Transfer budget
            </label>
            <div className="budget-slider-wrap">
              <div className="budget-current">
                <output className="budget-val" htmlFor="budget-slider">
                  €{budget}M
                </output>
                <span>Starting funds</span>
              </div>
              <input
                type="range"
                id="budget-slider"
                min="0"
                max="300"
                step="1"
                value={budget}
                className="budget-slider"
                style={{
                  background: `linear-gradient(90deg, var(--accent) ${percent}%, var(--rule) ${percent}%)`,
                }}
                onChange={(event) => setBudget(Number(event.target.value))}
              />
              <div className="budget-display-row">
                <span>€0M</span>
                <span>€300M</span>
              </div>
            </div>
          </div>
          <button className="btn-start">
            Start your season <span aria-hidden="true">↗</span>
          </button>
          <p className="setup-note">Your club. Your decisions. Your next chapter.</p>
        </form>
      </div>
    </section>
  );
}
