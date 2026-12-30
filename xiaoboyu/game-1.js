'use strict';
const PHOTOS = window.BOYU_PHOTOS || {};
let usePhotos = safeGet('bpy_photos') !== '0';
let cheatMode = safeGet('bpy_cheat') === '1';
const CHARS = {
xiaoboyu:   { name:'小博宇', color:'#ffe0a3', dark:'#b08a55' },
yanyabeng:  { name:'宴压泵', color:'#bfe8ff', dark:'#3f78a8' },
zhangxiwen: { name:'张戏文', color:'#d8c2ff', dark:'#684aa8' },
liyugao:    { name:'李玉搞', color:'#c8f5c2', dark:'#4d9a52' },
jiangyukang:{ name:'蒋雨康', color:'#ffd0e0', dark:'#a85076' },
yinjingwei: { name:'引颈伟', color:'#ffb86b', dark:'#9a4b1f' },
luozhuruan: { name:'罗祝软', color:'#a7f3ea', dark:'#2b8580' },
liubieyou:  { name:'刘鳖右', color:'#ffe07a', dark:'#94731d' },
lininghuang:{ name:'李宁黄', color:'#f7b5ff', dark:'#7d3f93' },
yiba:       { name:'易霸',   color:'#ff6b8a', dark:'#7c1838' },
author:     { name:'孙塔菲258', color:'#fff2b0', dark:'#8a6a1c' }
};
const STAGES = [
{ no:'第1关', boss:'yinjingwei', friend:'yanyabeng',   hp:300, barW:0.58, sway:62, swaySpeed:0.62, fireEvery:1.95, special:null,      specialAt:[],           revives:1 },
{ no:'第2关', boss:'luozhuruan', friend:'zhangxiwen',  hp:440, barW:0.78, sway:78, swaySpeed:0.72, fireEvery:1.45, special:'thunder', specialAt:[0.5],        revives:1 },
{ no:'第3关', boss:'liubieyou',  friend:'liyugao',     hp:400, barW:0.82, sway:70, swaySpeed:0.82, fireEvery:1.05, special:'volley',  specialAt:[0.5, 0.15],  revives:1 },
{ no:'第4关', boss:'lininghuang', friend:'jiangyukang', hp:430, barW:0.86, sway:78, swaySpeed:0.90, fireEvery:0.88, special:'heal',    specialAt:[0.25],       revives:2 }
];
const FINAL_STAGE = {
no:'最终关', boss:'yiba', friend:'yiba', isFinal:true,
hp:600, barW:0.88, sway:78, swaySpeed:0.90, fireEvery:0.92,
special:'final', specialAt:[0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1],
revives:2
};
const FINAL_MINIS = ['yanyabeng','zhangxiwen','liyugao','jiangyukang'];
const FINAL_CUTSCENE = [
{ speaker:'小博禹', text:'还是做不到吗…' },
{ speaker:'？？？', text:'遇到我们，你才是挑战者' }
];
const cleared = new Set();
try { JSON.parse(safeGet('bpy_cleared') || '[]').forEach(n => { if (n >= 1 && n <= 4) cleared.add(n); }); } catch (e) {}
const TOTAL_STAGES = 4;
const $ = s => document.querySelector(s);
function avatarHTML(id, cls = '') {
const c = CHARS[id] || { color:'#ffd84d', dark:'#666' };
const photo = PHOTOS[id];
const always = id === 'author' || id === 'yiba';
if (photo && (usePhotos || always)) return `<span class="avatar ${cls}"><img src="${photo}" alt="${CHARS[id]?.name || ''}"></span>`;
return `<span class="avatar ${cls}"><svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
<rect width="16" height="16" fill="${c.dark}"/>
<rect x="4" y="3" width="8" height="9" fill="${c.color}"/>
<rect x="3" y="4" width="1" height="6" fill="${c.color}"/>
<rect x="12" y="4" width="1" height="6" fill="${c.color}"/>
<rect x="5" y="6" width="2" height="2" fill="#1b1b2f"/>
<rect x="9" y="6" width="2" height="2" fill="#1b1b2f"/>
<rect x="7" y="8" width="2" height="1" fill="${c.dark}"/>
<rect x="6" y="10" width="4" height="1" fill="#1b1b2f"/>
<rect x="2" y="12" width="12" height="4" fill="#3a3a5c"/>
<rect x="5" y="12" width="6" height="2" fill="${c.color}"/>
</svg></span>`;
}
function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
let audioCtx = null;
let muted = safeGet('bpy_muted') === '1';
let bgmTimer = null;
let bgmStep = 0;
const NOTE = {
C2:65.41, D2:73.42, E2:82.41, F2:87.31, G2:98.00, A2:110.00, B2:123.47,
C3:130.81, D3:146.83, E3:164.81, F3:174.61, G3:196.00, A3:220.00, B3:246.94,
C4:261.63, D4:293.66, E4:329.63, F4:349.23, G4:392.00, A4:440.00, B4:493.88,
C5:523.25, D5:587.33, E5:659.25, F5:698.46, G5:783.99, A5:880.00, B5:987.77,
C6:1046.50, D6:1174.66, E6:1318.51
};
const BGM_MELODY = [
'E5','G5','C6','G5','A5','G5','E5','D5','C5','E5','G5','E5','D5','C5','D5','E5',
'F5','A5','C6','A5','G5','E5','G5','A5','B5','G5','E5','D5','C5','D5','E5','G5'
].map(n => NOTE[n]);
const BGM_BASS = ['C3','C3','G2','G2','A2','A2','F2','F2','C3','C3','G2','G2','F2','F2','G2','G2'].map(n => NOTE[n]);
function initAudio() {
if (!audioCtx) {
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return;
try { audioCtx = new AC(); } catch (e) { return; }
if (navigator.audioSession) { try { navigator.audioSession.type = 'ambient'; } catch(e) {} }
}
if (audioCtx.state === 'suspended') { try { audioCtx.resume(); } catch (e) {} }
}
function tone(freq, dur, type, vol, when) {
if (!audioCtx || audioCtx.state !== 'running') return;
const o = audioCtx.createOscillator();
const g = audioCtx.createGain();
o.type = type; o.frequency.value = freq;
const t = when || audioCtx.currentTime;
g.gain.setValueAtTime(0.0001, t);
g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
o.connect(g); g.connect(audioCtx.destination);
o.start(t); o.stop(t + dur + 0.02);
}
function beep(freq = 520, dur = 0.07, type = 'square', vol = 0.045) {
if (muted) return;
initAudio();
tone(freq, dur, type, vol);
}
function bgmTick() {
if (muted || !audioCtx || audioCtx.state !== 'running') return;
const now = audioCtx.currentTime + 0.01;
const m = BGM_MELODY[bgmStep % BGM_MELODY.length];
if (m) tone(m, 0.12, 'square', 0.024, now);
if (bgmStep % 2 === 0) {
const b = BGM_BASS[(bgmStep / 2) % BGM_BASS.length];
if (b) tone(b, 0.2, 'triangle', 0.055, now);
}
bgmStep++;
}
function startBGM() {
if (bgmTimer) return;
bgmStep = 0;
bgmTimer = setInterval(bgmTick, 145);
bgmTick();
}
function stopBGM() {
if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
}
function unlockAudio() {
initAudio();
if (!muted) startBGM();
}
function sfx(kind) {
if (kind === 'click') { beep(660, 0.05, 'square'); setTimeout(() => beep(880, 0.05, 'square'), 45); }
else if (kind === 'back') { beep(420, 0.06, 'square'); setTimeout(() => beep(320, 0.06, 'square'), 50); }
else if (kind === 'confirm') { beep(523, 0.07); setTimeout(() => beep(659, 0.07), 70); setTimeout(() => beep(784, 0.1), 140); }
else if (kind === 'error') { beep(180, 0.12, 'sawtooth', 0.04); }
else if (kind === 'start') { [392, 523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.1), i * 80)); }
else if (kind === 'hit') { beep(150, 0.14, 'sawtooth', 0.055); setTimeout(() => beep(90, 0.14, 'square', 0.04), 50); }
else if (kind === 'alarm') { [0, 220, 440].forEach((d, i) => setTimeout(() => beep(i % 2 ? 620 : 880, 0.16, 'square', 0.05), d)); }
else if (kind === 'thunder') { beep(70, 0.55, 'sawtooth', 0.075); setTimeout(() => beep(55, 0.45, 'square', 0.055), 60); setTimeout(() => beep(900, 0.08, 'square', 0.04), 220); }
else if (kind === 'victory') { [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => beep(f, 0.18, 'square', 0.05), i * 110)); }
else if (kind === 'fail') { [330, 262, 196, 131].forEach((f, i) => setTimeout(() => beep(f, 0.2, 'square', 0.05), i * 140)); }
else if (kind === 'revive') { [392, 523, 659, 880, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.14, 'square', 0.055), i * 80)); }
}
function updateSoundBtn() { $('#soundToggle').textContent = muted ? '🔇' : '🔊'; }
const starsCanvas = $('#stars');
const sctx = starsCanvas.getContext('2d');
const stars = [];
function initStars() {
stars.length = 0;
for (let i = 0; i < 55; i++) {
stars.push({
x: Math.floor(Math.random() * 270),
y: Math.floor(Math.random() * 480),
size: Math.random() < 0.18 ? 3 : (Math.random() < 0.5 ? 2 : 1),
speed: 0.18 + Math.random() * 0.55,
color: ['#ffffff', '#5ef2ff', '#ffd84d', '#ff9ac1'][Math.floor(Math.random() * 4)]
});
}
}
let lastT = 0;
function drawStars(t) {
const dt = Math.min(40, t - lastT || 16); lastT = t;
sctx.fillStyle = '#070a18';
sctx.fillRect(0, 0, 270, 480);
sctx.fillStyle = 'rgba(45,35,110,.25)';
sctx.fillRect(176, 60, 70, 34); sctx.fillRect(20, 300, 90, 44);
for (const s of stars) {
s.y += s.speed * dt * 0.04;
if (s.y > 482) { s.y = -3; s.x = Math.floor(Math.random() * 270); }
sctx.fillStyle = s.color;
sctx.fillRect(s.x, Math.floor(s.y), s.size, s.size);
}
requestAnimationFrame(drawStars);
}
const screens = ['menu', 'settings', 'credits', 'story', 'levels', 'game'];
function show(name) {
for (const s of screens) $('#screen-' + s).classList.toggle('hidden', s !== name);
}
let toastTimer = 0;
function toast(msg, ms = 2300) {
const el = $('#toast');
el.textContent = msg;
el.classList.add('show');
clearTimeout(toastTimer);
toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}
const STORY_TEXT = '你的朋友宴压泵、张戏文、李玉搞、蒋雨康被易霸抓走了，快去拯救';
let typingTimer = 0;
function playStory() {
const el = $('#dialogText');
el.innerHTML = '';
clearInterval(typingTimer);
let i = 0;
typingTimer = setInterval(() => {
i++;
el.innerHTML = STORY_TEXT.slice(0, i).replace(/(宴压泵|张戏文|李玉搞|蒋雨康|易霸)/g, '<span class="hl">$1</span>') + '<span class="blink">▌</span>';
if (i >= STORY_TEXT.length) {
clearInterval(typingTimer);
el.innerHTML = STORY_TEXT.replace(/(宴压泵|张戏文|李玉搞|蒋雨康|易霸)/g, '<span class="hl">$1</span>');
}
}, 38);
}
function finishStoryNow() {
clearInterval(typingTimer);
$('#dialogText').innerHTML = STORY_TEXT.replace(/(宴压泵|张戏文|李玉搞|蒋雨康|易霸)/g, '<span class="hl">$1</span>');
}
function renderLevels() {
const list = $('#levelsList');
const locked = ![1,2,3,4].every(n => cleared.has(n));
const P = 'M160 560 C 95 548, 58 524, 90 498 C 132 468, 222 452, 230 400 C 238 356, 86 338, 88 294 C 90 250, 214 232, 230 185 C 243 148, 190 112, 160 73';
let html = `<svg class="road" viewBox="0 0 320 560" preserveAspectRatio="none" aria-hidden="true">
<path class="road-base" d="${P}"/><path class="road-dash" d="${P}"/>
</svg>`;
STAGES.forEach((st, idx) => {
const boss = CHARS[st.boss], friend = CHARS[st.friend];
const done = cleared.has(idx + 1);
html += `<button class="map-node n${idx + 1}${done ? ' cleared' : ''}" data-stage="${idx + 1}" aria-label="第${idx + 1}关 首领${boss.name}">
<span class="node-tag">第${idx + 1}关</span>
<span class="node-avatar">${avatarHTML(st.boss)}</span>
<span class="node-name">${boss.name}</span>
<span class="node-sub">${done ? '✓ 已通关' : '救 ' + friend.name}</span>
</button>`;
});
html += `<button class="map-node final-node ${locked ? 'locked' : ''}" id="finalStage" aria-label="最终关 易霸">
<span class="boss-haze"></span>
<span class="final-tag">FINAL BOSS</span>
<span class="node-avatar">${avatarHTML('yiba')}${locked ? '<span class="lock-badge">🔒</span>' : ''}</span>
<span class="final-name">易霸</span>
<span class="final-sub">${locked ? '通关前四关后解锁' : '最终决战'}</span>
</button>
<div class="map-start">START</div>`;
list.innerHTML = html;
list.querySelectorAll('.map-node[data-stage]').forEach(btn => {
btn.addEventListener('click', () => {
const n = Number(btn.dataset.stage);
if (n <= 4) { sfx('click'); startStage(n); return; }
sfx('click');
toast(`第${n}关 开发中，敬请期待！`);
});
});
$('#finalStage').addEventListener('click', () => {
if (cleared.size < TOTAL_STAGES) {
sfx('error');
toast('最终关锁定：需要先通关前四关');
const el = $('#finalStage');
el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
} else {
sfx('click');
startStage(5);
}
});
}
function renderFriends() {
$('#missingRow').innerHTML = ['yanyabeng','zhangxiwen','liyugao','jiangyukang']
.map(id => `<span class="missing-chip">${avatarHTML(id)}${CHARS[id].name}</span>`).join('');
}
function updateAvatarUI() {
const sw = $('#avatarToggle');
sw.classList.toggle('on', usePhotos);
sw.setAttribute('aria-checked', String(usePhotos));
const st = $('#avatarState');
st.textContent = usePhotos ? '开' : '关';
st.classList.toggle('off', !usePhotos);
$('#authorAvatar').innerHTML = avatarHTML('author');
renderFriends();
if (!$('#screen-levels').classList.contains('hidden')) renderLevels();
}
