'use strict';
function drawHeart(ctx, x, y, filled) {
const u = 2;
const pts = [[1,0,1,1],[2,0,1,1],[4,0,1,1],[5,0,1,1],[0,1,1,2],[3,1,1,1],[6,1,1,2],[0,3,1,1],[6,3,1,1],[1,4,1,1],[5,4,1,1],[2,5,1,1],[4,5,1,1],[3,6,1,1]];
for (const [px, py, w, h] of pts) {
ctx.fillStyle = filled ? '#ff5d8f' : '#2a3160';
ctx.fillRect(x + px * u, y + py * u, w * u, h * u);
}
if (filled) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + u, y + u, 2 * u, u); }
}
function drawPlayer(ctx, p, t) {
if (p.invuln > 0 && Math.floor(t * 18) % 2 === 0) return;
const x = Math.round(p.x), y = Math.round(p.y);
const f = 4 + Math.floor(Math.random() * 7);
ctx.fillStyle = '#ff8a3d'; ctx.fillRect(x - 6, y + 16, 4, f); ctx.fillRect(x + 2, y + 16, 4, f);
ctx.fillStyle = '#ffd84d'; ctx.fillRect(x - 5, y + 16, 2, Math.max(2, f - 3)); ctx.fillRect(x + 3, y + 16, 2, Math.max(2, f - 3));
ctx.fillStyle = '#2a8fb5'; ctx.fillRect(x - 20, y - 2, 12, 8); ctx.fillRect(x + 8, y - 2, 12, 8);
ctx.fillStyle = '#5ef2ff'; ctx.fillRect(x - 18, y - 6, 10, 8); ctx.fillRect(x + 8, y - 6, 10, 8);
ctx.fillStyle = '#1a5f80'; ctx.fillRect(x - 18, y + 2, 10, 2); ctx.fillRect(x + 8, y + 2, 10, 2);
ctx.fillStyle = '#dfeeff'; ctx.fillRect(x - 6, y - 14, 12, 26);
ctx.fillStyle = '#aebfe0'; ctx.fillRect(x - 6, y + 6, 12, 6);
ctx.fillStyle = '#5a6fa6'; ctx.fillRect(x - 4, y + 12, 8, 4);
ctx.fillStyle = '#e9f7ff'; ctx.fillRect(x - 2, y - 18, 4, 6);
ctx.fillStyle = '#ff5d8f'; ctx.fillRect(x - 4, y - 8, 8, 8);
ctx.fillStyle = '#ffd84d'; ctx.fillRect(x - 2, y - 6, 4, 4);
ctx.fillStyle = '#ffd84d'; ctx.fillRect(x - 7, y + 14, 2, 3); ctx.fillRect(x + 5, y + 14, 2, 3);
}
function drawBoss(ctx, boss, bossId, flash) {
const c = CHARS[bossId] || { color: '#ff6b8a', dark: '#7c1838' };
const x = Math.round(boss.x), y = Math.round(boss.y);
const glow = ctx.createRadialGradient(x, y, 10, x, y, 96);
glow.addColorStop(0, 'rgba(255,70,110,.28)'); glow.addColorStop(1, 'rgba(255,70,110,0)');
ctx.fillStyle = glow; ctx.fillRect(x - 98, y - 98, 196, 196);
ctx.fillStyle = c.dark; ctx.fillRect(x - 64, y - 14, 28, 26); ctx.fillRect(x + 36, y - 14, 28, 26);
ctx.fillStyle = c.color; ctx.fillRect(x - 60, y - 8, 20, 8); ctx.fillRect(x + 40, y - 8, 20, 8);
ctx.fillStyle = '#060814'; ctx.fillRect(x - 58, y + 8, 8, 16); ctx.fillRect(x + 50, y + 8, 8, 16);
ctx.fillStyle = '#ff5d8f'; ctx.fillRect(x - 56, y + 6, 4, 6); ctx.fillRect(x + 52, y + 6, 4, 6);
ctx.fillStyle = '#060814'; ctx.fillRect(x - 38, y - 38, 76, 76);
ctx.fillStyle = flash > 0 ? '#ffffff' : '#ff4d6d'; ctx.fillRect(x - 34, y - 34, 68, 68);
ctx.fillStyle = '#0b0f26'; ctx.fillRect(x - 30, y - 30, 60, 60);
const rec = getBossImg(bossId);
if (rec && rec.ready) {
ctx.drawImage(rec.img, x - 28, y - 28, 56, 56);
ctx.fillStyle = 'rgba(6,8,20,.18)';
for (let yy = y - 28; yy < y + 28; yy += 4) ctx.fillRect(x - 28, yy, 56, 1);
} else {
ctx.fillStyle = c.dark; ctx.fillRect(x - 20, y - 20, 40, 40);
ctx.fillStyle = c.color; ctx.fillRect(x - 14, y - 14, 28, 28);
ctx.fillStyle = '#1b1b2f'; ctx.fillRect(x - 10, y - 6, 6, 6); ctx.fillRect(x + 4, y - 6, 6, 6);
ctx.fillRect(x - 6, y + 8, 12, 3);
}
ctx.fillStyle = '#060814';
ctx.fillRect(x - 38, y - 38, 10, 4); ctx.fillRect(x - 38, y - 38, 4, 10);
ctx.fillRect(x + 28, y - 38, 10, 4); ctx.fillRect(x + 34, y - 38, 4, 10);
ctx.fillRect(x - 38, y + 34, 10, 4); ctx.fillRect(x - 38, y + 28, 4, 10);
ctx.fillRect(x + 28, y + 34, 10, 4); ctx.fillRect(x + 34, y + 28, 4, 10);
}
function drawSpecialZone(ctx, sp) {
const W = GAME_W, H = GAME_H, t = G.elapsed;
if (sp.kind === 'finalwave') {
if (sp.phase === 'warn') {
const pulse = 0.5 + 0.5 * Math.sin(t * 22);
ctx.fillStyle = `rgba(255,216,77,${0.06 + 0.06 * pulse})`; ctx.fillRect(0, 0, W, H);
const RB = ['#ff4d6d','#ff9f43','#ffd84d','#6df08a','#5ef2ff','#b06bff'];
for (let i = 0; i < 6; i++) {
ctx.strokeStyle = RB[i]; ctx.globalAlpha = 0.28 + 0.22 * pulse; ctx.lineWidth = 3;
ctx.beginPath(); ctx.arc(G.boss.x, G.boss.y, 48 + ((t * 95 + i * 26) % 170), 0, Math.PI * 2); ctx.stroke();
}
ctx.globalAlpha = 1;
}
return;
}
if (sp.kind === 'volley') {
const pulse = 0.5 + 0.5 * Math.sin(t * 14);
ctx.save();
ctx.strokeStyle = `rgba(255,255,255,${0.45 + 0.35 * pulse})`;
ctx.lineWidth = 3; ctx.setLineDash([16, 10]); ctx.lineDashOffset = -t * 80;
for (const x of VOLLEY_LANES) {
ctx.beginPath(); ctx.moveTo(x, 90); ctx.lineTo(x, H); ctx.stroke();
}
ctx.restore();
ctx.fillStyle = 'rgba(255,255,255,.06)';
for (const x of VOLLEY_LANES) ctx.fillRect(x - 10, 90, 20, H - 90);
return;
}
if (sp.kind === 'heal') return;
const zoneX = sp.zone === 'right' ? W / 3 : 0;
const zoneW = W * 2 / 3;
const edgeX = sp.zone === 'right' ? W / 3 : W * 2 / 3;
if (sp.phase === 'warn') {
const pulse = 0.5 + 0.5 * Math.sin(t * 10);
ctx.fillStyle = `rgba(255,45,90,${0.10 + 0.06 * pulse})`;
ctx.fillRect(zoneX, 0, zoneW, H);
ctx.save(); ctx.beginPath(); ctx.rect(zoneX, 0, zoneW, H); ctx.clip();
ctx.strokeStyle = 'rgba(255,110,140,.22)'; ctx.lineWidth = 2;
const off = (t * 46) % 30;
for (let x = zoneX - H; x < zoneX + zoneW + H; x += 30) {
ctx.beginPath(); ctx.moveTo(x + off, 0); ctx.lineTo(x + off + H * 0.55, H); ctx.stroke();
}
ctx.restore();
ctx.strokeStyle = Math.floor(t * 8) % 2 ? '#ff3b63' : '#ffd84d';
ctx.lineWidth = 4; ctx.setLineDash([12, 8]);
ctx.beginPath(); ctx.moveTo(edgeX, 90); ctx.lineTo(edgeX, H); ctx.stroke();
ctx.setLineDash([]);
ctx.strokeStyle = 'rgba(255,59,99,.75)'; ctx.lineWidth = 3;
ctx.strokeRect(zoneX + 2, 90, zoneW - 4, H - 92);
const safeX = sp.zone === 'right' ? W / 6 : W * 5 / 6;
ctx.textAlign = 'center'; ctx.font = 'bold 12px "PingFang SC","Courier New",monospace';
ctx.fillStyle = '#5ef2ff';
ctx.fillText('安全区', safeX, H - 150);
} else {
const a = Math.max(0, sp.t / 0.55);
ctx.fillStyle = `rgba(255,235,242,${0.30 * a})`; ctx.fillRect(0, 0, W, H);
ctx.fillStyle = `rgba(255,50,90,${0.28 * a})`; ctx.fillRect(zoneX, 0, zoneW, H);
const n = 10;
for (let i = 0; i < n; i++) {
ctx.strokeStyle = i % 2 ? '#ffffff' : '#ffd0dc';
ctx.lineWidth = i % 3 === 0 ? 6 : 3;
ctx.beginPath();
let x = zoneX + (i + 0.5) * zoneW / n + (Math.random() - 0.5) * 18;
let y = 0; ctx.moveTo(x, y);
while (y < H) { y += 26 + Math.random() * 34; x += (Math.random() - 0.5) * 44; ctx.lineTo(x, Math.min(y, H)); }
ctx.stroke();
}
ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
ctx.beginPath(); ctx.moveTo(edgeX, 0); ctx.lineTo(edgeX, H); ctx.stroke();
}
}
function drawSpecialBanner(ctx, sp) {
const W = GAME_W, t = G.elapsed;
ctx.textAlign = 'center';
if (sp.kind === 'finalwave') {
if (sp.phase === 'wave') return;
ctx.fillStyle = 'rgba(18,8,32,.92)'; ctx.fillRect(34, 198, W - 68, 96);
ctx.strokeStyle = ['#ff4d6d','#ffd84d','#6df08a','#5ef2ff','#b06bff'][Math.floor(t * 12) % 5]; ctx.lineWidth = 4;
ctx.strokeRect(34, 198, W - 68, 96);
ctx.fillStyle = '#ffd84d'; ctx.font = 'bold 26px "PingFang SC","Courier New",monospace';
ctx.fillText('我要打响指了！', W / 2, 236);
ctx.fillStyle = '#5ef2ff'; ctx.font = 'bold 13px "PingFang SC","Courier New",monospace';
ctx.fillText(`${Math.max(0, sp.t).toFixed(1)} 秒后发动全屏光波！`, W / 2, 270);
return;
}
if (sp.kind === 'snipe') {
ctx.fillStyle = 'rgba(24,8,28,.92)'; ctx.fillRect(34, 212, W - 68, 74);
ctx.strokeStyle = Math.floor(t * 14) % 2 ? '#ffd84d' : '#ff4d6d'; ctx.lineWidth = 3;
ctx.strokeRect(34, 212, W - 68, 74);
ctx.fillStyle = '#ff8ab0'; ctx.font = 'bold 24px "PingFang SC","Courier New",monospace';
ctx.fillText('精准点射！', W / 2, 242);
ctx.fillStyle = '#ffd84d'; ctx.font = 'bold 12px "PingFang SC","Courier New",monospace';
ctx.fillText('连续快速点射，注意走位！', W / 2, 264);
return;
}
if (sp.kind === 'volley') {
ctx.fillStyle = 'rgba(14,10,30,.92)'; ctx.fillRect(34, 212, W - 68, 74);
ctx.strokeStyle = Math.floor(t * 14) % 2 ? '#ffffff' : '#ff4d6d'; ctx.lineWidth = 3;
ctx.strokeRect(34, 212, W - 68, 74);
ctx.fillStyle = '#ffffff'; ctx.font = 'bold 24px "PingFang SC","Courier New",monospace';
ctx.fillText('射！射！射！', W / 2, 242);
ctx.fillStyle = '#ffd84d'; ctx.font = 'bold 12px "PingFang SC","Courier New",monospace';
ctx.fillText(`${Math.max(0, sp.t).toFixed(1)} 秒后发射大型白色弹幕！`, W / 2, 264);
return;
}
if (sp.kind === 'heal') {
ctx.fillStyle = 'rgba(6,26,18,.92)'; ctx.fillRect(34, 212, W - 68, 74);
ctx.strokeStyle = '#6df08a'; ctx.lineWidth = 3;
ctx.strokeRect(34, 212, W - 68, 74);
ctx.fillStyle = '#6df08a'; ctx.font = 'bold 25px "PingFang SC","Courier New",monospace';
ctx.fillText('哪难！', W / 2, 242);
ctx.fillStyle = '#f6f2e6'; ctx.font = 'bold 12px "PingFang SC","Courier New",monospace';
ctx.fillText('恢复 30% 血量 · 移速与攻速 +25%', W / 2, 264);
return;
}
if (sp.phase === 'warn') {
const safeSide = sp.zone === 'right' ? '左侧' : '右侧';
ctx.fillStyle = 'rgba(40,5,16,.92)'; ctx.fillRect(34, 212, W - 68, 74);
ctx.strokeStyle = Math.floor(t * 8) % 2 ? '#ff4d6d' : '#ffd84d'; ctx.lineWidth = 3;
ctx.strokeRect(34, 212, W - 68, 74);
ctx.fillStyle = '#ff4d6d'; ctx.font = 'bold 21px "PingFang SC","Courier New",monospace';
ctx.fillText('雷霆击吧！', W / 2, 240);
ctx.fillStyle = '#ffd84d'; ctx.font = 'bold 13px "PingFang SC","Courier New",monospace';
ctx.fillText(`${Math.max(0, sp.t).toFixed(1)} 秒后雷击${sp.zone === 'right' ? '右' : '左'}侧 2/3 区域`, W / 2, 260);
ctx.fillStyle = '#5ef2ff'; ctx.font = 'bold 12px "PingFang SC","Courier New",monospace';
ctx.fillText(`快躲到${safeSide} 1/3 安全区！`, W / 2, 277);
} else {
ctx.font = 'bold 24px "PingFang SC","Courier New",monospace';
ctx.fillStyle = Math.floor(t * 20) % 2 ? '#ffffff' : '#ffd84d';
ctx.fillText('雷霆击吧！', W / 2, 240);
}
}
function drawLineBanner(ctx, b) {
const W = GAME_W, t = G.elapsed;
ctx.textAlign = 'center';
ctx.fillStyle = 'rgba(28,8,36,.94)'; ctx.fillRect(34, 204, W - 68, 88);
ctx.strokeStyle = Math.floor(t * 14) % 2 ? '#ff4d6d' : '#ffd84d'; ctx.lineWidth = 4;
ctx.strokeRect(34, 204, W - 68, 88);
ctx.fillStyle = '#ffd0ff'; ctx.font = 'bold 25px "PingFang SC","Courier New",monospace';
ctx.fillText(b.title, W / 2, 242);
ctx.fillStyle = '#ffd84d'; ctx.font = 'bold 13px "PingFang SC","Courier New",monospace';
ctx.fillText(b.sub, W / 2, 270);
}
function drawFinalWaveFront(ctx, sp) {
if (sp.kind !== 'finalwave' || sp.phase !== 'wave') return;
const W = GAME_W, H = GAME_H;
const RB = ['#ff4d6d','#ff9f43','#ffd84d','#6df08a','#5ef2ff','#b06bff'];
const prog = Math.min(1, 1 - sp.t / 1.15);
ctx.save();
if (sp.t > 0.98) {
ctx.globalAlpha = 0.85 * Math.min(1, (1.15 - sp.t) / 0.17);
ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
}
for (let i = 0; i < 6; i++) {
ctx.fillStyle = RB[i]; ctx.globalAlpha = 0.62;
const y = (((i / 6) + prog * 0.9) % 1) * H;
ctx.fillRect(0, y - 32, W, 64);
}
for (let i = 0; i < 5; i++) {
ctx.strokeStyle = RB[i]; ctx.globalAlpha = 0.85; ctx.lineWidth = 14;
const r = Math.max(0, 390 * prog - i * 34);
if (r > 2) { ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2); ctx.stroke(); }
}
ctx.restore();
}
function drawPickups(ctx) {
for (const pk of G.pickups) {
const x = Math.round(pk.x), y = Math.round(pk.y);
const pulse = 0.5 + 0.5 * Math.sin(pk.t * 8);
const col = pk.type === 'heal' ? '#6df08a' : '#ffd84d';
ctx.save();
ctx.globalAlpha = 0.22 + 0.22 * pulse;
ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill();
ctx.globalAlpha = 1;
ctx.fillStyle = '#060814'; ctx.fillRect(x - 12, y - 12, 24, 24);
ctx.fillStyle = col; ctx.fillRect(x - 10, y - 10, 20, 20);
ctx.fillStyle = '#060814';
ctx.font = 'bold 13px "PingFang SC",monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(pk.type === 'heal' ? '血' : '弹', x, y + 1);
ctx.restore();
}
}
function drawMiniShips(ctx) {
for (const m of G.minis) {
const c = CHARS[m.id] || { color:'#5ef2ff', dark:'#2a3572' };
const x = Math.round(m.x), y = Math.round(m.y);
const f = 2 + Math.floor(Math.random() * 4);
ctx.fillStyle = '#ff8a3d'; ctx.fillRect(x - 2, y + 6, 2, f); ctx.fillRect(x + 1, y + 6, 2, f);
ctx.fillStyle = c.dark; ctx.fillRect(x - 11, y - 2, 6, 5); ctx.fillRect(x + 5, y - 2, 6, 5);
ctx.fillStyle = c.color; ctx.fillRect(x - 9, y - 4, 5, 5); ctx.fillRect(x + 4, y - 4, 5, 5);
ctx.fillStyle = '#dfeeff'; ctx.fillRect(x - 3, y - 7, 6, 15);
ctx.fillStyle = '#5a6fa6'; ctx.fillRect(x - 2, y + 5, 4, 4);
ctx.fillStyle = c.color; ctx.fillRect(x - 2, y - 10, 4, 4);
ctx.fillStyle = '#ff5d8f'; ctx.fillRect(x - 2, y - 3, 4, 4);
ctx.fillStyle = '#ffd84d'; ctx.fillRect(x - 1, y - 2, 2, 2);
const rec = usePhotos ? getBossImg(m.id) : null;
if (rec && rec.ready) { ctx.fillStyle = '#060814'; ctx.fillRect(x - 5, y - 5, 10, 10); ctx.drawImage(rec.img, x - 4, y - 4, 8, 8); }
}
}
