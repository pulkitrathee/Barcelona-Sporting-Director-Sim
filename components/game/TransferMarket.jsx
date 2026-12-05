import { useEffect, useMemo, useRef, useState } from 'react';
import { BARCELONA_SQUAD, marketPlayers, matchesPlayerSearch } from '../../lib/data';
import { formatVal, initials, joinProb, posColor, probClass } from '../../lib/season';
import { TaskActions, TaskDialog } from './Dialog';

const PAGE_SIZE = 80;
const positions = ['ALL', 'GK', 'CB', 'RB', 'LB', 'CDM', 'CM', 'CAM', 'RW', 'LW', 'ST'];

function assignNumber(player, signings) {
  if (player.number != null) return player;
  const used = new Set([...BARCELONA_SQUAD, ...signings].map((p) => p.number));
  const defender = ['CB', 'RB', 'LB', 'RWB', 'LWB'].includes(player.pos);
  let number = defender && !used.has(2) ? 2 : 1;
  while (used.has(number) || (number === 2 && !defender)) number++;
  return { ...player, number };
}

export default function TransferMarket({
  season,
  budget,
  filters,
  setFilters,
  sound,
  update,
  complete,
  onClose,
}) {
  const [snapshot, setSnapshot] = useState(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [notice, setNotice] = useState(null);
  const grid = useRef(null);
  const firstNew = useRef(null);
  const { signedPlayers, slottedPlayers, tasks } = season;
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/data/football-data.json', { signal: controller.signal });
        if (!response.ok) throw new Error('Roster unavailable');
        const data = await response.json();
        const players = marketPlayers(data.players);
        if (!controller.signal.aborted) setSnapshot({ players, metadata: data.metadata });
      } catch {
        if (!controller.signal.aborted) setSnapshot({ players: marketPlayers([]), fallback: true });
      }
    }
    load();
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timeout);
  }, [notice]);
  useEffect(() => {
    if (firstNew.current !== null) {
      grid.current?.children[firstNew.current]?.focus({ preventScroll: true });
      firstNew.current = null;
    }
  }, [limit]);
  const clubs = useMemo(() => new Set(snapshot?.players.map((p) => p.club)).size, [snapshot]);
  const filtered = useMemo(() => {
    const unavailable = new Set([...season.soldIds, ...season.loanedIds]);
    return (snapshot?.players || [])
      .filter(
        (p) =>
          !unavailable.has(p.id) &&
          (filters.position === 'ALL' || p.pos === filters.position) &&
          matchesPlayerSearch(p, filters.query),
      )
      .sort((a, b) => b.value - a.value);
  }, [snapshot, filters, season.soldIds, season.loanedIds]);
  function filter(changes) {
    setFilters({ ...filters, ...changes });
    setLimit(PAGE_SIZE);
  }
  function remove(id) {
    sound.click();
    const slots = Object.fromEntries(Object.entries(slottedPlayers).filter(([, p]) => p.id !== id));
    update({
      signedPlayers: signedPlayers.filter((p) => p.id !== id),
      slottedPlayers: slots,
      tasks: { ...tasks, formation: false },
    });
  }
  function offer(p) {
    if (p.value > budget) return;
    const chance = joinProb(p);
    if (Math.random() * 100 >= chance) {
      sound.reject();
      setNotice({
        text: chance
          ? `${p.name} has rejected a move to Barcelona (${chance}% chance).`
          : 'This player will not join Barcelona.',
      });
      return;
    }
    sound.success();
    update({
      signedPlayers: [...signedPlayers, assignNumber(p, signedPlayers)],
      tasks: { ...tasks, formation: false },
    });
  }
  return (
    <TaskDialog
      task="sign"
      title="Sign Players"
      onClose={onClose}
      footer={<TaskActions onClose={onClose} onConfirm={() => complete({})} label="Confirm Signings" />}
    >
      <div className="budget-bar">
        <span className="budget-bar-label">Remaining Budget</span>
        <span className={'budget-bar-val' + (budget < 30 ? ' tight' : '')}>{formatVal(budget)}</span>
      </div>
      <p className="market-data-note">
        {snapshot ? (
          <>
            {snapshot.players.length} players · {clubs} clubs
            {snapshot.metadata?.generatedAt &&
              ' · Snapshot ' +
                new Date(snapshot.metadata.generatedAt).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
            {snapshot.fallback && ' · Using the fallback roster'}
          </>
        ) : (
          'Loading the transfer market…'
        )}
      </p>
      <p className="market-data-note">
        Club labels follow the API snapshot. Players outside your starting squad are available here, including
        additional Barcelona players.
      </p>
      <div className="modal-info-bar">
        Tap a player to make an offer. Join % reflects how likely they are to accept — Spanish players and
        affordable deals are easier.
      </div>
      <div className="sign-controls">
        <input
          type="search"
          className="sign-search"
          aria-label="Search players or clubs"
          placeholder="Search players or clubs…"
          value={filters.query}
          onChange={(event) => filter({ query: event.target.value })}
        />
      </div>
      <div className="pos-filter-wrap">
        {positions.map((pos) => (
          <button
            key={pos}
            aria-pressed={filters.position === pos}
            className={'pos-filter-btn' + (filters.position === pos ? ' active' : '')}
            onClick={() => filter({ position: pos })}
          >
            {pos}
          </button>
        ))}
      </div>
      {snapshot &&
        (filtered.length ? (
          <>
            <p className="market-data-note" role="status">
              Showing {Math.min(limit, filtered.length)} of {filtered.length} players
            </p>
            <div ref={grid} className="world-player-grid">
              {filtered.slice(0, limit).map((p) => {
                const signed = signedPlayers.some((player) => player.id === p.id);
                const over = !signed && p.value > budget;
                const chance = joinProb(p);
                return (
                  <button
                    key={p.id}
                    disabled={over}
                    aria-pressed={signed}
                    className={'world-player-card' + (signed ? ' signed' : '') + (over ? ' over-budget' : '')}
                    onClick={() => (signed ? remove(p.id) : offer(p))}
                  >
                    <span className="world-player-avatar" style={{ background: posColor(p.pos) }}>
                      {initials(p.name)}
                    </span>
                    <span className="world-player-info">
                      <span className="world-player-name">{p.name}</span>
                      <span className="world-player-club">
                        {p.club} · {p.nat}
                      </span>
                      {!signed && <span className={'join-prob ' + probClass(chance)}>{chance}% to join</span>}
                    </span>
                    <span className="world-player-right">
                      <span className="pos-badge" style={{ background: posColor(p.pos) }}>
                        {p.pos}
                      </span>
                      <span className="world-player-val">{formatVal(p.value)}</span>
                      {signed && <span className="signed-tick">✓</span>}
                    </span>
                  </button>
                );
              })}
            </div>
            {limit < filtered.length && (
              <button
                className="btn-ghost"
                id="load-more-players"
                onClick={() => {
                  firstNew.current = limit;
                  setLimit(limit + PAGE_SIZE);
                }}
              >
                Load more players
              </button>
            )}
          </>
        ) : (
          <div className="no-results">No players found matching your search.</div>
        ))}
      {signedPlayers.length > 0 && (
        <section className="signed-list">
          <h3 className="signed-list-title">
            Signed Players ({signedPlayers.length}) ·{' '}
            {formatVal(signedPlayers.reduce((sum, p) => sum + p.value, 0))} spent
          </h3>
          {signedPlayers.map((p) => (
            <div key={p.id} className="signed-item">
              <span className="pos-badge" style={{ background: posColor(p.pos) }}>
                {p.pos}
              </span>
              <span className="signed-item-name">{p.name}</span>
              <span className="signed-item-val">{formatVal(p.value)}</span>
              <button className="signed-remove" aria-label={'Remove ' + p.name} onClick={() => remove(p.id)}>
                ✕
              </button>
            </div>
          ))}
        </section>
      )}
      {notice && (
        <div id="toast" role="status">
          {notice.text}
        </div>
      )}
    </TaskDialog>
  );
}
