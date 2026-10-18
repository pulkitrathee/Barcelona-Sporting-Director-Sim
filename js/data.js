// Barcelona squad â€” 2025-26 (first team + B team per Sofascore / FotMob / FC Barcelona)
const BARCELONA_SQUAD = [
  // Goalkeepers
  { id: 'b1',  name: 'Joan Garcia',          pos: 'GK',  nat: 'Spain',       age: 25, value: 40,  number: 13 },
  { id: 'b2',  name: 'Wojciech Szczesny',   pos: 'GK',  nat: 'Poland',      age: 36, value: 5,   number: 25 },
  { id: 'b3',  name: 'Diego Kochen',       pos: 'GK',  nat: 'USA',         age: 20, value: 2,   number: 31 },
  { id: 'b29', name: 'Eder Aller',         pos: 'GK',  nat: 'Spain',       age: 19, value: 1,   number: 33 },
  { id: 'b30', name: 'Max Bonfill',        pos: 'GK',  nat: 'Spain',       age: 19, value: 1,   number: 35 },
  { id: 'b31', name: 'Inaki Pena',         pos: 'GK',  nat: 'Spain',       age: 26, value: 8,   number: 1  },
  // Defenders
  { id: 'b4',  name: 'Joao Cancelo',       pos: 'RB',  nat: 'Portugal',    age: 31, value: 25,  number: 2  },
  { id: 'b5',  name: 'Alejandro Balde',    pos: 'LB',  nat: 'Spain',       age: 22, value: 50,  number: 3  },
  { id: 'b6',  name: 'Ronald Araujo',      pos: 'CB',  nat: 'Uruguay',     age: 27, value: 55,  number: 4  },
  { id: 'b7', sourceId: 396623, name: 'Pau Cubarsi', pos: 'CB', nat: 'Spain', age: 19, value: 80, number: 5 },
  { id: 'b8',  name: 'Andreas Christensen', pos: 'CB', nat: 'Denmark',     age: 30, value: 12,  number: 15 },
  { id: 'b9',  name: 'Gerard Martin',      pos: 'LB',  nat: 'Spain',       age: 24, value: 15,  number: 18 },
  { id: 'b10', name: 'Jules Kounde',       pos: 'RB',  nat: 'France',      age: 27, value: 60,  number: 23 },
  { id: 'b11', name: 'Eric Garcia',        pos: 'CB',  nat: 'Spain',       age: 25, value: 20,  number: 24 },
  { id: 'b12', name: 'Jofre Torrents',     pos: 'LB',  nat: 'Spain',       age: 19, value: 5,   number: 26 },
  { id: 'b13', name: 'Xavi Espart',        pos: 'RB',  nat: 'Spain',       age: 19, value: 3,   number: 42 },
  { id: 'b34', name: 'Alvaro Cortes',      pos: 'CB',  nat: 'Spain',       age: 21, value: 2,   number: 36 },
  { id: 'b35', name: 'Alexis Olmedo',      pos: 'CB',  nat: 'Spain',       age: 20, value: 2,   number: 32 },
  { id: 'b36', name: 'Landry Farre',       pos: 'LB',  nat: 'Spain',       age: 19, value: 2,   number: 34 },
  { id: 'b37', name: 'Andres Cuenca',      pos: 'CB',  nat: 'Spain',       age: 18, value: 2,   number: 38 },
  { id: 'b38', name: 'Hector Fort',        pos: 'RB',  nat: 'Spain',       age: 19, value: 12,  number: 39 },
  // Midfielders
  { id: 'b14', name: 'Gavi',               pos: 'CM',  nat: 'Spain',       age: 21, value: 50,  number: 6  },
  { id: 'b15', name: 'Pedri',              pos: 'CM',  nat: 'Spain',       age: 23, value: 100, number: 8  },
  { id: 'b16', sourceId: 340626, name: 'Fermin Lopez', pos: 'CAM', nat: 'Spain', age: 23, value: 35, number: 16 },
  { id: 'b17', name: 'Marc Casado',        pos: 'CDM', nat: 'Spain',       age: 22, value: 25,  number: 17 },
  { id: 'b18', name: 'Dani Olmo',          pos: 'CAM', nat: 'Spain',       age: 28, value: 55,  number: 20 },
  { id: 'b19', name: 'Frenkie de Jong',    pos: 'CDM', nat: 'Netherlands', age: 29, value: 40,  number: 21 },
  { id: 'b20', name: 'Marc Bernal',        pos: 'CDM', nat: 'Spain',       age: 19, value: 30,  number: 22 },
  { id: 'b21', name: 'Tommy Marques',      pos: 'CM',  nat: 'Spain',       age: 19, value: 5,   number: 43 },
  { id: 'b39', name: 'Guille Fernandez',   pos: 'CM',  nat: 'Spain',       age: 17, value: 8,   number: 30 },
  { id: 'b40', name: 'Dani Rodriguez',     pos: 'CM',  nat: 'Spain',       age: 20, value: 4,   number: 37 },
  { id: 'b41', name: 'Quim Junyent',       pos: 'CM',  nat: 'Spain',       age: 19, value: 3,   number: 40 },
  { id: 'b42', name: 'Juan Hernandez',     pos: 'CAM', nat: 'Spain',       age: 18, value: 4,   number: 41 },
  // Forwards
  { id: 'b22', name: 'Ferran Torres',      pos: 'ST',  nat: 'Spain',       age: 26, value: 25,  number: 7  },
  { id: 'b23', name: 'Robert Lewandowski', pos: 'ST',  nat: 'Poland',      age: 37, value: 8,   number: 9  },
  { id: 'b24', name: 'Lamine Yamal',       pos: 'RW',  nat: 'Spain',       age: 18, value: 200, number: 10 },
  { id: 'b25', name: 'Raphinha',           pos: 'LW',  nat: 'Brazil',      age: 29, value: 70,  number: 11 },
  { id: 'b26', name: 'Marcus Rashford',    pos: 'LW',  nat: 'England',     age: 28, value: 45,  number: 14 },
  { id: 'b27', name: 'Roony Bardghji',     pos: 'RW',  nat: 'Sweden',      age: 20, value: 8,   number: 19 },
  { id: 'b28', name: 'Toni Fernandez',     pos: 'ST',  nat: 'Spain',       age: 17, value: 15,  number: 29 },
];

const FALLBACK_WORLD_PLAYERS = [
  { id: 'fallback-saka', name: 'Bukayo Saka', club: 'Arsenal', pos: 'RW', nat: 'England', age: 24, value: 150 },
  { id: 'fallback-rice', name: 'Declan Rice', club: 'Arsenal', pos: 'CDM', nat: 'England', age: 27, value: 100 },
  { id: 'fallback-saliba', name: 'William Saliba', club: 'Arsenal', pos: 'CB', nat: 'France', age: 24, value: 90 },
  { id: 'fallback-palmer', name: 'Cole Palmer', club: 'Chelsea', pos: 'CAM', nat: 'England', age: 24, value: 130 },
  { id: 'fallback-foden', name: 'Phil Foden', club: 'Man City', pos: 'CAM', nat: 'England', age: 25, value: 130 },
  { id: 'fallback-haaland', name: 'Erling Haaland', club: 'Man City', pos: 'ST', nat: 'Norway', age: 25, value: 180 },
  { id: 'fallback-mbappe', name: 'Kylian Mbappe', club: 'Real Madrid', pos: 'ST', nat: 'France', age: 27, value: 180 },
  { id: 'fallback-vini', name: 'Vinicius Jr', club: 'Real Madrid', pos: 'LW', nat: 'Brazil', age: 25, value: 150 },
  { id: 'fallback-musiala', name: 'Jamal Musiala', club: 'Bayern', pos: 'CAM', nat: 'Germany', age: 23, value: 115 },
  { id: 'fallback-donnarumma', name: 'Gianluigi Donnarumma', club: 'PSG', pos: 'GK', nat: 'Italy', age: 27, value: 45 },
];

// Use the fallback only when the generated snapshot is unavailable.
// Mixing stale fallback records with current rosters duplicates transferred players.
const WORLD_PLAYERS = Array.isArray(window.FOOTBALL_DB_PLAYERS) && window.FOOTBALL_DB_PLAYERS.length
  ? window.FOOTBALL_DB_PLAYERS
  : FALLBACK_WORLD_PLAYERS;
const _seenIds = new Set();
const _seenPlayers = new Set();
const WORLD_PLAYERS_CLEAN = WORLD_PLAYERS.filter(p => {
  if (_seenIds.has(p.id)) return false;
  _seenIds.add(p.id);
  // API-Football can abbreviate different players to the same display name.
  // Its stable player ID, rather than name + club, defines their identity.
  if (p.source === 'API-Football') return true;
  const key = `${p.name}|${p.club}`.toLowerCase();
  if (_seenPlayers.has(key)) return false;
  _seenPlayers.add(key);
  return true;
});

const SPONSORS = [
  { id: 's1',  name: 'Spotify',          deal: '€70M/yr', dealVal: 70, prob: 12, icon: 'ðŸŽµ', desc: 'Main shirt sponsor (current)' },
  { id: 's2',  name: 'Rakuten',          deal: '€55M/yr', dealVal: 55, prob: 22, icon: 'ðŸŒ', desc: 'Global technology partner' },
  { id: 's3',  name: 'Nike',             deal: '€65M/yr', dealVal: 65, prob: 15, icon: 'ðŸ‘Ÿ', desc: 'Kit manufacturer bonus deal' },
  { id: 's4',  name: 'Qatar Airways',    deal: '€60M/yr', dealVal: 60, prob: 18, icon: 'âœˆï¸', desc: 'Official airline partner' },
  { id: 's5',  name: 'Beko',             deal: '€38M/yr', dealVal: 38, prob: 42, icon: 'ðŸ ', desc: 'Official home appliances partner' },
  { id: 's6',  name: 'Estrella Damm',    deal: '€32M/yr', dealVal: 32, prob: 55, icon: 'ðŸº', desc: 'Official beer of Catalonia' },
  { id: 's7',  name: 'Philips',          deal: '€45M/yr', dealVal: 45, prob: 30, icon: 'ðŸ’¡', desc: 'Official lighting partner' },
  { id: 's8',  name: 'Konami',           deal: '€40M/yr', dealVal: 40, prob: 35, icon: 'ðŸŽ®', desc: 'eFootball gaming partner' },
  { id: 's9',  name: 'Audi',             deal: '€48M/yr', dealVal: 48, prob: 28, icon: 'ðŸš—', desc: 'Official vehicle partner' },
  { id: 's10', name: 'UNHCR',            deal: '€25M/yr', dealVal: 25, prob: 72, icon: 'ðŸ¤', desc: 'Refugee agency partnership' },
  { id: 's11', name: 'AMBILIGHT TV',     deal: '€30M/yr', dealVal: 30, prob: 58, icon: 'ðŸ“º', desc: 'Sleeve sponsor (current)' },
  { id: 's12', name: 'Cupra',            deal: '€42M/yr', dealVal: 42, prob: 38, icon: 'âš¡', desc: 'Official mobility partner' },
];

const FORMATIONS = {
  '4-3-3': {
    label: '4-3-3',
    slots: [
      { id: 0, type: 'GK', label: 'GK', x: 50, y: 88 },
      { id: 1, type: 'RB', label: 'RB', x: 82, y: 72 },
      { id: 2, type: 'CB', label: 'CB', x: 63, y: 72 },
      { id: 3, type: 'CB', label: 'CB', x: 37, y: 72 },
      { id: 4, type: 'LB', label: 'LB', x: 18, y: 72 },
      { id: 5, type: 'CM', label: 'CM', x: 72, y: 50 },
      { id: 6, type: 'CM', label: 'CM', x: 50, y: 50 },
      { id: 7, type: 'CM', label: 'CM', x: 28, y: 50 },
      { id: 8, type: 'RW', label: 'RW', x: 82, y: 22 },
      { id: 9, type: 'ST', label: 'ST', x: 50, y: 16 },
      { id: 10, type: 'LW', label: 'LW', x: 18, y: 22 },
    ],
  },
  '4-2-3-1': {
    label: '4-2-3-1',
    slots: [
      { id: 0, type: 'GK', label: 'GK', x: 50, y: 88 },
      { id: 1, type: 'RB', label: 'RB', x: 82, y: 72 },
      { id: 2, type: 'CB', label: 'CB', x: 63, y: 72 },
      { id: 3, type: 'CB', label: 'CB', x: 37, y: 72 },
      { id: 4, type: 'LB', label: 'LB', x: 18, y: 72 },
      { id: 5, type: 'CDM', label: 'CDM', x: 62, y: 57 },
      { id: 6, type: 'CDM', label: 'CDM', x: 38, y: 57 },
      { id: 7, type: 'RW', label: 'RW', x: 80, y: 36 },
      { id: 8, type: 'CAM', label: 'CAM', x: 50, y: 36 },
      { id: 9, type: 'LW', label: 'LW', x: 20, y: 36 },
      { id: 10, type: 'ST', label: 'ST', x: 50, y: 16 },
    ],
  },
  '4-4-2': {
    label: '4-4-2',
    slots: [
      { id: 0, type: 'GK', label: 'GK', x: 50, y: 88 },
      { id: 1, type: 'RB', label: 'RB', x: 82, y: 72 },
      { id: 2, type: 'CB', label: 'CB', x: 63, y: 72 },
      { id: 3, type: 'CB', label: 'CB', x: 37, y: 72 },
      { id: 4, type: 'LB', label: 'LB', x: 18, y: 72 },
      { id: 5, type: 'RM', label: 'RM', x: 82, y: 50 },
      { id: 6, type: 'CM', label: 'CM', x: 62, y: 50 },
      { id: 7, type: 'CM', label: 'CM', x: 38, y: 50 },
      { id: 8, type: 'LM', label: 'LM', x: 18, y: 50 },
      { id: 9, type: 'ST', label: 'ST', x: 65, y: 18 },
      { id: 10, type: 'ST', label: 'ST', x: 35, y: 18 },
    ],
  },
  '3-5-2': {
    label: '3-5-2',
    slots: [
      { id: 0, type: 'GK', label: 'GK', x: 50, y: 88 },
      { id: 1, type: 'CB', label: 'CB', x: 72, y: 72 },
      { id: 2, type: 'CB', label: 'CB', x: 50, y: 72 },
      { id: 3, type: 'CB', label: 'CB', x: 28, y: 72 },
      { id: 4, type: 'RWB', label: 'RWB', x: 88, y: 52 },
      { id: 5, type: 'CM', label: 'CM', x: 68, y: 50 },
      { id: 6, type: 'CM', label: 'CM', x: 50, y: 50 },
      { id: 7, type: 'CM', label: 'CM', x: 32, y: 50 },
      { id: 8, type: 'LWB', label: 'LWB', x: 12, y: 52 },
      { id: 9, type: 'ST', label: 'ST', x: 65, y: 18 },
      { id: 10, type: 'ST', label: 'ST', x: 35, y: 18 },
    ],
  },
  '3-4-3': {
    label: '3-4-3',
    slots: [
      { id: 0, type: 'GK', label: 'GK', x: 50, y: 88 },
      { id: 1, type: 'CB', label: 'CB', x: 72, y: 72 },
      { id: 2, type: 'CB', label: 'CB', x: 50, y: 72 },
      { id: 3, type: 'CB', label: 'CB', x: 28, y: 72 },
      { id: 4, type: 'RWB', label: 'RWB', x: 85, y: 50 },
      { id: 5, type: 'CM', label: 'CM', x: 60, y: 50 },
      { id: 6, type: 'CM', label: 'CM', x: 40, y: 50 },
      { id: 7, type: 'LWB', label: 'LWB', x: 15, y: 50 },
      { id: 8, type: 'RW', label: 'RW', x: 80, y: 20 },
      { id: 9, type: 'ST', label: 'ST', x: 50, y: 14 },
      { id: 10, type: 'LW', label: 'LW', x: 20, y: 20 },
    ],
  },
  '3-4-2-1': {
    label: '3-4-2-1',
    slots: [
      { id: 0, type: 'GK', label: 'GK', x: 50, y: 88 },
      { id: 1, type: 'CB', label: 'CB', x: 72, y: 72 },
      { id: 2, type: 'CB', label: 'CB', x: 50, y: 72 },
      { id: 3, type: 'CB', label: 'CB', x: 28, y: 72 },
      { id: 4, type: 'RWB', label: 'RWB', x: 88, y: 54 },
      { id: 5, type: 'CM', label: 'CM', x: 63, y: 54 },
      { id: 6, type: 'CM', label: 'CM', x: 37, y: 54 },
      { id: 7, type: 'LWB', label: 'LWB', x: 12, y: 54 },
      { id: 8, type: 'CAM', label: 'AM', x: 65, y: 30 },
      { id: 9, type: 'CAM', label: 'AM', x: 35, y: 30 },
      { id: 10, type: 'ST', label: 'ST', x: 50, y: 14 },
    ],
  },
};

// Search every record, including provider abbreviations and full-name aliases.
function normalizePlayerSearch(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function matchesPlayerSearch(player, query) {
  const words = normalizePlayerSearch(query).split(/\s+/).filter(Boolean);
  const searchable = normalizePlayerSearch([player.name, player.club, ...(player.aliases || [])].join(' '));
  return words.every(word => searchable.includes(word));
}

const ALL_POS = ['GK', 'CB', 'RB', 'LB', 'RWB', 'LWB', 'CDM', 'CM', 'CAM', 'RM', 'LM', 'RW', 'LW', 'ST'];
const SLOT_COMPAT = Object.fromEntries(ALL_POS.map(p => [p, ALL_POS]));

const POS_META = {
  GK:  { color: '#F59E0B', label: 'GK',  group: 'GK' },
  CB:  { color: '#3B82F6', label: 'CB',  group: 'DEF' },
  RB:  { color: '#3B82F6', label: 'RB',  group: 'DEF' },
  LB:  { color: '#3B82F6', label: 'LB',  group: 'DEF' },
  RWB: { color: '#3B82F6', label: 'RWB', group: 'DEF' },
  LWB: { color: '#3B82F6', label: 'LWB', group: 'DEF' },
  CDM: { color: '#10B981', label: 'CDM', group: 'MID' },
  CM:  { color: '#10B981', label: 'CM',  group: 'MID' },
  CAM: { color: '#10B981', label: 'CAM', group: 'MID' },
  RM:  { color: '#10B981', label: 'RM',  group: 'MID' },
  LM:  { color: '#10B981', label: 'LM',  group: 'MID' },
  RW:  { color: '#EF4444', label: 'RW',  group: 'FWD' },
  LW:  { color: '#EF4444', label: 'LW',  group: 'FWD' },
  ST:  { color: '#EF4444', label: 'ST',  group: 'FWD' },
};

