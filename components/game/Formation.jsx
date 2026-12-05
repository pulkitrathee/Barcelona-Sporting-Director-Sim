import { useState } from 'react';
import { FORMATIONS, SLOT_COMPAT } from '../../lib/data';
import { displayAvatar, formatVal, posColor } from '../../lib/season';
import { Dialog, TaskActions, TaskDialog } from './Dialog';

export default function Formation({ season, squad, update, complete, sound, onClose }) {
  const [picker, setPicker] = useState(null);
  const { chosenFormation, slottedPlayers, tasks } = season;
  const slots = FORMATIONS[chosenFormation].slots;
  const used = new Set(
    Object.entries(slottedPlayers)
      .filter(([id]) => Number(id) !== picker?.id)
      .map(([, p]) => p.id),
  );
  function assign(player) {
    const next = { ...slottedPlayers };
    if (player) next[picker.id] = player;
    else delete next[picker.id];
    sound.select();
    update({ slottedPlayers: next, tasks: { ...tasks, formation: false } });
    setPicker(null);
  }
  return (
    <>
      <TaskDialog
        task="formation"
        title="Set Formation"
        onClose={onClose}
        footer={
          <TaskActions
            label="Confirm Formation"
            onClose={onClose}
            onConfirm={() => complete({})}
            disabled={!slots.every((slot) => slottedPlayers[slot.id])}
          />
        }
      >
        <div className="modal-info-bar">
          Pick a formation, then click each position slot to assign a player.
        </div>
        <div className="formation-layout">
          <div className="pitch-wrap">
            {['center-line', 'center-circle', 'pen-top', 'pen-bot'].map((mark) => (
              <div key={mark} className={'pitch-' + mark} />
            ))}
            {slots.map((slot) => {
              const player = slottedPlayers[slot.id];
              return (
                <button
                  key={slot.id}
                  className={'f-slot' + (player ? ' filled' : '')}
                  onClick={() => setPicker(slot)}
                  style={{ left: slot.x + '%', top: slot.y + '%' }}
                  aria-label={slot.label + ': ' + (player?.name || 'Select player')}
                >
                  <span className="f-slot-circle" style={{ background: player && posColor(player.pos) }}>
                    {player ? displayAvatar(player) : slot.label}
                  </span>
                  <span className="f-slot-label">{player ? player.name.split(' ').at(-1) : slot.type}</span>
                </button>
              );
            })}
          </div>
          <div className="formation-col">
            {Object.keys(FORMATIONS).map((name) => (
              <button
                key={name}
                className={'formation-btn' + (name === chosenFormation ? ' active' : '')}
                aria-pressed={name === chosenFormation}
                onClick={() => {
                  if (name !== chosenFormation)
                    update({
                      chosenFormation: name,
                      slottedPlayers: {},
                      tasks: { ...tasks, formation: false },
                    });
                }}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </TaskDialog>
      {picker && (
        <Dialog id="picker-overlay" labelledBy="picker-title" onDismiss={() => setPicker(null)}>
          <div className="picker-panel">
            <header className="picker-header">
              <h3 id="picker-title">{picker.type} Slot — Select Player</h3>
              <button
                className="modal-close"
                aria-label="Close player picker"
                onClick={() => setPicker(null)}
              >
                ✕
              </button>
            </header>
            <div className="picker-body">
              {slottedPlayers[picker.id] && (
                <button className="btn-ghost" onClick={() => assign(null)}>
                  ✕ Remove {slottedPlayers[picker.id].name}
                </button>
              )}
              {squad
                .filter((p) => SLOT_COMPAT[picker.type].includes(p.pos) && !used.has(p.id))
                .map((p) => (
                  <button key={p.id} className="picker-item" onClick={() => assign(p)}>
                    <span className="player-avatar" style={{ background: posColor(p.pos) }}>
                      {displayAvatar(p)}
                    </span>
                    <span className="picker-item-name">{p.name}</span>
                    <span className="picker-item-meta">
                      {p.pos} · {p.nat} · {formatVal(p.value)}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}
