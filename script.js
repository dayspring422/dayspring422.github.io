'use strict';

/* Two double pendulums started 0.001 rad apart: RK4, equal masses and lengths, g = 9.81. */
(function () {
  const canvas = document.getElementById('pendulum');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, cx = W / 2, cy = H * 0.43, L = H * 0.215;
  const g = 9.81, dt = 0.0025, stepsPerFrame = 8, TRAIL = 2600;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tOut = document.getElementById('pend-t'), dOut = document.getElementById('pend-d');
  const COLORS = [[196, 214, 177], [231, 168, 104]];
  let A, B, ta, tb, t, raf, running = false;

  function deriv([t1, w1, t2, w2]) {
    const d = t1 - t2, den = 3 - Math.cos(2 * d);
    return [w1,
      (-3 * g * Math.sin(t1) - g * Math.sin(t1 - 2 * t2) - 2 * Math.sin(d) * (w2 * w2 + w1 * w1 * Math.cos(d))) / den,
      w2,
      (2 * Math.sin(d) * (2 * w1 * w1 + 2 * g * Math.cos(t1) + w2 * w2 * Math.cos(d))) / den];
  }
  function rk4(y) {
    const add = (a, b, h) => a.map((v, i) => v + h * b[i]);
    const k1 = deriv(y), k2 = deriv(add(y, k1, dt / 2)), k3 = deriv(add(y, k2, dt / 2)), k4 = deriv(add(y, k3, dt));
    return y.map((v, i) => v + dt * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6);
  }
  function tips([t1, , t2]) {
    const x1 = cx + L * Math.sin(t1), y1 = cy + L * Math.cos(t1);
    return [x1, y1, x1 + L * Math.sin(t2), y1 + L * Math.cos(t2)];
  }
  function background() {
    ctx.clearRect(0, 0, W, H);
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * 0.62);
    grad.addColorStop(0, 'rgba(36,82,82,.55)'); grad.addColorStop(1, 'rgba(16,46,52,0)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(160,196,184,.08)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, 2 * L, 0, 7); ctx.stroke();
    ctx.setLineDash([3, 7]); ctx.beginPath(); ctx.arc(cx, cy, L, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
  function trail(pts, [r, gg, b]) {
    ctx.lineCap = 'round';
    for (let i = 1; i < pts.length; i++) {
      const f = i / pts.length;
      ctx.strokeStyle = `rgba(${r},${gg},${b},${0.06 + 0.78 * Math.pow(f, 1.5)})`;
      ctx.lineWidth = 1 + 1.9 * f;
      ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
    }
  }
  function arm(s, [r, gg, b], alpha) {
    const [x1, y1, x2, y2] = tips(s);
    ctx.strokeStyle = `rgba(227,238,229,${alpha})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.fillStyle = `rgba(227,238,229,${alpha})`; ctx.beginPath(); ctx.arc(x1, y1, 10, 0, 7); ctx.fill();
    ctx.shadowColor = `rgb(${r},${gg},${b})`; ctx.shadowBlur = 18;
    ctx.fillStyle = `rgb(${r},${gg},${b})`; ctx.beginPath(); ctx.arc(x2, y2, 12, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
  }
  function draw() {
    background();
    trail(tb, COLORS[1]); trail(ta, COLORS[0]);
    arm(B, COLORS[1], 0.55); arm(A, COLORS[0], 0.9);
    ctx.fillStyle = '#e3eee5'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7); ctx.fill();
    if (tOut) {
      const [, , ax, ay] = tips(A), [, , bx, by] = tips(B);
      tOut.textContent = t.toFixed(1) + ' s';
      dOut.textContent = (Math.hypot(ax - bx, ay - by) / L).toFixed(2) + ' L';
    }
  }
  function advance(n) {
    for (let k = 0; k < n; k++) {
      A = rk4(A); B = rk4(B); t += dt;
      const a = tips(A), b = tips(B); ta.push([a[2], a[3]]); tb.push([b[2], b[3]]);
    }
    if (ta.length > TRAIL) { ta.splice(0, ta.length - TRAIL); tb.splice(0, tb.length - TRAIL); }
  }
  function frame() { advance(stepsPerFrame); draw(); raf = requestAnimationFrame(frame); }
  function start() {
    const a1 = Math.PI * (0.62 + Math.random() * 0.3), a2 = Math.PI * (0.7 + Math.random() * 0.4);
    A = [a1, 0, a2, 0]; B = [a1 + 0.001, 0, a2, 0]; ta = []; tb = []; t = 0;
    if (reduced) { advance(8000); draw(); }
    else { advance(240); draw(); }
  }
  document.getElementById('restart')?.addEventListener('click', start);
  start();
  if (reduced) return;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; raf = requestAnimationFrame(frame); }
      else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
    }).observe(canvas);
  } else raf = requestAnimationFrame(frame);
})();

/* Highlight the nav link for the section in view. */
(function () {
  const links = [...document.querySelectorAll('nav a[href^="#"]')];
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => io.observe(s));
})();

/* Standard Vicsek model (Vicsek et al., 1995), periodic box, cell-list neighbor search. */
(function () {
  const canvas = document.getElementById('vicsek');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const S = canvas.width, N = 400, L = 10, R = 1, v0 = 0.05, scale = S / L;
  const slider = document.getElementById('noise'), nOut = document.getElementById('noise-out');
  const phiOut = document.getElementById('phi-out'), phiBar = document.getElementById('phi-bar');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x, y, th, eta = +slider.value, raf, running = false, phiAvg = 0;
  const M = Math.floor(L / R);

  function scramble() {
    x = new Float64Array(N); y = new Float64Array(N); th = new Float64Array(N);
    for (let i = 0; i < N; i++) { x[i] = Math.random() * L; y[i] = Math.random() * L; th[i] = (Math.random() * 2 - 1) * Math.PI; }
    phiAvg = 0;
  }
  function step() {
    const cells = Array.from({ length: M * M }, () => []);
    for (let i = 0; i < N; i++) cells[(Math.floor(x[i] / R) % M) * M + (Math.floor(y[i] / R) % M)].push(i);
    const nt = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const cx = Math.floor(x[i] / R) % M, cy = Math.floor(y[i] / R) % M;
      let sx = 0, sy = 0;
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        for (const j of cells[((cx + dx + M) % M) * M + ((cy + dy + M) % M)]) {
          let rx = x[j] - x[i], ry = y[j] - y[i];
          rx -= L * Math.round(rx / L); ry -= L * Math.round(ry / L);
          if (rx * rx + ry * ry <= R * R) { sx += Math.cos(th[j]); sy += Math.sin(th[j]); }
        }
      }
      nt[i] = Math.atan2(sy, sx) + eta * 2 * Math.PI * (Math.random() - 0.5);
    }
    let px = 0, py = 0;
    for (let i = 0; i < N; i++) {
      th[i] = nt[i];
      const c = Math.cos(th[i]), s = Math.sin(th[i]);
      px += c; py += s;
      x[i] = (x[i] + v0 * c + L) % L; y[i] = (y[i] + v0 * s + L) % L;
    }
    return Math.hypot(px, py) / N;
  }
  function draw() {
    ctx.fillStyle = 'rgba(12,38,43,0.55)'; ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < N; i++) {
      const c = Math.cos(th[i]), s = Math.sin(th[i]), px = x[i] * scale, py = y[i] * scale;
      const hue = ((th[i] + Math.PI) / (2 * Math.PI)) * 360;
      ctx.strokeStyle = `hsl(${hue},45%,72%)`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px - 6 * c, py - 6 * s); ctx.lineTo(px + 6 * c, py + 6 * s); ctx.stroke();
      ctx.fillStyle = `hsl(${hue},55%,82%)`; ctx.beginPath(); ctx.arc(px + 6 * c, py + 6 * s, 2, 0, 7); ctx.fill();
    }
  }
  function report(phi) {
    phiAvg = phiAvg ? 0.92 * phiAvg + 0.08 * phi : phi;
    phiOut.textContent = phiAvg.toFixed(2); phiBar.style.width = (phiAvg * 100).toFixed(1) + '%';
  }
  function loop() { const phi = step(); draw(); report(phi); raf = requestAnimationFrame(loop); }
  function setNoise(v) { eta = +v; slider.value = v; nOut.textContent = eta.toFixed(2); }
  slider.addEventListener('input', () => setNoise(slider.value));
  document.querySelectorAll('[data-noise]').forEach(b => b.addEventListener('click', () => setNoise(b.dataset.noise)));
  document.getElementById('vicsek-reset').addEventListener('click', () => { scramble(); if (reduced) { for (let k = 0; k < 300; k++) report(step()); ctx.fillStyle = '#0c262b'; ctx.fillRect(0, 0, S, S); draw(); } });
  scramble(); setNoise(slider.value);
  ctx.fillStyle = '#0c262b'; ctx.fillRect(0, 0, S, S);
  if (reduced) { for (let k = 0; k < 300; k++) report(step()); draw(); slider.addEventListener('change', () => { for (let k = 0; k < 300; k++) report(step()); ctx.fillStyle = '#0c262b'; ctx.fillRect(0, 0, S, S); draw(); }); return; }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; raf = requestAnimationFrame(loop); }
      else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
    }).observe(canvas);
  } else { raf = requestAnimationFrame(loop); }
})();

/* Figure viewer tabs. */
document.querySelectorAll('[data-viewer]').forEach(v => {
  const tabs = [...v.querySelectorAll('[role=tab]')], panels = [...v.querySelectorAll('[data-panel]')];
  tabs.forEach((t, i) => t.addEventListener('click', () => {
    tabs.forEach((u, j) => u.setAttribute('aria-selected', String(i === j)));
    panels.forEach((p, j) => { p.hidden = i !== j; });
  }));
});
