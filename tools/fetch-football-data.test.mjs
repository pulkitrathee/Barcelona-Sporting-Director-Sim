import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePlayer, findMetadata, validateSquad, checkEnvelope, validateProfile, teams } from './fetch-football-data.mjs';

import { marketPlayers, matchesPlayerSearch } from '../lib/data.js';

const team = [42, 'Arsenal'];
const player = { id: 100, name: 'B. Saka', position: 'Attacker', age: 25, number: 7 };

test('retains detailed gameplay metadata for an unambiguous player match', () => {
  const result = normalizePlayer(player, team, [{ name: 'Bukayo Saka', pos: 'RW', nat: 'England', value: 150 }]);
  assert.equal(result.id, 'apifootball-100');
  assert.equal(result.name, 'Bukayo Saka');
  assert.equal(result.pos, 'RW');
  assert.equal(result.nat, 'England');
  assert.equal(result.value, 150);
  assert.equal(result.sourceTeamId, 42);
  assert.equal(result.valueEstimated, true);
  assert.equal(result.positionEstimated, false);
});

test('does not guess nationality or reuse incompatible detailed positions', () => {
  const result = normalizePlayer({ ...player, name: 'New Player', position: 'Defender', age: null }, team, []);
  assert.equal(result.nat, '—');
  assert.equal(result.age, null);
  assert.equal(result.pos, 'CB');
  assert.equal(result.positionEstimated, true);
  assert.ok(result.value > 0);
  const changed = normalizePlayer(player, team, [{ name: 'Bukayo Saka', pos: 'GK', value: 150 }]);
  assert.equal(changed.pos, 'ST');
  assert.equal(changed.positionEstimated, true);
});

test('ambiguous initials never inherit another player’s metadata', () => {
  assert.equal(findMetadata({ id: 1, name: 'J. Smith' }, [{ name: 'John Smith' }, { name: 'James Smith' }]), null);
  assert.equal(findMetadata({ id: 1, name: 'K. Mbappé' }, [{ name: 'Kylian Mbappe', pos: 'ST' }]).name, 'Kylian Mbappe');
});

test('curated Barcelona players and unrecognized roster records are excluded', () => {
  assert.equal(normalizePlayer(player, team, [{ name: 'Bukayo Saka', barcelona: true }]), null);
  assert.equal(normalizePlayer({ ...player, position: 'Coach' }, team, []), null);
  assert.equal(normalizePlayer({ ...player, id: null }, team, []), null);
  assert.equal(normalizePlayer({ ...player, age: 14 }, team, []), null);
  assert.equal(normalizePlayer({ ...player, id: 396623, name: 'Pau Cubarsí Paredes', position: 'Defender' }, [529, 'Barcelona'], [
    { id: 'apifootball-396623', name: 'Pau Cubarsí Paredes' },
    { id: 'b7', sourceId: 396623, name: 'Pau Cubarsi', barcelona: true },
  ]), null);
});

test('HTTP-200 API errors and incomplete or mismatched rosters fail validation', () => {
  assert.throws(() => checkEnvelope({ errors: { token: 'Invalid key' }, response: [] }), /Invalid key/);
  assert.throws(() => validateSquad({ response: [] }, 42), /complete roster/);
  assert.throws(() => validateSquad({ response: [{ team: { id: 42 }, players: [] }] }, 42), /incomplete/);
  const valid = { response: [{ team: { id: 42 }, players: Array.from({ length: 11 }, () => player) }] };
  assert.throws(() => validateSquad(valid, 49), /incomplete/);
  assert.equal(validateSquad(valid, 42).players.length, 11);
});

test('verified profiles expand names by provider ID without losing search aliases', () => {
  const profile = { id: 7334, name: 'K. Adeyemi', firstname: 'Karim-David', lastname: 'Adeyemi', nationality: 'Germany' };
  const result = normalizePlayer({ ...player, id: 7334, name: profile.name }, [529, 'Barcelona'], [], new Map([[7334, profile]]));
  assert.equal(result.name, 'Karim Adeyemi');
  assert.equal(result.nat, 'Germany');
  assert.deepEqual(result.aliases, ['K. Adeyemi', 'Karim-David Adeyemi']);
  assert.equal(result.club, 'Barcelona');
  assert.equal(validateProfile({ response: [{ player: profile }] }, 7334), profile);
  assert.throws(() => validateProfile({ response: [{ player: profile }] }, 138787), /Missing profile/);
  assert.ok(teams.length >= 65);
  assert.equal(new Set(teams.map(([id]) => id)).size, teams.length);
});

test('search accepts full names, abbreviations, accents and extra spaces across all records', () => {
  const gordon = { name: 'Anthony Gordon', club: 'Newcastle', aliases: ['A. Gordon', 'Anthony Michael Gordon'] };
  for (const query of ['Anthony Gordon', 'A. Gordon', '  anthony   GORDON ', 'Gordon Newcastle']) {
    assert.equal(matchesPlayerSearch(gordon, query), true);
  }
  assert.equal(matchesPlayerSearch({ name: 'Karim-David Adeyemi', club: 'Dortmund' }, 'Karim Adeyemi'), true);
  assert.equal(matchesPlayerSearch({ name: 'Kylian Mbappé', club: 'Real Madrid' }, 'mbappe'), true);
  assert.equal(matchesPlayerSearch(gordon, 'Adeyemi'), false);
});

test('market preserves distinct provider IDs without mixing in fallback records', () => {
  const players = [1, 2].map(id => ({ id, source: 'API-Football', name: 'T. Hall', club: 'Tottenham' }));
  assert.deepEqual(marketPlayers([...players, players[0]]), players);
  assert.equal(marketPlayers([]).length, 10);
});
