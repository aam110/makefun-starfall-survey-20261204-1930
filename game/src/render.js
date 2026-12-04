// render.js — all drawing for STARFALL SURVEY: the dense sector chart,
// the top resource bar, the full side-panel HUD (objectives, cargo,
// gadgets, minimap, survey log), in-scene annotations and the results
// screen. Canvas 2D, procedural art only.

const VIEW_W = 1280;
const VIEW_H = 480;
const TOP_H = 46;
const FIELD_X = 0;
const FIELD_W = 906;
const FIELD_Y = TOP_H;
const FIELD_H = VIEW_H - TOP_H;
const PANEL_X = 908;
const PANEL_W = VIEW_W - PANEL_X;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const test = line === '' ? words[i] : line + ' ' + words[i];
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function panelHeader(ctx, x, y, text, color) {
  ctx.fillStyle = color;
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.45;
  ctx.fillRect(x, y + 3, PANEL_W - 16, 1);
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- nebula + stars

function drawNebula(ctx, sector) {
  const rng = makeRng('nebula-sector-' + sector.num);
  const colors = sector.nebula;
  for (let i = 0; i < 26; i++) {
    const x = rngRange(rng, FIELD_X - 60, FIELD_W + 60);
    const y = rngRange(rng, FIELD_Y - 40, VIEW_H + 40);
    const r = rngRange(rng, 55, 175);
    const c = rngPick(rng, colors);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c);
    g.addColorStop(1, 'rgba(5,6,15,0)');
    ctx.globalAlpha = rngRange(rng, 0.35, 0.75);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
}

function drawStarfield(ctx, sector) {
  const rng = makeRng('stars-sector-' + sector.num);
  for (let i = 0; i < 260; i++) {
    const x = rngRange(rng, FIELD_X + 2, FIELD_W - 2);
    const y = rngRange(rng, FIELD_Y + 2, VIEW_H - 2);
    const s = rng();
    const size = s < 0.75 ? 1 : s < 0.94 ? 2 : 3;
    const tint = rngPick(rng, ['#ffffff', '#ffe9a8', '#a8d8ff', '#ffc9c9', '#d8ffd8']);
    ctx.globalAlpha = rngRange(rng, 0.35, 1);
    ctx.fillStyle = tint;
    ctx.fillRect(x, y, size, size);
  }
  ctx.globalAlpha = 1;
  // faint chart grid
  ctx.strokeStyle = 'rgba(120,160,220,0.10)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 46; x < FIELD_W; x += 46) {
    ctx.moveTo(x, FIELD_Y);
    ctx.lineTo(x, VIEW_H);
  }
  for (let y = FIELD_Y + 44; y < VIEW_H; y += 44) {
    ctx.moveTo(FIELD_X, y);
    ctx.lineTo(FIELD_W, y);
  }
  ctx.stroke();
}

// ---------------------------------------------------------------- bodies

function drawOrbitRings(ctx, sector) {
  ctx.strokeStyle = 'rgba(150,190,255,0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(120, 96, 150, 110, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(620, 300, 190, 150, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(320, 340, 240, 92, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawStar(ctx, sector) {
  const x = 120;
  const y = 96;
  const g = ctx.createRadialGradient(x, y, 0, x, y, 64);
  g.addColorStop(0, sector.starColor);
  g.addColorStop(0.35, 'rgba(255,220,150,0.45)');
  g.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 64, y - 64, 128, 128);
  ctx.fillStyle = '#fff8e0';
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(sector.star, x, y + 28);
}

function drawPlanet(ctx, planet, x, y, r, time) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.35);
  g.addColorStop(0, planet.color);
  g.addColorStop(0.55, planet.color2);
  g.addColorStop(1, 'rgba(5,6,15,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.35, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  body.addColorStop(0, planet.color);
  body.addColorStop(1, planet.color2);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // surface bands
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(x, y + i * r * 0.42, r * 1.05, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.3, y - r * 0.45, r * 0.45, r * 0.2, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (planet.name === 'SABLE') {
    ctx.strokeStyle = 'rgba(220,190,255,0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.55, r * 0.42, -0.25, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(planet.name, x, y + r + 16);
  ctx.fillStyle = '#c9d8f0';
  ctx.font = '10px monospace';
  ctx.fillText(planet.cls + ' · survey ' + planet.value + ' data', x, y + r + 30);
}

function drawMoon(ctx, moon) {
  ctx.fillStyle = moon.color;
  ctx.beginPath();
  ctx.arc(moon.x, moon.y, moon.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.arc(moon.x - 4, moon.y - 3, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(moon.x + 5, moon.y + 4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8eefc';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(moon.name, moon.x, moon.y + moon.r + 13);
}

function drawStation(ctx, station, time) {
  const x = station.x;
  const y = station.y;
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#2a2f45';
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8fa3c8';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26);
    ctx.lineTo(x + Math.cos(a) * 44, y + Math.sin(a) * 44);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.fill();
  const blink = 0.5 + 0.5 * Math.sin(time * 3);
  ctx.fillStyle = 'rgba(255,80,80,' + (0.4 + 0.6 * blink) + ')';
  ctx.beginPath();
  ctx.arc(x + 44, y - 18, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(station.name, x, y + 60);
  ctx.fillStyle = '#c9d8f0';
  ctx.font = '10px monospace';
  ctx.fillText('DOCK: F refuel + repair', x, y + 74);
}

function drawBelt(ctx, belt, time) {
  const rocks = beltRockPositions(belt);
  ctx.strokeStyle = 'rgba(255,157,92,0.30)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.ellipse(belt.cx, belt.cy, belt.rx, belt.ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < rocks.length; i++) {
    const rock = rocks[i];
    ctx.fillStyle = rock.shade;
    ctx.beginPath();
    ctx.arc(rock.x, rock.y, rock.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffb37a';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KESTREL BELT — 70 rocks · mine ORE +6 each', belt.cx, belt.cy + belt.ry + 18);
}

function drawHazard(ctx, hazard, time) {
  const pulse = 1 + 0.06 * Math.sin(time * 2);
  const g = ctx.createRadialGradient(hazard.x, hazard.y, 0, hazard.x, hazard.y, hazard.r * pulse);
  g.addColorStop(0, hazard.color + '55');
  g.addColorStop(0.7, hazard.color + '22');
  g.addColorStop(1, hazard.color + '00');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(hazard.x, hazard.y, hazard.r * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = hazard.color;
  ctx.globalAlpha = 0.7;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(hazard.x, hazard.y, hazard.r * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(hazard.name + ' — HULL RISK', hazard.x, hazard.y - hazard.r - 6);
}

function drawAnomaly(ctx, anomaly, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + anomaly.x);
  const r = 12 + 6 * pulse;
  ctx.strokeStyle = anomaly.color;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.35 + 0.45 * pulse;
  ctx.beginPath();
  ctx.arc(anomaly.x, anomaly.y, r + 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = anomaly.color;
  ctx.beginPath();
  ctx.moveTo(anomaly.x, anomaly.y - 10);
  ctx.lineTo(anomaly.x + 8, anomaly.y);
  ctx.lineTo(anomaly.x, anomaly.y + 10);
  ctx.lineTo(anomaly.x - 8, anomaly.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(anomaly.x, anomaly.y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(anomaly.name, anomaly.x, anomaly.y + 26);
  ctx.fillStyle = anomaly.color;
  ctx.font = '10px monospace';
  ctx.fillText(anomaly.kind.toUpperCase() + ' · +' + anomaly.value + ' data', anomaly.x, anomaly.y + 38);
}

// ---------------------------------------------------------------- ship

function drawShip(ctx, ship, time, thrusting) {
  const x = ship.x;
  const y = ship.y;
  const a = ship.angle;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  if (thrusting) {
    const fl = 10 + 6 * Math.sin(time * 30);
    const fg = ctx.createLinearGradient(-12, 0, -12 - fl, 0);
    fg.addColorStop(0, 'rgba(255,200,80,0.9)');
    fg.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-12, -4);
    ctx.lineTo(-12 - fl, 0);
    ctx.lineTo(-12, 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8eefc';
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-10, -9);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-10, 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2fb3c9';
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.lineTo(-2, -4);
  ctx.lineTo(-2, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(-12, -11, 5, 4);
  ctx.fillRect(-12, 7, 5, 4);
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(SHIP_NAME, x, y + 26);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '9px monospace';
  ctx.fillText(SHIP_CLASS, x, y + 37);
}

function drawScanRing(ctx, ship, radius, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(ship.x, ship.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.arc(ship.x, ship.y, radius * 0.7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawMiningBeam(ctx, ship, target) {
  ctx.strokeStyle = '#ff9d5c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(ship.x, ship.y);
  ctx.lineTo(target.x, target.y);
  ctx.stroke();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(target.x, target.y, 5, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------- annotations

function drawCallout(ctx, text, bx, by, tx, ty, color) {
  ctx.font = 'bold 10px monospace';
  const w = ctx.measureText(text).width + 16;
  const h = 20;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(bx + w / 2, by + h);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  ctx.fillStyle = 'rgba(5,8,20,0.88)';
  roundRect(ctx, bx, by, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(text, bx + 8, by + 14);
}

function drawCallouts(ctx, sector, state) {
  const p = planetOf(sector);
  const anoms = anomaliesOf(sector);
  const list = [];
  if (sector.belt) {
    list.push({ text: 'KESTREL BELT — MINE ORE +6', bx: 30, by: 84, tx: sector.belt.cx - 120, ty: sector.belt.cy - 30, color: '#ff9d5c' });
    list.push({ text: 'WAYPOINT HALCYON — DOCK: REFUEL', bx: 30, by: 116, tx: sector.station.x, ty: sector.station.y - 28, color: '#ffd23f' });
    list.push({ text: anoms[0].name + ' — ANOMALY +' + anoms[0].value, bx: 640, by: 84, tx: anoms[0].x, ty: anoms[0].y - 30, color: anoms[0].color });
    list.push({ text: p.name + ' — SURVEY ' + p.value + ' DATA', bx: 640, by: 420, tx: sector.planetX, ty: sector.planetY + sector.planetR + 8, color: p.color });
  } else {
    list.push({ text: p.name + ' — SURVEY ' + p.value + ' DATA', bx: 30, by: 84, tx: sector.planetX, ty: sector.planetY - sector.planetR - 8, color: p.color });
    list.push({ text: anoms[0].name + ' — ANOMALY +' + anoms[0].value, bx: 640, by: 84, tx: anoms[0].x, ty: anoms[0].y - 30, color: anoms[0].color });
    list.push({ text: sector.hazard.name + ' — HULL RISK', bx: 30, by: 420, tx: sector.hazard.x, ty: sector.hazard.y + sector.hazard.r + 4, color: sector.hazard.color });
  }
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    drawCallout(ctx, c.text, c.bx, c.by, c.tx, c.ty, c.color);
  }
}

function drawRouteLine(ctx, state) {
  const target = state.nextTarget;
  if (!target) return;
  ctx.strokeStyle = 'rgba(255,210,63,0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(state.ship.x, state.ship.y);
  ctx.lineTo(target.x, target.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('NEXT: ' + target.label, 14, FIELD_Y + 18);
}

function drawBanner(ctx, text, color) {
  ctx.font = 'bold 14px monospace';
  const w = ctx.measureText(text).width + 28;
  const x = (FIELD_W - w) / 2;
  const y = FIELD_Y + 8;
  ctx.fillStyle = 'rgba(5,8,20,0.92)';
  roundRect(ctx, x, y, w, 28, 6);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(text, FIELD_W / 2, y + 19);
}

// ---------------------------------------------------------------- top bar + side panel

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#0a0e1e';
  ctx.fillRect(0, 0, VIEW_W, TOP_H);
  ctx.fillStyle = '#1a2340';
  ctx.fillRect(0, TOP_H - 2, VIEW_W, 2);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(GAME_TITLE, 12, 24);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '10px monospace';
  ctx.fillText(GAME_SCOPE, 12, 39);
  const sector = sectorByNumber(state.sectorNum);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SECTOR ' + sector.num + '/6 — ' + sector.name, 560, 20);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '10px monospace';
  ctx.fillText('chart the sector · 5 objectives · ' + SYSTEM_COUNT + ' systems', 560, 36);
  // resources, right side
  let x = 800;
  const bar = function (label, value, color, max) {
    ctx.fillStyle = '#8fa3c8';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(label, x, 16);
    ctx.fillStyle = '#1a2340';
    ctx.fillRect(x, 20, 74, 9);
    ctx.fillStyle = color;
    ctx.fillRect(x, 20, Math.max(0, Math.min(74, (74 * value) / max)), 9);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(String(Math.round(value)), x + 80, 29);
    x += 128;
  };
  bar('FUEL', state.fuel, '#ffd23f', 100);
  bar('HULL', state.hull, '#7dff9a', 100);
  ctx.fillStyle = '#ff9d5c';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('ORE', x, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(String(state.ore), x, 29);
  x += 58;
  ctx.fillStyle = '#6fd3ff';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('DATA', x, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(String(state.data), x, 29);
  x += 62;
  ctx.fillStyle = '#8fa3c8';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('SOL', x, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(String(state.sol), x, 29);
}

function drawSidePanel(ctx, state) {
  ctx.fillStyle = '#0a0e1e';
  ctx.fillRect(PANEL_X, TOP_H, PANEL_W, VIEW_H - TOP_H);
  ctx.fillStyle = '#1a2340';
  ctx.fillRect(PANEL_X, TOP_H, 2, VIEW_H - TOP_H);
  const x = PANEL_X + 10;
  let y = TOP_H + 12;
  // objectives
  panelHeader(ctx, x, y, 'OBJECTIVES — ' + state.objectives.filter(function (o) { return o.done; }).length + '/5', '#ffd23f');
  y += 18;
  ctx.font = '11px monospace';
  for (let i = 0; i < state.objectives.length; i++) {
    const o = state.objectives[i];
    ctx.fillStyle = o.done ? '#7dff9a' : '#e8eefc';
    ctx.textAlign = 'left';
    ctx.fillText((o.done ? '[x] ' : '[ ] ') + o.label, x, y);
    y += 13;
  }
  y += 6;
  // cargo
  panelHeader(ctx, x, y, 'CARGO', '#ff9d5c');
  y += 18;
  ctx.font = '11px monospace';
  const cargo = [
    ['IRON ORE', state.ore],
    ['SURVEY DATA', state.data],
    ['ICE SAMPLES', state.ice],
    ['ANOMALY RELICS', state.relics],
  ];
  for (let i = 0; i < cargo.length; i++) {
    ctx.fillStyle = '#8fa3c8';
    ctx.textAlign = 'left';
    ctx.fillText(cargo[i][0], x, y);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.fillText('x' + cargo[i][1], PANEL_X + PANEL_W - 10, y);
    y += 12;
  }
  y += 6;
  // gadgets
  panelHeader(ctx, x, y, 'GADGETS', '#6fd3ff');
  y += 18;
  ctx.font = '11px monospace';
  for (let i = 0; i < GADGETS.length; i++) {
    const g = GADGETS[i];
    ctx.fillStyle = '#e8eefc';
    ctx.textAlign = 'left';
    ctx.fillText(g.name, x, y);
    ctx.fillStyle = '#6fd3ff';
    ctx.textAlign = 'right';
    ctx.fillText('x' + g.count, PANEL_X + PANEL_W - 10, y);
    y += 12;
  }
  y += 6;
  // minimap
  panelHeader(ctx, x, y, 'MINIMAP — SECTOR ' + state.sectorNum + '/6', '#c9a7ff');
  const mapCx = PANEL_X + 66;
  const mapCy = y + 46;
  const mapR = 36;
  ctx.fillStyle = '#05060f';
  ctx.beginPath();
  ctx.arc(mapCx, mapCy, mapR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a4a70';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(mapCx, mapCy, mapR, 0, Math.PI * 2);
  ctx.stroke();
  drawMinimapDots(ctx, state, mapCx, mapCy, mapR);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '10px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('SECTOR ' + state.sectorNum + '/6', PANEL_X + 130, mapCy - 34);
  ctx.fillText('planets, sites,', PANEL_X + 130, mapCy - 18);
  ctx.fillText('anomalies +', PANEL_X + 130, mapCy - 4);
  ctx.fillText('ship tracked', PANEL_X + 130, mapCy + 10);
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('NEXT: ' + (state.nextTarget ? state.nextTarget.label : '—'), PANEL_X + 130, mapCy + 24);
  y = mapCy + mapR + 8;
  // survey log
  panelHeader(ctx, x, y, 'SURVEY LOG', '#7dffc9');
  y += 18;
  ctx.font = '10px monospace';
  const log = state.log.slice(-3);
  for (let i = 0; i < log.length; i++) {
    const entry = log[i];
    ctx.fillStyle = '#7dffc9';
    ctx.textAlign = 'left';
    ctx.fillText('S' + (state.log.length - log.length + i + 1), x, y);
    ctx.fillStyle = '#d8e2f8';
    const lines = wrapText(ctx, entry, PANEL_W - 44);
    for (let j = 0; j < lines.length && j < 2; j++) {
      ctx.fillText(lines[j], x + 22, y + j * 11);
    }
    y += 11 * Math.min(2, lines.length) + 3;
  }
  y += 2;
  // controls footer
  ctx.fillStyle = '#1a2340';
  ctx.fillRect(PANEL_X + 8, VIEW_H - 14, PANEL_W - 16, 1);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '10px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('WASD thrust · SHIFT boost · E scan · F dock · 1-6 sector', x, VIEW_H - 3);
}

function drawMinimapDots(ctx, state, cx, cy, r) {
  const sector = sectorByNumber(state.sectorNum);
  const p = planetOf(sector);
  const sx = function (x) { return cx + ((x - FIELD_W / 2) / FIELD_W) * r * 2; };
  const sy = function (y) { return cy + ((y - (FIELD_Y + FIELD_H / 2)) / FIELD_H) * r * 2; };
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(sx(sector.planetX), sy(sector.planetY), 5, 0, Math.PI * 2);
  ctx.fill();
  if (sector.station) {
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(sx(sector.station.x) - 3, sy(sector.station.y) - 3, 6, 6);
  }
  const anoms = anomaliesOf(sector);
  for (let i = 0; i < anoms.length; i++) {
    ctx.fillStyle = anoms[i].color;
    ctx.beginPath();
    ctx.arc(sx(anoms[i].x), sy(anoms[i].y), 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(sx(state.ship.x), sy(state.ship.y) - 5);
  ctx.lineTo(sx(state.ship.x) + 4, sy(state.ship.y) + 4);
  ctx.lineTo(sx(state.ship.x) - 4, sy(state.ship.y) + 4);
  ctx.closePath();
  ctx.fill();
}

// ---------------------------------------------------------------- results screen

function drawResultsScreen(ctx, state) {
  ctx.fillStyle = 'rgba(3,5,12,0.72)';
  ctx.fillRect(FIELD_X, FIELD_Y, FIELD_W, FIELD_H);
  const w = 560;
  const h = 330;
  const x = (FIELD_W - w) / 2;
  const y = FIELD_Y + (FIELD_H - h) / 2;
  ctx.fillStyle = '#0a0e1e';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SECTOR ' + state.sectorNum + ' COMPLETE', FIELD_W / 2, y + 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(sectorByNumber(state.sectorNum).name + ' fully charted', FIELD_W / 2, y + 66);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('★★★', FIELD_W / 2, y + 100);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '11px monospace';
  ctx.fillText('GOLD SURVEYOR — all 5 objectives complete', FIELD_W / 2, y + 120);
  const rows = [
    ['SURVEY DATA BANKED', '+' + state.data + ' data'],
    ['ORE MINED', state.ore + ' ore'],
    ['ANOMALIES CHARTED', state.charted + ' / 2'],
    ['FUEL LEFT', Math.round(state.fuel) + ' · HULL ' + Math.round(state.hull)],
  ];
  ctx.font = '12px monospace';
  let ry = y + 152;
  for (let i = 0; i < rows.length; i++) {
    ctx.fillStyle = '#8fa3c8';
    ctx.textAlign = 'left';
    ctx.fillText(rows[i][0], x + 40, ry);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.fillText(rows[i][1], x + w - 40, ry);
    ry += 22;
  }
  ctx.fillStyle = '#1a2340';
  ctx.fillRect(x + 40, ry + 2, w - 80, 1);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('CAMPAIGN — SECTORS CHARTED ' + state.sectorsDone + '/6', FIELD_W / 2, ry + 24);
  for (let i = 0; i < 6; i++) {
    const cx = FIELD_W / 2 - 130 + i * 52;
    const cy = ry + 46;
    ctx.fillStyle = i < state.sectorsDone ? '#7dff9a' : '#1a2340';
    roundRect(ctx, cx - 22, cy - 13, 44, 26, 5);
    ctx.fill();
    ctx.fillStyle = i < state.sectorsDone ? '#0a0e1e' : '#8fa3c8';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('S' + (i + 1), cx, cy + 4);
  }
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('NEXT: SECTOR ' + (state.sectorNum + 1) + ' — ' + sectorByNumber(state.sectorNum + 1).name + '  [press N]', FIELD_W / 2, y + h - 18);
}

// ---------------------------------------------------------------- main frame

function drawFrame(ctx, state, time) {
  ctx.fillStyle = '#05060f';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const sector = sectorByNumber(state.sectorNum);
  drawNebula(ctx, sector);
  drawStarfield(ctx, sector);
  drawOrbitRings(ctx, sector);
  drawStar(ctx, sector);
  drawHazard(ctx, sector.hazard, time);
  const p = planetOf(sector);
  drawPlanet(ctx, p, sector.planetX, sector.planetY, sector.planetR, time);
  drawMoon(ctx, sector.moon);
  if (sector.station) drawStation(ctx, sector.station, time);
  if (sector.belt) drawBelt(ctx, sector.belt, time);
  const anoms = anomaliesOf(sector);
  for (let i = 0; i < anoms.length; i++) drawAnomaly(ctx, anoms[i], time);
  drawRouteLine(ctx, state);
  if (state.scanRadius > 0) drawScanRing(ctx, state.ship, state.scanRadius, '#6fd3ff');
  if (state.miningTarget) drawMiningBeam(ctx, state.ship, state.miningTarget);
  drawShip(ctx, state.ship, time, state.thrusting);
  drawCallouts(ctx, sector, state);
  if (state.banner) drawBanner(ctx, state.banner, state.bannerColor || '#ffd23f');
  drawTopBar(ctx, state);
  drawSidePanel(ctx, state);
  if (state.results) drawResultsScreen(ctx, state);
  if (state.failed) {
    ctx.fillStyle = 'rgba(3,5,12,0.78)';
    ctx.fillRect(FIELD_X, FIELD_Y, FIELD_W, FIELD_H);
    ctx.fillStyle = '#ff5a5a';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(state.failTitle, FIELD_W / 2, 230);
    ctx.fillStyle = '#ffffff';
    ctx.font = '13px monospace';
    ctx.fillText(state.failText, FIELD_W / 2, 258);
    ctx.fillStyle = '#8fa3c8';
    ctx.font = '11px monospace';
    ctx.fillText('press R to refit and try again', FIELD_W / 2, 282);
  }
  if (state.paused && !state.results && !state.failed) {
    ctx.fillStyle = 'rgba(3,5,12,0.6)';
    ctx.fillRect(FIELD_X, FIELD_Y, FIELD_W, FIELD_H);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED — SSV STARFALL holding position', FIELD_W / 2, 240);
  }
}
