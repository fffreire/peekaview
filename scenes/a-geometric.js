(function () {
  const B = window.BABY;
  const TAU = B.TAU;
  const DEG = Math.PI / 180;
  const ease = B.easeInOut;
  const between = (t, a, len) => ease((t - a) / len);

  function polyPath(ctx, cx, cy, r, n, rot) {
    for (let i = 0; i < n; i++) {
      const a = rot + (i * TAU) / n - Math.PI / 2;
      const x = cx + r * Math.cos(a);
      const y = cy + r * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function starPath(ctx, cx, cy, ro, ri, n, rot) {
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? ri : ro;
      const a = rot + (i * Math.PI) / n - Math.PI / 2;
      const x = cx + r * Math.cos(a);
      const y = cy + r * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  SCENES.push({
    id: 'a-checker-breathe',
    name: 'Breathing checkerboard',
    duration: 50,
    setup(w, h) {
      const m = Math.min(w, h);
      return { m, c: m * 0.14 };
    },
    draw(ctx, t, w, h, s) {
      B.bg(ctx, w, h, B.WHITE);
      const c = s.c * (1 + 0.08 * Math.sin((TAU * t) / 14));
      const sq = 0.6 + 0.4 * B.wave(t + 5, 10);
      const rot = (Math.PI / 4) * (between(t, 14, 10) - between(t, 34, 10));
      const n = Math.ceil(Math.hypot(w, h) / 2 / c) + 1;
      const hs = (c * sq) / 2;
      ctx.translate(w / 2, h / 2);
      ctx.rotate(rot);
      ctx.fillStyle = B.BLACK;
      ctx.beginPath();
      for (let i = -n; i <= n; i++) {
        for (let j = -n; j <= n; j++) {
          if ((i + j) & 1 || (i === 0 && j === 0)) continue;
          ctx.rect(i * c - hs, j * c - hs, hs * 2, hs * 2);
        }
      }
      ctx.fill();
      const rs = (c * (0.75 + 0.3 * B.wave(t, 6))) / 2;
      ctx.rotate(-rot * 0.5);
      ctx.fillStyle = B.RED;
      ctx.fillRect(-rs, -rs, rs * 2, rs * 2);
    },
  });

  SCENES.push({
    id: 'a-bullseye',
    name: 'Bullseye rings',
    duration: 50,
    setup(w, h) {
      const m = Math.min(w, h);
      return { m, rw: m * 0.085 };
    },
    draw(ctx, t, w, h, s) {
      const { m, rw } = s;
      B.bg(ctx, w, h, B.YELLOW);
      const d = 0.6 * rw * (t / 2 - (25 / (4 * Math.PI)) * Math.sin((TAU * t) / 25));
      const p = d % (2 * rw);
      const drift = between(t, 20, 6) * (1 - between(t, 40, 6));
      const cx = w / 2 + m * 0.1 * drift * Math.sin((TAU * (t - 20)) / 20);
      const cy = h / 2 + m * 0.06 * drift * Math.sin((TAU * (t - 20)) / 10);
      const R = Math.hypot(w, h) / 2 + m * 0.2 + 2 * rw;
      const kmax = Math.ceil(R / rw) + 1;
      for (let k = kmax; k >= -1; k--) {
        const r = p + k * rw;
        if (r <= 0) continue;
        B.circle(ctx, cx, cy, r, k & 1 ? B.YELLOW : B.BLACK);
      }
      const rc = m * (0.055 + 0.025 * B.wave(t, 7) + 0.05 * B.wave(t, 50));
      B.circle(ctx, cx, cy, rc + m * 0.025, B.YELLOW);
      B.circle(ctx, cx, cy, rc, B.RED);
    },
  });

  SCENES.push({
    id: 'a-spiral',
    name: 'Turning spiral',
    duration: 50,
    setup(w, h) {
      const m = Math.min(w, h);
      return { m, R: Math.hypot(w, h) / 2 + m * 0.3 };
    },
    draw(ctx, t, w, h, s) {
      const { m, R } = s;
      B.bg(ctx, w, h, B.WHITE);
      const b = m * 0.18 * (1 + 0.08 * Math.sin((TAU * t) / 20));
      const rot = 12 * DEG * (25 / Math.PI) * Math.sin((Math.PI * t) / 25);
      const thetaMax = TAU * (R / b + 1);
      const step = TAU / 64;
      const cx = w / 2;
      const cy = h / 2;
      ctx.fillStyle = B.BLACK;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let th = 0; th <= thetaMax; th += step) {
        const r = (b * th) / TAU;
        ctx.lineTo(cx + r * Math.cos(th + rot), cy + r * Math.sin(th + rot));
      }
      for (let th = thetaMax; th >= 0; th -= step) {
        const r = Math.max(0, (b * th) / TAU - b / 2);
        ctx.lineTo(cx + r * Math.cos(th + rot), cy + r * Math.sin(th + rot));
      }
      ctx.closePath();
      ctx.fill();
      const rc = m * (0.06 + 0.03 * B.wave(t, 8) + 0.03 * B.wave(t, 50));
      B.circle(ctx, cx, cy, rc + m * 0.025, B.WHITE);
      B.circle(ctx, cx, cy, rc, B.RED);
    },
  });

  SCENES.push({
    id: 'a-concentric-squares',
    name: 'Twisting squares',
    duration: 50,
    setup(w, h) {
      return { m: Math.min(w, h), n: 8 };
    },
    draw(ctx, t, w, h, s) {
      const { m, n } = s;
      B.bg(ctx, w, h, B.BLACK);
      const scale = 1 + 0.3 * between(t, 18, 10) - 0.3 * between(t, 36, 10);
      const S = m * 0.9 * scale;
      const amp = 40 * DEG * between(t, 0, 8);
      const theta = amp * Math.sin((TAU * t) / 24);
      ctx.translate(w / 2, h / 2);
      for (let k = 0; k < n; k++) {
        const side = S * (1 - k / n);
        const a = (k & 1 ? -1 : 1) * theta;
        ctx.save();
        ctx.rotate(a);
        if (k === n - 1) {
          const rim = side + m * 0.06;
          ctx.fillStyle = B.BLACK;
          ctx.fillRect(-rim / 2, -rim / 2, rim, rim);
        }
        ctx.fillStyle = k === n - 1 ? B.YELLOW : k & 1 ? B.RED : B.WHITE;
        ctx.fillRect(-side / 2, -side / 2, side, side);
        ctx.restore();
      }
    },
  });

  SCENES.push({
    id: 'a-dots-drift',
    name: 'Drifting polka dots',
    duration: 50,
    setup(w, h) {
      const m = Math.min(w, h);
      const rand = B.rng(4242);
      const colors = [B.WHITE, B.RED, B.YELLOW, B.WHITE, B.RED];
      const dots = colors.map((color, i) => ({
        color,
        r: m * (0.09 + 0.05 * rand()),
        px: Math.max(32 + 12 * rand(), Math.PI / 0.1),
        py: Math.max(24 + 12 * rand(), (h * Math.PI) / (0.1 * w)),
        phx: TAU * rand(),
        phy: TAU * rand(),
        pb: 5 + 3 * rand(),
        tin: 1 + 2.5 * i,
        tout: 42 + 1.2 * i,
      }));
      return { m, dots };
    },
    draw(ctx, t, w, h, s) {
      B.bg(ctx, w, h, B.BLACK);
      const inner = between(t, 15, 3) * (1 - between(t, 32, 3));
      for (const d of s.dots) {
        const grow = between(t, d.tin, 2) * (1 - between(t, d.tout, 2));
        if (grow <= 0) continue;
        const r = d.r * grow * (0.94 + 0.12 * B.wave(t, d.pb));
        const x = d.r + (w - 2 * d.r) * (0.5 - 0.5 * Math.cos((TAU * t) / d.px + d.phx));
        const y = d.r + (h - 2 * d.r) * (0.5 - 0.5 * Math.cos((TAU * t) / d.py + d.phy));
        const red = d.color === B.RED;
        if (red) B.circle(ctx, x, y, r + s.m * 0.025 * grow, B.WHITE);
        B.circle(ctx, x, y, r, d.color);
        if (inner > 0) B.circle(ctx, x, y, r * 0.45 * inner, red ? B.WHITE : B.BLACK);
      }
    },
  });

  SCENES.push({
    id: 'a-zigzag',
    name: 'Sliding zigzags',
    duration: 50,
    setup(w, h) {
      const m = Math.min(w, h);
      const bh = m * 0.12;
      return { m, bh, L: m * 0.32, kn: Math.ceil(h / 2 / bh) + 2 };
    },
    draw(ctx, t, w, h, s) {
      const { m, bh, L, kn } = s;
      B.bg(ctx, w, h, B.WHITE);
      const A = m * 0.045 * between(t, 0, 8) * (1 - between(t, 42, 6));
      const X = 0.35 * bh * (25 / Math.PI) * Math.sin((Math.PI * t) / 25);
      const g = between(t, 16, 8) * (1 - between(t, 30, 8));
      const half = L / 2;
      const line = (k, forward) => {
        const o = X + k * L * 0.18 * g;
        const y = h / 2 + k * bh;
        const j0 = Math.floor((-L - o) / half);
        const j1 = Math.ceil((w + L - o) / half);
        if (forward) {
          for (let j = j0; j <= j1; j++) ctx.lineTo(o + j * half, y + (j & 1 ? A : -A));
        } else {
          for (let j = j1; j >= j0; j--) ctx.lineTo(o + j * half, y + (j & 1 ? A : -A));
        }
      };
      const band = k => {
        ctx.moveTo(-L * 2, h / 2 + k * bh);
        line(k, true);
        line(k + 1, false);
        ctx.closePath();
      };
      ctx.fillStyle = B.BLACK;
      ctx.beginPath();
      for (let k = -kn; k < kn; k++) {
        if (k & 1 || k === -2) continue;
        band(k);
      }
      ctx.fill();
      ctx.fillStyle = B.RED;
      ctx.beginPath();
      band(-2);
      ctx.fill();
      ctx.fillStyle = B.YELLOW;
      ctx.beginPath();
      band(1);
      ctx.fill();
    },
  });

  SCENES.push({
    id: 'a-starburst',
    name: 'Starburst',
    duration: 50,
    setup(w, h) {
      const m = Math.min(w, h);
      return { m, R: Math.hypot(w, h) / 2 + m * 0.1, n: 16 };
    },
    draw(ctx, t, w, h, s) {
      const { m, R, n } = s;
      B.bg(ctx, w, h, B.YELLOW);
      const rot = 8 * DEG * (25 / Math.PI) * Math.sin((Math.PI * t) / 25);
      const twist = 0.9 * B.wave(t, 50);
      const da = TAU / n;
      const steps = 24;
      const cx = w / 2;
      const cy = h / 2;
      ctx.fillStyle = B.BLACK;
      ctx.beginPath();
      for (let i = 0; i < n; i += 2) {
        const a0 = rot + i * da;
        ctx.moveTo(cx, cy);
        for (let k = 1; k <= steps; k++) {
          const r = (R * k) / steps;
          const a = a0 + (twist * r) / m;
          ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
        }
        for (let k = steps; k >= 1; k--) {
          const r = (R * k) / steps;
          const a = a0 + da + (twist * r) / m;
          ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
        }
        ctx.closePath();
      }
      ctx.fill();
      const rc = m * (0.1 + 0.06 * B.wave(t, 8));
      B.circle(ctx, cx, cy, rc + m * 0.03, B.WHITE);
      B.circle(ctx, cx, cy, rc, B.BLUE);
    },
  });

  const PARADE = ['circle', 'square', 'triangle', 'star'];
  SCENES.push({
    id: 'a-shape-parade',
    name: 'Shape parade',
    duration: 50,
    setup(w, h) {
      return { m: Math.min(w, h) };
    },
    draw(ctx, t, w, h, s) {
      const { m } = s;
      B.bg(ctx, w, h, B.BLUE);
      const size = m * 0.52;
      const D = w / 2 + size * 0.6;
      const T = 9;
      const HOLD = 3;
      for (let i = 0; i < PARADE.length; i++) {
        const lt = t - (0.3 + 9.5 * i);
        if (lt <= 0 || lt >= T * 2 + HOLD) continue;
        let x;
        if (lt < T) x = -size * 0.6 + D * ease(lt / T);
        else if (lt < T + HOLD) x = w / 2;
        else x = w / 2 + D * ease((lt - T - HOLD) / T);
        const y = h / 2 + m * 0.03 * Math.sin((TAU * lt) / 4);
        const k = 1 + 0.08 * B.wave(lt, 3.5);
        const rot = 10 * DEG * lt;
        const kind = PARADE[i];
        if (kind === 'square') B.circle(ctx, x, y, size * 0.68 * k, B.WHITE);
        ctx.beginPath();
        if (kind === 'circle') {
          ctx.arc(x, y, size * 0.5 * k, 0, TAU);
          ctx.fillStyle = B.WHITE;
        } else if (kind === 'square') {
          polyPath(ctx, x, y, size * 0.5 * Math.SQRT2 * 0.85 * k, 4, rot + Math.PI / 4);
          ctx.fillStyle = B.RED;
        } else if (kind === 'triangle') {
          polyPath(ctx, x, y + size * 0.08, size * 0.6 * k, 3, rot);
          ctx.fillStyle = B.WHITE;
        } else {
          starPath(ctx, x, y, size * 0.58 * k, size * 0.26 * k, 5, rot);
          ctx.fillStyle = B.YELLOW;
        }
        ctx.fill();
        if (kind === 'circle') B.circle(ctx, x, y, size * 0.17 * k, B.RED);
      }
    },
  });

  SCENES.push({
    id: 'a-kaleidoscope',
    name: 'Kaleidoscope',
    duration: 50,
    setup(w, h) {
      return { m: Math.min(w, h) };
    },
    draw(ctx, t, w, h, s) {
      const { m } = s;
      B.bg(ctx, w, h, B.BLACK);
      ctx.translate(w / 2, h / 2);
      const rot = 4 * DEG * t;
      const open = between(t, 0, 6);

      const petalLen = m * (0.3 + 0.05 * Math.sin((TAU * t) / 17)) * open;
      const petalHalf = (12 + 12 * B.wave(t, 20)) * DEG;
      ctx.fillStyle = B.WHITE;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = rot + (k * TAU) / 6;
        ctx.moveTo(0, 0);
        ctx.lineTo(petalLen * Math.cos(a - petalHalf), petalLen * Math.sin(a - petalHalf));
        ctx.lineTo(petalLen * Math.cos(a + petalHalf), petalLen * Math.sin(a + petalHalf));
        ctx.closePath();
      }
      ctx.fill();

      const tri = between(t, 10, 4) * (0.85 + 0.15 * Math.sin((TAU * t) / 13));
      if (tri > 0) {
        const r0 = m * 0.43;
        const r1 = m * (0.43 - 0.17 * tri);
        const hw = m * 0.07 * tri;
        ctx.fillStyle = B.YELLOW;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = rot + ((k + 0.5) * TAU) / 6;
          const c = Math.cos(a);
          const sn = Math.sin(a);
          ctx.moveTo(r1 * c, r1 * sn);
          ctx.lineTo(r0 * c - hw * sn, r0 * sn + hw * c);
          ctx.lineTo(r0 * c + hw * sn, r0 * sn - hw * c);
          ctx.closePath();
        }
        ctx.fill();
      }

      const ring = between(t, 4, 4);
      const ringR = m * 0.06 * ring * (0.8 + 0.2 * B.wave(t, 11));
      if (ringR > 0) {
        ctx.fillStyle = B.WHITE;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = -rot * 0.5 + (k * TAU) / 6;
          const x = m * 0.41 * Math.cos(a);
          const y = m * 0.41 * Math.sin(a);
          ctx.moveTo(x + ringR, y);
          ctx.arc(x, y, ringR, 0, TAU);
        }
        ctx.fill();
      }

      const swap = Math.sin((TAU * (t - 2)) / 24);
      const cr = m * (0.03 + 0.03 * Math.abs(swap)) * between(t, 2, 3);
      if (cr > 0) {
        const r1 = m * (0.24 + 0.04 * Math.sin((TAU * t) / 15));
        const off = (10 + 10 * B.wave(t, 19)) * DEG;
        ctx.fillStyle = swap > 0 ? B.YELLOW : B.WHITE;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const base = rot + ((k + 0.5) * TAU) / 6;
          for (let sgn = -1; sgn <= 1; sgn += 2) {
            const a = base + sgn * off;
            const x = r1 * Math.cos(a);
            const y = r1 * Math.sin(a);
            ctx.moveTo(x + cr, y);
            ctx.arc(x, y, cr, 0, TAU);
          }
        }
        ctx.fill();
      }

      const dot = m * 0.03 * open;
      if (dot > 0) {
        ctx.fillStyle = B.RED;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = rot + (k * TAU) / 6;
          const x = petalLen * 0.62 * Math.cos(a);
          const y = petalLen * 0.62 * Math.sin(a);
          ctx.moveTo(x + dot, y);
          ctx.arc(x, y, dot, 0, TAU);
        }
        ctx.fill();
      }

      const rc = m * (0.06 + 0.025 * B.wave(t, 9));
      B.circle(ctx, 0, 0, rc + m * 0.025, B.WHITE);
      B.circle(ctx, 0, 0, rc, B.RED);
    },
  });
})();
