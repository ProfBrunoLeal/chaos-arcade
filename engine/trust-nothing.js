/* Trust Nothing platform physics */
(function (root, factory) {
  const engine = factory();
  if (typeof module === 'object' && module.exports) module.exports = engine;
  else root.TrustNothing = engine;
})(globalThis, function () {
  'use strict';

  const width = 720;
  const height = 368;
  const ground = 298;
  const halfPlayer = 10;
  const playerHeight = 28;
  const start = 38;
  const exit = 670;
  const speed = 252;
  const gravity = 1500;
  const jumpSpeed = 555;
  const floor = {left: 338, right: 429, warning: 0.22};
  const spikes = {left: 186, right: 227, warning: 0.31, live: 0.85, reach: 59};
  const press = {left: 530, right: 579, warning: 0.40, live: 0.92, reach: 68};
  const levels = [
    {name: 'O Piso Avisa', floor, spikes, press},
    {
      name: 'A Prensa Abre o Caminho',
      press: {left: 167, right: 224, warning: 0.31, live: 0.82, reach: 66},
      floor: {left: 314, right: 416, warning: 0.17},
      spikes: {left: 524, right: 578, warning: 0.27, live: 0.98, reach: 62}
    },
    {
      name: 'Fora de Fase',
      spikes: {left: 160, right: 199, warning: 0.32, live: 0.80, reach: 60},
      floor: {left: 280, right: 375, warning: 0.19},
      gate: {left: 443, right: 462, top: 72, period: 2.0, warning: 0.45, live: 0.80},
      press: {left: 556, right: 605, warning: 0.38, live: 0.85, reach: 66}
    }
  ];
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  function create(deaths = 0, message = '', level = levels[0]) {
    return {
      level, x: start, y: ground, vy: 0, grounded: true,
      grace: 0, bufferedJump: 0, time: 0, deaths, message, won: false,
      armed: {floor: null, spikes: null, press: null}
    };
  }

  function phase(state, name, trap) {
    const elapsed = state.time - state.armed[name];
    if (state.armed[name] === null) return 'idle';
    if (elapsed < trap.warning) return 'warning';
    if (trap.live === undefined || elapsed < trap.warning + trap.live) return 'active';
    return 'spent';
  }

  function gatePhase(state) {
    const {gate} = state.level;
    const elapsed = state.time % gate.period;
    if (elapsed < gate.warning) return 'warning';
    if (elapsed < gate.warning + gate.live) return 'active';
    return 'idle';
  }

  function pressBottom(state) {
    const {press} = state.level;
    if (phase(state, 'press', press) !== 'active') return 114;
    const elapsed = state.time - state.armed.press - press.warning;
    const travel = Math.min(elapsed / 0.10, (press.live - elapsed) / 0.22);
    return 114 + (ground - 114) * clamp(travel, 0, 1);
  }

  function overlaps(state, left, right, top, bottom) {
    return state.x + halfPlayer > left && state.x - halfPlayer < right &&
      state.y > top && state.y - playerHeight < bottom;
  }

  function die(state, message) {
    Object.assign(state, create(state.deaths + 1, message, state.level));
    return 'death';
  }

  function step(state, dt, input = {}) {
    if (state.won) return;
    const {floor, spikes, press, gate} = state.level;
    state.time += dt;
    state.bufferedJump = input.jump ? 0.105 : Math.max(0, state.bufferedJump - dt);
    state.grace = state.grounded ? 0.075 : Math.max(0, state.grace - dt);
    if (state.bufferedJump > 0 && state.grace > 0) {
      state.vy = -jumpSpeed;
      state.grounded = false;
      state.grace = state.bufferedJump = 0;
    }

    state.x = clamp(state.x + ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * speed * dt,
      halfPlayer, width - halfPlayer);
    if (state.armed.spikes === null && state.x + spikes.reach >= spikes.left) state.armed.spikes = state.time;
    if (state.armed.press === null && state.x + press.reach >= press.left) state.armed.press = state.time;
    const onSlab = state.x > floor.left && state.x < floor.right;
    if (state.armed.floor === null && onSlab && state.y >= ground) state.armed.floor = state.time;
    const oldY = state.y;
    state.vy += gravity * dt;
    state.y += state.vy * dt;
    if (!(onSlab && phase(state, 'floor', floor) === 'active') &&
        oldY <= ground && state.y >= ground && state.vy >= 0) {
      state.y = ground;
      state.vy = 0;
      state.grounded = true;
    } else {
      state.grounded = false;
    }
    if (state.y - playerHeight > height) return die(state, 'O piso rachado cedeu. Pule antes de parar sobre ele.');
    if (phase(state, 'spikes', spikes) === 'active' &&
        overlaps(state, spikes.left, spikes.right, ground - 27, ground)) {
      return die(state, 'Os espinhos sobem após o aviso. Espere que baixem ou pule por cima.');
    }
    if (overlaps(state, press.left, press.right, 72, pressBottom(state))) {
      return die(state, 'A prensa desce após o aviso. Passe quando ela subir.');
    }
    if (gate && gatePhase(state) === 'active' &&
        overlaps(state, gate.left, gate.right, gate.top, ground)) {
      return die(state, 'A barreira pulsa. Espere apagar por completo antes de atravessar.');
    }
    if (state.x >= exit && state.grounded) {
      state.won = true;
      return 'win';
    }
  }

  return {width, height, ground, halfPlayer, playerHeight, start, exit, floor, spikes,
    press, levels, create, phase, gatePhase, pressBottom, step};
});
