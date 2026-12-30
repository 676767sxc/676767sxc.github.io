'use strict';
const GAME_W = 360, GAME_H = 640;
const gameCanvas = $('#gameCanvas');
const gctx = gameCanvas.getContext('2d');
gctx.imageSmoothingEnabled = false;
const bossImgs = {};
function getBossImg(id) {
if (!PHOTOS[id]) return null;
if (!bossImgs[id]) {
const rec = { img: new Image(), ready: false };
rec.img.onload = () => { rec.ready = true; };
rec.img.src = PHOTOS[id];
bossImgs[id] = rec;
}
return bossImgs[id];
}
const G = {
active: false, raf: 0, last: 0, elapsed: 0,
stageIdx: 0, stage: null, cfg: null, state: 'idle',
boss: { x: 180, y: 142, hp: 0, max: 1, flash: 0 },
player: { x: 180, y: 544, lives: 3, invuln: 0 },
pb: [], eb: [], parts: [], floaters: [], stars: [],
fireT: 0, enemyFireT: 1.3, special: null, specialCount: 0,
revivesLeft: 1, bossSpeedMult: 1, fireSpeedMult: 1,
maxLives: 3, damageMult: 1, pickups: [], pickupT: 3, minis: [], storyBuff: false,
finalQueue: [], finalHealDone: false, lineBanner: null, cutIdx: 0, clearT: 0,
joystick: { active: false, id: null, dx: 0, dy: 0, cx: 76, cy: 544, R: 46, baseR: 50 },
keys: new Set(), hintT: 4.2, shake: 0, shotN: 0
};
function initGameStars() {
G.stars = [];
const cols = ['#ffffff', '#5ef2ff', '#ffd84d', '#ff9ac1'];
for (let i = 0; i < 48; i++) {
G.stars.push({
x: Math.random() * GAME_W, y: Math.random() * GAME_H,
s: Math.random() < 0.2 ? 3 : (Math.random() < 0.5 ? 2 : 1),
sp: 16 + Math.random() * 52, col: cols[i % 4]
});
}
}
function resetJoy() {
const j = G.joystick;
j.active = false; j.id = null; j.dx = 0; j.dy = 0;
}
function gamePoint(e) {
const r = gameCanvas.getBoundingClientRect();
return { x: (e.clientX - r.left) * GAME_W / r.width, y: (e.clientY - r.top) * GAME_H / r.height };
}
function setJoy(e) {
const j = G.joystick, p = gamePoint(e);
let dx = p.x - j.cx, dy = p.y - j.cy;
const len = Math.hypot(dx, dy), max = j.R;
if (len > max) { dx *= max / len; dy *= max / len; }
j.dx = dx; j.dy = dy;
}
function setupGameInput() {
gameCanvas.addEventListener('pointerdown', e => {
if (!G.active || G.state !== 'playing') return;
const p = gamePoint(e);
if (p.x < GAME_W * 0.64 && p.y > GAME_H * 0.36) {
e.preventDefault();
const j = G.joystick;
j.active = true; j.id = e.pointerId; setJoy(e);
try { gameCanvas.setPointerCapture(e.pointerId); } catch (err) {}
}
}, { passive: false });
window.addEventListener('pointermove', e => {
const j = G.joystick;
if (j.active && e.pointerId === j.id) { e.preventDefault(); setJoy(e); }
}, { passive: false });
const end = e => { const j = G.joystick; if (j.active && e.pointerId === j.id) resetJoy(); };
window.addEventListener('pointerup', end);
window.addEventListener('pointercancel', end);
window.addEventListener('keydown', e => {
if ($('#screen-game').classList.contains('hidden')) return;
const k = e.key.toLowerCase();
if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
G.keys.add(k);
}, { passive: false });
window.addEventListener('keyup', e => G.keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => { G.keys.clear(); resetJoy(); });
}
function stopGame() {
G.active = false;
if (G.raf) { cancelAnimationFrame(G.raf); G.raf = 0; }
G.state = 'idle';
resetJoy(); G.keys.clear();
if ($('#finalCutscene')) $('#finalCutscene').classList.add('hidden');
}
function startStage(stageNo) {
const idx = stageNo - 1, st = stageNo === 5 ? FINAL_STAGE : STAGES[idx];
if (!st || !st.hp) return;
stopGame();
G.stageIdx = idx; G.stage = st; G.cfg = st;
G.state = 'playing'; G.active = true; G.elapsed = 0; G.last = 0;
G.boss = { x: GAME_W / 2, y: 142, hp: st.hp, max: st.hp, flash: 0 };
G.player = { x: GAME_W / 2, y: GAME_H - 96, lives: 3, invuln: 0 };
G.pb = []; G.eb = []; G.parts = []; G.floaters = [];
G.maxLives = 3; G.damageMult = 1; G.pickups = []; G.pickupT = 2.4; G.minis = []; G.storyBuff = false;
G.finalQueue = []; G.finalHealDone = false; G.lineBanner = null; G.cutIdx = 0; G.clearT = 0;
G.fireT = 0.25; G.enemyFireT = 1.3; G.special = null; G.specialCount = 0;
G.revivesLeft = st.revives || 1; G.bossSpeedMult = 1; G.fireSpeedMult = 1;
$('#finalCutscene').classList.add('hidden');
G.hintT = 4.2; G.shake = 0; G.shotN = 0;
hideResult();
getBossImg(st.boss);
show('game');
G.raf = requestAnimationFrame(gameLoop);
}
function gameLoop(ts) {
if (!G.active) return;
if (!G.last) G.last = ts;
const dt = Math.min(0.05, Math.max(0, (ts - G.last) / 1000));
G.last = ts;
if (G.state === 'playing') updateGame(dt);
else if (G.state === 'cutscene') updateCutscene(dt);
else if (G.state === 'clearing') updateClearing(dt);
renderGame();
G.raf = requestAnimationFrame(gameLoop);
}
function spawnPart(x, y, color, speed, life) {
const a = Math.random() * Math.PI * 2, sp = speed * (0.4 + Math.random() * 0.8);
G.parts.push({
x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, color,
life: life * (0.6 + Math.random() * 0.6), size: Math.random() < 0.3 ? 4 : 2
});
}
function updateGame(dt) {
G.elapsed += dt;
if (G.hintT > 0) G.hintT -= dt;
if (G.shake > 0) G.shake = Math.max(0, G.shake - dt);
if (G.lineBanner) { G.lineBanner.t -= dt; if (G.lineBanner.t <= 0) G.lineBanner = null; }
for (const s of G.stars) {
s.y += s.sp * dt;
if (s.y > GAME_H + 2) { s.y = -2; s.x = Math.random() * GAME_W; }
}
const p = G.player, boss = G.boss, cfg = G.cfg, j = G.joystick;
if (p.invuln > 0) p.invuln -= dt;
let ix = 0, iy = 0;
if (j.active && (Math.abs(j.dx) + Math.abs(j.dy) > 3)) { ix = j.dx / j.R; iy = j.dy / j.R; }
else {
if (G.keys.has('arrowleft') || G.keys.has('a')) ix -= 1;
if (G.keys.has('arrowright') || G.keys.has('d')) ix += 1;
if (G.keys.has('arrowup') || G.keys.has('w')) iy -= 1;
if (G.keys.has('arrowdown') || G.keys.has('s')) iy += 1;
const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
}
p.x = Math.max(20, Math.min(GAME_W - 20, p.x + ix * 240 * dt));
p.y = Math.max(240, Math.min(GAME_H - 34, p.y + iy * 240 * dt));
boss.x = GAME_W / 2 + Math.sin(G.elapsed * cfg.swaySpeed * G.bossSpeedMult + 0.4) * cfg.sway;
boss.y = 144 + Math.sin(G.elapsed * 1.5 * G.bossSpeedMult) * 8;
if (boss.flash > 0) boss.flash -= dt;
if (G.special) updateSpecial(dt);
G.fireT -= dt;
if (G.fireT <= 0) {
G.fireT = 0.16;
const dmg = (G.storyBuff ? 2 : 1) * G.damageMult * (cheatMode ? 2 : 1);
G.pb.push({ x: p.x - 7, y: p.y - 18, vy: -540, dmg, w: 4, h: 12 });
G.pb.push({ x: p.x + 7, y: p.y - 18, vy: -540, dmg, w: 4, h: 12 });
}
if (G.minis.length) {
const slots = [[-42, -4], [-24, 14], [24, 14], [42, -4]];
G.minis.forEach((m, i) => {
const tx = Math.max(16, Math.min(GAME_W - 16, p.x + slots[i][0]));
const ty = Math.max(220, Math.min(GAME_H - 30, p.y + slots[i][1]));
const k = Math.min(1, dt * 7);
m.x += (tx - m.x) * k; m.y += (ty - m.y) * k;
m.fireT -= dt;
if (m.fireT <= 0) {
m.fireT = 0.36;
G.pb.push({ x: m.x, y: m.y - 12, vy: -540, dmg: G.damageMult * (cheatMode ? 2 : 1), w: 3, h: 9, mini: true });
}
});
}
const specialBusy = G.special && G.special.kind !== 'heal';
if (!specialBusy) {
G.enemyFireT -= dt * G.fireSpeedMult;
if (G.enemyFireT <= 0) { fireEnemy(); G.enemyFireT = cfg.fireEvery; }
}
for (let i = G.pb.length - 1; i >= 0; i--) {
const b = G.pb[i]; b.y += b.vy * dt;
if (b.y < -16) { G.pb.splice(i, 1); continue; }
if (Math.abs(b.x - boss.x) < 46 && Math.abs(b.y - boss.y) < 44) {
G.pb.splice(i, 1);
hitBoss(b.dmg);
if (G.state !== 'playing') break;
}
}
if (G.state !== 'playing') return;
for (let i = G.eb.length - 1; i >= 0; i--) {
const b = G.eb[i];
b.x += b.vx * dt; b.y += b.vy * dt;
if (b.x < -20 || b.x > GAME_W + 20 || b.y < -20 || b.y > GAME_H + 20) { G.eb.splice(i, 1); continue; }
if (p.invuln <= 0) {
let hit = false;
if (b.long) {
hit = Math.abs(b.x - p.x) < b.w / 2 + 6 && Math.abs(b.y - p.y) < b.h / 2 + 6;
} else {
const dx = b.x - p.x, dy = b.y - p.y, rr = b.r + 6;
hit = dx * dx + dy * dy < rr * rr;
}
if (hit) {
G.eb.splice(i, 1);
damagePlayer(1);
if (G.state !== 'playing') return;
}
}
}
if (G.stageIdx >= 3 && (G.state === 'playing')) {
G.pickupT -= dt;
if (G.pickupT <= 0) { spawnPickup(); G.pickupT = 3.4 + Math.random() * 2.8; }
for (let i = G.pickups.length - 1; i >= 0; i--) {
const pk = G.pickups[i];
pk.t += dt; pk.y += pk.vy * dt; pk.x += Math.sin(pk.t * 3 + pk.seed) * 14 * dt;
if (pk.x < 18) pk.x = 18;
if (pk.x > GAME_W - 18) pk.x = GAME_W - 18;
if (pk.y > GAME_H + 18) { G.pickups.splice(i, 1); continue; }
const dx = pk.x - p.x, dy = pk.y - p.y;
if (dx * dx + dy * dy < 24 * 24) { G.pickups.splice(i, 1); collectPickup(pk); }
}
}
for (let i = G.parts.length - 1; i >= 0; i--) {
const q = G.parts[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
if (q.life <= 0) G.parts.splice(i, 1);
}
for (let i = G.floaters.length - 1; i >= 0; i--) {
const f = G.floaters[i]; f.y -= 28 * dt; f.life -= dt;
if (f.life <= 0) G.floaters.splice(i, 1);
}
}
function fireEnemy() {
const p = G.player, boss = G.boss, cfg = G.cfg;
const shoot = (angle, speed, r, color) => {
G.eb.push({ x: boss.x, y: boss.y + 34, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r, color });
};
const aim = Math.atan2(p.y - (boss.y + 34), p.x - boss.x);
G.shotN++;
if (G.stageIdx === 0) {
shoot(aim, 90, 6, '#ff8ab0');
} else if (G.stageIdx === 1) {
shoot(aim, 105, 6, '#b9a2ff');
if (G.shotN % 2 === 0) {
shoot(aim - 0.24, 95, 5, '#ff9ac1');
shoot(aim + 0.24, 95, 5, '#ff9ac1');
}
} else if (G.stageIdx === 2) {
shoot(aim - 0.22, 104, 6, '#ffe07a');
shoot(aim, 108, 6, '#ffe07a');
shoot(aim + 0.22, 104, 6, '#ffe07a');
if (G.shotN % 3 === 0) {
shoot(aim - 0.55, 96, 5, '#ffc94d');
shoot(aim + 0.55, 96, 5, '#ffc94d');
}
} else if (cfg.isFinal) {
const mode = G.shotN % 3;
if (mode === 0) {
shoot(aim, 96, 6, '#ff8ab0');
if (G.shotN % 2 === 0) { shoot(aim - 0.24, 90, 5, '#ff9ac1'); shoot(aim + 0.24, 90, 5, '#ff9ac1'); }
} else if (mode === 1) {
shoot(aim, 105, 6, '#b9a2ff');
if (G.shotN % 2 === 0) { shoot(aim - 0.24, 95, 5, '#ff9ac1'); shoot(aim + 0.24, 95, 5, '#ff9ac1'); }
} else {
shoot(aim - 0.22, 104, 6, '#ffe07a'); shoot(aim, 108, 6, '#ffe07a'); shoot(aim + 0.22, 104, 6, '#ffe07a');
if (G.shotN % 3 === 0) { shoot(aim - 0.55, 96, 5, '#ffc94d'); shoot(aim + 0.55, 96, 5, '#ffc94d'); }
}
} else {
shoot(aim - 0.30, 110, 6, '#f7b5ff');
shoot(aim - 0.12, 116, 6, '#f7b5ff');
shoot(aim, 121, 6, '#ffd0ff');
shoot(aim + 0.12, 116, 6, '#f7b5ff');
shoot(aim + 0.30, 110, 6, '#f7b5ff');
if (G.shotN % 2 === 0) {
shoot(aim - 0.62, 100, 5, '#ff9ac1');
shoot(aim + 0.62, 100, 5, '#ff9ac1');
}
}
beep(240, 0.04, 'square', 0.02);
}
