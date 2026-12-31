/* Dedicatoria de Fin de Año. Los textos y opciones están en config.js */
'use strict';
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const T = CONFIG.textos;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Textos ---------- */
document.querySelectorAll('[data-t]').forEach(e => e.textContent = T[e.dataset.t]);
$('year').textContent = CONFIG.anio;
$('letterTitle').textContent = 'Para ' + CONFIG.nombreElla;
document.querySelector('.to').textContent = 'Para ' + CONFIG.nombreElla;
document.querySelector('.seal i').textContent = CONFIG.nombreEl[0];
$('firma').append(T.despedida, document.createElement('br'), CONFIG.nombreEl);
CONFIG.carta.forEach(t => { const p = document.createElement('p'); p.textContent = t; $('letterBody').appendChild(p); });

/* ---------- Escenas ---------- */
let scene = 's1';
function show(id) {
  scene = id;
  ['s1', 's2', 's3', 's4'].forEach(s => $(s).classList.toggle('off', s !== id));
  $('btnFinale').hidden = id !== 's3';
  $('btnTick').hidden = id !== 's1';
}

/* ---------- Audio ---------- */
let AC = null, musicOn = true, soundOn = true, tickOn = false;
let musicStarted = false, synthGain = null, useSynth = !CONFIG.musica;
const audio = $('music');
if (CONFIG.musica) { audio.src = CONFIG.musica; audio.onerror = () => { useSynth = true; if (musicStarted) synthMusic(); }; }

// Se llama en el primer toque: los navegadores solo permiten sonido después de una interacción
function unlock() {
  if (!AC) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) AC = new Ctx();
    // Prepara el <audio> para que iOS permita reproducirlo más tarde
    if (CONFIG.musica && CONFIG.musicaEmpieza !== 'reloj') { audio.muted = true; audio.play().then(() => { if (!musicStarted) audio.pause(); audio.muted = !musicOn; }).catch(() => {}); }
  }
  if (AC && AC.state === 'suspended') AC.resume();
  if (CONFIG.musicaEmpieza === 'reloj') startMusic();
}
function startMusic() {
  if (musicStarted) return;
  musicStarted = true;
  if (useSynth) return synthMusic();
  audio.muted = !musicOn; audio.volume = .5;
  audio.play().catch(() => { useSynth = true; synthMusic(); });
}
// Melodía suave generada (se usa si no hay .mp3)
function synthMusic() {
  if (!AC || synthGain) return;
  synthGain = AC.createGain();
  synthGain.gain.setValueAtTime(0, AC.currentTime);
  synthGain.gain.linearRampToValueAtTime(musicOn ? .22 : 0, AC.currentTime + 4);
  const dl = AC.createDelay(), fb = AC.createGain();
  dl.delayTime.value = .45; fb.gain.value = .35;
  dl.connect(fb); fb.connect(dl); synthGain.connect(AC.destination); synthGain.connect(dl); dl.connect(synthGain.gain.context.destination);
  const prog = [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 349.2]];
  const mel = [659.3, 587.3, 523.3, 587.3, 659.3, 784, 659.3, 587.3, 523.3, 440, 523.3, 587.3, 523.3, 493.9, 440, 392];
  let bar = 0, next = AC.currentTime + .2; const B = 3.2;
  (function sched() {
    if (musicOn) while (next < AC.currentTime + B * 2) {
      prog[bar % 4].forEach((f, i) => { note(f / 2, next, B * 1.1, .05, 'sine', synthGain); note(f, next + i * .4, 2.2, .06, 'triangle', synthGain); });
      for (let k = 0; k < 2; k++) note(mel[(bar * 2 + k) % mel.length], next + k * B / 2 + .8, 1.8, .05, 'sine', synthGain);
      bar++; next += B;
    } else next = AC.currentTime + .2;
    setTimeout(sched, 1000);
  })();
}
function note(f, t, d, v, type, out) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .1);
}
// Estallido de los fuegos: ruido filtrado
let noiseBuf = null, lastBoom = 0;
function boom(vol = .22) {
  if (!soundOn || !AC || AC.currentTime - lastBoom < .12) return;
  lastBoom = AC.currentTime;
  if (!noiseBuf) {
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  }
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = rand(500, 1400); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(AC.destination); s.start();
}
const vibrate = p => { if (navigator.vibrate) navigator.vibrate(p); };

function toggleBtn(btn, on) { btn.classList.toggle('off', !on); btn.setAttribute('aria-pressed', on); }
$('btnMusic').onclick = () => {
  if (!musicStarted) { musicOn = true; unlock(); startMusic(); }
  else musicOn = !musicOn;
  audio.muted = !musicOn;
  if (synthGain) { synthGain.gain.cancelScheduledValues(AC.currentTime); synthGain.gain.setTargetAtTime(musicOn ? .22 : 0, AC.currentTime, .2); }
  toggleBtn($('btnMusic'), musicOn);
};
$('btnSound').onclick = () => { soundOn = !soundOn; unlock(); toggleBtn($('btnSound'), soundOn); };
$('btnTick').onclick = () => { tickOn = !tickOn; unlock(); toggleBtn($('btnTick'), tickOn); };
let tock = false;
setInterval(() => { if (tickOn && AC && scene === 's1') { tock = !tock; note(tock ? 1500 : 1100, AC.currentTime, .05, .08, 'square', AC.destination); } }, 1000);

/* ---------- Reloj ---------- */
const NS = 'http://www.w3.org/2000/svg', clock = $('clock');
function svg(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; }
for (let i = 0; i < 60; i++) svg('line', { x1: 150, y1: 70, x2: 150, y2: i % 5 ? 74 : 79, stroke: '#e9d29a', 'stroke-width': i % 5 ? 1 : 3, transform: `rotate(${i * 6} 150 190)` }, $('ticks'));
['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => {
  const a = i * Math.PI / 6; svg('text', { x: 150 + 94 * Math.sin(a), y: 190 - 94 * Math.cos(a) }, $('numbers')).textContent = n;
});
for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30; svg('circle', { cx: 150 + 112 * Math.sin(a), cy: 190 - 112 * Math.cos(a), r: i % 5 ? .9 : 2.2, fill: '#f6e3ae', opacity: i % 5 ? .5 : .95 }, $('ticks')); }
svg('circle', { cx: 150, cy: 190, r: 60, fill: 'none', stroke: '#e9d29a', 'stroke-opacity': .18, 'stroke-dasharray': '2 5' }, $('ticks'));
let angle = -30, dragging = false, done = false, lastStep = -5;
function setHands(a) { angle = a; $('minHand').setAttribute('transform', `rotate(${a} 150 190)`); $('hourHand').setAttribute('transform', `rotate(${a / 12} 150 190)`); }
setHands(-30);
function touched() { $('guide').classList.add('gone'); clock.classList.add('touched'); unlock(); askTilt(); }
function fromPointer(e) {
  const m = clock.getScreenCTM(); if (!m) return;
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  const a = Math.atan2(p.x - 150, 190 - p.y) * 180 / Math.PI;
  const abs = Math.abs(a);
  if (abs <= 8) return snapToTwelve();
  setHands(abs < 18 ? a * ((abs - 8) / 10) : a);
  const step = Math.round(a / 6); if (step !== lastStep) { lastStep = step; vibrate(5); }
}
clock.addEventListener('pointerdown', e => { if (done) return; dragging = true; clock.setPointerCapture(e.pointerId); touched(); fromPointer(e); });
clock.addEventListener('pointermove', e => { if (dragging && !done) fromPointer(e); });
['pointerup', 'pointercancel'].forEach(n => clock.addEventListener(n, () => dragging = false));
// El botón es la alternativa sin arrastrar (y sirve con teclado)
$('start').onclick = () => {
  if (done) return; touched();
  const from = angle, t0 = performance.now();
  (function step(t) {
    if (done) return;
    const k = Math.min((t - t0) / 1400, 1);
    setHands(from * (1 - k * k));
    if (k < 1) requestAnimationFrame(step); else midnight();
  })(t0);
};
let snapping = false;
function snapToTwelve() {
  if (done || snapping) return; snapping = true; dragging = false;
  const from = angle, t0 = performance.now(); vibrate([20, 30, 50]);
  (function s(t) {
    const k = Math.min((t - t0) / 280, 1), e = 1 - Math.pow(1 - k, 3);
    setHands(from * (1 - e));
    k < 1 ? requestAnimationFrame(s) : midnight();
  })(t0);
}
function flash() { const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
function midnight() {
  if (done) return; done = true; dragging = false;
  setHands(0); vibrate([60, 50, 120]); flash(); boom(.12);
  setTimeout(() => {
    show('s2'); let n = 10; const el = $('num');
    const tick = () => {
      el.textContent = n; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); vibrate(15);
      if (AC && soundOn) note(n === 1 ? 1320 : 880, AC.currentTime, .25, .09, 'sine', AC.destination);
    };
    tick();
    const t = setInterval(() => { if (--n > 0) tick(); else { clearInterval(t); celebrate(); } }, 1000);
  }, 900);
}
function celebrate() {
  flash(); vibrate([100, 60, 100, 60, 200]);
  setTimeout(() => {
    show('s3');
    // Cortina de polvo dorado
    for (let i = 0; i < (calm ? 40 : 160); i++) spark(rand(0, W), rand(-H * .3, H * .5), rand(-.5, .5), rand(.5, 3), '#f6e3ae', rand(.005, .014), .02);
    for (let i = 0; i < 7; i++) setTimeout(launch, 300 + i * 280);
    startCarousel();
    setTimeout(() => {
      const r = $('year').getBoundingClientRect();
      for (let i = 0; i < (calm ? 30 : 140); i++)
        spark(r.left + rand(0, r.width), r.top + r.height * rand(.25, .75), rand(-.6, .6), rand(-1.3, .2), pick(['#ffe6a8', '#fff6da', '#f0d089']), rand(.008, .016), .01);
    }, 900);
  }, 350);
}

/* ---------- Cielo ---------- */
const sky = $('sky'), sx = sky.getContext('2d'), fxc = $('fx'), fx = fxc.getContext('2d');
let W, H, DPR, city, stars = [], dust = [], lanterns = [], meteor = null, nextMeteor = 3000;
const par = { x: 0, y: 0, tx: 0, ty: 0 };
function resize() {
  DPR = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
  [sky, fxc].forEach(c => { c.width = W * DPR; c.height = H * DPR; c.getContext('2d').setTransform(DPR, 0, 0, DPR, 0, 0); });
  stars = Array.from({ length: Math.min(260, W * H / 4500 | 0) }, () => ({ x: rand(0, W), y: rand(0, H * .85), r: rand(.3, 1.5), t: rand(0, 6), d: rand(4, 24) }));
  dust = Array.from({ length: calm ? 12 : 40 }, () => ({ x: rand(0, W), y: rand(0, H), v: rand(.15, .5), r: rand(.6, 1.8), t: rand(0, 6) }));
  lanterns = Array.from({ length: calm ? 2 : W < 600 ? 4 : 8 }, () => newLantern(rand(0, H)));
  drawCity();
}
const newLantern = (y, text) => ({ x: text ? W / 2 : rand(0, W), y, s: text ? 2.2 : rand(.4, 1), v: text ? .7 : rand(.15, .45), t: rand(0, 6), text });
// Horizonte de ciudad con luces cálidas (se dibuja una sola vez)
function drawCity() {
  city = document.createElement('canvas'); const h = Math.max(70, H * .13);
  city.width = W * DPR; city.height = h * DPR; const c = city.getContext('2d'); c.scale(DPR, DPR);
  for (let x = 0; x < W;) {
    const w = rand(22, 56), bh = rand(h * .2, h * .85);
    c.fillStyle = '#060a1d'; c.fillRect(x, h - bh, w, bh);
    for (let wy = h - bh + 6; wy < h - 4; wy += 9) for (let wx = x + 4; wx < x + w - 4; wx += 8)
      if (Math.random() < .2) { c.fillStyle = pick(['#ffcf7a', '#ffb45c', '#fff0c4']); c.fillRect(wx, wy, 2.5, 3.5); }
    x += w + 2;
  }
  city.h = h;
}
function drawLantern(c, l) {
  const x = l.x + Math.sin(l.t) * 12 + par.x * l.s * 14, s = l.s * 14;
  const g = c.createRadialGradient(x, l.y, 0, x, l.y, s * 2.6);
  g.addColorStop(0, 'rgba(255,180,80,.4)'); g.addColorStop(1, 'rgba(255,140,60,0)');
  c.fillStyle = g; c.fillRect(x - s * 3, l.y - s * 3, s * 6, s * 6);
  c.fillStyle = '#f7a84f'; c.beginPath();
  c.moveTo(x - s * .55, l.y - s * .7); c.quadraticCurveTo(x, l.y - s * 1.1, x + s * .55, l.y - s * .7);
  c.lineTo(x + s * .4, l.y + s * .7); c.lineTo(x - s * .4, l.y + s * .7); c.fill();
  c.fillStyle = '#fff1b8'; c.fillRect(x - s * .18, l.y + s * .4, s * .36, s * .3);
  if (l.text) { c.fillStyle = '#fff3cf'; c.font = 'italic 19px "Cormorant Garamond",serif'; c.textAlign = 'center'; const half = c.measureText(l.text).width / 2 + 8; c.fillText(l.text, Math.min(Math.max(x, half), W - half), l.y + s + 22); }
}
function drawSky(now, k) {
  sx.clearRect(0, 0, W, H);
  par.x += (par.tx - par.x) * .05; par.y += (par.ty - par.y) * .05;
  for (const s of stars) {
    s.t += .025 * k; sx.globalAlpha = .55 + Math.sin(s.t) * .4; sx.fillStyle = '#fff6e0';
    sx.beginPath(); sx.arc(s.x + par.x * s.d, s.y + par.y * s.d, s.r, 0, 7); sx.fill();
  }
  sx.globalAlpha = 1;
  // Luna creciente
  const mr = Math.min(W, H) * .045 + 6, mx = Math.max(46, W * .1) + par.x * 6, my = Math.max(96, H * .14) + par.y * 6;
  sx.save(); sx.shadowColor = '#ffe7b0'; sx.shadowBlur = 28; sx.fillStyle = '#fff1cc';
  sx.beginPath(); sx.arc(mx, my, mr, Math.PI * .5, Math.PI * 1.5); sx.bezierCurveTo(mx - mr * .55, my - mr * .6, mx - mr * .55, my + mr * .6, mx, my + mr); sx.fill(); sx.restore();
  // Estrella fugaz
  nextMeteor -= 16.7 * k;
  if (!meteor && nextMeteor <= 0 && scene === 's3') meteor = { x: rand(W * .25, W), y: rand(H * .08, H * .35), vx: -rand(2.5, 4), vy: rand(1, 1.8), life: 1 };
  if (meteor) {
    const m = meteor; m.x += m.vx * k; m.y += m.vy * k; m.life -= .006 * k;
    const g = sx.createLinearGradient(m.x, m.y, m.x - m.vx * 30, m.y - m.vy * 30);
    g.addColorStop(0, `rgba(255,248,220,${m.life})`); g.addColorStop(1, 'rgba(255,248,220,0)');
    sx.strokeStyle = g; sx.lineWidth = 2.5; sx.beginPath(); sx.moveTo(m.x, m.y); sx.lineTo(m.x - m.vx * 30, m.y - m.vy * 30); sx.stroke();
    sx.fillStyle = '#fff'; sx.beginPath(); sx.arc(m.x, m.y, 2.8, 0, 7); sx.fill();
    if (m.life <= 0 || m.x < -50) { meteor = null; nextMeteor = rand(5000, 11000); }
  }
  // Faroles y polvo de estrellas
  for (const l of lanterns) { l.y -= l.v * k; l.t += .012 * k; if (l.y < -60) { if (l.text) l.dead = true; else Object.assign(l, newLantern(H + 40)); } drawLantern(sx, l); }
  lanterns = lanterns.filter(l => !l.dead);
  sx.fillStyle = '#f3d995';
  for (const d of dust) { d.y -= d.v * k; d.t += .02 * k; if (d.y < -5) d.y = H + 5; sx.globalAlpha = .35 + Math.sin(d.t) * .25; sx.beginPath(); sx.arc(d.x + Math.sin(d.t) * 8, d.y, d.r, 0, 7); sx.fill(); }
  sx.globalAlpha = 1;
  // Ciudad, lago y reflejo de los fuegos
  const water = H * .07, base = H - water;
  sx.drawImage(city, 0, base - city.h, W, city.h);
  sx.fillStyle = '#04071a'; sx.fillRect(0, base, W, water);
  sx.save(); sx.globalAlpha = .4; sx.translate(Math.sin(now / 600) * 2, H); sx.scale(1, -1);
  sx.drawImage(fxc, 0, 0, fxc.width, fxc.height * .8, 0, 0, W, water);
  sx.globalAlpha = .25; sx.drawImage(city, 0, 0, W, water); sx.restore();
}
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { par.tx = e.clientX / W - .5; par.ty = e.clientY / H - .5; } });
let tiltAsked = false;
function askTilt() {
  if (tiltAsked || !window.DeviceOrientationEvent || !('ontouchstart' in window)) return;
  tiltAsked = true;
  const listen = () => addEventListener('deviceorientation', e => {
    if (e.gamma == null) return;
    par.tx = Math.max(-.5, Math.min(.5, e.gamma / 45)); par.ty = Math.max(-.5, Math.min(.5, (e.beta - 45) / 60));
  });
  // iOS pide permiso explícito
  if (DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().then(r => r === 'granted' && listen()).catch(() => { tiltAsked = false; });
  else listen();
}

/* ---------- Fuegos artificiales ---------- */
let rockets = [], parts = [], autoIn = 800, glows = [];
const GOLD = ['#fff1c4', '#f0d089', '#e9b85a'], WARM = ['#ff8fa8', '#ffb45c', '#ffe08a'];
function spark(x, y, vx, vy, color, decay, g = .045, drag = .975, extra = {}) {
  if (parts.length < 2200) parts.push({ x, y, px: x, py: y, vx, vy, color, decay, g, drag, life: 1, w: 2, ...extra });
}
function launch(tx, ty, type) {
  tx = tx ?? rand(W * .12, W * .88); ty = ty ?? rand(H * .12, H * .42);
  const y = H * .92, g = .14;
  rockets.push({ x: tx, y, vy: -Math.sqrt(2 * g * Math.max(40, y - ty)), g, type: type || pick(['gold', 'willow', 'rings', 'heart']) });
}
function explode(r) {
  const { x, y, type } = r, size = Math.min(1.25, Math.max(.7, Math.min(W, H) / 560)), n = calm ? .4 : 1;
  boom();
  glows.push({ x, y, life: 1, c: type === 'heart' ? '255,111,145' : '255,205,120' });
  if (type === 'gold') for (let i = 0; i < 110 * n; i++) { const a = rand(0, 6.283), v = rand(1, 5.5) * size; spark(x, y, Math.cos(a) * v, Math.sin(a) * v, pick(GOLD), rand(.01, .018), .045, .972, { crackle: i % 6 === 0 }); }
  else if (type === 'willow') for (let i = 0; i < 90 * n; i++) { const a = rand(0, 6.283), v = rand(1, 4) * size; spark(x, y, Math.cos(a) * v, Math.sin(a) * v - 1, pick(['#f6d58a', '#d9a94e']), rand(.0045, .007), .032, .965, { trail: true, w: 1.4 }); }
  else if (type === 'rings') [[4.8, WARM[0]], [3.2, WARM[1]], [1.7, WARM[2]]].forEach(([v, col]) => { for (let i = 0; i < 48 * n; i++) { const a = i / (48 * n) * 6.283; spark(x, y, Math.cos(a) * v * size, Math.sin(a) * v * size, col, .013, .025); } });
  else for (let i = 0; i < 90 * n; i++) {
    const a = i / (90 * n) * 6.283, s = .29 * size;
    spark(x, y, 16 * Math.sin(a) ** 3 * s, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s, pick(['#ff6f91', '#ff9db2']), .01, .012, .965, { w: 2.8 });
  }
}
function drawFx(k) {
  fx.globalCompositeOperation = 'destination-out'; fx.fillStyle = `rgba(0,0,0,${1 - Math.pow(.8, k)})`; fx.fillRect(0, 0, W, H);
  fx.globalCompositeOperation = 'lighter'; fx.lineCap = 'round';
  glows = glows.filter(g => {
    g.life -= .05 * k; if (g.life <= 0) return false;
    const gr = fx.createRadialGradient(g.x, g.y, 0, g.x, g.y, 190);
    gr.addColorStop(0, `rgba(${g.c},${g.life * .28})`); gr.addColorStop(1, `rgba(${g.c},0)`);
    fx.fillStyle = gr; fx.fillRect(g.x - 190, g.y - 190, 380, 380); return true;
  });
  rockets = rockets.filter(r => {
    const py = r.y; r.y += r.vy * k; r.vy += r.g * k;
    fx.strokeStyle = '#ffe6ae'; fx.lineWidth = 2.5; fx.beginPath(); fx.moveTo(r.x, py); fx.lineTo(r.x, r.y); fx.stroke();
    if (Math.random() < .6) spark(r.x, r.y, rand(-.4, .4), rand(.3, 1.2), '#ffb45c', .06);
    if (r.vy >= -.6) { explode(r); return false; }
    return true;
  });
  parts = parts.filter(p => {
    p.px = p.x; p.py = p.y;
    const d = Math.pow(p.drag, k); p.vx *= d; p.vy = p.vy * d + p.g * k; p.x += p.vx * k; p.y += p.vy * k; p.life -= p.decay * k;
    if (p.life <= 0) return false;
    fx.globalAlpha = Math.min(1, p.life * 1.4); fx.strokeStyle = p.color; fx.lineWidth = p.w;
    fx.beginPath(); fx.moveTo(p.px, p.py); fx.lineTo(p.x + .1, p.y); fx.stroke();
    // Chispas secundarias
    if (p.crackle && p.life < .35 && Math.random() < .12) spark(p.x, p.y, rand(-1.5, 1.5), rand(-1.5, 1.5), '#fffbe8', .06);
    if (p.trail && Math.random() < .08) spark(p.x, p.y, 0, .2, '#b98a3c', .025, .02);
    return true;
  });
  fx.globalAlpha = 1; fx.globalCompositeOperation = 'source-over';
}
function finale() {
  unlock(); vibrate([80, 40, 80, 40, 160]); toast('Feliz ' + CONFIG.anio + ', ' + CONFIG.nombreElla);
  for (let i = 0; i < (calm ? 6 : 18); i++) setTimeout(() => launch(undefined, undefined, i % 2 ? 'heart' : pick(['gold', 'rings', 'willow'])), i * 190);
}
$('btnFinale').onclick = finale;

let last = performance.now();
function frame(now) {
  const k = Math.min(3, Math.max(0, now - last) / 16.67); last = now;
  if (scene === 's3' || scene === 's4') { autoIn -= 16.7 * k; if (autoIn <= 0) { launch(); autoIn = scene === 's3' ? rand(900, 1900) : rand(2200, 3800); } }
  drawFx(k); drawSky(now, k); requestAnimationFrame(frame);
}

// Tocar el cielo: cada dedo genera su propio evento (multitáctil)
addEventListener('pointerdown', e => {
  if (scene !== 's3' || e.target.closest('button,.card,.modal,input')) return;
  unlock();
  if (meteor && Math.hypot(e.clientX - meteor.x, e.clientY - meteor.y) < 90) {
    toast(pick(CONFIG.frases)); vibrate(30); meteor = null; nextMeteor = rand(4000, 8000); return;
  }
  launch(e.clientX, Math.min(e.clientY, H * .8));
});
let toastT;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }

/* ---------- Carrusel y visor ---------- */
const N = CONFIG.totalFotos;
const cards = Array.from({ length: N }, (_, i) => {
  const f = document.createElement('figure'), img = new Image(), cap = document.createElement('span');
  f.className = 'card';
  f.style.setProperty('--tilt', rand(-3.5, 3.5).toFixed(1) + 'deg'); img.alt = 'Nosotros, foto ' + (i + 1); img.draggable = false; cap.textContent = CONFIG.pies[i + 1] || '';
  img.onerror = () => f.style.visibility = 'hidden';
  f.append(img, cap); $('car').appendChild(f);
  f.onclick = () => { if (i === cur) openBox(); };
  f.onkeydown = e => { if (e.key === 'Enter') openBox(); };
  return f;
});
let cur = 0, timer = null, carOn = false;
function load(i) { const img = cards[i].firstChild; if (!img.getAttribute('src')) img.src = CONFIG.rutaFoto(i + 1); }
function paint() {
  const prev = (cur - 1 + N) % N, next = (cur + 1) % N;
  cards.forEach((c, i) => { c.className = 'card ' + (i === cur ? 'c' : i === prev ? 'l' : i === next ? 'r' : ''); c.tabIndex = i === cur ? 0 : -1; });
  [prev, cur, next, (cur + 2) % N].forEach(load);
  // Puntos: se muestra una ventana de 7 para que quepan todas las fotos
  const count = Math.min(7, N), start = Math.max(0, Math.min(cur - 3, N - count));
  $('dots').replaceChildren(...Array.from({ length: count }, (_, j) => {
    const i = start + j, b = document.createElement('button');
    b.className = i === cur ? 'on' : (j === 0 && start > 0) || (j === count - 1 && i < N - 1) ? 'edge' : '';
    b.setAttribute('aria-label', 'Ir a la foto ' + (i + 1)); b.onclick = () => go(i - cur);
    return b;
  }));
  $('cnt').textContent = (cur + 1) + ' / ' + N;
}
function go(d) { cur = (cur + d + N) % N; paint(); if (!$('lightbox').hidden) fillBox(); restart(); }
function restart() { clearInterval(timer); timer = setInterval(() => { if (scene === 's3' && $('lightbox').hidden && $('wishModal').hidden) go(1); }, CONFIG.tiempoPorFoto); }
function startCarousel() {
  if (carOn) return; carOn = true; paint();
  setTimeout(() => { $('memories').classList.add('on'); startMusic(); restart(); }, CONFIG.esperaCarrusel);
}
function swipe(el, fn) {
  let x0 = null, moved = false;
  el.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
  el.addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) { moved = true; fn(d < 0 ? 1 : -1); } });
  el.addEventListener('pointercancel', () => x0 = null);
  el.addEventListener('click', e => { if (moved) { e.stopPropagation(); moved = false; } }, true);
}
swipe($('car'), go); swipe($('lightbox'), go);
$('pv').onclick = $('lbPv').onclick = () => go(-1);
$('nx').onclick = $('lbNx').onclick = () => go(1);
function fillBox() { $('lbImg').src = CONFIG.rutaFoto(cur + 1); $('lbCap').textContent = CONFIG.pies[cur + 1] || (cur + 1) + ' / ' + N; }
function openBox() { fillBox(); $('lightbox').hidden = false; document.querySelector('#lightbox .close').focus(); }
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.modal').hidden = true);
addEventListener('keydown', e => {
  if (e.key === 'Escape') $('lightbox').hidden = $('wishModal').hidden = true;
  if (scene === 's3' && $('wishModal').hidden) { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }
});

/* ---------- Carta ---------- */
let opening = false;
$('openLetter').onclick = () => {
  opening = false; $('envelope').hidden = false; $('envelope').classList.remove('open'); $('letter').hidden = true; show('s4');
};
$('envelope').onclick = () => {
  if (opening) return; opening = true;
  $('envelope').classList.add('open'); vibrate([30, 40, 30]);
  setTimeout(() => {
    if (scene !== 's4') return;
    $('envelope').hidden = true;
    document.querySelectorAll('#letterBody p,#firma,.letter .heart,.letter .cheers').forEach((el, i) => el.style.animationDelay = (.7 + i * 1.1) + 's');
    $('letter').hidden = false; $('letter').scrollTop = 0;
  }, 1600);
};
$('back').onclick = () => { show('s3'); autoIn = 300; };

/* ---------- Deseo y tiempo juntos ---------- */
$('wishBtn').onclick = () => { $('wishModal').hidden = false; $('wishText').focus(); };
$('wishForm').onsubmit = e => {
  e.preventDefault();
  const text = $('wishText').value.trim() || $('wishText').placeholder;
  lanterns = lanterns.filter(l => !l.text); lanterns.push(newLantern(H * .85, text));
  $('wishModal').hidden = true; $('wishText').value = ''; toast('Tu deseo ya va camino al cielo'); vibrate(40);
};
const since = CONFIG.fechaJuntos ? new Date(CONFIG.fechaJuntos).getTime() : NaN;
if (!isNaN(since)) {
  const upd = () => {
    const m = Math.max(0, Date.now() - since) / 60000 | 0;
    $('together').textContent = `Juntos hace ${m / 1440 | 0} días, ${(m / 60 | 0) % 24} horas y ${m % 60} minutos`;
  };
  upd(); setInterval(upd, 15000); $('together').hidden = false;
}

addEventListener('resize', resize); resize(); show('s1'); requestAnimationFrame(frame);
