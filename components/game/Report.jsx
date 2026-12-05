import { FORMATIONS, BARCELONA_SQUAD } from '../../lib/data';
import { formatVal, initials } from '../../lib/season';
import { Dialog } from './Dialog';

export function Profile({ user, onClose, onLogout }) {
  const career = user.career || {};
  const trophies = Object.entries(career.trophies || {});
  return (
    <Dialog id="profile-modal" labelledBy="profile-title" onDismiss={onClose}>
      <div className="profile-panel">
        <header className="modal-header">
          <h2 id="profile-title" className="modal-title">
            Your director profile
          </h2>
          <button className="modal-close" aria-label="Close profile" onClick={onClose}>
            ✕
          </button>
        </header>
        <div className="profile-body">
          <div className="profile-identity">
            <span className="profile-avatar">{initials(user.username)}</span>
            <div>
              <p className="eyebrow">Sporting director</p>
              <h3>{user.username}</h3>
            </div>
          </div>
          <div className="profile-stats">
            <div>
              <span>Seasons</span>
              <strong>{career.seasons || 0}</strong>
            </div>
            <div>
              <span>Best finish</span>
              <strong>{career.bestPoints ? `${career.bestPoints} pts (${career.bestPosition})` : '—'}</strong>
            </div>
            <div>
              <span>Trophies</span>
              <strong>{trophies.reduce((sum, [, count]) => sum + count, 0)}</strong>
            </div>
          </div>
          <p className="eyebrow">The trophy cabinet</p>
          <div id="profile-trophy-cabinet">
            {trophies.length ? (
              trophies.map(([name, count]) => (
                <div className="cabinet-trophy-chip" key={name}>
                  {name}
                  {count > 1 && <span className="cabinet-trophy-count">×{count}</span>}
                </div>
              ))
            ) : (
              <span className="no-trophies-msg">
                No trophies won yet. Complete and simulate seasons to build your legacy.
              </span>
            )}
          </div>
        </div>
        <footer className="modal-footer">
          <button className="btn-ghost" onClick={onLogout}>
            Sign out
          </button>
          <button className="btn-primary" onClick={onClose}>
            Back to your season
          </button>
        </footer>
      </div>
    </Dialog>
  );
}

export function Results({ season, result, onReplay }) {
  const sold = BARCELONA_SQUAD.filter((p) => season.soldIds.includes(p.id));
  const loaned = BARCELONA_SQUAD.filter((p) => season.loanedIds.includes(p.id));
  const spent = season.signedPlayers.reduce((sum, p) => sum + p.value, 0);
  return (
    <Dialog id="results-overlay" title="Your season results">
      <div className="results-scroll">
        <div className="results-card">
          <header className="rc-header">
            <span className="rc-header-twitter">@flameosumeet</span>
            <div className="rc-header-top">
              <img src="/crest.svg" className="rc-crest-img" alt="FCB" />
              <div>
                <div className="rc-header-title">The Blaugrana Simulator</div>
                <div className="rc-header-sub">2026–27 LA LIGA SEASON</div>
              </div>
            </div>
            <div className="rc-points-row">
              <div className="rc-points">{result.points}</div>
              <div>
                <div className="rc-points-label">POINTS</div>
                <div className="rc-position">{result.position}</div>
              </div>
            </div>
          </header>
          <div className="rc-body">
            <section className="rc-section">
              <h3 className="rc-section-title">Season Highlights</h3>
              <div className="rc-stat-row">
                <span className="rc-stat-label">Top Goalscorer</span>
                <span className="rc-stat-value">
                  {result.scorer?.name || '—'} — {result.goals} goals
                </span>
              </div>
              <div className="rc-stat-row">
                <span className="rc-stat-label">Shirt Sponsor</span>
                <span className="rc-stat-value">
                  {season.sponsor ? `${season.sponsor.name} (${season.sponsor.deal})` : 'None'}
                </span>
              </div>
            </section>
            <section className="rc-section">
              <h3 className="rc-section-title">Trophies</h3>
              <div className="rc-trophy-row">
                {result.trophies.length ? (
                  result.trophies.map((name) => (
                    <span key={name} className="rc-trophy">
                      {name}
                    </span>
                  ))
                ) : (
                  <span className="rc-no-trophy">No trophies this season</span>
                )}
              </div>
            </section>
            <div className="rc-divider" />
            <section className="rc-section">
              <h3 className="rc-section-title">Starting XI · {season.chosenFormation}</h3>
              <div className="rc-xi-grid">
                {FORMATIONS[season.chosenFormation].slots.map((slot) => (
                  <div key={slot.id} className="rc-xi-player">
                    <span className="rc-xi-pos">{slot.type}</span>
                    {season.slottedPlayers[slot.id]?.name}
                  </div>
                ))}
              </div>
            </section>
            <div className="rc-divider" />
            <section className="rc-section">
              <h3 className="rc-section-title">Transfers In · {formatVal(spent)} spent</h3>
              <div className="rc-transfer-list">
                {season.signedPlayers.length ? (
                  season.signedPlayers.map((p) => (
                    <span key={p.id} className="rc-player-tag signed">
                      {p.name} · {formatVal(p.value)}
                    </span>
                  ))
                ) : (
                  <span className="muted">None</span>
                )}
              </div>
            </section>
            {[
              [sold, 'Sold', 'sold'],
              [loaned, 'Loaned Out', 'loaned'],
            ].map(
              ([players, title, type]) =>
                players.length > 0 && (
                  <section className="rc-section" key={type}>
                    <h3 className="rc-section-title">
                      {title} · {players.length} player{players.length !== 1 && 's'}
                    </h3>
                    <div className="rc-transfer-list">
                      {players.map((p) => (
                        <span key={p.id} className={'rc-player-tag ' + type}>
                          {p.name}
                        </span>
                      ))}
                    </div>
                  </section>
                ),
            )}
          </div>
          <footer className="rc-footer">Sporting Director: {season.directorName}</footer>
        </div>
        <div className="results-actions">
          {result.saveError && <p role="alert">{result.saveError}</p>}
          <button className="btn-play-again" onClick={onReplay}>
            Start a new season ↗
          </button>
        </div>
      </div>
    </Dialog>
  );
}
