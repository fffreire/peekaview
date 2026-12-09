(function () {
  const B = window.BABY;
  const TAU = B.TAU;
  const PI = Math.PI;

  function seg(t, a, b) { return B.easeInOut((t - a) / (b - a)); }
  function env(t, a, b, fade) { return seg(t, a, a + fade) * (1 - seg(t, b - fade, b)); }

  function dotEye(ctx, x, y, r, bl, col, hl, lx, ly) {
    const px = x + (lx || 0) * r * 0.25;
    const py = y + (ly || 0) * r * 0.25;
    ctx.beginPath();
    ctx.ellipse(px, py, r, Math.max(r * 0.2, r * (1 - bl)), 0, 0, TAU);
    ctx.fillStyle = col;
    ctx.fill();
    if (bl < 0.4) B.circle(ctx, px - r * 0.3, py - r * 0.32, r * 0.32, hl);
  }

  function smileArc(ctx, x, y, rad, half, lw, col) {
    if (half < 0.02) return;
    ctx.beginPath();
    ctx.arc(x, y, rad, PI / 2 - half, PI / 2 + half);
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.strokeStyle = col;
    ctx.stroke();
  }

  function ohMouth(ctx, x, y, rx, col, inner) {
    if (rx < 1) return;
    ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 1.3, 0, 0, TAU); ctx.fillStyle = col; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y, rx * 0.55, rx * 0.75, 0, 0, TAU); ctx.fillStyle = inner; ctx.fill();
  }

  function starPath(ctx, x, y, R, ri, rot) {
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = rot - PI / 2 + k * PI / 5;
      const rr = k % 2 ? ri : R;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  }

  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // 1. Happy face
  SCENES.push({
    id: 'd-happy-face',
    name: 'Happy face',
    duration: 50,
    setup() { return {}; },
    draw(ctx, t, w, h) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, B.YELLOW);
      const r = m * 0.36;
      const x = w / 2 + Math.sin(t * TAU / 14) * m * 0.03;
      const giggle = env(t, 38, 50, 2);
      const y = h / 2 + Math.sin(t * TAU / 5) * m * 0.015 - giggle * m * 0.012 * B.wave(t, 1.4);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t * TAU / 11) * 0.08);
      B.circle(ctx, 0, 0, r, B.BLACK);

      const cheeks = seg(t, 32, 38);
      if (cheeks > 0) {
        ctx.globalAlpha = cheeks;
        B.circle(ctx, -r * 0.6, r * 0.2, r * 0.17, B.RED);
        B.circle(ctx, r * 0.6, r * 0.2, r * 0.17, B.RED);
        ctx.globalAlpha = 1;
      }

      const o = env(t, 20, 31, 1.8);
      const bl = B.blink(t, 4, 0.4);
      const look = Math.sin(t * TAU / 9) * env(t, 2, 18, 2);
      const er = r * 0.2;
      B.eye(ctx, -r * 0.36, -r * 0.18, er, { blinkAmt: bl, lookX: look, lookY: -0.4 * o });
      B.eye(ctx, r * 0.36, -r * 0.18, er, { blinkAmt: bl, lookX: look, lookY: -0.4 * o });

      if (o > 0.02) {
        for (let s = -1; s <= 1; s += 2) {
          ctx.beginPath();
          ctx.arc(s * r * 0.36, -r * 0.2 - o * r * 0.12, er * 1.35, PI * 1.25, PI * 1.75);
          ctx.lineWidth = r * 0.07;
          ctx.lineCap = 'round';
          ctx.strokeStyle = B.WHITE;
          ctx.globalAlpha = o;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      const wide = seg(t, 10, 14) * (1 - 0.3 * seg(t, 31, 33)) + 0.3 * seg(t, 36, 40);
      smileArc(ctx, 0, r * 0.05, r * 0.42, (0.18 + 0.17 * wide) * PI * (1 - o), r * 0.1, B.WHITE);
      ohMouth(ctx, 0, r * 0.42, r * 0.13 * o * (1 + 0.12 * Math.sin(t * TAU / 3)), B.WHITE, B.BLACK);
      ctx.restore();
    },
  });

  // 2. Sun
  SCENES.push({
    id: 'd-sun',
    name: 'Sunny sun',
    duration: 50,
    setup() { return {}; },
    draw(ctx, t, w, h) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, B.BLUE);
      const r = m * 0.21;
      const x = w / 2;
      const y = h / 2 + m * 0.65 * (1 - seg(t, 0, 10)) + m * 0.5 * seg(t, 43, 50) + Math.sin(t * TAU / 6) * m * 0.012;
      const rot = t * 0.12;
      const L = r * (0.3 + 0.4 * seg(t, 10, 18));
      const alt = env(t, 22, 40, 3);
      const N = 12;
      ctx.lineWidth = m * 0.045;
      ctx.lineCap = 'round';
      ctx.strokeStyle = B.YELLOW;
      for (let k = 0; k < N; k++) {
        const a = rot + k * TAU / N;
        const len = L * (1 + 0.35 * alt * Math.sin(t * TAU / 6 + k * PI));
        const r0 = r * 1.22;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
        ctx.lineTo(x + Math.cos(a) * (r0 + len), y + Math.sin(a) * (r0 + len));
        ctx.stroke();
      }
      B.circle(ctx, x, y, r * 1.05, B.YELLOW);

      const cheeks = seg(t, 18, 22);
      if (cheeks > 0) {
        ctx.globalAlpha = cheeks;
        B.circle(ctx, x - r * 0.58, y + r * 0.2, r * 0.16, B.RED);
        B.circle(ctx, x + r * 0.58, y + r * 0.2, r * 0.16, B.RED);
        ctx.globalAlpha = 1;
      }
      const bl = Math.max(B.blink(t, 4.2, 0.4), env(t, 34, 38, 1.2) * 0.85);
      const look = Math.sin(t * TAU / 8) * env(t, 12, 30, 2);
      dotEye(ctx, x - r * 0.36, y - r * 0.12, r * 0.2, bl, B.BLACK, B.WHITE, look, 0);
      dotEye(ctx, x + r * 0.36, y - r * 0.12, r * 0.2, bl, B.BLACK, B.WHITE, look, 0);
      const wide = 0.2 + 0.12 * seg(t, 26, 30);
      smileArc(ctx, x, y + r * 0.02, r * 0.45, wide * PI, m * 0.025, B.BLACK);
    },
  });

  // 3. Moon and stars
  SCENES.push({
    id: 'd-moon-stars',
    name: 'Moon and stars',
    duration: 50,
    setup(w, h) {
      const m = Math.min(w, h);
      const R = m * 0.32;
      const sR = m * 0.075;
      const rnd = B.rng(31);
      const stars = [];
      for (let tries = 0; tries < 800 && stars.length < 7; tries++) {
        const sx = B.lerp(sR * 1.4, w - sR * 1.4, rnd());
        const sy = B.lerp(sR * 1.4, h - sR * 1.4, rnd());
        if (Math.hypot(sx - w / 2, sy - h / 2) < R * 1.15 + sR * 1.6) continue;
        let ok = true;
        for (const st of stars) if (Math.hypot(sx - st.x, sy - st.y) < sR * 3) { ok = false; break; }
        if (!ok) continue;
        stars.push({ x: sx, y: sy, per: 3.5 + rnd() * 2, ph: rnd() * 6, sc: 0.85 + rnd() * 0.3, rot: rnd() * 0.6 });
      }
      return { stars };
    },
    draw(ctx, t, w, h, s) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, B.BLACK);
      const R = m * 0.32;
      const sR = m * 0.075;
      const rockAmp = 0.25 * (1 - 0.6 * seg(t, 40, 48));
      ctx.save();
      ctx.translate(w / 2, h / 2 + Math.sin(t * TAU / 10) * m * 0.015);
      ctx.rotate(rockAmp * Math.sin(t * TAU / 8));
      B.circle(ctx, 0, 0, R, B.WHITE);
      B.circle(ctx, R * 0.45, -R * 0.12, R * 0.85, B.BLACK);
      const sleep = seg(t, 42, 47);
      const bl = Math.max(B.blink(t, 4.5, 0.45), sleep);
      dotEye(ctx, -R * 0.7, -R * 0.1, R * 0.14, bl, B.BLACK, B.WHITE, -0.3, 0);
      const ch = seg(t, 20, 24);
      if (ch > 0) {
        ctx.globalAlpha = ch;
        B.circle(ctx, -R * 0.64, R * 0.36, R * 0.13, B.RED);
        ctx.globalAlpha = 1;
      }
      ctx.restore();

      ctx.fillStyle = B.YELLOW;
      for (let i = 0; i < s.stars.length; i++) {
        const st = s.stars[i];
        const grow = seg(t, 3 + i * 4.5, 5.5 + i * 4.5);
        if (grow <= 0) continue;
        const tw = 0.8 + 0.2 * B.wave(t + st.ph, st.per);
        const R2 = sR * st.sc * grow * tw;
        starPath(ctx, st.x, st.y, R2, R2 * 0.45, st.rot + 0.12 * Math.sin(t * TAU / 9 + i));
        ctx.fill();
      }
    },
  });

  // 4. Ladybug
  function ladyX(u, w, R) { return B.lerp(-R * 1.9, w + R * 1.9, u); }
  SCENES.push({
    id: 'd-ladybug',
    name: 'Ladybug',
    duration: 50,
    setup() { return {}; },
    draw(ctx, t, w, h) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, B.WHITE);
      const leafL = Math.min(w * 0.47, m * 0.8), leafH = m * 0.34;
      ctx.beginPath();
      ctx.moveTo(w / 2 - leafL, h / 2);
      ctx.quadraticCurveTo(w / 2, h / 2 - leafH * 2, w / 2 + leafL, h / 2);
      ctx.quadraticCurveTo(w / 2, h / 2 + leafH * 2, w / 2 - leafL, h / 2);
      ctx.fillStyle = B.GREEN; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w / 2 - leafL * 0.85, h / 2);
      ctx.lineTo(w / 2 + leafL * 0.85, h / 2);
      ctx.lineWidth = m * 0.02; ctx.lineCap = 'round'; ctx.strokeStyle = B.WHITE; ctx.stroke();
      const R = m * 0.24;
      const u = 0.5 * seg(t, 0, 13) + 0.5 * seg(t, 34, 48);
      const amp = m * 0.13;
      const x = ladyX(u, w, R);
      const y = h / 2 + amp * Math.sin(u * TAU);
      const dx = (w + R * 3.8);
      const dy = amp * TAU * Math.cos(u * TAU);
      const heading = Math.atan2(dy, dx);
      const open = 0.7 * env(t, 15, 22, 2.5) + env(t, 24.5, 31.5, 2.5);
      const step = Math.sin(u * 60);
      const lw = m * 0.022;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(heading + 0.06 * Math.sin(t * TAU / 5) * env(t, 13, 34, 2));

      ctx.strokeStyle = B.BLACK;
      ctx.lineCap = 'round';
      ctx.lineWidth = m * 0.03;
      for (let s = -1; s <= 1; s += 2) {
        for (let k = -1; k <= 1; k++) {
          const wig = step * (k === 0 ? -1 : 1) * R * 0.15;
          ctx.beginPath();
          ctx.moveTo(k * R * 0.42, s * R * 0.6);
          ctx.lineTo(k * R * 0.42 + wig, s * R * 1.08);
          ctx.stroke();
        }
      }

      const hinge = R * 0.55;
      if (open > 0.02) {
        for (let s = -1; s <= 1; s += 2) {
          ctx.save();
          ctx.translate(hinge, 0);
          ctx.rotate(-s * open * 0.75);
          ctx.beginPath();
          ctx.ellipse(-R * 1.05, s * R * 0.2, R * 1.0, R * 0.42, 0, 0, TAU);
          ctx.fillStyle = B.WHITE; ctx.fill();
          ctx.lineWidth = m * 0.018; ctx.stroke();
          ctx.restore();
        }
      }

      for (let s = -1; s <= 1; s += 2) {
        ctx.save();
        ctx.translate(hinge, 0);
        ctx.rotate(-s * open * 0.5);
        ctx.translate(-hinge, 0);
        ctx.beginPath();
        if (s < 0) ctx.ellipse(0, 0, R, R * 0.88, 0, PI, TAU);
        else ctx.ellipse(0, 0, R, R * 0.88, 0, 0, PI);
        ctx.closePath();
        ctx.fillStyle = B.RED; ctx.fill();
        ctx.lineWidth = lw; ctx.strokeStyle = B.BLACK; ctx.stroke();
        B.circle(ctx, -R * 0.45, s * R * 0.42, R * 0.2, B.BLACK);
        B.circle(ctx, R * 0.12, s * R * 0.55, R * 0.18, B.BLACK);
        B.circle(ctx, -R * 0.05, s * R * 0.2, R * 0.16, B.BLACK);
        ctx.restore();
      }

      const ant = 0.15 * Math.sin(t * TAU / 4);
      ctx.lineWidth = lw;
      for (let s = -1; s <= 1; s += 2) {
        const ax = R * 1.5, ay = s * R * (0.42 + ant * s);
        ctx.beginPath();
        ctx.moveTo(R * 1.05, s * R * 0.12);
        ctx.lineTo(ax, ay);
        ctx.stroke();
        B.circle(ctx, ax, ay, R * 0.17, B.BLACK);
      }
      B.circle(ctx, R * 0.9, 0, R * 0.48, B.BLACK);
      const bl = B.blink(t, 4, 0.4);
      const look = Math.sin(t * TAU / 7) * env(t, 13, 34, 2);
      B.eye(ctx, R * 1.02, -R * 0.2, R * 0.2, { blinkAmt: bl, lookY: look });
      B.eye(ctx, R * 1.02, R * 0.2, R * 0.2, { blinkAmt: bl, lookY: look });
      ctx.restore();
    },
  });

  // 5. Caterpillar
  SCENES.push({
    id: 'd-caterpillar',
    name: 'Caterpillar',
    duration: 50,
    setup() { return { xs: new Float32Array(5), ys: new Float32Array(5) }; },
    draw(ctx, t, w, h, s) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, B.YELLOW);
      const rs = m * 0.095, sp = rs * 1.4, N = 4, L = N * sp;
      const baseY = h / 2 + m * 0.1;
      const xMid = w / 2 + L * 0.5;
      const D1 = Math.min(xMid + rs * 1.5, m * 1.2);
      const D2 = Math.min(w / 2 + L + rs * 3, m * 1.2);
      const distAt = tt => D1 * seg(tt, 0, 18) + D2 * seg(tt, 31, 48);
      const dist = distAt(t);
      const speed = Math.abs(distAt(t + 0.1) - distAt(t - 0.1)) / 0.2;
      const mv = B.clamp(speed / (m * 0.05), 0, 1);
      const xHead = xMid - D1 + dist;
      const phase = dist / (sp * 6);
      const amp = rs * (0.2 + 0.8 * mv);
      const rear = env(t, 19, 30, 3);
      const xs = s.xs, ys = s.ys;
      for (let i = 0; i <= N; i++) {
        const hump = Math.max(0, Math.sin(TAU * phase + i * 0.75));
        const lift = rear * m * 0.16 * Math.pow(Math.max(0, 1 - i / 2.5), 2);
        xs[i] = xHead - i * sp * (1 - 0.1 * hump) - rear * m * 0.03 * Math.max(0, 1 - i / 2.5);
        ys[i] = baseY - amp * hump - lift + Math.sin(t * TAU / 4 + i * 0.6) * m * 0.006;
      }
      const lw = m * 0.022;
      ctx.lineCap = 'round';
      ctx.strokeStyle = B.BLACK;
      ctx.lineWidth = m * 0.025;
      for (let i = 1; i <= N; i++) {
        ctx.beginPath();
        ctx.moveTo(xs[i], ys[i] + rs * 0.8);
        ctx.lineTo(xs[i], ys[i] + rs * 1.35);
        ctx.stroke();
      }
      const cols = [B.BLACK, B.RED, B.WHITE];
      for (let i = N; i >= 1; i--) {
        const c = cols[(i - 1) % 3];
        B.circle(ctx, xs[i], ys[i], rs, c);
        if (c === B.WHITE) {
          ctx.beginPath(); ctx.arc(xs[i], ys[i], rs - lw / 2, 0, TAU);
          ctx.lineWidth = lw; ctx.stroke();
        }
      }
      const hx = xs[0], hy = ys[0] - rs * 0.3;
      const hr = rs * 1.35;
      ctx.lineWidth = lw;
      const wig = 0.2 * Math.sin(t * TAU / 3);
      for (let k = -1; k <= 1; k += 2) {
        const ax = hx + k * hr * 0.55 + wig * hr * 0.4, ay = hy - hr * 1.55;
        ctx.beginPath(); ctx.moveTo(hx + k * hr * 0.3, hy - hr * 0.8); ctx.lineTo(ax, ay); ctx.stroke();
        B.circle(ctx, ax, ay, m * 0.04, B.RED);
      }
      B.circle(ctx, hx, hy, hr, B.BLACK);
      const ch = seg(t, 22, 26);
      if (ch > 0) {
        ctx.globalAlpha = ch;
        B.circle(ctx, hx - hr * 0.6, hy + hr * 0.3, m * 0.035, B.RED);
        B.circle(ctx, hx + hr * 0.6, hy + hr * 0.3, m * 0.035, B.RED);
        ctx.globalAlpha = 1;
      }
      const bl = B.blink(t, 4.3, 0.4);
      const look = 0.7 * (1 - rear) * mv + Math.sin(t * TAU / 6) * rear;
      B.eye(ctx, hx - hr * 0.35, hy - hr * 0.15, hr * 0.32, { blinkAmt: bl, lookX: look });
      B.eye(ctx, hx + hr * 0.35, hy - hr * 0.15, hr * 0.32, { blinkAmt: bl, lookX: look });
      smileArc(ctx, hx, hy + hr * 0.05, hr * 0.45, (0.2 + 0.1 * rear) * PI, lw, B.WHITE);
    },
  });

  // 6. Octopus
  const BUBBLES = [12, 15, 18.5, 33, 35.5, 38];
  function octoPos(t, w, h, m, o) {
    o.x = w / 2 + m * 0.14 * Math.sin(t * TAU / 18) * seg(t, 8, 14);
    o.y = h / 2 - m * 0.12 + m * 0.02 * Math.sin(t * TAU / 4) + m * 0.9 * (1 - seg(t, 0, 12));
  }
  SCENES.push({
    id: 'd-octopus',
    name: 'Octopus',
    duration: 50,
    setup() { return { p: { x: 0, y: 0 }, q: { x: 0, y: 0 }, tx: new Float32Array(10), ty: new Float32Array(10), tr: new Float32Array(10) }; },
    draw(ctx, t, w, h, s) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, B.BLUE);
      octoPos(t, w, h, m, s.p);
      const cx = s.p.x, cy = s.p.y;
      const bias = seg(t, 28, 36) * (1 - seg(t, 44, 49));
      for (let k = 0; k < 6; k++) {
        const side = k < 3 ? -1 : 1;
        let a = PI / 2 - (k - 2.5) * 0.3;
        let px = cx + (k - 2.5) * m * 0.065;
        let py = cy + m * 0.12;
        const curl = Math.sin(t * TAU / 16 + k * 1.1) * 0.08 - side * bias * 0.07;
        for (let j = 0; j < 10; j++) {
          const rj = m * (0.05 - 0.002 * j);
          s.tx[j] = px; s.ty[j] = py; s.tr[j] = rj;
          a += curl;
          px += Math.cos(a) * rj * 1.25;
          py += Math.sin(a) * rj * 1.25;
        }
        for (let j = 9; j >= 0; j--) {
          B.circle(ctx, s.tx[j], s.ty[j], s.tr[j], (j >> 1) % 2 ? B.WHITE : B.RED);
        }
      }
      ctx.beginPath();
      ctx.ellipse(cx, cy - m * 0.05, m * 0.22, m * 0.25, 0, 0, TAU);
      ctx.fillStyle = B.RED; ctx.fill();
      ctx.lineWidth = m * 0.02; ctx.strokeStyle = B.WHITE; ctx.stroke();

      let blow = 0, bubbleUp = 0;
      for (let i = 0; i < BUBBLES.length; i++) {
        const d = t - BUBBLES[i];
        blow = Math.max(blow, B.clamp(1 - Math.abs(d + 0.3) / 0.9, 0, 1));
        if (d > 0 && d < 8) bubbleUp = Math.max(bubbleUp, env(d, 0, 8, 1.5));
      }
      const ch = seg(t, 22, 26);
      if (ch > 0) {
        ctx.globalAlpha = ch;
        B.circle(ctx, cx - m * 0.14, cy + m * 0.03, m * 0.035, B.WHITE);
        B.circle(ctx, cx + m * 0.14, cy + m * 0.03, m * 0.035, B.WHITE);
        ctx.globalAlpha = 1;
      }
      const bl = B.blink(t, 4.4, 0.4);
      B.eye(ctx, cx - m * 0.085, cy - m * 0.08, m * 0.07, { blinkAmt: bl, lookY: -0.8 * bubbleUp });
      B.eye(ctx, cx + m * 0.085, cy - m * 0.08, m * 0.07, { blinkAmt: bl, lookY: -0.8 * bubbleUp });
      const my = cy + m * 0.05;
      smileArc(ctx, cx, my - m * 0.03, m * 0.05, 0.3 * PI * (1 - blow), m * 0.018, B.WHITE);
      ohMouth(ctx, cx, my + m * 0.01, m * 0.03 * blow, B.WHITE, B.BLACK);

      ctx.lineWidth = m * 0.02;
      ctx.strokeStyle = B.WHITE;
      for (let i = 0; i < BUBBLES.length; i++) {
        const a = t - BUBBLES[i];
        if (a <= 0) continue;
        octoPos(BUBBLES[i], w, h, m, s.q);
        const rb = m * (0.06 + 0.02 * (i % 3));
        const by = s.q.y + m * 0.06 - m * 0.07 * a;
        if (by < -rb * 2) continue;
        const bx = s.q.x + m * 0.05 * Math.sin(a * TAU / 5 + i);
        const r = rb * B.easeInOut(a / 1.5);
        ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.stroke();
        if (r > rb * 0.6) {
          ctx.beginPath(); ctx.arc(bx, by, r * 0.6, PI * 1.15, PI * 1.45); ctx.stroke();
        }
      }
    },
  });

  // 7. Car
  function carX(t, w, m) {
    const x0 = -0.52 * m, xm = w / 2, x1 = w + 0.52 * m;
    if (t < 16) return B.lerp(x0, xm, B.easeInOut(t / 16));
    if (t < 32) return xm + m * 0.04 * Math.sin(TAU * (t - 16) / 8) * env(t, 18, 30, 2);
    return B.lerp(xm, x1, B.easeInOut((t - 32) / 16));
  }
  SCENES.push({
    id: 'd-car',
    name: 'Happy car',
    duration: 50,
    setup() { return {}; },
    draw(ctx, t, w, h) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, B.WHITE);
      const gy = h / 2 + m * 0.28;
      ctx.fillStyle = B.BLACK;
      ctx.fillRect(0, gy, w, m * 0.03);

      const x = carX(t, w, m);
      const D = w / 2 + 0.52 * m;
      const k = 0.33 / (D * PI / 32);
      const spin = (x + 0.52 * m) * k;
      const acc = (carX(t + 0.3, w, m) - 2 * x + carX(t - 0.3, w, m)) / 0.09;
      const tilt = B.clamp(-acc / m * 1.5, -0.05, 0.05);
      const bounce = m * (0.02 + 0.02 * seg(t, 22, 25)) * B.wave(t - 17, 1.8) * env(t, 17, 31, 1.5);
      const lw = m * 0.018;

      const u = m * 1.15;
      ctx.save();
      ctx.translate(x, gy);
      ctx.save();
      ctx.translate(0, -bounce - u * 0.12);
      ctx.rotate(tilt);
      ctx.translate(0, u * 0.12);
      ctx.fillStyle = B.RED;
      rrect(ctx, -u * 0.2, -u * 0.52, u * 0.34, u * 0.24, u * 0.07); ctx.fill();
      rrect(ctx, -u * 0.32, -u * 0.34, u * 0.64, u * 0.22, u * 0.06); ctx.fill();
      ctx.fillStyle = B.WHITE;
      rrect(ctx, -u * 0.16, -u * 0.48, u * 0.26, u * 0.15, u * 0.04); ctx.fill();
      ctx.lineWidth = lw; ctx.strokeStyle = B.BLACK; ctx.stroke();
      const bl = B.blink(t, 4, 0.4);
      const look = 0.6 * (1 - env(t, 15, 33, 2));
      dotEye(ctx, -u * 0.08, -u * 0.405, u * 0.045, bl, B.BLACK, B.WHITE, look, 0);
      dotEye(ctx, u * 0.03, -u * 0.405, u * 0.045, bl, B.BLACK, B.WHITE, look, 0);
      B.circle(ctx, u * 0.27, -u * 0.27, u * 0.04, B.YELLOW);
      ctx.beginPath(); ctx.arc(u * 0.27, -u * 0.27, u * 0.04, 0, TAU); ctx.stroke();
      const happy = 0.25 + 0.1 * env(t, 17, 31, 2);
      smileArc(ctx, u * 0.13, -u * 0.27, u * 0.06, happy * PI, u * 0.022, B.BLACK);
      ctx.fillStyle = B.BLACK;
      rrect(ctx, u * 0.26, -u * 0.17, u * 0.08, u * 0.04, u * 0.02); ctx.fill();
      rrect(ctx, -u * 0.34, -u * 0.17, u * 0.08, u * 0.04, u * 0.02); ctx.fill();
      ctx.restore();

      for (let s = -1; s <= 1; s += 2) {
        const wx = s * u * 0.19, wy = -u * 0.1;
        B.circle(ctx, wx, wy, u * 0.1, B.BLACK);
        B.circle(ctx, wx, wy, u * 0.068, B.WHITE);
        ctx.strokeStyle = B.BLACK;
        ctx.lineWidth = u * 0.028;
        ctx.lineCap = 'butt';
        for (let q = 0; q < 2; q++) {
          const a = spin + q * PI / 2;
          ctx.beginPath();
          ctx.moveTo(wx - Math.cos(a) * u * 0.068, wy - Math.sin(a) * u * 0.068);
          ctx.lineTo(wx + Math.cos(a) * u * 0.068, wy + Math.sin(a) * u * 0.068);
          ctx.stroke();
        }
        B.circle(ctx, wx, wy, u * 0.03, B.BLACK);
      }
      ctx.restore();
    },
  });

  // 8. Balloons
  SCENES.push({
    id: 'd-balloons',
    name: 'Balloons',
    duration: 50,
    setup(w, h) {
      const m = Math.min(w, h);
      const rnd = B.rng(17);
      const lanes = [1, 4, 0, 3, 5, 2];
      const launch = [0, 3.5, 8, 12.5, 17, 21.5];
      return {
        balloons: lanes.map((ln, i) => ({
          x: B.lerp(m * 0.17, w - m * 0.17, ln / 5),
          launch: launch[i],
          kind: i,
          sc: 0.95 + 0.2 * rnd(),
          ph: rnd() * TAU,
          per: 5 + rnd() * 2,
        })),
      };
    },
    draw(ctx, t, w, h, s) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, B.BLACK);
      const strLen = m * 0.28;
      const lw = m * 0.02;
      for (let i = s.balloons.length - 1; i >= 0; i--) {
        const b = s.balloons[i];
        const a = t - b.launch;
        if (a < 0) continue;
        const rx = m * 0.13 * b.sc, ry = rx * 1.22;
        const y0 = h + ry + m * 0.05, y1 = -ry - strLen - m * 0.05;
        const y = B.lerp(y0, y1, a / 28);
        if (a > 28) continue;
        const swayAmp = 1 + 0.6 * seg(t, 20, 30);
        const sw = Math.sin(a * TAU / b.per + b.ph);
        const x = b.x + m * 0.04 * swayAmp * sw;
        const tilt = 0.1 * swayAmp * Math.cos(a * TAU / b.per + b.ph);
        const kx = x - Math.sin(tilt) * ry, ky = y + Math.cos(tilt) * ry;

        ctx.beginPath();
        ctx.moveTo(kx, ky);
        ctx.quadraticCurveTo(kx - m * 0.05 * sw, ky + strLen * 0.5, kx + m * 0.02 * sw, ky + strLen);
        ctx.lineWidth = m * 0.016; ctx.lineCap = 'round'; ctx.strokeStyle = B.WHITE; ctx.stroke();

        const base = [B.WHITE, B.RED, B.YELLOW, B.RED, B.YELLOW, B.WHITE][b.kind];
        const ink = base === B.RED ? B.WHITE : B.BLACK;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(tilt);
        ctx.beginPath();
        ctx.moveTo(0, ry * 0.92);
        ctx.lineTo(-rx * 0.22, ry * 1.12);
        ctx.lineTo(rx * 0.22, ry * 1.12);
        ctx.closePath();
        ctx.fillStyle = base; ctx.fill();
        if (base === B.RED) { ctx.lineWidth = lw; ctx.strokeStyle = B.WHITE; ctx.stroke(); }

        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
        ctx.fillStyle = base; ctx.fill();
        ctx.save();
        ctx.clip();
        if (b.kind === 0 || b.kind === 3) {
          const dr = rx * 0.27;
          B.circle(ctx, -rx * 0.42, -ry * 0.35, dr, ink);
          B.circle(ctx, rx * 0.4, -ry * 0.4, dr, ink);
          B.circle(ctx, 0, ry * 0.05, dr, ink);
          B.circle(ctx, -rx * 0.45, ry * 0.45, dr, ink);
          B.circle(ctx, rx * 0.45, ry * 0.42, dr, ink);
        } else if (b.kind === 1) {
          ctx.fillStyle = ink;
          ctx.fillRect(-rx, -ry * 0.45, rx * 2, ry * 0.24);
          ctx.fillRect(-rx, ry * 0.2, rx * 2, ry * 0.24);
        } else if (b.kind === 4) {
          ctx.beginPath();
          for (let z = 0; z <= 6; z++) {
            const zx = -rx + z * rx / 3, zy = (z % 2 ? -1 : 1) * ry * 0.18;
            if (z) ctx.lineTo(zx, zy); else ctx.moveTo(zx, zy);
          }
          ctx.lineWidth = m * 0.035; ctx.lineJoin = 'round'; ctx.strokeStyle = B.BLACK; ctx.stroke();
        } else {
          const bl = B.blink(t + b.ph, 4.2, 0.4);
          const er = rx * 0.28;
          if (base !== B.RED) {
            dotEye(ctx, -rx * 0.38, -ry * 0.15, er, bl, B.BLACK, B.WHITE, 0, 0);
            dotEye(ctx, rx * 0.38, -ry * 0.15, er, bl, B.BLACK, B.WHITE, 0, 0);
          } else {
            B.eye(ctx, -rx * 0.38, -ry * 0.15, er, { blinkAmt: bl });
            B.eye(ctx, rx * 0.38, -ry * 0.15, er, { blinkAmt: bl });
          }
          B.circle(ctx, -rx * 0.62, ry * 0.2, rx * 0.17, B.RED);
          B.circle(ctx, rx * 0.62, ry * 0.2, rx * 0.17, B.RED);
          smileArc(ctx, 0, ry * 0.05, rx * 0.38, 0.28 * PI, m * 0.02, ink);
        }
        ctx.restore();
        if (base === B.RED) {
          ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
          ctx.lineWidth = lw; ctx.strokeStyle = B.WHITE; ctx.stroke();
        }
        ctx.restore();
      }
    },
  });
})();
