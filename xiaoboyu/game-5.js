'use strict';
function drawHud(ctx) {
const W = GAME_W, H = GAME_H, st = G.stage, cfg = G.cfg, boss = G.boss;
ctx.fillStyle = 'rgba(5,8,20,.74)'; ctx.fillRect(0, 0, W, 88);
ctx.fillStyle = 'rgba(94,242,255,.25)'; ctx.fillRect(0, 88, W, 1);
ctx.textAlign = 'left'; ctx.font = 'bold 12px "Courier New",monospace';
ctx.fillStyle = '#5ef2ff'; ctx.fillText(st.no, 64, 29);
ctx.fillStyle = '#a9b0d6'; ctx.font = '11px "PingFang SC","Courier New",monospace'; ctx.fillText('首领', 64, 45);
ctx.textAlign = 'center'; ctx.font = 'bold 15px "PingFang SC","Courier New",monospace';
ctx.fillStyle = '#f6f2e6'; ctx.fillText(CHARS[st.boss].name, W / 2, 45);
const bw = W * cfg.barW, bx = (W - bw) / 2, by = 56, bh = 16;
ctx.fillStyle = '#060814'; ctx.fillRect(bx - 3, by - 3, bw + 6, bh + 6);
ctx.fillStyle = '#1b1030'; ctx.fillRect(bx, by, bw, bh);
const fillW = Math.ceil(bw * Math.max(0, boss.hp / boss.max));
const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
grad.addColorStop(0, cfg.special ? '#b06bff' : '#ff5d8f');
grad.addColorStop(1, cfg.special ? '#ff4d6d' : '#ff8a5d');
ctx.fillStyle = boss.flash > 0 ? '#ffffff' : grad;
ctx.fillRect(bx, by, fillW, bh);
ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(bx, by, fillW, 4);
ctx.fillStyle = 'rgba(6,8,20,.45)';
for (let x = bx + bw / 10; x < bx + bw - 1; x += bw / 10) ctx.fillRect(Math.round(x), by, 2, bh);
ctx.fillStyle = '#060814'; ctx.fillRect(bx - 13, by + 3, 8, 10);
ctx.textAlign = 'right'; ctx.font = 'bold 10px "Courier New",monospace'; ctx.fillStyle = '#a9b0d6';
ctx.fillText(Math.ceil(boss.hp) + '/' + boss.max, bx + bw, by + bh + 13);
for (let i = 0; i < G.maxLives; i++) drawHeart(ctx, W - 20 - i * 20, 22, i < G.player.lives);
if (G.damageMult > 1) {
ctx.textAlign = 'left'; ctx.font = 'bold 10px "Courier New",monospace'; ctx.fillStyle = '#ffd84d';
ctx.fillText('伤害 +' + Math.round((G.damageMult - 1) * 100) + '%', 64, 84);
}
if (G.hintT > 0) {
ctx.globalAlpha = Math.min(1, G.hintT);
ctx.fillStyle = 'rgba(10,14,38,.88)'; ctx.fillRect(38, H - 204, W - 76, 36);
ctx.fillStyle = '#ffd84d'; ctx.fillRect(38, H - 207, W - 76, 3);
ctx.textAlign = 'center'; ctx.font = 'bold 13px "PingFang SC","Courier New",monospace'; ctx.fillStyle = '#f6f2e6';
ctx.fillText('拖动左下角圆盘移动战机 · 自动开火', W / 2, H - 181);
ctx.globalAlpha = 1;
}
}
function drawJoystick(ctx) {
const j = G.joystick, cx = j.cx, cy = j.cy, r = j.baseR;
ctx.save();
ctx.globalAlpha = j.active ? 0.95 : 0.72;
ctx.fillStyle = 'rgba(10,15,42,.75)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
ctx.lineWidth = 3; ctx.strokeStyle = j.active ? '#ffd84d' : '#5ef2ff'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
ctx.strokeStyle = 'rgba(94,242,255,.28)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r - 8, 0, Math.PI * 2); ctx.stroke();
ctx.fillStyle = 'rgba(94,242,255,.45)';
ctx.fillRect(cx - 2, cy - r + 5, 4, 8); ctx.fillRect(cx - 2, cy + r - 13, 4, 8);
ctx.fillRect(cx - r + 5, cy - 2, 8, 4); ctx.fillRect(cx + r - 13, cy - 2, 8, 4);
const kx = cx + j.dx, ky = cy + j.dy;
ctx.fillStyle = '#060814'; ctx.beginPath(); ctx.arc(kx, ky, 21, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = j.active ? '#ffd84d' : '#3d4a8f'; ctx.beginPath(); ctx.arc(kx, ky, 17, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(kx - 5, ky - 5, 5, 0, Math.PI * 2); ctx.fill();
ctx.globalAlpha = 1;
ctx.textAlign = 'center'; ctx.font = 'bold 10px "PingFang SC","Courier New",monospace'; ctx.fillStyle = 'rgba(169,176,214,.85)';
ctx.fillText('移动', cx, cy + r + 14);
ctx.restore();
}
function drawBullets(ctx) {
for (const b of G.pb) {
if (b.mini) {
ctx.fillStyle = '#ff9ac1'; ctx.fillRect(Math.round(b.x - 2), Math.round(b.y - 5), 4, 10);
ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 7), 2, 5);
} else {
ctx.fillStyle = '#ffd84d'; ctx.fillRect(Math.round(b.x - 2), Math.round(b.y - 6), 4, 12);
ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 8), 2, 6);
}
}
for (const b of G.eb) {
const x = Math.round(b.x), y = Math.round(b.y);
if (b.long) {
const w = b.w, h = b.h;
ctx.fillStyle = 'rgba(255,255,255,.20)'; ctx.fillRect(x - w / 2 - 5, y - h / 2 - 5, w + 10, h + 10);
ctx.fillStyle = '#dff9ff'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
ctx.fillStyle = '#ffffff'; ctx.fillRect(x - w / 2 + 4, y - h / 2 + 5, w - 8, h - 10);
ctx.fillStyle = '#5ef2ff'; ctx.fillRect(x - w / 2 + 1, y - h / 2, w - 2, 3); ctx.fillRect(x - w / 2 + 1, y + h / 2 - 3, w - 2, 3);
} else {
const r = b.r;
ctx.fillStyle = '#060814'; ctx.beginPath(); ctx.arc(x, y, r + 2, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = b.color || '#ff8ab0'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2, y - 2, 3, 3);
}
}
}
function renderGame() {
const ctx = gctx, W = GAME_W, H = GAME_H, t = G.elapsed;
ctx.save();
if (G.shake > 0) {
const s = 6 * Math.min(1, G.shake * 3);
ctx.translate((Math.random() * 2 - 1) * s, (Math.random() * 2 - 1) * s);
}
ctx.fillStyle = '#050814'; ctx.fillRect(-10, -10, W + 20, H + 20);
ctx.fillStyle = 'rgba(45,35,110,.09)'; ctx.fillRect(214, 84, 74, 34); ctx.fillRect(18, 394, 82, 38);
for (const s of G.stars) { ctx.fillStyle = s.col; ctx.fillRect(Math.floor(s.x), Math.floor(s.y), s.s, s.s); }
if (!G.stage) { ctx.restore(); return; }
if (G.special) drawSpecialZone(ctx, G.special);
drawBoss(ctx, G.boss, G.stage.boss, G.boss.flash);
drawPickups(ctx);
drawMiniShips(ctx);
drawPlayer(ctx, G.player, t);
drawBullets(ctx);
for (const q of G.parts) {
ctx.globalAlpha = Math.max(0, Math.min(1, q.life / 0.4));
ctx.fillStyle = q.color; ctx.fillRect(Math.round(q.x), Math.round(q.y), q.size, q.size);
}
ctx.globalAlpha = 1;
ctx.textAlign = 'center'; ctx.font = 'bold 15px "PingFang SC","Courier New",monospace';
for (const f of G.floaters) {
ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
ctx.fillStyle = '#060814'; ctx.fillText(f.text, f.x + 2, f.y + 2);
ctx.fillStyle = f.color || '#ffd84d'; ctx.fillText(f.text, f.x, f.y);
}
ctx.globalAlpha = 1;
if (G.special && G.special.kind === 'finalwave' && G.special.phase === 'wave') drawFinalWaveFront(ctx, G.special);
ctx.restore();
if (G.stage) {
drawHud(ctx);
drawJoystick(ctx);
if (G.lineBanner) drawLineBanner(ctx, G.lineBanner);
else if (G.special) drawSpecialBanner(ctx, G.special);
}
}
function updateCheatUI() {
const sw = $('#cheatToggle'), st = $('#cheatState');
sw.classList.toggle('on', cheatMode);
sw.setAttribute('aria-checked', cheatMode ? 'true' : 'false');
st.textContent = cheatMode ? '开' : '关';
st.classList.toggle('off', !cheatMode);
}
function init() {
initStars();
requestAnimationFrame(drawStars);
updateSoundBtn();
$('#authorAvatar').innerHTML = avatarHTML('author');
renderFriends();
const unlock = () => { unlockAudio(); };
document.addEventListener('pointerdown', unlock, { capture: true, passive: true });
document.addEventListener('touchstart', unlock, { capture: true, passive: true });
document.addEventListener('click', unlock, { capture: true, passive: true });
unlockAudio();
$('#avatarToggle').addEventListener('click', (e) => {
e.stopPropagation();
usePhotos = !usePhotos;
safeSet('bpy_photos', usePhotos ? '1' : '0');
sfx('click');
updateAvatarUI();
});
$('#cheatToggle').addEventListener('click', (e) => {
e.stopPropagation();
cheatMode = !cheatMode;
safeSet('bpy_cheat', cheatMode ? '1' : '0');
sfx('click');
updateCheatUI();
toast(cheatMode ? '作弊模式已开启：无敌 + 攻击 200%' : '作弊模式已关闭');
});
$('#soundToggle').addEventListener('click', (e) => {
e.stopPropagation();
muted = !muted;
safeSet('bpy_muted', muted ? '1' : '0');
updateSoundBtn();
if (!muted) { initAudio(); startBGM(); beep(660, 0.06); } else { stopBGM(); }
});
$('#btnStart').addEventListener('click', () => {
unlockAudio(); sfx('start');
show('story');
playStory();
});
$('#btnSettings').addEventListener('click', () => { sfx('click'); show('settings'); });
$('#btnCredits').addEventListener('click', () => { sfx('click'); show('credits'); });
$('#settingsBack').addEventListener('click', () => { sfx('back'); show('menu'); });
$('#creditsBack').addEventListener('click', () => { sfx('back'); show('menu'); });
$('#btnConfirm').addEventListener('click', () => {
finishStoryNow();
sfx('confirm');
renderLevels();
show('levels');
});
$('#levelsBack').addEventListener('click', () => { sfx('back'); show('menu'); });
initGameStars();
setupGameInput();
$('#gameBack').addEventListener('click', () => { sfx('back'); stopGame(); renderLevels(); show('levels'); });
$('#resultBack').addEventListener('click', () => { sfx('back'); stopGame(); renderLevels(); show('levels'); });
$('#resultRetry').addEventListener('click', () => { sfx('click'); const n = G.stageIdx + 1; stopGame(); startStage(n); });
$('#resultRevive').addEventListener('click', () => { sfx('click'); revivePlayer(); });
$('#cutNext').addEventListener('click', () => { sfx('click'); advanceCutscene(); });
updateAvatarUI();
updateCheatUI();
show('menu');
}
init();
