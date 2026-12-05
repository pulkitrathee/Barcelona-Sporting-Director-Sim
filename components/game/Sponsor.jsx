import { useState } from 'react';
import { SPONSORS } from '../../lib/data';
import { probClass } from '../../lib/season';
import { Dialog, TaskActions, TaskDialog } from './Dialog';

export default function Sponsor({ season, update, sound, onClose }) {
  const [selected, select] = useState(null);
  const [result, setResult] = useState(null);
  const { sponsor, sponsorAttempts, sponsorProbs, tasks } = season;
  function pitch() {
    const success = Math.random() * 100 < sponsorProbs[selected.id];
    const attempts = sponsorAttempts - 1;
    update({
      sponsor: success ? selected : null,
      sponsorAttempts: attempts,
      tasks: { ...tasks, sponsor: success || attempts === 0 },
    });
    if (success) sound.success();
    else sound.reject();
    setResult({ success, name: selected.name, amount: selected.dealVal });
  }
  function finishPitch() {
    sound.click();
    setResult(null);
    if (tasks.sponsor) onClose();
  }
  return (
    <>
      <TaskDialog
        title="Choose Shirt Sponsor"
        task="sponsor"
        onClose={onClose}
        footer={
          <TaskActions
            onClose={onClose}
            onConfirm={tasks.sponsor ? null : pitch}
            label="Pitch Deal →"
            disabled={!selected}
          />
        }
      >
        {tasks.sponsor ? (
          <div className={sponsor ? 'modal-info-bar' : 'modal-warn-bar'}>
            {sponsor
              ? `✓ Sponsor confirmed: ${sponsor.name} at ${sponsor.deal}. €${sponsor.dealVal}M added to your transfer budget.`
              : 'You failed to secure a shirt sponsor. No additional funds have been added to your budget.'}
          </div>
        ) : (
          <>
            <div className="attempts-bar">
              <span>
                Attempts remaining: <strong>{sponsorAttempts}</strong>
              </span>
              <div className="attempts-pips">
                {[0, 1, 2].map((i) => (
                  <span key={i} className={'attempt-pip' + (i >= sponsorAttempts ? ' used' : '')} />
                ))}
              </div>
            </div>
            <div className="modal-info-bar">
              Select a sponsor and click <strong>Pitch Deal</strong>. If they reject you, you lose one
              attempt. The deal value is added to your transfer budget on success.
            </div>
            <div className="sponsor-grid">
              {SPONSORS.map((option) => (
                <button
                  key={option.id}
                  onClick={() => select(option)}
                  className={'sponsor-card' + (selected?.id === option.id ? ' selected' : '')}
                  aria-pressed={selected?.id === option.id}
                >
                  <span className="sponsor-card-name">{option.name}</span>
                  <span className="sponsor-card-deal">{option.deal}</span>
                  <span className="sponsor-card-desc">{option.desc}</span>
                  <span className={'sponsor-card-prob ' + probClass(sponsorProbs[option.id])}>
                    {sponsorProbs[option.id]}% likely
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </TaskDialog>
      {result && (
        <Dialog className="sponsor-result-overlay" labelledBy="sponsor-result-title" onDismiss={finishPitch}>
          <div className="sponsor-result-card">
            <p className="eyebrow">The negotiation</p>
            <h2 id="sponsor-result-title">{result.success ? 'A deal for the future.' : 'Not this time.'}</h2>
            <p>
              {result.success
                ? `${result.name} will sponsor Barcelona’s shirts for the 2026–27 season. €${result.amount}M has been added to your transfer budget.`
                : `${result.name} have declined your proposal. ${sponsorAttempts ? sponsorAttempts + ' attempt(s) remaining.' : 'No attempts remain. Your season will continue without a shirt sponsor.'}`}
            </p>
            <button id="result-continue-btn" className="btn-primary" onClick={finishPitch}>
              {tasks.sponsor ? 'Continue →' : 'Try another deal →'}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
