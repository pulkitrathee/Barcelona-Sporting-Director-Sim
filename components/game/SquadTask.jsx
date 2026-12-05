import { useState } from 'react';
import { BARCELONA_SQUAD } from '../../lib/data';
import { displayAvatar, formatVal, posColor } from '../../lib/season';
import { TaskActions, TaskDialog } from './Dialog';

export default function SquadTask({ task, season, budget, complete, onClose }) {
  const selling = task === 'sell';
  const field = selling ? 'soldIds' : 'loanedIds';
  const [selection, setSelection] = useState(season[field]);
  const eligible = BARCELONA_SQUAD.filter(
    (p) => !(selling ? season.loanedIds : season.soldIds).includes(p.id),
  );
  const saleValue = (ids) => eligible.reduce((sum, p) => sum + (ids.includes(p.id) ? p.value : 0), 0);
  const overBudget = selling && budget + saleValue(selection) - saleValue(season.soldIds) < 0;
  function confirm() {
    const slots = Object.entries(season.slottedPlayers).filter(([, p]) => !selection.includes(p.id));
    complete({ [field]: selection, slottedPlayers: Object.fromEntries(slots) });
  }
  return (
    <TaskDialog
      task={task}
      title={selling ? 'Sell Players' : 'Loan Players Out'}
      onClose={onClose}
      footer={
        <TaskActions
          onClose={onClose}
          onConfirm={confirm}
          disabled={overBudget}
          label={selling ? 'Confirm Sales →' : 'Confirm Loans'}
        />
      }
    >
      <div className="modal-info-bar">
        {selling ? 'Tap players to mark for sale, then press Confirm below.' : 'Loaning is optional.'}{' '}
        Selected: {selection.length}
      </div>
      {overBudget && (
        <div className="modal-warn-bar">Your remaining budget cannot cover reversing these sales.</div>
      )}
      <div className="player-list">
        {eligible.map((p) => {
          const active = selection.includes(p.id);
          return (
            <button
              key={p.id}
              className={'player-list-item' + (active ? ' selected' : '')}
              aria-pressed={active}
              onClick={() =>
                setSelection(active ? selection.filter((id) => id !== p.id) : [...selection, p.id])
              }
            >
              <span className="player-avatar" style={{ background: posColor(p.pos) }}>
                {displayAvatar(p)}
              </span>
              <span className="player-list-info">
                <span className="player-list-name">{p.name}</span>
                <span className="player-list-meta">
                  {p.nat} · Age {p.age}
                </span>
              </span>
              <span className="player-list-right">
                <span className="pos-badge" style={{ background: posColor(p.pos) }}>
                  {p.pos}
                </span>
                <span className="player-value">{formatVal(p.value)}</span>
                <span className="check-icon" style={{ opacity: active ? 1 : 0 }}>
                  ✓
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </TaskDialog>
  );
}
