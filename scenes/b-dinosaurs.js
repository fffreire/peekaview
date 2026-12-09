(function () {
  const B = window.BABY;
  const K = B.BLACK, W = B.WHITE, R = B.RED;
  const TAU = B.TAU, PI = Math.PI;
  let MR = 2, LW = 2, BC = B.BLACK;

  function mins(w, h) { const m = Math.min(w, h); MR = m * 0.016; LW = m * 0.016; return m; }
  const mr = r => Math.max(r, MR);
  const fz = f => (Math.abs(f) < 0.02 ? (f < 0 ? -0.02 : 0.02) : f);
  const bump = p => (p > 0 && p < 1 ? 0.5 - 0.5 * Math.cos(TAU * p) : 0);

  function ell(ctx, x, y, rx, ry, rot, fill) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(rx, 0.5), Math.max(ry, 0.5), rot, 0, TAU);
    ctx.fillStyle = fill; ctx.fill();
  }
  function dot(ctx, x, y, r, fill) { B.circle(ctx, x, y, mr(r), fill); }
  function tri(ctx, ax, ay, bx, by, cx, cy, fill) {
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  }
  function line(ctx, x1, y1, x2, y2, wd, col) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.lineWidth = Math.max(wd, LW); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke();
  }
  function smile(ctx, x, y, r, col) {
    ctx.beginPath(); ctx.arc(x, y, r, 0.2 * PI, 0.8 * PI);
    ctx.lineWidth = Math.max(r * 0.35, LW); ctx.strokeStyle = col || R; ctx.lineCap = 'round'; ctx.stroke();
  }
  function eyeOn(ctx, x, y, r, t, off, look, ring) {
    r = Math.max(r, MR * 1.2);
    if (ring) B.circle(ctx, x, y, r + Math.max(r * 0.3, LW), K);
    B.eye(ctx, x, y, r, { blinkAmt: B.blink(t + (off || 0), 4.5, 0.3), lookX: look || 0 });
  }
  function track(t, k) {
    if (t <= k[0]) return k[1];
    for (let i = 2; i < k.length; i += 2) {
      if (t <= k[i]) { const a = k[i - 2]; return B.lerp(k[i - 1], k[i + 1], B.easeInOut((t - a) / (k[i] - a))); }
    }
    return k[k.length - 1];
  }
  function speed(t, k) { return (track(t + 0.05, k) - track(t - 0.05, k)) * 10; }
  function ground(ctx, w, gy, m, col) { ctx.fillStyle = col || K; ctx.fillRect(0, gy - m * 0.004, w, m * 0.02); }
  function leg(ctx, hx, hy, dx, lift, wd) {
    const fx = hx + dx;
    line(ctx, hx, hy, fx, -lift - wd * 0.5, wd, BC);
    ell(ctx, fx + wd * 0.25, -lift - wd * 0.28, wd * 0.62, wd * 0.3, 0, BC);
  }

  function look(o) {
    BC = o.c || K;
    return { c: BC, s1: o.s1 || W, s2: o.s2 || R, sm: o.sm || R, ring: !!o.ring };
  }

  function trex(ctx, x, gy, u, face, ph, amt, t, o) {
    const L = look(o), C = L.c;
    const arm = o.arm || 0, tilt = o.tilt || 0, off = o.off || 0;
    ctx.save(); ctx.translate(x, gy); ctx.scale(fz(face), 1);
    const s = Math.sin(ph), c = Math.cos(ph);
    const bob = -0.035 * u * amt * (0.5 - 0.5 * Math.cos(2 * ph));
    const sw = s * 0.16 * u * amt, lw = 0.26 * u;
    leg(ctx, -0.3 * u, -0.6 * u + bob, -sw, Math.max(0, -c) * 0.08 * u * amt, lw);
    leg(ctx, 0.02 * u, -0.6 * u + bob, sw, Math.max(0, c) * 0.08 * u * amt, lw);
    const sway = Math.sin(t * 1.1) * 0.06 * u;
    tri(ctx, -0.35 * u, -1.05 * u + bob, -0.45 * u, -0.5 * u + bob, -1.3 * u, -0.42 * u + bob + sway, C);
    ell(ctx, 0, -0.8 * u + bob, 0.62 * u, 0.48 * u, 0, C);
    ell(ctx, 0.38 * u, -1.12 * u + bob, 0.28 * u, 0.36 * u, -0.35, C);
    const wig = arm * 0.07 * u * Math.sin(t * TAU / 1.1);
    line(ctx, 0.45 * u, -0.72 * u + bob, 0.78 * u, -0.66 * u + bob - wig, 0.1 * u, C);
    line(ctx, 0.5 * u, -0.8 * u + bob, 0.84 * u, -0.8 * u + bob + wig, 0.1 * u, C);
    ctx.save(); ctx.translate(0.62 * u, -1.45 * u + bob); ctx.rotate(tilt);
    ell(ctx, 0, 0, 0.45 * u, 0.32 * u, 0, C);
    eyeOn(ctx, 0.05 * u, -0.08 * u, 0.14 * u, t, off, o.look || 0, L.ring);
    smile(ctx, 0.2 * u, 0.02 * u, 0.16 * u, L.sm);
    ctx.restore();
    dot(ctx, -0.2 * u, -0.98 * u + bob, 0.11 * u, L.s1);
    dot(ctx, 0.12 * u, -0.64 * u + bob, 0.09 * u, L.s2);
    dot(ctx, -0.38 * u, -0.66 * u + bob, 0.075 * u, L.s1);
    dot(ctx, 0.17 * u, -1.0 * u + bob, 0.07 * u, L.s2);
    ctx.restore();
  }

  function longneck(ctx, x, gy, u, face, ph, amt, t, o) {
    const L = look(o), C = L.c;
    ctx.save(); ctx.translate(x, gy); ctx.scale(fz(face), 1);
    const s = Math.sin(ph), c = Math.cos(ph);
    const bob = -0.03 * u * amt * (0.5 - 0.5 * Math.cos(2 * ph));
    const sw = s * 0.14 * u * amt, lw = 0.24 * u;
    const la = Math.max(0, c) * 0.07 * u * amt, lb = Math.max(0, -c) * 0.07 * u * amt;
    leg(ctx, -0.25 * u, -0.6 * u + bob, -sw, lb, lw);
    leg(ctx, 0.52 * u, -0.6 * u + bob, -sw, lb, lw);
    leg(ctx, -0.5 * u, -0.6 * u + bob, sw, la, lw);
    leg(ctx, 0.3 * u, -0.6 * u + bob, sw, la, lw);
    const sway = Math.sin(t * 0.9) * 0.07 * u;
    tri(ctx, -0.6 * u, -1.0 * u + bob, -0.55 * u, -0.55 * u + bob, -1.55 * u, -0.5 * u + bob + sway, C);
    ell(ctx, 0, -0.8 * u + bob, 0.8 * u, 0.45 * u, 0, C);
    const hx = o.hx * u, hy = o.hy * u + bob;
    ctx.beginPath(); ctx.moveTo(0.55 * u, -0.95 * u + bob);
    ctx.quadraticCurveTo(0.9 * u, hy * 0.5 - 0.5 * u, hx, hy);
    ctx.lineWidth = Math.max(0.26 * u, LW); ctx.strokeStyle = C; ctx.lineCap = 'round'; ctx.stroke();
    ell(ctx, hx + 0.1 * u, hy, 0.3 * u, 0.19 * u, 0, C);
    eyeOn(ctx, hx + 0.08 * u, hy - 0.04 * u, 0.12 * u, t, o.off || 0, o.look || 0, L.ring);
    smile(ctx, hx + 0.24 * u, hy - 0.01 * u, 0.09 * u, L.sm);
    dot(ctx, -0.3 * u, -0.95 * u + bob, 0.12 * u, L.s1);
    dot(ctx, 0.15 * u, -0.9 * u + bob, 0.1 * u, L.s2);
    dot(ctx, 0.42 * u, -0.7 * u + bob, 0.08 * u, L.s1);
    dot(ctx, -0.08 * u, -0.6 * u + bob, 0.07 * u, L.s2);
    ctx.restore();
  }

  function stego(ctx, x, gy, u, face, ph, amt, t, o) {
    const L = look(o), C = L.c, P = o.acc || R;
    ctx.save(); ctx.translate(x, gy); ctx.scale(fz(face), 1);
    const s = Math.sin(ph), c = Math.cos(ph);
    const bob = -0.03 * u * amt * (0.5 - 0.5 * Math.cos(2 * ph));
    const cy = -0.72 * u + bob;
    for (let i = 0; i < 5; i++) {
      const a = PI * (0.82 - i * 0.155);
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = 0.75 * u * ca * 0.9, py = cy - 0.45 * u * sa * 0.9;
      let nx = ca * 0.45, ny = -sa * 0.75;
      const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      const hgt = (0.22 + 0.26 * o.rise[i]) * u + 0.05 * u, hb = 0.14 * u;
      tri(ctx, px - ny * hb, py + nx * hb, px + ny * hb, py - nx * hb, px + nx * hgt * 1.4, py + ny * hgt * 1.4, P);
    }
    const sway = Math.sin(t * 0.9) * (o.swish || 0.05) * u;
    tri(ctx, -0.6 * u, -0.9 * u + bob, -0.55 * u, -0.5 * u + bob, -1.45 * u, -0.7 * u + bob + sway, C);
    tri(ctx, -1.05 * u, -0.78 * u + bob + sway * 0.6, -1.2 * u, -0.74 * u + bob + sway * 0.7, -1.18 * u, -1.02 * u + bob + sway * 0.7, P);
    tri(ctx, -1.22 * u, -0.73 * u + bob + sway * 0.8, -1.38 * u, -0.71 * u + bob + sway * 0.9, -1.42 * u, -0.96 * u + bob + sway * 0.9, P);
    const sw = s * 0.13 * u * amt, lw = 0.24 * u;
    const la = Math.max(0, c) * 0.06 * u * amt, lb = Math.max(0, -c) * 0.06 * u * amt;
    leg(ctx, -0.2 * u, -0.5 * u + bob, -sw, lb, lw);
    leg(ctx, 0.48 * u, -0.5 * u + bob, -sw, lb, lw);
    leg(ctx, -0.45 * u, -0.5 * u + bob, sw, la, lw);
    leg(ctx, 0.25 * u, -0.5 * u + bob, sw, la, lw);
    ell(ctx, 0, cy, 0.75 * u, 0.45 * u, 0, C);
    line(ctx, 0.55 * u, -0.7 * u + bob, 0.88 * u, -0.55 * u + bob, 0.26 * u, C);
    ell(ctx, 0.95 * u, -0.5 * u + bob, 0.27 * u, 0.19 * u, 0, C);
    eyeOn(ctx, 0.95 * u, -0.56 * u + bob, 0.11 * u, t, o.off || 0, o.look || 0, L.ring);
    smile(ctx, 1.06 * u, -0.5 * u + bob, 0.08 * u, L.sm);
    dot(ctx, -0.25 * u, -0.75 * u + bob, 0.1 * u, L.s1);
    dot(ctx, 0.2 * u, -0.82 * u + bob, 0.09 * u, L.s1);
    dot(ctx, -0.02 * u, -0.52 * u + bob, 0.07 * u, L.s1);
    ctx.restore();
  }

  // 1. T-rex walk
  SCENES.push({
    id: 'b-trex-walk', name: 'T-rex walk', duration: 50,
    setup(w, h) {
      const m = Math.min(w, h), u = Math.min(0.36 * m, w / 2.6);
      return {
        u, gy: h / 2 + 0.88 * u,
        xa: [0, -1.4 * u, 13, 0.5 * w, 24, 0.5 * w, 37, w + 1.4 * u],
        xb: [37.5, w + 1.4 * u, 50, 0.52 * w],
        arm: [12.6, 0, 13.6, 1, 18, 1, 19, 0, 20, 0, 20.8, 1, 23.4, 1, 24.2, 0, 47.5, 0, 49, 1],
        stop: [12, 0, 13.5, 1, 22.5, 1, 24, 0],
      };
    },
    draw(ctx, t, w, h, s) {
      const m = mins(w, h); B.bg(ctx, w, h, W);
      ground(ctx, w, s.gy, m);
      const back = t >= 37.5, k = back ? s.xb : s.xa, face = back ? -1 : 1;
      const x = track(t, k), amt = B.clamp(Math.abs(speed(t, k)) / (0.04 * w), 0, 1);
      const st = back ? 0 : track(t, s.stop);
      trex(ctx, x, s.gy, s.u, face, TAU * x * face / (0.9 * s.u), amt, t, {
        s1: R, s2: R, arm: track(t, s.arm), tilt: 0.12 * Math.sin(TAU * t / 4) * st, look: 0.5 * st * Math.sin(TAU * t / 7),
      });
    },
  });

  // 2. Longneck nibbles a leaf
  SCENES.push({
    id: 'b-longneck', name: 'Longneck and leaf', duration: 50,
    setup(w, h) {
      const m = Math.min(w, h), u = Math.min(0.29 * m, w / 3.6);
      return {
        u, gy: h / 2 + 1.07 * u,
        xk: [0, -1.2 * u, 9, 0.38 * w, 40, 0.38 * w, 53, w + 1.2 * u],
        bobOn: [8, 0, 10, 1, 19, 1, 21, 0, 35.5, 0, 37, 1, 39, 1, 40.5, 0],
        reach: [21, 0, 24, 1, 34, 1, 36.5, 0],
        drop: [16.5, 0, 20, 1, 35, 1, 38.5, 0],
      };
    },
    draw(ctx, t, w, h, s) {
      const m = mins(w, h); B.bg(ctx, w, h, B.YELLOW);
      const u = s.u, gy = s.gy;
      ground(ctx, w, gy, m);
      const x = track(t, s.xk), amt = B.clamp(Math.abs(speed(t, s.xk)) / (0.04 * w), 0, 1);
      const b = B.wave(t - 9, 5) * track(t, s.bobOn);
      let hx = B.lerp(0.95, 1.25, b), hy = B.lerp(-1.95, -1.35, b);
      const r = track(t, s.reach);
      const nib = t > 24 && t < 34 ? 0.05 * B.wave(t - 24, 1.4) : 0;
      hx = B.lerp(hx, 1.25 - nib, r); hy = B.lerp(hy, -1.75, r);
      let bitten = 0;
      for (let i = 0; i < 4; i++) bitten += B.easeInOut((t - (25.5 + i * 2.5)) / 0.6);
      const grow = B.easeInOut((t - 18) / 2.5) * (1 - bitten / 4);
      const lx = x + 1.62 * u, lyT = gy - 1.78 * u;
      const ly = B.lerp(-0.1 * h, lyT, track(t, s.drop));
      if (t > 16.5 && t < 38.5) {
        line(ctx, lx + 0.25 * u, -LW, lx, ly - 0.1 * u, m * 0.02, K);
        if (grow > 0.01) {
          ell(ctx, lx, ly, 0.24 * u * grow, 0.13 * u * grow, 0.5, R);
          if (grow > 0.3) line(ctx, lx - 0.15 * u * grow, ly - 0.08 * u * grow, lx + 0.15 * u * grow, ly + 0.08 * u * grow, LW, W);
        }
      }
      longneck(ctx, x, gy, u, 1, TAU * x / (0.9 * u), amt, t, { hx, hy, look: r * 0.5, s1: R, s2: R });
    },
  });

  // 3. Stegosaurus plate wave
  SCENES.push({
    id: 'b-stegosaurus', name: 'Stegosaurus plates', duration: 50,
    setup(w, h) {
      const m = Math.min(w, h), u = Math.min(0.38 * m, w / 3.1);
      return { u, gy: h / 2 + 0.82 * u, xk: [0, -1.2 * u, 8, 0.5 * w, 40, 0.5 * w, 52, w + 1.5 * u], rise: [0, 0, 0, 0, 0] };
    },
    draw(ctx, t, w, h, s) {
      const m = mins(w, h); B.bg(ctx, w, h, K);
      ground(ctx, w, s.gy, m, W);
      for (let i = 0; i < 5; i++) {
        let r = 0.3;
        if (t >= 8 && t < 26) {
          const p = ((t - 8) % 6) - i * 0.7;
          if (p > 0 && p < 2) r += 0.7 * (0.5 - 0.5 * Math.cos(PI * p));
        } else if (t >= 26 && t < 31) {
          r += 0.35 * (0.5 - 0.5 * Math.cos(TAU * (t - 26) / 5));
        } else if (t >= 31 && t < 40) {
          const p = ((t - 31) % 4.5) - (4 - i) * 0.5;
          if (p > 0 && p < 2) r += 0.7 * (0.5 - 0.5 * Math.cos(PI * p));
        }
        s.rise[i] = r;
      }
      const x = track(t, s.xk), amt = B.clamp(Math.abs(speed(t, s.xk)) / (0.04 * w), 0, 1);
      const rest = t > 25 && t < 32 ? 0.12 : 0.05;
      stego(ctx, x, s.gy, s.u, 1, TAU * x / (0.9 * s.u), amt, t, {
        rise: s.rise, swish: rest, c: W, s1: K, ring: true, look: t > 24 && t < 34 ? 0.6 * Math.sin(TAU * (t - 24) / 5) : 0,
      });
    },
  });

  // 4. Triceratops head nod
  function trike(ctx, x, y, u, t, tilt, pulse, look) {
    ctx.save(); ctx.translate(x, y);
    ell(ctx, 0, 1.05 * u, 0.9 * u, 0.6 * u, 0, K);
    dot(ctx, -0.5 * u, 0.98 * u, 0.1 * u, W);
    dot(ctx, 0.55 * u, 1.08 * u, 0.09 * u, W);
    dot(ctx, -0.2 * u, 1.35 * u, 0.08 * u, W);
    dot(ctx, 0.25 * u, 1.3 * u, 0.08 * u, W);
    ctx.translate(0, 0.5 * u); ctx.rotate(tilt); ctx.translate(0, -0.5 * u);
    const fy = -0.35 * u;
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU;
      B.circle(ctx, Math.cos(a) * 0.98 * u, fy + Math.sin(a) * 0.98 * u, 0.13 * u, K);
    }
    const radii = [0.98, 0.8, 0.63, 0.47];
    for (let i = 0; i < 4; i++) {
      const rr = (radii[i] + 0.04 * Math.sin(TAU * t / 3.5 - i * 1.2) * pulse) * u;
      B.circle(ctx, 0, fy, rr, i % 2 ? W : K);
    }
    ell(ctx, 0, 0.12 * u, 0.42 * u, 0.55 * u, 0, K);
    tri(ctx, -0.3 * u, -0.15 * u, -0.12 * u, -0.22 * u, -0.38 * u, -0.85 * u, W);
    tri(ctx, 0.3 * u, -0.15 * u, 0.12 * u, -0.22 * u, 0.38 * u, -0.85 * u, W);
    tri(ctx, -0.08 * u, 0.3 * u, 0.08 * u, 0.3 * u, 0, 0.08 * u, W);
    eyeOn(ctx, -0.19 * u, -0.02 * u, 0.13 * u, t, 0, look);
    eyeOn(ctx, 0.19 * u, -0.02 * u, 0.13 * u, t, 0, look);
    smile(ctx, 0, 0.4 * u, 0.14 * u, W);
    dot(ctx, -0.28 * u, 0.3 * u, 0.055 * u, W);
    dot(ctx, 0.28 * u, 0.3 * u, 0.055 * u, W);
    ctx.restore();
  }
  SCENES.push({
    id: 'b-triceratops', name: 'Triceratops nod', duration: 50,
    setup(w, h) {
      const m = Math.min(w, h), u = Math.min(0.32 * m, w * 0.4);
      const cy = h / 2 + 0.05 * u, d = Math.min(h / 2 + 1.5 * u, 0.75 * w);
      return {
        u, yk: [0, cy + d, 10, cy, 42, cy, 52, cy + d],
        nod: [7, 0, 9, 1, 20, 1, 22, 0, 34, 0, 36, 1, 41, 1, 43, 0],
        ring: [26, 0, 28, 1, 34, 1, 36, 0],
        look: [22, 0, 23, 1, 33, 1, 34, 0],
      };
    },
    draw(ctx, t, w, h, s) {
      const m = mins(w, h); B.bg(ctx, w, h, R);
      const n = track(t, s.nod), sn = Math.sin(TAU * t / 5);
      const big = t > 34 ? 1 : 0;
      trike(ctx, w / 2 + 0.04 * m * sn * n * big, track(t, s.yk), s.u, t, 0.2 * sn * n,
        track(t, s.ring), 0.8 * Math.sin(TAU * (t - 22) / 6) * track(t, s.look));
    },
  });

  // 5. Pterodactyl loops
  function ptero(ctx, x, y, u, face, tilt, f, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(fz(face), 1);
    tri(ctx, -0.3 * u, -0.07 * u, -0.3 * u, 0.07 * u, -0.78 * u, 0, W);
    ell(ctx, 0, 0, 0.42 * u, 0.17 * u, 0, W);
    dot(ctx, -0.05 * u, 0.03 * u, 0.06 * u, K);
    const ty = -f * 1.15 * u, my = -f * 0.55 * u;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0.25 * u, -0.03 * u); ctx.lineTo(0.08 * u, ty); ctx.lineTo(-0.38 * u, my); ctx.lineTo(-0.3 * u, 0);
    ctx.closePath(); ctx.fillStyle = W; ctx.fill(); ctx.clip();
    line(ctx, -0.6 * u, ty * 0.42, 0.6 * u, ty * 0.42, 0.08 * u, K);
    line(ctx, -0.6 * u, ty * 0.72, 0.6 * u, ty * 0.72, 0.08 * u, K);
    ctx.restore();
    ell(ctx, 0.48 * u, -0.12 * u, 0.2 * u, 0.16 * u, 0, W);
    tri(ctx, 0.6 * u, -0.2 * u, 0.6 * u, -0.04 * u, 1.0 * u, -0.1 * u, B.YELLOW);
    tri(ctx, 0.4 * u, -0.25 * u, 0.54 * u, -0.22 * u, 0.04 * u, -0.46 * u, B.YELLOW);
    eyeOn(ctx, 0.5 * u, -0.14 * u, 0.1 * u, t, 0.7, 0.3, true);
    ctx.restore();
  }
  SCENES.push({
    id: 'b-pterodactyl', name: 'Pterodactyl loops', duration: 50,
    setup(w, h) {
      return { beat: [0, 1, 14, 1, 17, 0, 27, 0, 30, 1, 42, 1, 45, 0], grow: [0, 0.85, 50, 1.1] };
    },
    draw(ctx, t, w, h, s) {
      const m = mins(w, h); B.bg(ctx, w, h, B.BLUE);
      B.circle(ctx, w * 0.8, h * 0.2, m * 0.1, B.YELLOW);
      const u = 0.34 * m * track(t, s.grow), om = TAU / 22;
      const ax = Math.max(0.5 * w - 1.1 * u, 0.1 * w), ay = Math.max(0.5 * h - 1.35 * u, 0.05 * h) * (0.6 + 0.4 * B.wave(t, 25));
      const x = w / 2 + ax * Math.sin(om * t), y = h / 2 + ay * Math.sin(2 * om * t);
      const face = B.clamp(Math.cos(om * t) * 2.5, -1, 1);
      const tilt = 0.2 * Math.cos(2 * om * t) * (face < 0 ? -1 : 1);
      const f = B.lerp(0.35, Math.cos(TAU * t / 2.2), track(t, s.beat));
      ptero(ctx, x, y, u, face, tilt, f, t);
    },
  });

  // 6. Egg hatch
  function eggPath(ctx, e) {
    ctx.beginPath();
    ctx.ellipse(0, 0, e.rx, e.ryT, 0, PI, TAU);
    ctx.ellipse(0, 0, e.rx, e.ryB, 0, 0, PI);
    ctx.closePath();
  }
  function zigPath(ctx, e, upto) {
    const z = e.zig, n = z.length / 2 - 1, f = upto * n;
    ctx.beginPath(); ctx.moveTo(z[0], z[1]);
    for (let i = 1; i <= n; i++) {
      if (i <= f) ctx.lineTo(z[2 * i], z[2 * i + 1]);
      else {
        const p = f - (i - 1);
        if (p > 0) ctx.lineTo(B.lerp(z[2 * i - 2], z[2 * i], p), B.lerp(z[2 * i - 1], z[2 * i + 1], p));
        break;
      }
    }
  }
  function eggBody(ctx, e) {
    eggPath(ctx, e); ctx.fillStyle = W; ctx.fill();
    const sp = e.spots;
    for (let i = 0; i < sp.length; i += 4) dot(ctx, sp[i], sp[i + 1], sp[i + 2], K);
  }
  function eggPiece(ctx, e, top) {
    const z = e.zig, big = e.rx * 3;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(z[0], z[1]);
    for (let i = 2; i < z.length; i += 2) ctx.lineTo(z[i], z[i + 1]);
    ctx.lineTo(big, top ? -big : big); ctx.lineTo(-big, top ? -big : big); ctx.closePath();
    ctx.clip();
    eggBody(ctx, e);
    eggPath(ctx, e); ctx.clip();
    zigPath(ctx, e, 1); ctx.lineWidth = e.lw; ctx.strokeStyle = K; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }
  function babyHead(ctx, m, t, look) {
    ctx.fillStyle = R; ctx.fillRect(-0.07 * m, 0, 0.14 * m, 0.32 * m);
    ell(ctx, 0, 0, 0.15 * m, 0.12 * m, 0, R);
    dot(ctx, 0, -0.085 * m, 0.02 * m, W);
    dot(ctx, -0.11 * m, 0.05 * m, 0.02 * m, W);
    dot(ctx, 0.11 * m, 0.05 * m, 0.02 * m, W);
    eyeOn(ctx, -0.065 * m, -0.015 * m, 0.038 * m, t, 0, look, true);
    eyeOn(ctx, 0.065 * m, -0.015 * m, 0.038 * m, t, 0, look, true);
    smile(ctx, 0, 0.035 * m, 0.04 * m, W);
  }
  SCENES.push({
    id: 'b-egg-hatch', name: 'Egg hatch', duration: 50,
    setup(w, h) {
      const m = 1.1 * Math.min(w, h), zy = -0.03 * m, rx = 0.2 * m, zig = [];
      for (let i = 0; i <= 8; i++) zig.push(-rx * 1.05 + i * rx * 2.1 / 8, zy + (i % 2 ? -1 : 1) * 0.04 * m);
      return {
        m, cx: w / 2, cy: h / 2 + 0.17 * m,
        e: {
          rx, ryT: 0.27 * m, ryB: 0.22 * m, zy, zig, lw: 0.022 * m,
          spots: [-0.09 * m, -0.16 * m, 0.04 * m, 1, 0.08 * m, -0.11 * m, 0.03 * m, 0, 0.02 * m, -0.22 * m, 0.025 * m, 0,
            -0.11 * m, 0.08 * m, 0.035 * m, 0, 0.09 * m, 0.1 * m, 0.045 * m, 1, -0.01 * m, 0.17 * m, 0.028 * m, 1, 0.14 * m, -0.04 * m, 0.022 * m, 1],
        },
        amp: [0, 0.05, 5, 0.05, 6, 0, 8, 0, 9, 0.13, 12, 0.13, 13, 0.03, 20, 0.06, 22, 0.015],
        crack: [13, 0, 15, 0.35, 16.5, 0.35, 18, 0.7, 19, 0.7, 20.4, 1],
        head: [21.5, 0.12 * m, 27.5, -0.27 * m],
        look: [28, 0, 29, 1, 39, 1, 40, 0],
        slide: [39, 0, 49, 1],
      };
    },
    draw(ctx, t, w, h, s) {
      const m = s.m; mins(w, h); B.bg(ctx, w, h, K);
      const e = s.e;
      ctx.save();
      ctx.translate(s.cx, s.cy + e.ryB); ctx.rotate(track(t, s.amp) * Math.sin(TAU * t / 2.4)); ctx.translate(0, -e.ryB);
      if (t < 20.5) {
        eggBody(ctx, e);
        const c = track(t, s.crack);
        if (c > 0) {
          ctx.save(); eggPath(ctx, e); ctx.clip();
          zigPath(ctx, e, c); ctx.lineWidth = e.lw; ctx.strokeStyle = K; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
          ctx.restore();
        }
      } else {
        const hy = track(t, s.head), la = track(t, s.look);
        const htilt = la * 0.1 * Math.sin(TAU * (t - 28) / 5) + (t > 44 ? 0.06 * Math.sin(TAU * (t - 44) / 3) : 0);
        const look = 0.7 * Math.sin(TAU * (t - 28) / 6) * la;
        if (t > 21) {
          ctx.save(); ctx.translate(0, hy); ctx.rotate(htilt); babyHead(ctx, m, t, look); ctx.restore();
        }
        eggPiece(ctx, e, false);
        const capDy = Math.min(0, hy - 0.12 * m + 0.06 * m - e.zy);
        const L = B.clamp(-capDy / (0.05 * m), 0, 1), sl = track(t, s.slide);
        const px = B.lerp(0, -0.43 * m, sl), py = B.lerp(capDy, 0.2 * m, sl);
        const rot = B.lerp((htilt + 0.18) * L, -0.35, sl);
        ctx.save(); ctx.translate(px, py); ctx.rotate(rot); eggPiece(ctx, e, true); ctx.restore();
      }
      ctx.restore();
    },
  });

  // 7. Baby bounce
  function babyDino(ctx, x, gy, u, face, sq, t, look) {
    ctx.save(); ctx.translate(x, gy); ctx.scale(fz(face) * (2 - sq), sq);
    const cy = -0.95 * u, G = B.GREEN;
    tri(ctx, -0.7 * u, cy, -0.6 * u, -0.45 * u, -1.25 * u, -0.35 * u, G);
    for (let i = 0; i < 4; i++) {
      const a = PI * (0.6 + i * 0.15);
      tri(ctx, Math.cos(a - 0.13) * 0.95 * u, cy - Math.sin(a - 0.13) * 0.95 * u,
        Math.cos(a + 0.13) * 0.95 * u, cy - Math.sin(a + 0.13) * 0.95 * u,
        Math.cos(a) * 1.3 * u, cy - Math.sin(a) * 1.3 * u, R);
    }
    ell(ctx, -0.35 * u, -0.12 * u, 0.25 * u, 0.13 * u, 0, G);
    ell(ctx, 0.3 * u, -0.12 * u, 0.25 * u, 0.13 * u, 0, G);
    B.circle(ctx, 0, cy, u, G);
    ell(ctx, 0.35 * u, -0.62 * u, 0.38 * u, 0.3 * u, -0.3, W);
    eyeOn(ctx, 0.36 * u, -1.25 * u, 0.27 * u, t, 0, look);
    smile(ctx, 0.58 * u, -1.02 * u, 0.13 * u, R);
    dot(ctx, -0.45 * u, -1.3 * u, 0.1 * u, K);
    dot(ctx, -0.62 * u, -0.85 * u, 0.08 * u, K);
    dot(ctx, -0.15 * u, -1.62 * u, 0.07 * u, K);
    ctx.restore();
  }
  SCENES.push({
    id: 'b-baby-bounce', name: 'Baby dino bounce', duration: 50,
    setup(w, h) {
      const m = Math.min(w, h), u = 0.26 * m;
      return {
        u, m, gy: h / 2 + 0.95 * u,
        segs: [
          0, 14, 0.5, 0.5, 1, 0.07, 14, 20, 0.5, 0.35, -1, 0.09, 20, 22, 0.35, 0.35, 1, 0.05,
          22, 32, 0.35, 0.65, 1, 0.09, 32, 34, 0.65, 0.65, -1, 0.05, 34, 40, 0.65, 0.5, -1, 0.09,
          40, 46, 0.5, 0.5, 1, 0.04, 46, 60, 0.5, 0.5, 1, 0,
        ],
      };
    },
    draw(ctx, t, w, h, s) {
      const m = mins(w, h); B.bg(ctx, w, h, W);
      ground(ctx, w, s.gy, m);
      const g = s.segs;
      let i = 0;
      while (i + 6 < g.length && t >= g[i + 1]) i += 6;
      const t0 = g[i], t1 = g[i + 1], dur = t1 - t0;
      const prevFace = i > 0 ? g[i - 2] : g[i + 4];
      const face = B.lerp(prevFace, g[i + 4], B.easeInOut((t - t0) / 0.9));
      let x = g[i + 2] * w, hop = 0, sq = 1;
      if (g[i + 5] > 0) {
        const n = Math.max(1, Math.round(dur / 1.8)), P = dur / n;
        const k = Math.min(n - 1, Math.floor((t - t0) / P)), p = (t - t0) / P - k;
        const sp = Math.sin(PI * p);
        hop = g[i + 5] * m * sp;
        sq = 1 - 0.07 * Math.pow(1 - sp, 3);
        x = B.lerp(g[i + 2], g[i + 3], (k + B.easeInOut(p)) / n) * w;
      } else {
        sq = 1 + 0.02 * Math.sin(TAU * t / 3);
      }
      babyDino(ctx, x, s.gy - hop, s.u, face, sq, t, 0.3);
    },
  });

  // 8. Footprints
  function print(ctx, x, y, sz, col) {
    ell(ctx, x, y, sz * 0.55, sz * 0.42, 0, col);
    for (let a = -0.55; a < 0.6; a += 0.55) {
      ell(ctx, x + Math.cos(a) * sz * 0.85, y + Math.sin(a) * sz * 0.75, sz * 0.32, sz * 0.17, a, col);
    }
  }
  SCENES.push({
    id: 'b-footprints', name: 'Dino footprints', duration: 50,
    setup(w, h) {
      const m = Math.min(w, h), u = Math.min(0.33 * m, w / 3.6);
      const n = Math.max(5, Math.min(10, Math.floor(w / (0.16 * m))));
      return { m, u, n, gy: h / 2 + 0.6 * u, xk: [23.5, -1.4 * u, 47, w + 1.4 * u] };
    },
    draw(ctx, t, w, h, s) {
      const m = mins(w, h); B.bg(ctx, w, h, B.YELLOW);
      const u = s.u, gy = s.gy, n = s.n, py = gy + 0.14 * m;
      ground(ctx, w, gy, m);
      const x = track(t, s.xk), on = t > 23 && t < 47.5;
      for (let i = 0; i < n; i++) {
        const ti = 1.5 + i * (21 / n);
        const e = B.easeInOut((t - ti) / 0.8);
        if (e <= 0) continue;
        const px = (i + 0.5) * w / n;
        let sc = e + 0.15 * Math.sin(PI * e);
        if (on) sc *= 1 + 0.18 * Math.max(0, 1 - Math.abs(x - px) / (0.5 * u));
        sc *= 1 - B.easeInOut((t - (47 + i * 0.22)) / 0.8);
        if (sc > 0.02) print(ctx, px, py + (i % 2 ? -0.035 : 0.035) * m, 0.09 * m * sc, K);
      }
      if (on) {
        const amt = B.clamp(Math.abs(speed(t, s.xk)) / (0.04 * w), 0, 1);
        trex(ctx, x, gy, u, 1, TAU * x / (0.9 * u), amt, t, { look: 0.3, s1: R, s2: R });
      }
    },
  });

  // 9. Dino parade
  SCENES.push({
    id: 'b-dino-parade', name: 'Dino parade', duration: 50,
    setup(w, h) {
      const m = Math.min(w, h), u = Math.min(0.2 * m, 0.105 * w);
      return {
        u, gy: h / 2 + 1.1 * u, offs: [0, -2.95 * u, -6.05 * u],
        xk: [0, -0.05 * w, 21, w - 1.3 * u, 25, w - 1.3 * u, 47, -1.4 * u],
        rise: [0, 0, 0, 0, 0],
      };
    },
    draw(ctx, t, w, h, s) {
      const m = mins(w, h); B.bg(ctx, w, h, W);
      const u = s.u;
      ground(ctx, w, s.gy, m);
      const X = track(t, s.xk), amt = B.clamp(Math.abs(speed(t, s.xk)) / (0.03 * w), 0, 1);
      for (let i = 0; i < 5; i++) s.rise[i] = 0.3 + 0.5 * B.wave(t - i * 0.6, 4);
      const pause = t > 21 && t < 25.5 ? 1 : 0;
      for (let k = 2; k >= 0; k--) {
        const tt = 21.5 + (2 - k) * 0.9;
        const face = Math.cos(PI * B.easeInOut((t - tt) / 1.2));
        const x = X + s.offs[k];
        const hop = 0.05 * m * bump((t - tt - 0.1) / 1.0);
        const ph = TAU * x * (face < 0 ? -1 : 1) / (0.9 * u) + k;
        const gy = s.gy - hop;
        if (k === 0) trex(ctx, x, gy, u, face, ph, amt, t, { arm: pause, off: 0, s1: W, s2: R });
        else if (k === 1) {
          const b = B.wave(t, 4.5);
          longneck(ctx, x, gy, u, face, ph, amt, t, { hx: B.lerp(0.95, 1.15, b), hy: B.lerp(-1.95, -1.6, b), off: 1.5, c: R, s1: W, s2: K, sm: W });
        } else stego(ctx, x, gy, u, face, ph, amt, t, { rise: s.rise, off: 3, c: B.BLUE, s1: W, sm: W });
      }
    },
  });
})();
