(() => {
  'use strict';

  const engine = window.TrustNothing;
  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const status = document.querySelector('#status');
  const deaths = document.querySelector('#deaths');
  const levelName = document.querySelector('#level-name');
  const campaign = document.querySelector('#campaign');
  const levelSelect = document.querySelector('#level-select');
  const next = document.querySelector('#next');
  const objective = 'Fase {n}/6: chegue à porta. Observe os sinais e escolha a hora de avançar.';
  const progressKey = 'chaos-trust-nothing-v1';
  const emptyProgress = () => ({unlocked: 1, bestDeaths: engine.levels.map(() => null)});
  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(progressKey));
      if (!saved || !Number.isInteger(saved.unlocked)) return emptyProgress();
      return {
        unlocked: Math.max(1, Math.min(engine.levels.length, saved.unlocked)),
        bestDeaths: engine.levels.map((_, i) => Number.isInteger(saved.bestDeaths?.[i]) && saved.bestDeaths[i] >= 0 ? saved.bestDeaths[i] : null)
      };
    } catch (_) { return emptyProgress(); }
  }
  let progress = loadProgress();
  let currentLevel = 0;
  const light = '#eeeede';
  const dark = '#131412';
  const stepTime = 1 / 120;
  const directions = {ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right'};
  const keys = new Set();
  const pointers = new Map();
  let state = engine.create();
  let jump = false;
  let previousTime = 0;
  let lag = 0;

  function clearInput() {
    keys.clear();
    pointers.clear();
    jump = false;
  }

  function say(message) {
    status.textContent = message;
    const best = progress.bestDeaths[currentLevel];
    deaths.textContent = 'Mortes ' + state.deaths + (best === null ? '' : ' · recorde ' + best);
  }

  function updateLevelLocks() {
    [...levelSelect.options].forEach((option, index) => {
      option.disabled = index >= progress.unlocked;
    });
    campaign.textContent = 'Desbloqueadas ' + progress.unlocked + '/6';
  }

  function saveProgress() {
    try { localStorage.setItem(progressKey, JSON.stringify(progress)); } catch (_) { /* O jogo segue sem gravação local. */ }
    updateLevelLocks();
  }

  function startLevel(index = levelSelect.selectedIndex) {
    currentLevel = Math.max(0, Math.min(progress.unlocked - 1, index));
    levelSelect.selectedIndex = currentLevel;
    state = engine.create(0, '', engine.levels[currentLevel]);
    clearInput();
    levelName.textContent = (currentLevel + 1) + '/6 · ' + state.level.name.toUpperCase();
    canvas.setAttribute('aria-label', state.level.name + ' — fase ' + (currentLevel + 1) + ' de 6');
    next.hidden = true;
    next.textContent = currentLevel === engine.levels.length - 1 ? 'Jogar campanha de novo ↻' : 'Próxima fase →';
    say(objective.replace('{n}', currentLevel + 1));
    canvas.focus({preventScroll: true});
  }

  function bindPointer(action) {
    const button = document.querySelector('#' + action);
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      if (action === 'jump') jump = true;
      else pointers.set(event.pointerId, action);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(type, event => pointers.delete(event.pointerId));
    }
    if (action === 'jump') {
      button.addEventListener('click', event => {
        if (event.detail === 0) jump = true;
      });
    }
  }

  for (const action of ['left', 'right', 'jump']) bindPointer(action);
  window.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.matches?.('input, select, textarea, [contenteditable]')) return;
    const direction = directions[event.code];
    const jumps = event.code === 'ArrowUp' ||
      (event.code === 'Space' && !event.target.matches?.('a, button'));
    if (!direction && !jumps) return;
    event.preventDefault();
    if (event.repeat) return;
    if (direction) keys.add(event.code);
    if (jumps) jump = true;
  });
  window.addEventListener('keyup', event => keys.delete(event.code));
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInput();
      previousTime = lag = 0;
    }
  });
  document.querySelector('#reset').addEventListener('click', startLevel);
  levelSelect.addEventListener('change', startLevel);
  next.addEventListener('click', () => startLevel(currentLevel === engine.levels.length - 1 ? 0 : currentLevel + 1));
  canvas.tabIndex = 0;

  function rect(x, y, width, height, color = light) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), width, height);
  }

  function triangle(x, base, width, height) {
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.lineTo(x + width / 2, base - height);
    ctx.lineTo(x + width, base);
    ctx.fill();
  }

  function signal(x, y, label) {
    rect(x - 25, y - 13, 50, 24);
    ctx.fillStyle = dark;
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 5);
  }

  function draw() {
    const {width, height, ground, exit, halfPlayer, playerHeight} = engine;
    const {floor, spikes, press, gate} = state.level;
    const slab = engine.phase(state, 'floor', floor);
    const spikesPhase = engine.phase(state, 'spikes', spikes);
    const pressPhase = engine.phase(state, 'press', press);
    rect(0, 0, width, height, dark);
    rect(14, 68, width - 28, 2);
    rect(0, ground, floor.left, 5);
    rect(floor.right, ground, width - floor.right, 5);
    for (let x = 4; x < width; x += 14) {
      if (x > floor.left - 9 && x < floor.right) continue;
      rect(x, ground + 11, 7, 2);
    }

    if (slab !== 'active') {
      const y = ground + (slab === 'warning' ? 3 : 0);
      rect(floor.left, y, floor.right - floor.left, 12);
      const center = (floor.left + floor.right) / 2;
      rect(center - 4, y, 3, 4, dark);
      rect(center - 2, y + 3, 5, 3, dark);
      rect(center + 2, y + 5, 3, 7, dark);
      if (slab === 'warning') signal(center, ground - 64, '!');
    } else {
      for (let x = floor.left + 7; x < floor.right - 5; x += 16) triangle(x, height - 3, 11, 9);
    }

    for (let x = spikes.left; x < spikes.right; x += 14) {
      triangle(x, ground, 13, spikesPhase === 'active' ? 27 : 5);
    }
    if (spikesPhase === 'warning') signal((spikes.left + spikes.right) / 2, ground - 64, '!');

    const bottom = engine.pressBottom(state);
    rect(press.left + 20, 69, 9, bottom - 69);
    rect(press.left, bottom - 25, press.right - press.left, 25);
    for (let x = press.left + 5; x < press.right - 5; x += 10) rect(x, bottom - 17, 4, 9, dark);
    if (pressPhase === 'warning') signal((press.left + press.right) / 2, bottom + 33, '!');

    if (gate) {
      const phase = engine.gatePhase(state);
      const center = (gate.left + gate.right) / 2;
      rect(gate.left - 4, gate.top, gate.right - gate.left + 8, 9);
      rect(gate.left - 4, ground - 8, gate.right - gate.left + 8, 8);
      if (phase === 'active') {
        rect(gate.left, gate.top, gate.right - gate.left, ground - gate.top);
        rect(center - 2, gate.top + 9, 4, ground - gate.top - 17, dark);
      }
      if (phase === 'warning') signal(center, gate.top + 37, '!');
    }

    rect(exit - 16, ground - 62, 36, 62);
    rect(exit - 12, ground - 58, 28, 58, dark);
    rect(exit + 7, ground - 28, 4, 4);
    rect(state.x - halfPlayer, state.y - playerHeight, halfPlayer * 2, playerHeight);
    rect(state.x + 1, state.y - playerHeight + 5, 5, 5, dark);
    if (state.won) {
      rect(187, 132, 346, 60);
      ctx.fillStyle = dark;
      ctx.font = 'bold 28px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('VOCÊ SOBREVIVEU!', width / 2, 171);
    }
  }

  function frame(now) {
    if (previousTime) lag += Math.min(0.08, (now - previousTime) / 1000);
    previousTime = now;
    while (lag >= stepTime) {
      const held = [...keys].map(code => directions[code]).concat([...pointers.values()]);
      const result = engine.step(state, stepTime, {left: held.includes('left'), right: held.includes('right'), jump});
      jump = false;
      if (result === 'death') {
        clearInput();
        say(state.message);
      } else if (result === 'win') {
        clearInput();
        const previousBest = progress.bestDeaths[currentLevel];
        progress.bestDeaths[currentLevel] = previousBest === null ? state.deaths : Math.min(previousBest, state.deaths);
        progress.unlocked = Math.max(progress.unlocked, Math.min(engine.levels.length, currentLevel + 2));
        saveProgress();
        next.hidden = false;
        const medal = state.deaths === 0 ? ' Medalha de ouro!' : state.deaths <= 3 ? ' Boa rota!' : '';
        const campaignDone = currentLevel === engine.levels.length - 1;
        say(campaignDone
          ? 'Campanha concluída! ' + state.deaths + (state.deaths === 1 ? ' morte na última fase.' : ' mortes na última fase.') + medal
          : 'Fase concluída com ' + state.deaths + (state.deaths === 1 ? ' morte.' : ' mortes.') + medal);
      }
      lag -= stepTime;
    }
    draw();
    updateLevelLocks();
  levelSelect.selectedIndex = Math.min(progress.unlocked - 1, engine.levels.length - 1);
  startLevel(levelSelect.selectedIndex);
  requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
