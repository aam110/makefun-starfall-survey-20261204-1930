// data.js — the campaign data for STARFALL SURVEY: 6 named sectors,
// 6 named planets, 9 named anomalies, 1 station, 1 asteroid belt,
// 4 resources and 3 gadgets. 30 countable systems in total.

const SHIP_NAME = 'SSV STARFALL';
const SHIP_CLASS = 'KESTREL-CLASS SURVEY VESSEL';
const GAME_TITLE = 'STARFALL SURVEY';
const GAME_SCOPE = '6 sectors · 6 planets · 9 anomalies · 30 systems';

const RESOURCES = [
  { key: 'fuel', label: 'FUEL', color: '#ffd23f' },
  { key: 'hull', label: 'HULL', color: '#7dff9a' },
  { key: 'ore', label: 'ORE', color: '#ff9d5c' },
  { key: 'data', label: 'DATA', color: '#6fd3ff' },
];

const GADGETS = [
  { name: 'DEEP SCANNER', count: 3, note: 'E to scan a body' },
  { name: 'ORE DRILL', count: 2, note: 'mine the belt rocks' },
  { name: 'SURVEY BEACON', count: 2, note: 'marks a charted site' },
];

const CARGO_KINDS = [
  { name: 'IRON ORE', key: 'ore' },
  { name: 'SURVEY DATA', key: 'data' },
  { name: 'ICE SAMPLES', key: 'ice' },
  { name: 'ANOMALY RELICS', key: 'relics' },
];

const ANOMALIES = [
  { name: 'WHISPER SIGNAL', kind: 'signal', color: '#ff7ad9', value: 80 },
  { name: 'ECHO MONOLITH', kind: 'ruin', color: '#c9a7ff', value: 70 },
  { name: 'VOID BLOOM', kind: 'flora', color: '#7dffc9', value: 65 },
  { name: 'DERELICT ARK', kind: 'wreck', color: '#ffb347', value: 90 },
  { name: 'GHOST COMET', kind: 'comet', color: '#9be7ff', value: 55 },
  { name: 'ANCIENT BEACON', kind: 'ruin', color: '#ffe066', value: 75 },
  { name: 'SINGING RING', kind: 'signal', color: '#ff9db1', value: 60 },
  { name: 'FROZEN LIGHT', kind: 'flora', color: '#bfe9ff', value: 50 },
  { name: 'THE HOLLOW STAR', kind: 'void', color: '#e08cff', value: 100 },
];

const PLANETS = [
  { name: 'VELMORA', cls: 'ocean world', color: '#2fb3c9', color2: '#0d6f8f', value: 60, traits: ['methane seas', 'coral reefs', 'tidal storms'] },
  { name: 'THALEEN', cls: 'ice world', color: '#a8d8ff', color2: '#5f9fd6', value: 60, traits: ['methane snow', 'frozen sea', 'magnetic storm'] },
  { name: 'KESTREL PRIME', cls: 'desert world', color: '#ff9d45', color2: '#c96a1e', value: 60, traits: ['dune seas', 'iron storms', 'glass canyons'] },
  { name: 'ORRUK', cls: 'volcanic world', color: '#ff5a3c', color2: '#8f1d0d', value: 70, traits: ['lava rivers', 'ash plains', 'sulfur vents'] },
  { name: 'MIRELLE', cls: 'jungle world', color: '#5fd68a', color2: '#1f7a44', value: 65, traits: ['spore forests', 'floating isles', 'acid rain'] },
  { name: 'SABLE', cls: 'gas giant', color: '#b78cff', color2: '#5a3a9e', value: 80, traits: ['storm bands', 'ring shepherds', 'helium rain'] },
];

// Playfield is x 0..906, y 46..480. Positions are fixed per sector so the
// staged screenshots are stable. Each sector shows its planet, a moon,
// two anomalies, a hazard cloud, and sector 3 adds the station + belt.
const SECTORS = [
  {
    num: 1, name: 'VELMORA DRIFT', star: 'VELMORA STAR', starColor: '#ffe9a8',
    nebula: ['#123a5c', '#0f2a4a', '#1a4a5e', '#0e3a3a'],
    planet: 0, planetX: 600, planetY: 300, planetR: 44,
    moon: { name: 'VELMORA MINOR', color: '#cfe6ef', x: 700, y: 205, r: 13 },
    anomalies: [0, 7], anomalyPos: [[830, 120], [150, 400]],
    hazard: { name: 'TIDAL SURGE', x: 420, y: 120, r: 62, color: '#2fb3c9' },
    callouts: ['VELMORA — SURVEY 60 DATA', 'TIDAL SURGE — HULL RISK', 'FROZEN LIGHT — ANOMALY'],
  },
  {
    num: 2, name: 'ASHAN REACH', star: 'ASHAN STAR', starColor: '#cfe6ff',
    nebula: ['#16244d', '#1d2a5e', '#10203f', '#243a6e'],
    planet: 1, planetX: 610, planetY: 290, planetR: 42,
    moon: { name: 'THALEEN MINOR', color: '#dfeefc', x: 705, y: 195, r: 12 },
    anomalies: [4, 1], anomalyPos: [[820, 115], [140, 395]],
    hazard: { name: 'MAGNETIC STORM', x: 430, y: 110, r: 58, color: '#a8d8ff' },
    callouts: ['THALEEN — SURVEY 60 DATA', 'GHOST COMET — TRACK IT', 'MAGNETIC STORM — HULL RISK'],
  },
  {
    num: 3, name: 'KESTREL BELT', star: 'KESTREL STAR', starColor: '#ffd9a0',
    nebula: ['#3d1a3a', '#5c2a1e', '#2a1a4d', '#4d1a2a'],
    planet: 2, planetX: 620, planetY: 300, planetR: 46,
    moon: { name: 'KESTREL MINOR', color: '#e8d9b0', x: 715, y: 205, r: 14 },
    anomalies: [0, 1], anomalyPos: [[830, 115], [130, 400]],
    hazard: { name: 'IRON STORM', x: 470, y: 100, r: 60, color: '#ff9d45' },
    station: { name: 'WAYPOINT HALCYON', x: 245, y: 140 },
    belt: { cx: 320, cy: 340, rx: 215, ry: 68, count: 70 },
    callouts: ['KESTREL BELT — MINE ORE +6', 'WAYPOINT HALCYON — DOCK: REFUEL', 'WHISPER SIGNAL — ANOMALY +80', 'KESTREL PRIME — SURVEY 60 DATA'],
  },
  {
    num: 4, name: 'THORN NEBULA', star: 'THORN STAR', starColor: '#ffc9c9',
    nebula: ['#4d0f1e', '#3a0f2a', '#5c1a1a', '#2a0f3a'],
    planet: 3, planetX: 600, planetY: 295, planetR: 48,
    moon: { name: 'ORRUK MINOR', color: '#e8b0a0', x: 700, y: 200, r: 13 },
    anomalies: [3, 8], anomalyPos: [[825, 118], [145, 398]],
    hazard: { name: 'ASH CLOUD', x: 425, y: 115, r: 64, color: '#ff5a3c' },
    callouts: ['ORRUK — SURVEY 70 DATA', 'DERELICT ARK — SALVAGE +90', 'ASH CLOUD — HULL RISK'],
  },
  {
    num: 5, name: 'EMERALD SHOALS', star: 'EMERALD STAR', starColor: '#d8ffd8',
    nebula: ['#0f3a2a', '#1a4d2a', '#0f2a3a', '#2a4d1a'],
    planet: 4, planetX: 605, planetY: 295, planetR: 44,
    moon: { name: 'MIRELLE MINOR', color: '#cfe8b0', x: 705, y: 200, r: 13 },
    anomalies: [2, 6], anomalyPos: [[828, 118], [148, 398]],
    hazard: { name: 'SPORE DRIFT', x: 430, y: 112, r: 60, color: '#5fd68a' },
    callouts: ['MIRELLE — SURVEY 65 DATA', 'VOID BLOOM — ANOMALY +65', 'SPORE DRIFT — HULL RISK'],
  },
  {
    num: 6, name: 'THE PALE GATE', star: 'PALE STAR', starColor: '#e8d8ff',
    nebula: ['#241a4d', '#3a1a4d', '#1a2a5e', '#4d1a3a'],
    planet: 5, planetX: 600, planetY: 290, planetR: 52,
    moon: { name: 'SABLE MINOR', color: '#d8c8ff', x: 715, y: 195, r: 14 },
    anomalies: [5, 8], anomalyPos: [[828, 115], [142, 398]],
    hazard: { name: 'VOID STATIC', x: 430, y: 110, r: 62, color: '#e08cff' },
    callouts: ['SABLE — SURVEY 80 DATA', 'THE HOLLOW STAR — ANOMALY +100', 'ANCIENT BEACON — ANOMALY +75'],
  },
];

function sectorByNumber(num) {
  return SECTORS[(num - 1) % SECTORS.length];
}

function planetOf(sector) {
  return PLANETS[sector.planet];
}

function anomaliesOf(sector) {
  return sector.anomalies.map(function (idx, i) {
    const a = ANOMALIES[idx];
    return { name: a.name, kind: a.kind, color: a.color, value: a.value, x: sector.anomalyPos[i][0], y: sector.anomalyPos[i][1] };
  });
}

// The 5 objectives every sector asks for. Counts are real: survey the
// planet, dock the station (sector 3) or chart the moon, mine ore in the
// belt (or harvest ice elsewhere), scan one anomaly, chart both anomalies.
function objectivesFor(sector) {
  const p = planetOf(sector);
  const list = [
    { id: 'survey-planet', label: 'Survey ' + p.name + ' (' + p.cls + ')', done: false },
  ];
  if (sector.station) {
    list.push({ id: 'dock-station', label: 'Dock at ' + sector.station.name, done: false });
  } else {
    list.push({ id: 'chart-moon', label: 'Chart moon ' + sector.moon.name, done: false });
  }
  if (sector.belt) {
    list.push({ id: 'mine-ore', label: 'Mine 20 ORE in the Kestrel Belt', done: false });
  } else {
    list.push({ id: 'mine-ore', label: 'Harvest 20 ORE from the drift rocks', done: false });
  }
  list.push({ id: 'scan-anomaly', label: 'Scan anomaly ' + ANOMALIES[sector.anomalies[0]].name, done: false });
  list.push({ id: 'chart-anomalies', label: 'Chart both anomalies in this sector', done: false });
  return list;
}

// The belt's rock positions, from a fixed seed: the renderer draws these
// rocks and the drill mines the nearest of them, so what you see is what
// you can mine. Deterministic — the same seed gives the same rocks.
function beltRockPositions(belt) {
  const rng = makeRng('belt-sector-3');
  const rocks = [];
  for (let i = 0; i < belt.count; i++) {
    const a = rng() * Math.PI * 2;
    const rr = 1 + (rng() - 0.5) * 0.12;
    rocks.push({
      x: belt.cx + Math.cos(a) * belt.rx * rr,
      y: belt.cy + Math.sin(a) * belt.ry * rr,
      size: rngRange(rng, 2, 6),
      shade: rngPick(rng, ['#9a8f80', '#b0a294', '#7d7468', '#c9b8a0']),
    });
  }
  return rocks;
}

// Countable systems, shown in the title and the HUD. 6 sectors + 6 planets
// + 9 anomalies + 1 station + 1 belt + 4 resources + 3 gadgets = 30.
const SYSTEM_COUNT = 6 + 6 + 9 + 1 + 1 + 4 + 3;
