// game.js — state, input and rules for STARFALL SURVEY.
// The ship flies with WASD/arrows, surveys bodies with E or a mouse click,
// mines the belt, docks at the station to refuel, and wins a sector by
// finishing all 5 objectives. Fuel and hull reaching zero ends the run.
// ?shot=1..4 stages a fixed frame for screenshots (deterministic, no input).

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const shotMode = shotParam !== null;

function distance(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

function newGameState(sectorNum) {
  const sector = sectorByNumber(sectorNum);
  const p = planetOf(sector);
  return {
    sectorNum: sectorNum,
    ship: { x: 330, y: 290, vx: 0, vy: 0, angle: -0.6 },
    fuel: 100,
    hull: 100,
    ore: 0,
    data: 0,
    ice: 0,
    relics: 0,
    sol: 1,
    sectorsDone: 0,
    charted: 0,
    objectives: objectivesFor(sector),
    log: [],
    nextTarget: { x: sector.planetX, y: sector.planetY, label: 'SURVEY ' + p.name },
    scanRadius: 0,
    scanTimer: 0,
    miningTarget: null,
    miningTimer: 0,
    thrusting: false,
    banner: null,
    bannerColor: '#ffd23f',
    bannerTimer: 0,
    results: false,
    failed: false,
    failTitle: '',
    failText: '',
    paused: false,
    keys: {},
  };
}

let state = newGameState(3);

// Debug hook for automated play-testing: returns the live game state.
window.__starfall = function () { return state; };

function showBanner(text, color) {
  state.banner = text;
  state.bannerColor = color || '#ffd23f';
  state.bannerTimer = 3;
}

function addLog(entry) {
  state.log.push(entry);
}

function refreshNextTarget() {
  const sector = sectorByNumber(state.sectorNum);
  const p = planetOf(sector);
  const anoms = anomaliesOf(sector);
  if (!state.objectives[0].done) {
    state.nextTarget = { x: sector.planetX, y: sector.planetY, label: 'SURVEY ' + p.name };
  } else if (!state.objectives[1].done) {
    state.nextTarget = sector.station
      ? { x: sector.station.x, y: sector.station.y, label: 'DOCK ' + sector.station.name }
      : { x: sector.moon.x, y: sector.moon.y, label: 'CHART ' + sector.moon.name };
  } else if (!state.objectives[2].done) {
    state.nextTarget = sector.belt
      ? { x: sector.belt.cx, y: sector.belt.cy, label: 'MINE THE BELT' }
      : { x: 430, y: 300, label: 'HARVEST DRIFT ROCKS' };
  } else if (!state.objectives[3].done) {
    state.nextTarget = { x: anoms[0].x, y: anoms[0].y, label: 'SCAN ' + anoms[0].name };
  } else if (!state.objectives[4].done) {
    state.nextTarget = { x: anoms[1].x, y: anoms[1].y, label: 'CHART ' + anoms[1].name };
  } else {
    state.nextTarget = null;
  }
}

function checkSectorComplete() {
  if (state.objectives.every(function (o) { return o.done; }) && !state.results) {
    state.results = true;
    state.sectorsDone = state.sectorNum;
    addLog('Sector ' + state.sectorNum + ' fully charted — GOLD SURVEYOR medal.');
  }
}

function surveyNearestBody() {
  const sector = sectorByNumber(state.sectorNum);
  const p = planetOf(sector);
  const anoms = anomaliesOf(sector);
  const ship = state.ship;
  let best = null;
  let bestDist = 120;
  const candidates = [
    { x: sector.planetX, y: sector.planetY, name: p.name, kind: 'planet', value: p.value, traits: p.traits },
    { x: sector.moon.x, y: sector.moon.y, name: sector.moon.name, kind: 'moon', value: 20, traits: ['crater fields', 'dust plains'] },
  ];
  for (let i = 0; i < anoms.length; i++) {
    candidates.push({ x: anoms[i].x, y: anoms[i].y, name: anoms[i].name, kind: 'anomaly', value: anoms[i].value, traits: [anoms[i].kind] });
  }
  for (let i = 0; i < candidates.length; i++) {
    const d = distance(ship.x, ship.y, candidates[i].x, candidates[i].y);
    if (d < bestDist) {
      bestDist = d;
      best = candidates[i];
    }
  }
  if (!best) {
    showBanner('NOTHING IN SCAN RANGE — FLY CLOSER', '#8fa3c8');
    return;
  }
  state.scanRadius = 18;
  state.scanTimer = 1.2;
  state.data += best.value;
  if (best.kind === 'planet') {
    state.objectives[0].done = true;
    addLog('Surveyed ' + best.name + ' (' + p.cls + '): ' + best.traits.join(', ') + ' — +' + best.value + ' data');
  } else if (best.kind === 'moon') {
    state.ice += 4;
    addLog('Charted moon ' + best.name + ': crater fields, dust plains — +4 ice samples');
    if (!sector.station) state.objectives[1].done = true;
  } else {
    state.relics += 1;
    state.charted += 1;
    state.objectives[3].done = true;
    if (state.charted >= 2) state.objectives[4].done = true;
    addLog('Scanned anomaly ' + best.name + ' (' + best.kind + ') — +' + best.value + ' data, +1 relic');
  }
  showBanner('SURVEYED ' + best.name + ' — +' + best.value + ' DATA', '#7dffc9');
  refreshNextTarget();
  checkSectorComplete();
}

function mineAsteroid() {
  const sector = sectorByNumber(state.sectorNum);
  if (!sector.belt) {
    // drift rocks elsewhere: slow harvest near the hazard-free drift field
    if (distance(state.ship.x, state.ship.y, 430, 300) < 90) {
      state.ore += 2;
      state.miningTimer = 0.4;
      state.miningTarget = { x: 430, y: 300 };
      if (state.ore >= 20) state.objectives[2].done = true;
      showBanner('HARVESTED DRIFT ROCK — ORE +2', '#ff9d5c');
      refreshNextTarget();
      checkSectorComplete();
    }
    return;
  }
  const belt = sector.belt;
  const rocks = beltRockPositions(belt);
  let nearest = null;
  let nearestDist = 130;
  for (let i = 0; i < rocks.length; i++) {
    const d = distance(state.ship.x, state.ship.y, rocks[i].x, rocks[i].y);
    if (d < nearestDist) {
      nearestDist = d;
      nearest = rocks[i];
    }
  }
  if (!nearest) {
    showBanner('NO ROCK IN DRILL RANGE — FLY INTO THE BELT', '#8fa3c8');
    return;
  }
  state.miningTarget = nearest;
  state.miningTimer = 0.5;
  state.ore += 6;
  if (state.ore >= 20) state.objectives[2].done = true;
  showBanner('MINED ASTEROID — ORE +6', '#ff9d5c');
  refreshNextTarget();
  checkSectorComplete();
}

function dockAtStation() {
  const sector = sectorByNumber(state.sectorNum);
  if (!sector.station) {
    showBanner('NO STATION IN THIS SECTOR', '#8fa3c8');
    return;
  }
  if (distance(state.ship.x, state.ship.y, sector.station.x, sector.station.y) > 90) {
    showBanner('TOO FAR TO DOCK — FLY TO WAYPOINT HALCYON', '#8fa3c8');
    return;
  }
  state.fuel = 100;
  state.hull = Math.min(100, state.hull + 20);
  state.objectives[1].done = true;
  addLog('Docked at ' + sector.station.name + ': refuelled to 100, hull patched +20');
  showBanner('DOCKED — FUEL 100 · HULL PATCHED', '#ffd23f');
  refreshNextTarget();
  checkSectorComplete();
}

function failRun(title, text) {
  if (state.failed) return;
  state.failed = true;
  state.failTitle = title;
  state.failText = text;
}

function applyThrust(dt) {
  const k = state.keys;
  let ax = 0;
  let ay = 0;
  if (k['KeyW'] || k['ArrowUp']) ay -= 1;
  if (k['KeyS'] || k['ArrowDown']) ay += 1;
  if (k['KeyA'] || k['ArrowLeft']) ax -= 1;
  if (k['KeyD'] || k['ArrowRight']) ax += 1;
  const boost = k['ShiftLeft'] || k['ShiftRight'];
  const power = boost ? 260 : 150;
  if (ax !== 0 || ay !== 0) {
    const len = Math.sqrt(ax * ax + ay * ay);
    state.ship.vx += (ax / len) * power * dt;
    state.ship.vy += (ay / len) * power * dt;
    state.ship.angle = Math.atan2(ay, ax);
    state.thrusting = true;
    state.fuel = Math.max(0, state.fuel - (boost ? 2.4 : 1.2) * dt);
  } else {
    state.thrusting = false;
  }
  state.ship.vx *= 0.985;
  state.ship.vy *= 0.985;
  state.ship.x += state.ship.vx * dt;
  state.ship.y += state.ship.vy * dt;
  state.ship.x = Math.max(16, Math.min(FIELD_W - 16, state.ship.x));
  state.ship.y = Math.max(FIELD_Y + 16, Math.min(VIEW_H - 16, state.ship.y));
}

function applyHazards(dt) {
  const sector = sectorByNumber(state.sectorNum);
  const h = sector.hazard;
  if (distance(state.ship.x, state.ship.y, h.x, h.y) < h.r) {
    state.hull = Math.max(0, state.hull - 6 * dt);
  }
}

function update(dt) {
  if (state.paused || state.results || state.failed) return;
  applyThrust(dt);
  applyHazards(dt);
  if (state.scanTimer > 0) {
    state.scanTimer -= dt;
    state.scanRadius += 260 * dt;
    if (state.scanTimer <= 0) state.scanRadius = 0;
  }
  if (state.miningTimer > 0) {
    state.miningTimer -= dt;
    if (state.miningTimer <= 0) state.miningTarget = null;
  }
  if (state.bannerTimer > 0) {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) state.banner = null;
  }
  if (state.fuel <= 0) failRun('OUT OF FUEL — SSV STARFALL ADRIFT', 'Fuel hit zero. The survey ends here; refit and fly a leaner route.');
  if (state.hull <= 0) failRun('HULL BREACH — SSV STARFALL LOST', 'Hull hit zero in the hazard zone. The survey ends here; refit and steer clear.');
}

// ---------------------------------------------------------------- input

window.addEventListener('keydown', function (e) {
  state.keys[e.code] = true;
  if (e.code === 'KeyE') surveyNearestBody();
  if (e.code === 'KeyF') dockAtStation();
  if (e.code === 'KeyM') mineAsteroid();
  if (e.code === 'Escape') state.paused = !state.paused;
  if (e.code === 'KeyR' && state.failed) {
    state = newGameState(state.sectorNum);
  }
  if (e.code === 'KeyN' && state.results) {
    const next = state.sectorNum >= 6 ? 1 : state.sectorNum + 1;
    state = newGameState(next);
    state.sectorsDone = state.sectorNum - 1;
    if (next === 1) state.sectorsDone = 6;
  }
  if (e.code >= 'Digit1' && e.code <= 'Digit6') {
    const n = parseInt(e.code.slice(5), 10);
    state = newGameState(n);
    state.sol = n;
  }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) >= 0) e.preventDefault();
});

window.addEventListener('keyup', function (e) {
  state.keys[e.code] = false;
});

canvas.addEventListener('click', function (e) {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * VIEW_W;
  const y = ((e.clientY - rect.top) / rect.height) * VIEW_H;
  if (x > FIELD_W || y < FIELD_Y) return;
  const sector = sectorByNumber(state.sectorNum);
  if (sector.belt) {
    // Is the click on the belt ring? Measure the click against the belt
    // ellipse (normalised radius near 1), not against its centre: the ring
    // sits up to 215 px from the centre, so a centre-distance test would
    // reject every real rock click and survey the planet instead.
    const ex = (x - sector.belt.cx) / sector.belt.rx;
    const ey = (y - sector.belt.cy) / sector.belt.ry;
    const ring = Math.sqrt(ex * ex + ey * ey);
    if (Math.abs(ring - 1) < 0.22) {
      state.ship.x = x;
      state.ship.y = y;
      mineAsteroid();
      return;
    }
  }
  state.ship.x = x;
  state.ship.y = y;
  surveyNearestBody();
});

// ---------------------------------------------------------------- shot staging

function stageShot(n) {
  if (n === 1) {
    // Sector chart mid-survey: ship in the belt, planet + station + anomalies.
    state = newGameState(3);
    state.ship.x = 330;
    state.ship.y = 290;
    state.ship.angle = -0.5;
    state.fuel = 78;
    state.hull = 96;
    state.ore = 12;
    state.data = 145;
    state.ice = 4;
    state.relics = 1;
    state.sol = 3;
    state.objectives[0].done = true;
    state.objectives[1].done = true;
    state.charted = 1;
    state.log = [
      'Surveyed KESTREL PRIME (desert world): dune seas, iron storms, glass canyons — +60 data',
      'Docked at WAYPOINT HALCYON: refuelled to 100, hull patched +20',
      'Scanned anomaly WHISPER SIGNAL (signal): a voice counting down — +80 data, +1 relic',
    ];
    state.nextTarget = { x: 320, y: 340, label: 'MINE THE BELT' };
    state.banner = 'SURVEYED KESTREL PRIME — +60 DATA';
    state.bannerColor = '#7dffc9';
  } else if (n === 2) {
    // Asteroid belt mining: ship deep in the rocks, drill beam live.
    state = newGameState(3);
    state.ship.x = 300;
    state.ship.y = 330;
    state.ship.angle = 0.3;
    state.fuel = 64;
    state.hull = 92;
    state.ore = 38;
    state.data = 145;
    state.ice = 4;
    state.relics = 1;
    state.sol = 3;
    state.objectives[0].done = true;
    state.objectives[1].done = true;
    state.objectives[2].done = true;
    state.charted = 1;
    state.log = [
      'Surveyed KESTREL PRIME (desert world): dune seas, iron storms, glass canyons — +60 data',
      'Mined asteroid K-114: nickel-iron, +6 ore — belt total 38',
      'Mined asteroid K-207: nickel-iron, +6 ore — belt total 32',
    ];
    state.miningTarget = { x: 352, y: 306 };
    state.nextTarget = { x: 830, y: 115, label: 'SCAN WHISPER SIGNAL' };
    state.banner = 'MINING — ORE +24 · BELT TOTAL 38';
    state.bannerColor = '#ff9d5c';
  } else if (n === 3) {
    // Anomaly discovery: ship beside the Whisper Signal, scan ring out.
    state = newGameState(3);
    state.ship.x = 760;
    state.ship.y = 150;
    state.ship.angle = 0.5;
    state.fuel = 55;
    state.hull = 88;
    state.ore = 38;
    state.data = 225;
    state.ice = 4;
    state.relics = 2;
    state.sol = 3;
    state.objectives[0].done = true;
    state.objectives[1].done = true;
    state.objectives[2].done = true;
    state.objectives[3].done = true;
    state.charted = 1;
    state.log = [
      'Surveyed KESTREL PRIME (desert world): dune seas, iron storms, glass canyons — +60 data',
      'Mined asteroid K-114: nickel-iron, +6 ore — belt total 38',
      'Scanned anomaly WHISPER SIGNAL (signal): a voice counting down — +80 data, +1 relic',
      'Anomaly decoded: the signal repeats a star chart of sector 4 — +2 relics',
    ];
    state.scanRadius = 90;
    state.nextTarget = { x: 130, y: 400, label: 'CHART ECHO MONOLITH' };
    state.banner = 'ANOMALY FOUND: WHISPER SIGNAL — +80 DATA';
    state.bannerColor = '#ff7ad9';
  } else if (n === 4) {
    // Sector complete: results screen over the chart, campaign 3/6.
    state = newGameState(3);
    state.ship.x = 620;
    state.ship.y = 220;
    state.ship.angle = -1.2;
    state.fuel = 41;
    state.hull = 88;
    state.ore = 44;
    state.data = 305;
    state.ice = 8;
    state.relics = 2;
    state.sol = 3;
    state.sectorsDone = 3;
    state.charted = 2;
    state.objectives.forEach(function (o) { o.done = true; });
    state.log = [
      'Surveyed KESTREL PRIME (desert world): dune seas, iron storms, glass canyons — +60 data',
      'Scanned anomaly WHISPER SIGNAL (signal): a voice counting down — +80 data, +1 relic',
      'Scanned anomaly ECHO MONOLITH (ruin): a door that hums — +70 data, +1 relic',
      'Sector 3 fully charted — GOLD SURVEYOR medal.',
    ];
    state.results = true;
    state.nextTarget = null;
  }
}

// ---------------------------------------------------------------- main loop

let lastTime = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  if (!shotMode) update(dt);
  drawFrame(ctx, state, now / 1000);
  if (!shotMode) requestAnimationFrame(frame);
}

if (shotMode) {
  stageShot(parseInt(shotParam, 10) || 1);
  drawFrame(ctx, state, 1.2);
} else {
  addLog('SSV STARFALL deployed into sector KESTREL BELT. Chart the sector.');
  refreshNextTarget();
  requestAnimationFrame(frame);
}
