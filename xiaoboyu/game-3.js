'use strict';
function hitBoss(dmg) {
const boss = G.boss, cfg = G.cfg;
boss.hp = Math.max(0, boss.hp - dmg);
boss.flash = 0.06;
for (let i = 0; i < 2; i++) spawnPart(boss.x + (Math.random() - 0.5) * 52, boss.y + (Math.random() - 0.5) * 48, '#ffd84d', 70 + Math.random() * 80, 0.25);
if (boss.hp <= 0) { winStage(); return; }
if (cfg.isFinal) checkFinal25();
checkSpecialTriggers();
}
function checkSpecialTriggers() {
const st = G.stage, boss = G.boss;
if (!st || !st.special || !st.specialAt) return;
if (st.isFinal) {
while (G.specialCount < st.specialAt.length && boss.hp > 0 && boss.hp <= boss.max * st.specialAt[G.specialCount]) {
G.finalQueue.push(G.specialCount);
G.specialCount++;
}
pumpFinalQueue();
return;
}
while (G.specialCount < st.specialAt.length && boss.hp > 0 && boss.hp <= boss.max * st.specialAt[G.specialCount]) {
const type = st.special;
G.specialCount++;
if (type === 'thunder') startThunder();
else if (type === 'volley') startVolley();
else if (type === 'heal') startHeal();
}
}
function pumpFinalQueue() {
if (G.state !== 'playing' || G.special || !G.stage || !G.stage.isFinal) return;
if (!G.finalQueue.length) return;
const idx = G.finalQueue.shift();
if (G.stage.specialAt[idx] === 0.5) { startFinalWave(); return; }
const cycle = ['snipe', 'thunder', 'volley'];
const type = cycle[idx % 3];
if (type === 'snipe') startSnipe();
else if (type === 'thunder') startThunder();
else startVolley();
}
function startSnipe() {
G.special = { kind:'snipe', phase:'fire', t:1.25, next:0, count:0 };
G.enemyFireT = Math.max(G.enemyFireT, 1.1);
sfx('alarm');
}
function startFinalWave() {
G.special = { kind:'finalwave', phase:'warn', t:1.0 };
G.enemyFireT = Math.max(G.enemyFireT, 1.4);
sfx('alarm');
}
function checkFinal25() {
const boss = G.boss, st = G.stage;
if (!st || !st.isFinal || G.finalHealDone || boss.hp <= 0 || boss.hp > boss.max * 0.25) return;
G.finalHealDone = true;
boss.hp = Math.min(boss.max, boss.hp + boss.max * 0.20);
boss.flash = 0.25;
G.lineBanner = { title:'怎么可能？！', sub:'恢复 20% 血量', t:1.7 };
G.shake = 0.35;
for (let i = 0; i < 26; i++) spawnPart(boss.x + (Math.random() - 0.5) * 64, boss.y + (Math.random() - 0.5) * 64, ['#6df08a','#b06bff','#ff5d8f'][i % 3], 90 + Math.random() * 130, 0.75);
G.floaters.push({ x: boss.x, y: boss.y + 54, text: '+20% HP', color: '#b06bff', life: 1.5 });
sfx('alarm');
}
function spawnPickup() {
const type = Math.random() < 0.55 ? 'heal' : 'ammo';
G.pickups.push({ x: 34 + Math.random() * (GAME_W - 68), y: 100, vy: 68 + Math.random() * 26, type, t: 0, seed: Math.random() * 6 });
}
function collectPickup(pk) {
const p = G.player;
if (pk.type === 'heal') {
if (p.lives < G.maxLives) {
p.lives++;
G.floaters.push({ x: p.x, y: p.y - 36, text: '血量 +1', color: '#6df08a', life: 1.2 });
beep(660, 0.08, 'square', 0.05); setTimeout(() => beep(880, 0.08, 'square', 0.04), 70);
} else if (G.maxLives < 5) {
G.maxLives++; p.lives = G.maxLives;
G.floaters.push({ x: p.x, y: p.y - 36, text: '血格上限 +1', color: '#ffd84d', life: 1.4 });
beep(880, 0.09, 'square', 0.05); setTimeout(() => beep(1175, 0.1, 'square', 0.04), 80);
} else {
G.floaters.push({ x: p.x, y: p.y - 36, text: '血量已满', color: '#a9b0d6', life: 1.0 });
}
} else {
if (G.damageMult < 1.6) {
G.damageMult = Math.min(1.6, +(G.damageMult + 0.15).toFixed(2));
G.floaters.push({ x: p.x, y: p.y - 36, text: `伤害 +${Math.round((G.damageMult - 1) * 100)}%`, color: '#ffd84d', life: 1.25 });
beep(520, 0.07, 'square', 0.05); setTimeout(() => beep(780, 0.08, 'square', 0.04), 65);
} else {
G.floaters.push({ x: p.x, y: p.y - 36, text: '伤害已满', color: '#a9b0d6', life: 1.0 });
}
}
for (let i = 0; i < 8; i++) spawnPart(p.x, p.y, pk.type === 'heal' ? '#6df08a' : '#ffd84d', 70 + Math.random() * 70, 0.4);
}
function startThunder() {
const p = G.player;
const zone = p.x >= GAME_W / 2 ? 'right' : 'left';
G.special = { kind: 'thunder', phase: 'warn', t: 3.0, zone };
G.enemyFireT = Math.max(G.enemyFireT, 1.2);
sfx('alarm');
}
function startVolley() {
G.special = { kind: 'volley', phase: 'aim', t: 0.8 };
G.enemyFireT = Math.max(G.enemyFireT, 0.9);
sfx('alarm');
}
const VOLLEY_LANES = [60, 120, 180, 240, 300];
function fireVolley() {
VOLLEY_LANES.forEach((x, i) => {
G.eb.push({ x, y: 150 + (i % 2) * 14, vx: 0, vy: 240, r: 14, long: true, w: 16, h: 56, color: '#ffffff' });
});
G.shake = 0.18;
beep(140, 0.28, 'sawtooth', 0.06);
setTimeout(() => beep(180, 0.18, 'square', 0.04), 80);
}
function startHeal() {
const boss = G.boss;
boss.hp = Math.min(boss.max, boss.hp + boss.max * 0.30);
boss.flash = 0.25;
G.bossSpeedMult = 1.25;
G.fireSpeedMult = 1.25;
G.special = { kind: 'heal', phase: 'show', t: 1.3 };
for (let i = 0; i < 22; i++) spawnPart(boss.x + (Math.random() - 0.5) * 60, boss.y + (Math.random() - 0.5) * 60, '#6df08a', 90 + Math.random() * 120, 0.7);
G.floaters.push({ x: boss.x, y: boss.y + 52, text: '+30% HP', color: '#6df08a', life: 1.4 });
sfx('alarm');
}
function updateSpecial(dt) {
const sp = G.special;
if (!sp) return;
sp.t -= dt;
if (sp.kind === 'snipe') {
sp.next -= dt;
while (sp.next <= 0 && sp.count < 8) {
sp.next += 0.14; sp.count++;
const p = G.player, boss = G.boss;
const aim = Math.atan2(p.y - (boss.y + 34), p.x - boss.x);
const spd = 165 + sp.count * 4;
G.eb.push({ x: boss.x, y: boss.y + 34, vx: Math.cos(aim) * spd, vy: Math.sin(aim) * spd, r: 5, color: sp.count % 2 ? '#ffd84d' : '#ff8ab0' });
}
if (sp.t <= 0) { G.special = null; pumpFinalQueue(); }
return;
}
if (sp.kind === 'finalwave') {
if (sp.phase === 'warn' && sp.t <= 0) {
sp.phase = 'wave'; sp.t = 1.15; G.shake = 0.8; sfx('thunder'); G.eb = [];
beginFinalCutscene();
}
return;
}
if (sp.kind === 'volley') {
if (sp.phase === 'aim' && sp.t <= 0) {
fireVolley();
G.special = null;
G.enemyFireT = Math.max(G.enemyFireT, 0.9);
pumpFinalQueue();
}
return;
}
if (sp.kind === 'heal') {
if (sp.t <= 0) { G.special = null; pumpFinalQueue(); }
return;
}
if (sp.phase === 'warn' && sp.t <= 0) {
sp.phase = 'strike'; sp.t = 0.55;
const p = G.player;
const inZone = sp.zone === 'right' ? (p.x > GAME_W / 3) : (p.x < GAME_W * 2 / 3);
G.shake = 0.5;
sfx('thunder');
if (inZone) damagePlayer(1);
else G.floaters.push({ x: p.x, y: p.y - 34, text: '躲开了！', color: '#5ef2ff', life: 1.2 });
G.enemyFireT = Math.max(G.enemyFireT, 1.1);
} else if (sp.phase === 'strike' && sp.t <= 0) {
G.special = null;
pumpFinalQueue();
}
}
function damagePlayer(n) {
if (G.state !== 'playing') return;
if (cheatMode) return;
const p = G.player;
if (p.invuln > 0) return;
p.lives -= n; p.invuln = 1.5; G.shake = 0.4;
sfx('hit');
for (let i = 0; i < 12; i++) spawnPart(p.x, p.y, i % 2 ? '#ff5d8f' : '#ffd84d', 90 + Math.random() * 120, 0.45);
if (p.lives <= 0) loseStage();
}
function winStage() {
if (G.state !== 'playing') return;
const final = !!(G.stage && G.stage.isFinal);
if (final) {
G.state = 'clearing'; resetJoy(); G.clearT = 1.0; G.eb = []; G.shake = 0.9;
const cols = ['#ffd84d', '#ff5d8f', '#5ef2ff', '#ff8a3d', '#6df08a'];
for (let i = 0; i < 90; i++) spawnPart(G.boss.x + (Math.random() - 0.5) * 86, G.boss.y + (Math.random() - 0.5) * 76, cols[i % cols.length], 140 + Math.random() * 240, 1.0);
cleared.add(5);
safeSet('bpy_cleared', JSON.stringify([...cleared]));
sfx('victory');
beep(110, 0.45, 'sawtooth', 0.07);
return;
}
G.state = 'victory'; resetJoy();
for (let i = 0; i < 28; i++) spawnPart(G.boss.x + (Math.random() - 0.5) * 60, G.boss.y + (Math.random() - 0.5) * 60, ['#ffd84d','#ff5d8f','#5ef2ff'][i % 3], 130 + Math.random() * 150, 0.8);
cleared.add(G.stageIdx + 1);
safeSet('bpy_cleared', JSON.stringify([...cleared]));
sfx('victory');
showResult(true);
}
function loseStage() {
if (G.state !== 'playing') return;
G.state = 'defeat'; resetJoy();
sfx('fail');
showResult(false);
}
function showResult(win) {
const st = G.stage;
const final = !!(st && st.isFinal);
const title = $('#resultTitle');
if (win && final) {
$('#resultKicker').textContent = 'ALL CLEAR';
title.textContent = '游戏通关';
title.classList.remove('fail');
$('#resultFriend').innerHTML = `${avatarHTML('yiba')}<span>易霸战机炸毁 · <b>挑战成功</b>！</span>`;
} else {
$('#resultKicker').textContent = win ? 'MISSION COMPLETE' : 'MISSION FAILED';
title.textContent = win ? '挑战胜利' : '挑战失败';
title.classList.toggle('fail', !win);
$('#resultFriend').innerHTML = win
? `${avatarHTML(st.friend)}<span>成功解救 <b>${CHARS[st.friend].name}</b>！</span>`
: '<span>战机被击落，调整一下再试一次吧</span>';
}
$('#resultRetry').textContent = win ? '再玩一次' : '再试一次';
const canRevive = !win && G.revivesLeft > 0;
$('#resultRevive').classList.toggle('hidden', !canRevive);
const note = $('#resultReviveNote');
note.classList.toggle('hidden', !canRevive);
if (canRevive) {
$('#resultRevive').textContent = '立即复活！';
note.textContent = `本关剩余复活 ${G.revivesLeft} 次 · 战机血量回满，首领血量不变`;
}
$('#gameOverlay').classList.remove('hidden');
}
function revivePlayer() {
if (G.state !== 'defeat' || G.revivesLeft <= 0) return;
G.revivesLeft--;
G.state = 'playing';
const p = G.player;
p.x = GAME_W / 2; p.y = GAME_H - 96; p.lives = G.maxLives; p.invuln = 2.2;
G.eb = []; resetJoy(); hideResult(); G.shake = 0.25;
for (let i = 0; i < 20; i++) spawnPart(p.x, p.y, i % 2 ? '#6df08a' : '#5ef2ff', 90 + Math.random() * 130, 0.55);
G.floaters.push({ x: p.x, y: p.y - 36, text: '复活！', color: '#6df08a', life: 1.3 });
sfx('revive');
}
function hideResult() { $('#gameOverlay').classList.add('hidden'); }
function beginFinalCutscene() {
G.state = 'cutscene'; resetJoy(); G.eb = [];
G.cutIdx = 0;
showCutLine();
$('#finalCutscene').classList.remove('hidden');
}
function showCutLine() {
const line = FINAL_CUTSCENE[G.cutIdx] || FINAL_CUTSCENE[0];
$('#cutSpeaker').textContent = line.speaker;
$('#cutText').textContent = line.text;
$('#cutNext').textContent = G.cutIdx === FINAL_CUTSCENE.length - 1 ? '继续' : '继续';
}
function advanceCutscene() {
if (G.state !== 'cutscene') return;
G.cutIdx++;
if (G.cutIdx >= FINAL_CUTSCENE.length) finishFinalCutscene();
else showCutLine();
}
function finishFinalCutscene() {
$('#finalCutscene').classList.add('hidden');
G.special = null; G.state = 'playing'; resetJoy();
const p = G.player;
p.x = GAME_W / 2; p.y = GAME_H - 96;
p.lives = G.maxLives; p.invuln = 2.0;
G.storyBuff = true; G.hintT = 0;
const fx = [-42, -24, 24, 42], fy = [-4, 14, 14, -4];
G.minis = FINAL_MINIS.map((id, i) => ({ id, x: p.x + fx[i], y: p.y + fy[i], fireT: 0.12 * i }));
G.eb = []; G.enemyFireT = 1.6; G.shake = 0.2;
for (let i = 0; i < 26; i++) spawnPart(p.x + (Math.random() - 0.5) * 90, p.y + (Math.random() - 0.5) * 40, ['#5ef2ff', '#ffd84d', '#ff5d8f'][i % 3], 90 + Math.random() * 130, 0.6);
G.floaters.push({ x: p.x, y: p.y - 46, text: '我们来了！', color: '#5ef2ff', life: 1.6 });
G.floaters.push({ x: p.x, y: p.y - 68, text: '伤害 +100%', color: '#ffd84d', life: 1.8 });
sfx('revive');
pumpFinalQueue();
}
function updateCutscene(dt) {
if (G.shake > 0) G.shake = Math.max(0, G.shake - dt);
if (G.lineBanner) { G.lineBanner.t -= dt; if (G.lineBanner.t <= 0) G.lineBanner = null; }
for (const s of G.stars) { s.y += s.sp * dt; if (s.y > GAME_H + 2) { s.y = -2; s.x = Math.random() * GAME_W; } }
if (G.special && G.special.kind === 'finalwave' && G.special.phase === 'wave') {
G.special.t -= dt; if (G.special.t <= 0) G.special = null;
}
for (let i = G.parts.length - 1; i >= 0; i--) { const q = G.parts[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; if (q.life <= 0) G.parts.splice(i, 1); }
for (let i = G.floaters.length - 1; i >= 0; i--) { const f = G.floaters[i]; f.y -= 28 * dt; f.life -= dt; if (f.life <= 0) G.floaters.splice(i, 1); }
}
function updateClearing(dt) {
if (G.shake > 0) G.shake = Math.max(0, G.shake - dt);
for (const s of G.stars) { s.y += s.sp * dt; if (s.y > GAME_H + 2) { s.y = -2; s.x = Math.random() * GAME_W; } }
for (let i = G.parts.length - 1; i >= 0; i--) { const q = G.parts[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; if (q.life <= 0) G.parts.splice(i, 1); }
for (let i = G.floaters.length - 1; i >= 0; i--) { const f = G.floaters[i]; f.y -= 28 * dt; f.life -= dt; if (f.life <= 0) G.floaters.splice(i, 1); }
G.clearT -= dt;
if (G.clearT <= 0) { G.state = 'victory'; showResult(true); }
}
