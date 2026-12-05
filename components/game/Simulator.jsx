'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BARCELONA_SQUAD, SPONSORS } from '../../lib/data';
import { initials, simulate, formatVal } from '../../lib/season';
import { createSound } from '../../lib/sound';
import { authManager } from '../../lib/auth';
import Setup from './Setup';
import Sponsor from './Sponsor';
import SquadTask from './SquadTask';
import TransferMarket from './TransferMarket';
import Formation from './Formation';
import { Profile, Results } from './Report';

const tasks = [
  ['sponsor', 'Shirt Sponsor', 'Secure a shirt sponsor and fund your plans for the season.'],
  ['sell', 'Sell Players', 'Make room for your vision. Turn player sales into new possibilities.'],
  ['loan', 'Loan Players', 'Send La Masia graduates and fringe players out on loan. Development matters.'],
  [
    'sign',
    'Sign Players',
    'Bring in targets from around Europe. Each player shows their likelihood to join Barça.',
  ],
  ['formation', 'Set Formation', 'Choose your system and give every player a place to make an impact.'],
];
const allPlayersFilter = { query: '', position: 'ALL' };

export default function Simulator() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [director, setDirector] = useState('');
  const [season, setSeason] = useState(null);
  const [task, setTask] = useState(null);
  const [result, setResult] = useState(null);
  const [filters, setFilters] = useState(allPlayersFilter);
  const [sound] = useState(createSound);
  const [audible, setAudible] = useState(true);
  useEffect(() => {
    const profile = authManager.getCurrentUser();
    setUser(profile);
    if (profile) setDirector(profile.username);
    return () => {
      if (sound.ctx) {
        sound.ctx.close();
        sound.ctx = null;
      }
    };
  }, [sound]);

  function start(directorName, budget) {
    sound.click();
    setSeason({
      directorName,
      budget,
      sponsor: null,
      sponsorAttempts: 3,
      sponsorProbs: Object.fromEntries(SPONSORS.map((s) => [s.id, Math.floor(Math.random() * 56) + 10])),
      tasks: {},
      soldIds: [],
      loanedIds: [],
      signedPlayers: [],
      chosenFormation: '4-3-3',
      slottedPlayers: {},
    });
  }
  if (!season) return <Setup name={director} setName={setDirector} onStart={start} />;

  const soldValue = BARCELONA_SQUAD.reduce(
    (sum, p) => sum + (season.soldIds.includes(p.id) ? p.value : 0),
    0,
  );
  const budget =
    season.budget +
    (season.sponsor?.dealVal || 0) +
    soldValue -
    season.signedPlayers.reduce((sum, p) => sum + p.value, 0);
  const squad = [
    ...BARCELONA_SQUAD.filter((p) => !season.soldIds.includes(p.id) && !season.loanedIds.includes(p.id)),
    ...season.signedPlayers,
  ];
  const completed = tasks.filter(([key]) => season.tasks[key]).length;
  const ready = completed === tasks.length && squad.length >= 21;
  const summary = [
    season.sponsor?.name || 'No sponsor',
    season.soldIds.length + ' sold',
    season.loanedIds.length + ' loaned',
    season.signedPlayers.length + ' signed',
    season.tasks.formation ? season.chosenFormation : 'No formation',
  ];
  function onClose() {
    setTask(null);
  }
  function update(changes) {
    setSeason((previous) => ({ ...previous, ...changes }));
  }
  function complete(changes) {
    update({ ...changes, tasks: { ...season.tasks, formation: false, [task]: true } });
    onClose();
  }
  function finish() {
    if (!ready || result) return;
    sound.simVictory();
    const report = simulate(season);
    try {
      authManager.recordSeason(report.points, report.position, report.trophies);
    } catch {
      report.saveError = 'This browser could not save your career stats.';
    }
    setUser(authManager.getCurrentUser());
    setResult(report);
  }
  function replay() {
    sound.click();
    setSeason(null);
    setResult(null);
    setDirector(user?.username || '');
    setFilters(allPlayersFilter);
  }
  const taskProps = { season, sound, complete, update, onClose };
  return (
    <>
      <section id="game-screen" aria-label="Director dashboard">
        <header className="app-header wrap">
          <div className="hdr-left">
            <div className="hdr-info">
              <div className="hdr-title">The director’s desk</div>
              <div className="hdr-sub">Sporting Director: {season.directorName} · 2026–27</div>
            </div>
          </div>
          <div className="hdr-center">
            <div className="stat-pill">
              <span className="stat-pill-label">Budget</span>
              <span className="stat-pill-value" id="hdr-budget">
                {formatVal(budget)}
              </span>
            </div>
            <div className="stat-pill">
              <span className="stat-pill-label">Squad</span>
              <span className={'stat-pill-value' + (squad.length < 21 ? ' warn' : '')}>{squad.length}</span>
            </div>
            <div className="stat-pill">
              <span className="stat-pill-label">Tasks</span>
              <span className="stat-pill-value">{completed} / 5</span>
            </div>
          </div>
          <div className="hdr-actions">
            <button
              className="btn-account-pill"
              title="Director Profile & Career Stats"
              onClick={() => (user ? setTask('profile') : router.push('/login'))}
            >
              <span className="acc-avatar">{user ? initials(user.username) : 'G'}</span>
              <span className="acc-name">{user?.username || 'Guest'}</span>
            </button>
            <button
              className="btn-sfx-toggle"
              title="Sound effects"
              aria-label="Toggle sound effects"
              aria-pressed={audible}
              onClick={() => {
                sound.enabled = !audible;
                setAudible(!audible);
                if (sound.enabled) sound.click();
              }}
            >
              Sound {audible ? 'on' : 'off'}
            </button>
            <button className={'btn-simulate' + (ready ? ' ready' : '')} disabled={!ready} onClick={finish}>
              Simulate season ↗
            </button>
          </div>
        </header>
        <div className="app-main wrap">
          <div className="dashboard-heading">
            <div>
              <p className="eyebrow">The transfer window</p>
              <h1>Build your Barça.</h1>
            </div>
            <p className="task-section-label">
              Work through five decisions, then let the season unfold. Keep at least 21 players in your squad.
            </p>
          </div>
          <div className="tasks-grid">
            {tasks.map(([key, title, description], i) => {
              const unlocked = !i || season.tasks[tasks[i - 1][0]];
              const done = season.tasks[key];
              return (
                <button
                  key={key}
                  id={'card-' + key}
                  className={'task-card' + (unlocked ? '' : ' locked') + (done ? ' done' : '')}
                  disabled={!unlocked}
                  onClick={() => {
                    sound.select();
                    setTask(key);
                  }}
                >
                  <span className="task-card-inner">
                    <span className="task-num">0{i + 1}</span>
                    <span className="task-name">{title}</span>
                    <span className="task-desc">{description}</span>
                    <span className="task-status-row">
                      <span className={'task-badge ' + (done ? 'done' : 'pending')}>
                        {done ? 'Complete ✓' : unlocked ? 'Open task ↗' : 'Up next'}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="summary-row">
            {summary.map((value, i) => (
              <span key={tasks[i][0]} className="summary-chip">
                {value}
              </span>
            ))}
          </div>
        </div>
      </section>
      {task === 'sponsor' && <Sponsor {...taskProps} />}
      {(task === 'sell' || task === 'loan') && (
        <SquadTask key={task} task={task} {...taskProps} budget={budget} />
      )}
      {task === 'sign' && (
        <TransferMarket {...taskProps} budget={budget} filters={filters} setFilters={setFilters} />
      )}
      {task === 'formation' && <Formation {...taskProps} squad={squad} />}
      {task === 'profile' && user && (
        <Profile
          user={user}
          onClose={onClose}
          onLogout={() => {
            authManager.logout();
            setUser(null);
            onClose();
          }}
        />
      )}
      {result && <Results season={season} result={result} onReplay={replay} />}
    </>
  );
}
