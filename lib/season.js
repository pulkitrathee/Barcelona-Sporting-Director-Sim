import { FORMATIONS } from './data.js';

export function initials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function displayAvatar(p) {
  return p.number != null ? p.number : initials(p.name);
}

export function posColor(pos) {
  if (pos === 'GK') return '#806933';
  if (['CB', 'RB', 'LB', 'RWB', 'LWB'].includes(pos)) return '#52684f';
  if (['CDM', 'CM', 'CAM', 'RM', 'LM'].includes(pos)) return '#496079';
  return 'var(--primary)';
}

export function formatVal(v) { return `€${v}M`; }

export function probClass(prob) {
  if (prob >= 70) return 'prob-high';
  if (prob >= 50) return 'prob-mid';
  return 'prob-low';
}

const HARD_REJECT_CLUBS = ['Real Madrid'];
function rejectsBarcelona(p) {
  return HARD_REJECT_CLUBS.includes(p.club);
}

export function joinProb(p) {
  if (rejectsBarcelona(p)) return 0;
  let prob = 90;
  if (p.value > 120) prob -= 12;
  else if (p.value > 90) prob -= 8;
  else if (p.value > 60) prob -= 4;
  else if (p.value < 20) prob += 5;
  if (p.club === 'Atletico Madrid') prob -= 10;
  if (p.club === 'Espanyol') prob -= 6;
  if (['Bayern', 'Man City', 'PSG'].includes(p.club) && p.value > 80) prob -= 8;
  if (['Liverpool', 'Arsenal', 'Chelsea'].includes(p.club) && p.value > 90) prob -= 6;
  if (p.nat === 'Spain') prob += 4;
  return Math.max(45, Math.min(95, prob));
}

function posFitMultiplier(playerPos, slotType) {
  if (playerPos === slotType) return 1.0;
  const GK  = ['GK'];
  const DEF = ['CB','RB','LB','RWB','LWB'];
  const MID = ['CDM','CM','CAM','RM','LM'];
  const FWD = ['ST','RW','LW'];
  const grp = p => GK.includes(p) ? 'GK' : DEF.includes(p) ? 'DEF' : MID.includes(p) ? 'MID' : 'FWD';
  const pg = grp(playerPos), sg = grp(slotType);
  if (pg === 'GK' || sg === 'GK') return 0.05; // GK out of goal or outfielder in goal
  if (pg === sg) return 0.85;                   // same group, slightly wrong slot
  const adjacent = (pg==='DEF'&&sg==='MID') || (pg==='MID'&&sg==='DEF') ||
                   (pg==='MID'&&sg==='FWD') || (pg==='FWD'&&sg==='MID');
  if (adjacent) return 0.45;
  return 0.15; // defender at striker or vice versa
}

function trophyChance(base, points, floor = 0.03, ceiling = 0.75) {
  const formBoost = (points - 60) / 100;
  return Math.max(floor, Math.min(ceiling, base + formBoost));
}

export function simulate(state) {
  const slots = FORMATIONS[state.chosenFormation].slots;
  const xiPairs = slots.map(s => ({ slot: s, player: state.slottedPlayers[s.id] })).filter(x => x.player);
  const xi = xiPairs.map(x => x.player);

  // Effective value — reduced for out-of-position players
  const xiValue = xiPairs.reduce((sum, { slot, player }) =>
    sum + player.value * posFitMultiplier(player.pos, slot.type), 0);

  // Points formula: 10–90, ~€750M effective value = title contender
  const MAX_VAL = 750;
  const clamped = Math.min(MAX_VAL, Math.max(0, xiValue));
  const base = 10 + (clamped / MAX_VAL) * 80;
  const rand = (Math.random() - 0.5) * 10;
  const points = Math.round(Math.min(90, Math.max(10, base + rand)));

  // League position
  let position;
  if      (points >= 83) position = '1st Place 🏆';
  else if (points >= 78) position = '2nd Place';
  else if (points >= 73) position = '3rd Place';
  else if (points >= 67) position = '4th Place';
  else if (points >= 61) position = '6th Place';
  else if (points >= 50) position = '8th Place';
  else if (points >= 38) position = '12th Place';
  else if (points >= 25) position = '17th Place';
  else                   position = 'Relegation zone 😬';

  // One-season trophies. Stronger league seasons raise cup/title odds.
  const trophies = [];
  if (position.startsWith('1st')) trophies.push('La Liga 🏆');
  if (Math.random() < trophyChance(0.24, points, 0.08, 0.55)) trophies.push('Copa del Rey 🏆');
  if (Math.random() < trophyChance(0.18, points, 0.06, 0.48)) trophies.push('Supercopa de Espana 🏆');

  const inChampionsLeague = points >= 67;
  const inEuropaLeague = !inChampionsLeague && points >= 50;
  const inConferenceLeague = !inChampionsLeague && !inEuropaLeague && points >= 38;
  const wonUcl = inChampionsLeague && Math.random() < trophyChance(0.12, points, 0.03, 0.42);
  const wonEuropa = inEuropaLeague && Math.random() < trophyChance(0.14, points, 0.04, 0.36);
  const wonConference = inConferenceLeague && Math.random() < trophyChance(0.12, points, 0.03, 0.28);
  if (wonUcl) trophies.push('UEFA Champions League 🏆');
  if (wonEuropa) trophies.push('UEFA Europa League 🏆');
  if (wonConference) trophies.push('UEFA Conference League 🏆');

  const wonEuropeanFinal = wonUcl || wonEuropa || wonConference;
  if (wonEuropeanFinal && Math.random() < trophyChance(0.32, points, 0.12, 0.65)) trophies.push('UEFA Super Cup 🏆');
  if (wonUcl && Math.random() < trophyChance(0.20, points, 0.08, 0.50)) trophies.push('FIFA Intercontinental Cup 🏆');
  if (wonUcl && Math.random() < trophyChance(0.10, points, 0.04, 0.32)) trophies.push('FIFA Club World Cup 🏆');
  if (points >= 80 && Math.random() < 0.14) trophies.push('Joan Gamper Trophy 🏆');

  // Top scorer — weighted random attacker (higher value = more likely, but not guaranteed)
  const fwdPositions = ['ST', 'RW', 'LW', 'CAM'];
  const attackers = xi.filter(p => fwdPositions.includes(p.pos));
  const pool = attackers.length ? attackers : xi;
  const totalWeight = pool.reduce((s, p) => s + p.value, 0);
  let rnd = Math.random() * totalWeight;
  const scorer = pool.find(p => (rnd -= p.value) <= 0) || pool[pool.length - 1];
  const goals = Math.round(10 + ((points - 55) / 30) * 16 + (Math.random() * 6 - 3));

  return { points, position, trophies, scorer, goals, xi };
}
