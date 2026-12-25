const assert = require('node:assert/strict');
const game = require('../engine/trust-nothing.js');

const pastSpikes = state => state.x < 143 || game.phase(state, 'spikes', game.spikes) === 'spent';
const jumpSlab = state => state.x >= 314 && state.x < 318;
const pastPress = state => state.x < 486 || game.phase(state, 'press', game.press) === 'spent';

function run(policy, initial = game.create()) {
  const state = initial;
  const warnings = new Set();
  for (let tick = 0; tick < 1200; tick++) {
    const result = game.step(state, 1 / 120, policy(state));
    for (const name of ['spikes', 'floor', 'press']) {
      if (game.phase(state, name, game[name]) === 'warning') warnings.add(name);
    }
    if (result) return {state, result, warnings};
  }
  assert.fail('The route should end in a death or a win within ten seconds.');
}

const deaths = [
  ['spikes', 'espinhos', () => ({right: true})],
  ['floor', 'piso rachado', state => ({right: pastSpikes(state) && state.x < 367})],
  ['press', 'prensa', state => ({right: pastSpikes(state), jump: jumpSlab(state)})]
];

for (const [trap, hint, policy] of deaths) {
  const {state, result, warnings} = run(policy);
  assert.equal(result, 'death');
  assert(warnings.has(trap), trap + ' should warn before hitting the player');
  assert(state.message.includes(hint));
  assert.equal(state.x, game.start);
  assert.equal(state.y, game.ground);
  assert.equal(state.deaths, 1);
  assert.deepEqual(state.armed, {floor: null, spikes: null, press: null});
}

const attempt = game.create();
run(() => ({right: true}), attempt);
const {state, result} = run(state => ({
  right: pastSpikes(state) && pastPress(state),
  jump: jumpSlab(state)
}), attempt);
assert.equal(result, 'win');
assert.equal(state.deaths, 1);
assert(state.x >= game.exit);
assert.equal(game.step(state, 1 / 120, {left: true}), undefined);
assert.equal(state.won, true);
console.log('Three trap warnings and deaths, immediate retry and a winning route passed.');
