import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const endpoint = 'https://v3.football.api-sports.io/';
const cacheDir = resolve(root, 'tools/.cache/api-football');
export const teams = [
  [42, 'Arsenal'], [49, 'Chelsea'], [40, 'Liverpool'], [50, 'Man City'],
  [33, 'Manchester United'], [47, 'Tottenham'], [541, 'Real Madrid'],
  [530, 'Atletico Madrid'], [157, 'Bayern'], [165, 'Dortmund'], [85, 'PSG'],
  [505, 'Inter'], [489, 'AC Milan'], [496, 'Juventus'], [492, 'Napoli'],
  [211, 'Benfica'], [212, 'Porto'], [228, 'Sporting CP'], [34, 'Newcastle'],
  [66, 'Aston Villa'], [52, 'Crystal Palace'], [51, 'Brighton'], [48, 'West Ham'],
  [35, 'Bournemouth'], [55, 'Brentford'], [45, 'Everton'], [36, 'Fulham'],
  [65, 'Nottingham Forest'], [39, 'Wolves'], [46, 'Leicester'], [41, 'Southampton'],
  [63, 'Leeds'], [44, 'Burnley'], [71, 'Norwich'], [57, 'Ipswich'],
  [531, 'Athletic Club'], [548, 'Real Sociedad'], [543, 'Real Betis'],
  [533, 'Villarreal'], [536, 'Sevilla'], [532, 'Valencia'], [547, 'Girona'],
  [168, 'Bayer Leverkusen'], [173, 'RB Leipzig'], [169, 'Eintracht Frankfurt'],
  [172, 'Stuttgart'], [160, 'Freiburg'], [161, 'Wolfsburg'],
  [163, 'Borussia Monchengladbach'], [162, 'Werder Bremen'],
  [499, 'Atalanta'], [497, 'Roma'], [487, 'Lazio'], [502, 'Fiorentina'],
  [500, 'Bologna'], [503, 'Torino'], [494, 'Udinese'],
  [81, 'Marseille'], [80, 'Lyon'], [91, 'Monaco'], [79, 'Lille'], [84, 'Nice'],
  [217, 'Braga'], [194, 'Ajax'], [197, 'PSV'], [209, 'Feyenoord'],
  // The game starts with a curated squad. API-only Barcelona players remain available as targets.
  [529, 'Barcelona'],
];
export const featuredPlayerIds = [138787, 7334];
const groups = {
  Goalkeeper: ['GK'], Defender: ['CB', 'RB', 'LB', 'RWB', 'LWB'],
  Midfielder: ['CM', 'CDM', 'CAM', 'RM', 'LM'], Attacker: ['ST', 'RW', 'LW'],
};
const defaults = { Goalkeeper: 'GK', Defender: 'CB', Midfielder: 'CM', Attacker: 'ST' };
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
export const normalizeName = name => String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
const abbreviatedName = name => { const parts = normalizeName(name).split(' '); return parts.length > 1 ? `${parts[0][0]} ${parts.slice(1).join(' ')}` : parts[0]; };

export function findMetadata(player, seeds) {
  const startingPlayer = seeds.find(seed => seed.barcelona && seed.sourceId === player.id);
  if (startingPlayer) return startingPlayer;
  const byId = seeds.find(seed => seed.id === `apifootball-${player.id}`);
  if (byId) return byId;
  const name = normalizeName(player.name);
  const exact = seeds.filter(seed => normalizeName(seed.name) === name);
  const candidates = exact.length ? exact : seeds.filter(seed => abbreviatedName(seed.name) === name);
  const unique = new Map(candidates.map(seed => [normalizeName(seed.name), seed]));
  return unique.size === 1 ? [...unique.values()][0] : null;
}

export function normalizePlayer(player, team, seeds, profiles = new Map()) {
  if (!Number.isInteger(player.id) || !player.name?.trim() || !defaults[player.position]) return null;
  const age = Number.isInteger(player.age) && player.age > 0 ? player.age : null;
  if (age !== null && (age < 16 || age > 40)) return null;
  const prior = findMetadata(player, seeds);
  const profile = profiles.get(player.id);
  // The playable Barcelona roster is curated separately; avoid buying its players twice.
  if (prior?.barcelona) return null;
  const compatible = prior && groups[player.position].includes(prior.pos);
  const pos = compatible ? prior.pos : defaults[player.position];
  let estimate = { Goalkeeper: 15, Defender: 20, Midfielder: 25, Attacker: 30 }[player.position];
  if (age !== null) {
    if (age <= 23) estimate += 8;
    else if (age >= 32) estimate -= 8;
  }
  const value = Number.isFinite(prior?.value) && prior.value > 0 ? prior.value : estimate;
  return {
    id: `apifootball-${player.id}`, name: profile ? profileDisplayName(profile) : prior?.name || player.name.trim(), club: team[1], pos,
    aliases: [...new Set([player.name, ...(prior?.aliases || []), profile && `${profile.firstname} ${profile.lastname}`].filter(Boolean))],
    nat: profile?.nationality || prior?.nat || '—', age, value, number: Number.isInteger(player.number) ? player.number : null,
    source: 'API-Football', sourceId: player.id, sourceTeamId: team[0], sourcePosition: player.position,
    positionEstimated: compatible ? Boolean(prior.positionEstimated) : player.position !== 'Goalkeeper',
    valueEstimated: true,
  };
}

export function profileDisplayName(profile) {
  return profile.firstname && profile.lastname
    ? `${profile.firstname.split(/[\s-]+/)[0]} ${profile.lastname}` : profile.name;
}

export function validateProfile(data, playerId) {
  checkEnvelope(data);
  const profile = data?.response?.find(item => item.player?.id === playerId)?.player;
  if (!profile?.name || !profile.firstname || !profile.lastname) throw new Error(`Missing profile for player ${playerId}.`);
  return profile;
}

export function validateSquad(data, teamId) {
  if (!Array.isArray(data?.response) || data.response.length !== 1) throw new Error(`No complete roster returned for team ${teamId}.`);
  const squad = data.response[0];
  if (squad.team?.id !== teamId || !Array.isArray(squad.players) || squad.players.length < 11) {
    throw new Error(`Invalid or incomplete roster for team ${teamId}.`);
  }
  return squad;
}

export function checkEnvelope(data) {
  const errors = Object.values(data?.errors || {}).filter(Boolean);
  if (errors.length) throw new Error(`API-Football: ${errors.join('; ')}`);
  if (data?.response === undefined) throw new Error('API-Football returned an invalid response.');
  return data;
}

async function readSeeds() {
  const context = { window: {} };
  vm.createContext(context);
  try { vm.runInContext(await readFile(resolve(root, 'js/generated/football-data.js'), 'utf8'), context, { timeout: 1000 }); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  vm.runInContext(await readFile(resolve(root, 'js/data.js'), 'utf8'), context, { timeout: 1000 });
  return vm.runInContext('[...(window.FOOTBALL_DB_PLAYERS || []), ...FALLBACK_WORLD_PLAYERS, ...BARCELONA_SQUAD.map(p => ({...p, barcelona: true}))]', context);
}

async function promptKey() {
  if (process.env.API_FOOTBALL_KEY?.trim()) return process.env.API_FOOTBALL_KEY.trim();
  if (!process.stdin.isTTY) throw new Error('Set API_FOOTBALL_KEY, or run this command in a terminal to enter the key privately.');
  process.stdout.write('API-Football key (input hidden): ');
  process.stdin.setRawMode(true); process.stdin.resume(); process.stdin.setEncoding('utf8');
  return new Promise((resolve, reject) => {
    let value = '';
    const finish = () => { process.stdin.off('data', onData); process.stdin.setRawMode(false); process.stdin.pause(); process.stdout.write('\n'); };
    const onData = chunk => {
      for (const char of chunk) {
        if (char === '\u0003') { finish(); reject(new Error('Cancelled.')); return; }
        if (char === '\r' || char === '\n') { finish(); value.trim() ? resolve(value.trim()) : reject(new Error('API key is required.')); return; }
        if (char === '\u007f' || char === '\b') value = value.slice(0, -1);
        else value += char;
      }
    };
    process.stdin.on('data', onData);
  });
}

export async function atomicWrite(file, content) {
  await mkdir(dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  await writeFile(temp, content, { encoding: 'utf8', mode: 0o600 });
  await rename(temp, file);
}

async function run() {
  const args = process.argv.slice(2);
  if (args.includes('--help')) {
    console.log('Usage: node tools/fetch-football-data.mjs [--check] [--force] [--out PATH]\nUses API_FOOTBALL_KEY or a hidden terminal prompt. --check checks access only; --force bypasses the 24-hour roster cache.');
    return;
  }
  let outFile = resolve(root, 'js/generated/football-data.js');
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out') { if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error('--out needs a path.'); outFile = resolve(args[++i]); }
    else if (!['--check', '--force'].includes(args[i])) throw new Error(`Unknown option: ${args[i]}`);
  }
  const key = await promptKey();
  let lastRequest = 0;
  let remaining = Infinity;
  async function request(route) {
    if (remaining <= 0) throw new Error('Daily quota exhausted. Cached data and the existing database are preserved.');
    await delay(Math.max(0, 6500 - (Date.now() - lastRequest)));
    lastRequest = Date.now();
    let response;
    try { response = await fetch(endpoint + route, { headers: { 'x-apisports-key': key }, signal: AbortSignal.timeout(30000) }); }
    catch { throw new Error('Could not reach API-Football. Check your connection and retry; the existing database is preserved.'); }
    if (!response.ok) throw new Error(`API-Football returned HTTP ${response.status}. The existing database is preserved.`);
    const quota = response.headers.get('x-ratelimit-requests-remaining');
    if (quota !== null && Number.isFinite(Number(quota))) remaining = Number(quota);
    let data;
    try { data = await response.json(); } catch { throw new Error('API-Football did not return JSON.'); }
    return checkEnvelope(data);
  }
  try {
    const status = await request('status');
    if (!status.response?.subscription?.active) throw new Error('This API-Football subscription is not active.');
    const quota = status.response.requests;
    if (Number.isFinite(quota?.limit_day) && Number.isFinite(quota?.current)) remaining = quota.limit_day - quota.current;
    console.log(`API-Football access confirmed: ${status.response.subscription.plan}; ${remaining} daily requests available.`);
    if (args.includes('--check')) return;
    const seeds = await readSeeds();
    const profiles = new Map();
    for (const id of featuredPlayerIds) {
      const file = resolve(cacheDir, 'profiles', `${id}.json`);
      let cached;
      try {
        cached = JSON.parse(await readFile(file, 'utf8'));
        validateProfile(cached.data, id);
        const age = Date.now() - Date.parse(cached.fetchedAt);
        if (!(age >= 0 && age < 86400000) || args.includes('--force')) cached = null;
      } catch { cached = null; }
      if (!cached) {
        const data = await request(`players/profiles?player=${id}`);
        validateProfile(data, id);
        cached = { fetchedAt: new Date().toISOString(), data };
        await atomicWrite(file, JSON.stringify(cached));
      }
      profiles.set(id, validateProfile(cached.data, id));
    }
    const players = new Map();
    const sources = [];
    let networkRequests = 0;
    let duplicates = 0;
    for (const team of teams) {
      const cacheFile = resolve(cacheDir, `${team[0]}.json`);
      let cached;
      try {
        cached = JSON.parse(await readFile(cacheFile, 'utf8'));
        validateSquad(cached.data, team[0]);
        checkEnvelope(cached.data);
        const age = Date.now() - Date.parse(cached.fetchedAt);
        if (!(age >= 0 && age < 86400000) || args.includes('--force')) cached = null;
      } catch { cached = null; }
      if (!cached) {
        const data = await request(`players/squads?team=${team[0]}`);
        validateSquad(data, team[0]);
        cached = { fetchedAt: new Date().toISOString(), data };
        await atomicWrite(cacheFile, JSON.stringify(cached));
        networkRequests++;
      }
      const squad = validateSquad(cached.data, team[0]);
      let accepted = 0;
      for (const raw of squad.players) {
        const player = normalizePlayer(raw, team, seeds, profiles);
        if (!player) continue;
        if (players.has(player.id)) { duplicates++; continue; }
        players.set(player.id, player); accepted++;
      }
      if (accepted < 11 && team[0] !== 529) throw new Error(`Too few usable players from ${team[1]}; refusing to replace the database.`);
      sources.push({ id: team[0], name: team[1], sourceName: squad.team.name, fetchedAt: cached.fetchedAt, players: accepted });
      console.log(`${team[1]}: ${accepted} players (${squad.team.name}).`);
    }
    const sorted = [...players.values()].sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
    const metadata = { provider: 'API-Football', generatedAt: new Date().toISOString(), teams: sources, playerCount: sorted.length, duplicateIdsSkipped: duplicates, valuePolicy: 'Gameplay estimates; not current market values.', positionPolicy: 'Detailed positions retained from matching local metadata; other roles mapped from API position groups.', nationalityPolicy: 'API profiles for featured players, otherwise matching local metadata or unknown.', rosterPolicy: 'Players in the curated starting squad are excluded. Other API Barcelona players remain available as transfer targets.' };
    const content = `// Generated by tools/fetch-football-data.mjs. Do not edit manually.\n// Source: API-Football current squads. Values and some position assignments are gameplay estimates.\nwindow.FOOTBALL_DB_META = ${JSON.stringify(metadata, null, 2)};\nwindow.FOOTBALL_DB_PLAYERS = ${JSON.stringify(sorted, null, 2)};\n`;
    if (content.includes(key)) throw new Error('Credential detected in generated output. Write blocked.');
    await atomicWrite(outFile, content);
    console.log(`Wrote ${sorted.length} players from ${sources.length} clubs. ${networkRequests} roster API requests; existing data was replaced only after all clubs passed validation.`);
  } catch (error) {
    throw new Error(String(error.message).split(key).join('[redacted]'));
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  run().catch(error => { console.error(error.message); process.exitCode = 1; });
}
