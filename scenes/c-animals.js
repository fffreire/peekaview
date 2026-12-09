(function () {
  const B = window.BABY;
  const K = B.BLACK, W = B.WHITE, R = B.RED, Y = B.YELLOW, BL = B.BLUE, G = B.GREEN, TAU = B.TAU;
  const clamp = B.clamp, lerp = B.lerp, ease = B.easeInOut;
  const SIDES = [-1, 1];

  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  function glide(u, k) {
    u = clamp(u, 0, 1);
    const vp = 1 / (1 - k);
    if (u < k) return 0.5 * vp * u * u / k;
    if (u < 1 - k) return vp * (u - k / 2);
    const r = 1 - u;
    return 1 - 0.5 * vp * r * r / k;
  }
  function ell(ctx, x, y, rx, ry, rot, fill) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(rx, 0.01), Math.max(ry, 0.01), rot, 0, TAU);
    ctx.fillStyle = fill; ctx.fill();
  }
  function rrect(ctx, x, y, w, h, r, fill) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
    ctx.fillStyle = fill; ctx.fill();
  }
  function tri(ctx, a, b, c, d, e, f, fill) {
    ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  }
  function line(ctx, x1, y1, x2, y2, lw, col) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke();
  }
  function blinkAt(t, off) { return B.blink(t + off, 4.5, 0.35); }

  // 1. Owl
  SCENES.push({
    id: 'c-owl',
    name: 'Owl on a branch',
    duration: 50,
    setup() { return {}; },
    draw(ctx, t, w, h) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, K);
      const cx = w / 2, by = h / 2 + m * 0.3;
      rrect(ctx, -m * 0.1, by, w + m * 0.2, m * 0.07, m * 0.035, W);
      ell(ctx, cx - m * 0.42, by - m * 0.035, m * 0.075, m * 0.035, -0.5, Y);
      ell(ctx, cx + m * 0.46, by - m * 0.035, m * 0.075, m * 0.035, 0.5, Y);

      const tilt = seg(t, 18, 22) * (1 - seg(t, 34, 38)) * 0.2 * Math.sin(TAU * (t - 18) / 9);
      const bw = m * 0.24, bh = m * 0.3 * (1 + 0.015 * Math.sin(TAU * t / 4));
      const flapEnv = seg(t, 37, 40) * (1 - seg(t, 45, 48));
      const wingA = 0.12 + flapEnv * (0.25 + 0.12 * Math.sin(TAU * (t - 37) / 3));
      const look = Math.sin(TAU * (t - 8) / 7) * seg(t, 8, 11) * (1 - seg(t, 30, 33));
      const lid = Math.max(blinkAt(t, 0), 0.9 * seg(t, 44, 48));

      ctx.save();
      ctx.translate(cx, by);
      ctx.rotate(tilt);
      for (const sd of SIDES) {
        ctx.save();
        ctx.translate(sd * bw * 0.72, -bh * 1.25);
        ctx.rotate(-sd * wingA);
        ell(ctx, 0, bh * 0.5, bw * 0.32, bh * 0.62, 0, W);
        ctx.restore();
      }
      ell(ctx, 0, -bh, bw, bh, 0, W);
      for (const sd of SIDES) {
        tri(ctx, sd * bw * 0.92, -bh * 1.45, sd * bw * 0.82, -bh * 2.12, sd * bw * 0.3, -bh * 1.88, W);
      }
      ctx.lineWidth = m * 0.02; ctx.strokeStyle = K; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 0; i < 3; i++) {
        const vx = (i - 1) * m * 0.065, vy = -bh * (i === 1 ? 0.45 : 0.72);
        ctx.beginPath();
        ctx.moveTo(vx - m * 0.03, vy - m * 0.015); ctx.lineTo(vx, vy + m * 0.012); ctx.lineTo(vx + m * 0.03, vy - m * 0.015);
        ctx.stroke();
      }
      const er = m * 0.1;
      for (const sd of SIDES) {
        ctx.save();
        ctx.translate(sd * bw * 0.45, -bh * 1.38);
        ctx.scale(1, 1 - 0.92 * lid);
        B.circle(ctx, 0, 0, er, K);
        B.circle(ctx, 0, 0, er * 0.82, Y);
        if (lid < 0.8) {
          const lx = look * er * 0.22;
          B.circle(ctx, lx, 0, er * 0.5, K);
          B.circle(ctx, lx - er * 0.15, -er * 0.17, er * 0.16, W);
        }
        ctx.restore();
      }
      tri(ctx, -m * 0.035, -bh * 1.1, m * 0.035, -bh * 1.1, 0, -bh * 0.88, R);
      for (const sd of SIDES) ell(ctx, sd * m * 0.08, 0, m * 0.05, m * 0.028, 0, Y);
      ctx.restore();
    },
  });

  // 2. Panda
  const BITES = [24, 28, 32, 36, 40];
  SCENES.push({
    id: 'c-panda',
    name: 'Panda munching bamboo',
    duration: 50,
    setup() { return {}; },
    draw(ctx, t, w, h) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, R);
      const cx = w / 2, r = m * 0.26;
      const cy = lerp(h / 2 + m * 0.85, h / 2 - m * 0.03, seg(t, 0, 9)) + m * 0.01 * Math.sin(TAU * t / 4);

      ell(ctx, cx, cy + r * 1.45, r * 1.05, r * 0.75, 0, K);
      const earEnv = seg(t, 9, 11) * (1 - seg(t, 18, 20)) + seg(t, 42, 44) * (1 - seg(t, 48, 50));
      for (const sd of SIDES) {
        const a = sd * (0.75 + earEnv * 0.14 * Math.sin(TAU * t / 2.6 + (sd > 0 ? 0 : 1.3)));
        B.circle(ctx, cx + Math.sin(a) * r * 0.95, cy - Math.cos(a) * r * 0.95, r * 0.36, K);
      }
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU);
      ctx.fillStyle = W; ctx.fill();
      ctx.lineWidth = m * 0.022; ctx.strokeStyle = K; ctx.stroke();

      const lookX = 0.6 * seg(t, 17, 20) * (1 - seg(t, 23, 25));
      const bl = blinkAt(t, 1);
      for (const sd of SIDES) {
        ell(ctx, cx + sd * r * 0.4, cy - r * 0.05, r * 0.24, r * 0.32, -sd * 0.5, K);
        B.eye(ctx, cx + sd * r * 0.37, cy - r * 0.08, r * 0.13, { blinkAmt: bl, lookX });
        B.circle(ctx, cx + sd * r * 0.64, cy + r * 0.4, r * 0.11, R);
      }
      ell(ctx, cx, cy + r * 0.22, r * 0.14, r * 0.09, 0, K);

      let eaten = 0;
      let open = 0;
      for (let i = 0; i < BITES.length; i++) {
        const bt = BITES[i];
        eaten += seg(t, bt + 0.5, bt + 1.3) / BITES.length;
        if (t > bt && t < bt + 1.4) open = Math.max(open, Math.sin(Math.PI * (t - bt) / 1.4));
      }
      if (t > 25.4 && t < 43) open = Math.max(open, 0.35 * B.wave(t, 1.1));

      const L0 = m * 0.55, L = L0 * (1 - eaten);
      if (t > 17 && L > m * 0.02) {
        const bx = lerp(w + m * 0.02, cx + r * 0.05, seg(t, 17, 24));
        const yy = cy + r * 0.5, th = m * 0.06;
        const ls = clamp(L / (L0 * 0.2), 0, 1);
        ctx.lineWidth = m * 0.03; ctx.strokeStyle = K;
        for (const sd of SIDES) {
          ctx.beginPath();
          ctx.ellipse(bx + L + m * 0.05 * ls, yy + sd * m * 0.04 * ls, Math.max(m * 0.08 * ls, 0.01), Math.max(m * 0.03 * ls, 0.01), sd * 0.45, 0, TAU);
          ctx.stroke(); ctx.fillStyle = G; ctx.fill();
        }
        ctx.beginPath(); ctx.roundRect(bx, yy - th / 2, L, th, Math.min(th / 2, L / 2));
        ctx.lineWidth = m * 0.03; ctx.stroke(); ctx.fillStyle = G; ctx.fill();
        for (let j = 1; j <= 4; j++) {
          const nx = bx + L - j * m * 0.13;
          if (nx > bx + m * 0.03) ctx.fillStyle = K, ctx.fillRect(nx, yy - th / 2, m * 0.018, th);
        }
        if (L > m * 0.08) B.circle(ctx, bx + Math.min(L * 0.5, m * 0.16), yy + m * 0.04, m * 0.055, K);
      }

      const my = cy + r * 0.5;
      if (open > 0.05) {
        const ry = r * (0.04 + 0.12 * open);
        ell(ctx, cx, my, r * 0.14, ry, 0, K);
        ell(ctx, cx, my + ry * 0.45, r * 0.08, ry * 0.45, 0, R);
      } else {
        ctx.lineWidth = m * 0.018; ctx.strokeStyle = K; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx, cy + r * 0.3); ctx.lineTo(cx, cy + r * 0.42); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx - r * 0.1, cy + r * 0.42, r * 0.1, 0, Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + r * 0.1, cy + r * 0.42, r * 0.1, 0, Math.PI); ctx.stroke();
      }
    },
  });

  // 3. Zebra
  function zebraPath(ctx, z, m) {
    const { brx, bry, na } = z;
    ctx.moveTo(brx, 0);
    ctx.ellipse(0, 0, brx, bry, 0, 0, TAU);
    const bx = brx * 0.62, byy = -bry * 0.35, nl = m * 0.26, nw = m * 0.06;
    const c = Math.cos(na), s = Math.sin(na);
    const ex = bx + c * nl, ey = byy + s * nl;
    ctx.moveTo(bx - s * nw * 1.4, byy + c * nw * 1.4);
    ctx.lineTo(ex - s * nw, ey + c * nw);
    ctx.lineTo(ex + s * nw, ey - c * nw);
    ctx.lineTo(bx + s * nw * 1.4, byy - c * nw * 1.4);
    ctx.closePath();
    const ha = na + 1.1;
    z.hx = ex + Math.cos(ha) * m * 0.05; z.hy = ey + Math.sin(ha) * m * 0.05; z.ha = ha;
    z.m1x = bx + s * nw * 1.4; z.m1y = byy - c * nw * 1.4; z.m2x = ex + s * nw; z.m2y = ey - c * nw;
    const hrx = m * 0.11, hry = m * 0.06;
    ctx.save();
    ctx.translate(z.hx, z.hy); ctx.rotate(ha);
    ctx.moveTo(hrx, 0);
    ctx.ellipse(0, 0, hrx, hry, 0, 0, TAU);
    ctx.moveTo(-hrx * 0.55, -hry * 0.5);
    ctx.lineTo(-hrx * 0.2, -hry * 0.75);
    ctx.lineTo(-hrx * 0.6, -hry * 1.9);
    ctx.closePath();
    ctx.restore();
  }
  function zebraLeg(ctx, x, y, ang, len, wd, far, m) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    if (far) {
      rrect(ctx, -wd / 2, 0, wd, len, wd * 0.4, K);
    } else {
      ctx.beginPath(); ctx.roundRect(-wd / 2, 0, wd, len, wd * 0.4);
      ctx.fillStyle = W; ctx.fill();
      ctx.lineWidth = m * 0.018; ctx.strokeStyle = K; ctx.stroke();
      ctx.fillStyle = K;
      ctx.fillRect(-wd / 2, len - m * 0.045, wd, m * 0.045);
      ctx.fillRect(-wd / 2, len * 0.45, wd, m * 0.03);
    }
    ctx.restore();
  }
  SCENES.push({
    id: 'c-zebra',
    name: 'Zebra walk',
    duration: 50,
    setup() { return { z: { brx: 0, bry: 0, na: 0, hx: 0, hy: 0, ha: 0, m1x: 0, m1y: 0, m2x: 0, m2y: 0 } }; },
    draw(ctx, t, w, h, s) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, Y);
      const gy = h / 2 + m * 0.33, cx = w / 2;
      ctx.fillStyle = K; ctx.fillRect(0, gy, w, m * 0.025);

      const gx = cx + m * 0.36;
      for (let i = -1; i <= 1; i++) {
        tri(ctx, gx + i * m * 0.04 - m * 0.025, gy + 1, gx + i * m * 0.05, gy - m * (i === 0 ? 0.11 : 0.08), gx + i * m * 0.04 + m * 0.025, gy + 1, K);
      }
      B.circle(ctx, gx, gy - m * 0.12, m * 0.03, R);

      const sw = m * 0.075, v = Math.min(sw, w * 0.1);
      const d = v * 14 * 0.8;
      let x, walk;
      if (t < 14) { x = cx - d + d * glide(t / 14, 0.2); walk = 1 - seg(t, 11.5, 14); }
      else if (t < 34) { x = cx; walk = 0; }
      else { x = cx + d * glide((t - 34) / 14, 0.2); walk = seg(t, 34, 36.5) * (1 - seg(t, 46, 48)); }

      const z = s.z;
      z.brx = m * 0.26; z.bry = m * 0.13;
      const legTop = z.bry * 0.2;
      const yb0 = gy - m * 0.2 - z.bry * 0.4;
      const yb = yb0 - walk * m * 0.008 * Math.abs(Math.sin(TAU * t / 1.8));
      const graze = seg(t, 16, 24) * (1 - seg(t, 27, 34));
      z.na = lerp(-1.0, 0.75, graze) + graze * 0.05 * Math.sin(TAU * t / 1.2);
      const a = walk * 0.1 * Math.sin(TAU * t / 1.8);
      const len = gy - (yb0 + legTop), wd = m * 0.05;

      ctx.save();
      ctx.translate(x, yb);
      const swish = (0.08 + 0.12 * seg(t, 14, 18) * (1 - seg(t, 32, 36))) * Math.sin(TAU * t / 3.5);
      const ta = 1.95 + swish, tx = -z.brx * 0.92, ty = -z.bry * 0.25;
      const tex = tx + Math.cos(ta) * m * 0.17, tey = ty + Math.sin(ta) * m * 0.17;
      line(ctx, tx, ty, tex, tey, m * 0.03, K);
      ell(ctx, tex, tey, m * 0.045, m * 0.03, ta, K);

      zebraLeg(ctx, z.brx * 0.5, legTop, a, len, wd, true, m);
      zebraLeg(ctx, -z.brx * 0.58, legTop, -a, len, wd, true, m);
      zebraLeg(ctx, z.brx * 0.64, legTop, -a, len, wd, false, m);
      zebraLeg(ctx, -z.brx * 0.44, legTop, a, len, wd, false, m);

      ctx.lineJoin = 'round';
      ctx.beginPath(); zebraPath(ctx, z, m);
      ctx.lineWidth = m * 0.036; ctx.strokeStyle = K; ctx.stroke();
      ctx.fillStyle = W; ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = K;
      for (let sx = -z.brx * 0.75; sx < z.brx + m * 0.5; sx += sw * 2) ctx.fillRect(sx, -m, sw, m * 2);
      ctx.restore();
      line(ctx, z.m1x, z.m1y, z.m2x, z.m2y, m * 0.035, K);

      ctx.save();
      ctx.translate(z.hx, z.hy); ctx.rotate(z.ha);
      const hrx = m * 0.11, hry = m * 0.06;
      ell(ctx, hrx * 0.72, 0, hrx * 0.36, hry * 0.85, 0, K);
      B.circle(ctx, -hrx * 0.1, -hry * 0.3, m * 0.043, K);
      ctx.rotate(-z.ha);
      B.eye(ctx, Math.cos(z.ha) * -hrx * 0.1 + Math.sin(z.ha) * hry * 0.3, Math.sin(z.ha) * -hrx * 0.1 - Math.cos(z.ha) * hry * 0.3, m * 0.032, { blinkAmt: blinkAt(t, 2), lookX: 0.5 });
      ctx.restore();
      ctx.restore();
    },
  });

  // 4. Penguin
  SCENES.push({
    id: 'c-penguin',
    name: 'Penguin waddle and slide',
    duration: 50,
    setup() { return {}; },
    draw(ctx, t, w, h) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, BL);
      const gy = h / 2 + m * 0.33, cx = w / 2;
      ctx.fillStyle = W; ctx.fillRect(0, gy, w, h - gy);
      const pw = m * 0.2, ph = m * 0.31;

      let x, walk = 0;
      if (t < 14) { x = lerp(-pw * 2, cx, glide(t / 14, 0.2)); walk = 1 - seg(t, 12, 14); }
      else if (t < 37) x = cx;
      else x = cx + (w / 2 + m * 0.5) * glide((t - 37) / 13, 0.3);

      const tip = seg(t, 30, 37);
      const rot = tip * Math.PI / 2 + walk * 0.1 * Math.sin(TAU * t / 2);
      const bob = walk * m * 0.012 * Math.abs(Math.sin(TAU * t / 2));
      const cyB = gy - lerp(ph + m * 0.012, pw, tip) - bob;
      const flapEnv = seg(t, 20, 22) * (1 - seg(t, 29, 31));
      const fa = 0.15 + walk * 0.05 * Math.sin(TAU * t) + flapEnv * (0.3 + 0.2 * Math.sin(TAU * (t - 20) / 3.4)) + tip * 0.55;
      const lookX = t < 14 ? 0.5 * walk : t > 30 ? 0.6 * tip : 0;
      const bl = blinkAt(t, 0.5);

      ctx.save();
      ctx.translate(x, cyB);
      ctx.rotate(rot);
      for (let pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        for (const sd of SIDES) {
          ctx.save();
          ctx.translate(sd * pw * 0.78, -ph * 0.35);
          ctx.rotate(-sd * fa);
          ctx.moveTo(pw * 0.24, ph * 0.38);
          ctx.ellipse(0, ph * 0.38, pw * 0.24, ph * 0.42, 0, 0, TAU);
          ctx.restore();
        }
        ctx.moveTo(pw, 0);
        ctx.ellipse(0, 0, pw, ph, 0, 0, TAU);
        if (pass === 0) { ctx.lineWidth = m * 0.04; ctx.strokeStyle = W; ctx.stroke(); }
        else { ctx.fillStyle = K; ctx.fill(); }
      }
      ell(ctx, 0, ph * 0.25, pw * 0.72, ph * 0.62, 0, W);
      for (const sd of SIDES) B.eye(ctx, sd * pw * 0.38, -ph * 0.62, m * 0.058, { blinkAmt: bl, lookX });
      tri(ctx, -m * 0.045, -ph * 0.45, m * 0.045, -ph * 0.45, 0, -ph * 0.27, Y);
      ctx.lineWidth = m * 0.016; ctx.strokeStyle = K;
      for (const sd of SIDES) {
        ctx.beginPath(); ctx.ellipse(sd * pw * 0.42, ph * 0.97, m * 0.065, m * 0.03, 0, 0, TAU);
        ctx.fillStyle = Y; ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    },
  });

  // 5. Fish
  SCENES.push({
    id: 'c-fish',
    name: 'Striped fish and bubbles',
    duration: 50,
    setup() {
      return {
        fish: [
          { t0: 0, dur: 30, dir: 1, yf: 0.34, sc: 1, body: W, fin: Y, mouth: R },
          { t0: 12, dur: 32, dir: -1, yf: 0.66, sc: 0.85, body: Y, fin: W, mouth: R },
          { t0: 31, dur: 30, dir: 1, yf: 0.48, sc: 1.1, body: R, fin: Y, mouth: K },
        ],
      };
    },
    draw(ctx, t, w, h, s) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, BL);
      for (let i = 0; i < s.fish.length; i++) {
        const f = s.fish[i];
        const L = m * 0.48 * f.sc;
        const dur = Math.max(f.dur, (w + 2 * L) / (0.12 * w));
        const posX = tt => {
          const u = (tt - f.t0) / dur;
          return f.dir > 0 ? lerp(-L, w + L, u) : lerp(w + L, -L, u);
        };
        const posY = tt => h * f.yf + Math.sin(TAU * tt / 5 + i * 2) * m * 0.03;

        const k0 = Math.max(0, Math.ceil((t - 9 - f.t0 - 3) / 4.5));
        const k1 = Math.floor((t - f.t0 - 3) / 4.5);
        for (let k = k0; k <= k1; k++) {
          const te = f.t0 + 3 + k * 4.5;
          if (te > f.t0 + dur - 2) break;
          const age = t - te;
          const ox = posX(te) + f.dir * L * 0.52, oy = posY(te) + L * 0.04;
          const by = oy - age * m * 0.055;
          let rb = m * (0.02 + 0.035 * Math.min(age / 2.5, 1));
          if (age > 7.5) rb *= 1 - (age - 7.5) / 1.5;
          if (rb < m * 0.017 || by < -rb) continue;
          ctx.beginPath(); ctx.arc(ox + Math.sin(age * 1.3 + k) * m * 0.02, by, rb, 0, TAU);
          ctx.lineWidth = m * 0.016; ctx.strokeStyle = W; ctx.stroke();
        }

        if (t < f.t0 || t > f.t0 + dur) continue;
        const x = posX(t), y = posY(t);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(f.dir, 1);
        const wag = Math.sin(TAU * t / 1.6 + i) * L * 0.06;
        tri(ctx, -L * 0.4, 0, -L * 0.72, -L * 0.25 + wag, -L * 0.72, L * 0.25 + wag, f.fin);
        tri(ctx, -L * 0.18, -L * 0.25, L * 0.14, -L * 0.27, -L * 0.24, -L * 0.42, f.fin);
        ctx.beginPath(); ctx.ellipse(0, 0, L * 0.5, L * 0.3, 0, 0, TAU);
        ctx.fillStyle = f.body; ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = K;
        ctx.fillRect(-L * 0.4, -L, L * 0.14, L * 2);
        ctx.fillRect(-L * 0.14, -L, L * 0.14, L * 2);
        ctx.restore();
        ctx.beginPath(); ctx.ellipse(0, 0, L * 0.5, L * 0.3, 0, 0, TAU);
        ctx.lineWidth = m * 0.016; ctx.strokeStyle = W; ctx.stroke();
        B.circle(ctx, L * 0.25, -L * 0.05, L * 0.115, K);
        B.eye(ctx, L * 0.25, -L * 0.05, L * 0.085, { blinkAmt: blinkAt(t, i * 1.7), lookX: 0.4 });
        B.circle(ctx, L * 0.47, L * 0.07, L * 0.045, f.mouth);
        ctx.restore();
      }
    },
  });

  // 6. Elephant
  SCENES.push({
    id: 'c-elephant',
    name: 'Elephant spray',
    duration: 50,
    setup() {
      const r = B.rng(7);
      const j = new Float32Array(80);
      for (let i = 0; i < j.length; i++) j[i] = r();
      return { j };
    },
    draw(ctx, t, w, h, s) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, W);
      const gy = h / 2 + m * 0.32;
      ctx.fillStyle = K; ctx.fillRect(0, gy, w, m * 0.02);

      const fx = w * 0.36;
      const x = t < 10 ? lerp(-m * 0.45, fx, glide(t / 10, 0.2)) : fx;
      const walk = t < 10 ? 1 - seg(t, 8, 10) : 0;
      const brx = m * 0.23, bry = m * 0.16, legL = m * 0.15;
      const by0 = gy - legL - bry * 0.75;
      const by = by0 + walk * m * 0.008 * Math.sin(TAU * t);
      const a = walk * 0.12 * Math.sin(TAU * t / 2);
      const len = gy - (by0 + bry * 0.3), lw = m * 0.085;

      const hx = brx * 0.85, hy = -bry * 0.55, hr = m * 0.13;
      const tbx = hx + hr * 0.6, tby = hy + hr * 0.45;
      const p = seg(t, 16, 22) * (1 - seg(t, 34, 38)) + seg(t, 39, 41) * (1 - seg(t, 46, 48));
      const tipX = tbx + lerp(m * 0.07, m * 0.17, p), tipY = tby + lerp(m * 0.2, -m * 0.24, p);
      const ctlX = tbx + lerp(m * 0.1, m * 0.2, p), ctlY = tby + lerp(m * 0.06, 0, p);

      ctx.save();
      ctx.translate(x, by);
      const ta = 2.0 + 0.15 * Math.sin(TAU * t / 3);
      const tx = -brx * 0.97, ty = -bry * 0.2;
      line(ctx, tx, ty, tx + Math.cos(ta) * m * 0.12, ty + Math.sin(ta) * m * 0.12, m * 0.022, K);
      ell(ctx, tx + Math.cos(ta) * m * 0.12, ty + Math.sin(ta) * m * 0.12, m * 0.03, m * 0.022, ta, K);
      const legs = [-0.6, -0.4, 0.35, 0.55];
      for (let i = 0; i < 4; i++) {
        const lx = legs[i] * brx, la = (i === 0 || i === 3) ? -a : a;
        ctx.save();
        ctx.translate(lx, bry * 0.3); ctx.rotate(la);
        rrect(ctx, -lw / 2, 0, lw, len, lw * 0.3, K);
        if (i === 1 || i === 3) ell(ctx, 0, len - m * 0.014, m * 0.025, m * 0.016, 0, W);
        ctx.restore();
      }
      ell(ctx, 0, 0, brx, bry, 0, K);
      B.circle(ctx, hx, hy, hr, K);

      ctx.beginPath(); ctx.moveTo(tbx, tby); ctx.quadraticCurveTo(ctlX, ctlY, tipX, tipY);
      ctx.lineWidth = m * 0.07; ctx.strokeStyle = K; ctx.lineCap = 'round'; ctx.stroke();
      if (p > 0.5) B.circle(ctx, tipX, tipY, m * 0.016, W);

      const flapEnv = seg(t, 10, 12) * (1 - seg(t, 15, 17)) + seg(t, 46, 47.5);
      const sx = 1 - (0.15 + 0.2 * flapEnv) * B.wave(t, 3);
      const erx = m * 0.085, ery = m * 0.115;
      ctx.save();
      ctx.translate(brx * 0.62 + erx, -bry * 0.5);
      ctx.scale(sx, 1);
      ctx.beginPath(); ctx.ellipse(-erx, 0, erx, ery, 0, 0, TAU);
      ctx.fillStyle = K; ctx.fill();
      ctx.lineWidth = m * 0.024; ctx.strokeStyle = W; ctx.stroke();
      ell(ctx, -erx, ery * 0.05, erx * 0.55, ery * 0.62, 0, W);
      ctx.restore();
      B.eye(ctx, hx + hr * 0.42, hy - hr * 0.2, m * 0.032, { blinkAmt: blinkAt(t, 3), lookX: 0.4, lookY: -0.3 * p });
      ctx.restore();

      const wx = x + tbx + m * 0.17, wy = by + tby - m * 0.24;
      const g = m * 0.045;
      const sprays = [23, 33, m * 0.1, -m * 0.1, 41, 46, m * 0.035, -m * 0.12];
      for (let q = 0; q < sprays.length; q += 4) {
        const s0 = sprays[q], s1 = sprays[q + 1], vx0 = sprays[q + 2], vy0 = sprays[q + 3];
        if (t < s0) continue;
        const n = Math.floor((Math.min(t, s1) - s0) / 0.3);
        for (let k = 0; k <= n; k++) {
          const te = s0 + k * 0.3, age = t - te;
          if (age > 8 || age < 0) continue;
          const j1 = s.j[(k + q * 7) % 80], j2 = s.j[(k * 3 + q + 11) % 80];
          const dx = wx + vx0 * (0.75 + 0.5 * j1) * age;
          const dy = wy + vy0 * (0.85 + 0.3 * j2) * age + 0.5 * g * age * age;
          const rr = m * (0.022 + 0.01 * j2);
          if (dy > gy - rr) continue;
          B.circle(ctx, dx, dy, rr, BL);
        }
      }
    },
  });

  // 7. Cat
  const TWITCH = [5, 8.5, 12, 15.5, 37, 44];
  function catWhiskers(ctx, r, wig) {
    ctx.beginPath();
    for (const sd of SIDES) {
      for (let i = 0; i < 3; i++) {
        const a = (-0.15 + i * 0.2) + wig * (i === 1 ? -1 : 1);
        const x0 = sd * r * 0.32, y0 = r * 0.27;
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + sd * Math.cos(a) * r * 0.9, y0 + Math.sin(a) * r * 0.9);
      }
    }
  }
  SCENES.push({
    id: 'c-cat',
    name: 'Cat ears, whiskers and tail',
    duration: 50,
    setup() { return {}; },
    draw(ctx, t, w, h) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, W);
      const r = m * 0.26;
      const shift = Math.min(m * 0.12, Math.max(0, (w - m) * 0.5));
      const cx = w / 2 - shift * seg(t, 22, 28);
      const cy = h / 2 - m * 0.04 + m * 0.008 * Math.sin(TAU * t / 4);

      ctx.save();
      ctx.translate(cx, cy);
      const grow = seg(t, 26, 32), curl = seg(t, 30, 36);
      if (grow > 0.01) {
        const N = 18, Lt = r * 1.9 * grow, ds = Lt / N;
        let px = r * 0.75, py = r * 1.5;
        let hd = -Math.PI / 2 + 0.25 + seg(t, 34, 37) * 0.15 * Math.sin(TAU * (t - 34) / 4);
        ctx.beginPath(); ctx.moveTo(px, py);
        for (let i = 1; i <= N; i++) {
          const u = i / N;
          hd += curl * 3.4 * 3 * u * u / N;
          px += Math.cos(hd) * ds; py += Math.sin(hd) * ds;
          ctx.lineTo(px, py);
        }
        ctx.lineWidth = m * 0.06; ctx.strokeStyle = K; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
      }
      ell(ctx, 0, r * 1.35, r * 0.9, r * 0.75, 0, K);

      for (let si = 0; si < 2; si++) {
        const sd = SIDES[si];
        let tw = 0;
        for (let i = 0; i < TWITCH.length; i++) {
          if ((i % 2 === 0 ? -1 : 1) !== sd) continue;
          const u = (t - TWITCH[i]) / 1.4;
          if (u > 0 && u < 1) tw = Math.sin(Math.PI * u);
        }
        ctx.save();
        ctx.scale(sd, 1);
        ctx.translate(r * 0.55, -r * 0.68);
        ctx.rotate(0.3 + 0.15 * tw);
        tri(ctx, -r * 0.3, r * 0.1, r * 0.3, r * 0.1, r * 0.05, -r * 0.6, K);
        tri(ctx, -r * 0.17, r * 0.05, r * 0.17, r * 0.05, r * 0.04, -r * 0.38, R);
        ctx.restore();
      }
      B.circle(ctx, 0, 0, r, K);

      const lookX = Math.sin(TAU * (t - 14) / 6) * seg(t, 14, 16) * (1 - seg(t, 24, 26)) + 0.5 * seg(t, 27, 30) * (1 - seg(t, 40, 43));
      const lid = Math.max(blinkAt(t, 2.2), 0.6 * seg(t, 45, 48));
      for (const sd of SIDES) B.eye(ctx, sd * r * 0.38, -r * 0.08, r * 0.24, { blinkAmt: lid, lookX, lookY: 0.25 * seg(t, 27, 30) * (1 - seg(t, 40, 43)) });
      tri(ctx, -r * 0.1, r * 0.18, r * 0.1, r * 0.18, 0, r * 0.31, R);
      ctx.lineWidth = m * 0.016; ctx.strokeStyle = W; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, r * 0.3); ctx.lineTo(0, r * 0.4); ctx.stroke();
      ctx.beginPath(); ctx.arc(-r * 0.09, r * 0.4, r * 0.09, 0, Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.arc(r * 0.09, r * 0.4, r * 0.09, 0, Math.PI); ctx.stroke();

      const wig = (0.03 + 0.07 * seg(t, 14, 16) * (1 - seg(t, 24, 26))) * Math.sin(TAU * t / 2.2);
      ctx.lineWidth = m * 0.016;
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
      catWhiskers(ctx, r, wig); ctx.strokeStyle = W; ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.rect(-w, -h, w * 3, h * 3); ctx.arc(0, 0, r, 0, TAU); ctx.clip('evenodd');
      catWhiskers(ctx, r, wig); ctx.strokeStyle = K; ctx.stroke();
      ctx.restore();
      ctx.restore();
    },
  });

  // 8. Whale
  function waveBand(ctx, yb, dir, t, w, h, m, col) {
    const A = m * 0.022, lam = m * 0.4, step = m * 0.05;
    const ph = dir * TAU * t * m * 0.04 / lam;
    ctx.beginPath(); ctx.moveTo(0, h + 1);
    for (let x = 0; x <= w + step; x += step) ctx.lineTo(x, yb + A * Math.sin(TAU * x / lam + ph));
    ctx.lineTo(w + step, h + 1); ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
  }
  function spoutDrop(ctx, x, y, r, m) {
    if (r < m * 0.006) return;
    B.circle(ctx, x, y, r, W);
  }
  const SPOUTS = [16, 24, 40];
  SCENES.push({
    id: 'c-whale',
    name: 'Whale spout',
    duration: 50,
    setup() { return {}; },
    draw(ctx, t, w, h) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, K);
      const y0 = h / 2 + m * 0.05, cx = w / 2;
      const wrx = m * 0.24, wry = m * 0.12;
      let x;
      if (t < 14) x = lerp(-wrx * 2.2, cx, glide(t / 14, 0.2));
      else if (t < 32) x = cx;
      else x = cx + (w / 2 + wrx * 2.6) * glide((t - 32) / 14, 0.25);
      const wy = y0 - m * 0.02 + m * 0.012 * Math.sin(TAU * t / 4);

      waveBand(ctx, y0, 1, t, w, h, m, W);

      ctx.save();
      ctx.translate(x, wy);
      ctx.rotate(0.04 * Math.sin(TAU * t / 6));
      const fa = 0.15 * Math.sin(TAU * t / 4);
      for (let pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        ctx.moveTo(-wrx * 0.6, -wry * 0.6); ctx.lineTo(-wrx * 0.6, wry * 0.5); ctx.lineTo(-wrx * 1.25, -wry * 0.9); ctx.closePath();
        ctx.save();
        ctx.translate(-wrx * 1.25, -wry * 0.9);
        ctx.rotate(fa);
        ctx.moveTo(-m * 0.06 + m * 0.08 * Math.cos(0.6), -m * 0.045 + m * 0.08 * Math.sin(0.6));
        ctx.ellipse(-m * 0.06, -m * 0.045, m * 0.08, m * 0.032, 0.6, 0, TAU);
        ctx.moveTo(m * 0.05 + m * 0.08 * Math.cos(-0.6), -m * 0.045 + m * 0.08 * Math.sin(-0.6));
        ctx.ellipse(m * 0.05, -m * 0.045, m * 0.08, m * 0.032, -0.6, 0, TAU);
        ctx.restore();
        ctx.moveTo(wrx, 0);
        ctx.ellipse(0, 0, wrx, wry, 0, 0, TAU);
        ctx.moveTo(wrx * 1.05, -wry * 0.15);
        ctx.ellipse(wrx * 0.45, -wry * 0.15, wrx * 0.6, wry * 1.05, 0, 0, TAU);
        if (pass === 0) { ctx.lineWidth = m * 0.036; ctx.strokeStyle = K; ctx.lineJoin = 'round'; ctx.stroke(); }
        else { ctx.fillStyle = W; ctx.fill(); }
      }
      B.circle(ctx, wrx * 0.62, -wry * 0.2, m * 0.046, K);
      B.eye(ctx, wrx * 0.62, -wry * 0.2, m * 0.035, { blinkAmt: blinkAt(t, 1.4), lookX: 0.3 });
      ctx.beginPath(); ctx.moveTo(wrx * 0.98, wry * 0.22);
      ctx.quadraticCurveTo(wrx * 0.65, wry * 0.55, wrx * 0.35, wry * 0.3);
      ctx.lineWidth = m * 0.02; ctx.strokeStyle = K; ctx.lineCap = 'round'; ctx.stroke();

      let sp = 0;
      for (let i = 0; i < SPOUTS.length; i++) {
        const ts = SPOUTS[i];
        sp = Math.max(sp, seg(t, ts, ts + 1.5) * (1 - seg(t, ts + 4, ts + 5.5)));
      }
      if (sp > 0.02) {
        const bx = wrx * 0.25, byy = -wry * 1.05, H = m * 0.3 * sp;
        for (let i = 0; i < 4; i++) {
          const ph = (t * 0.6 + i / 4) % 1;
          spoutDrop(ctx, bx, byy - ph * H, m * 0.032 * Math.sin(Math.PI * ph) * sp, m);
        }
        const dist = m * 0.08 * sp;
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i - 2) * 0.55;
          spoutDrop(ctx, bx + Math.cos(a) * dist * 1.3, byy - H + Math.sin(a) * dist + m * 0.02 * Math.sin(TAU * t / 2 + i), m * 0.03 * sp, m);
        }
      }
      ctx.restore();

      for (let i = 1; i < 8; i++) {
        const yb = y0 + m * (0.1 * i + 0.02 * i * i);
        if (yb > h + m * 0.05) break;
        waveBand(ctx, yb, i % 2 ? -1 : 1, t, w, h, m, i % 2 ? BL : W);
      }
    },
  });

  // 9. Butterfly
  SCENES.push({
    id: 'c-butterfly',
    name: 'Butterfly figure-eight',
    duration: 50,
    setup() { return {}; },
    draw(ctx, t, w, h) {
      const m = Math.min(w, h);
      B.bg(ctx, w, h, W);
      const cx = w / 2, cy = h * 0.42;

      const rise = seg(t, 34, 40);
      const fy = h / 2 + m * 0.2 + (1 - rise) * (h / 2 - m * 0.2 + m * 0.3);
      if (rise > 0) {
        line(ctx, cx, fy, cx, h + m * 0.1, m * 0.03, K);
        ell(ctx, cx + m * 0.06, fy + m * 0.16, m * 0.07, m * 0.03, -0.5, G);
        ell(ctx, cx - m * 0.06, fy + m * 0.24, m * 0.07, m * 0.03, 0.5, G);
        for (let i = 0; i < 6; i++) {
          const a = i * TAU / 6;
          ctx.beginPath(); ctx.arc(cx + Math.cos(a) * m * 0.085, fy + Math.sin(a) * m * 0.085, m * 0.058, 0, TAU);
          ctx.fillStyle = W; ctx.fill();
          ctx.lineWidth = m * 0.018; ctx.strokeStyle = K; ctx.stroke();
        }
        B.circle(ctx, cx, fy, m * 0.06, R);
      }

      const om = TAU / 22;
      const Ax = Math.min(w * 0.24, m * 0.55) * (0.75 + 0.25 * seg(t, 8, 20)), Ay = m * 0.16;
      let bx = cx + Ax * Math.sin(om * t), by = cy + Ay * Math.sin(2 * om * t);
      const enter = seg(t, 0, 7);
      bx = lerp(-m * 0.3, bx, enter); by = lerp(h * 0.75, by, enter);
      const land = seg(t, 38, 45);
      bx = lerp(bx, cx, land); by = lerp(by, fy - m * 0.21, land);
      const tilt = 0.15 * Math.cos(om * t) * (1 - land);

      const f1 = 1 / 1.8, f2 = 1 / 4;
      let phi;
      if (t < 42) phi = t * f1;
      else if (t < 46) { const u = t - 42; phi = 42 * f1 + f1 * u + (f2 - f1) * u * u / 8; }
      else phi = 42 * f1 + f1 * 4 + (f2 - f1) * 2 + f2 * (t - 46);
      const open = 0.5 + 0.5 * Math.cos(TAU * phi);
      const sx = 0.35 + 0.65 * open;

      ctx.save();
      ctx.translate(bx, by + m * 0.01 * Math.sin(TAU * t / 3));
      ctx.rotate(tilt);
      ctx.scale(1.25, 1.25);
      for (const sd of SIDES) {
        ctx.save();
        ctx.scale(sd * sx, 1);
        ell(ctx, m * 0.13, -m * 0.07, m * 0.13, m * 0.1, -0.4, K);
        B.circle(ctx, m * 0.15, -m * 0.08, m * 0.055, Y);
        B.circle(ctx, m * 0.15, -m * 0.08, m * 0.026, R);
        ell(ctx, m * 0.1, m * 0.075, m * 0.09, m * 0.08, 0.5, K);
        B.circle(ctx, m * 0.11, m * 0.085, m * 0.038, R);
        B.circle(ctx, m * 0.11, m * 0.085, m * 0.016, Y);
        ctx.restore();
      }
      rrect(ctx, -m * 0.025, -m * 0.1, m * 0.05, m * 0.22, m * 0.025, K);
      const sway = 0.06 * Math.sin(TAU * t / 2.5);
      for (const sd of SIDES) {
        const ax = sd * m * 0.065 + sway * m, ay = -m * 0.25;
        line(ctx, sd * m * 0.015, -m * 0.15, ax, ay, m * 0.016, K);
        B.circle(ctx, ax, ay, m * 0.02, K);
      }
      B.circle(ctx, 0, -m * 0.13, m * 0.06, K);
      const bl = blinkAt(t, 0.8);
      for (const sd of SIDES) B.eye(ctx, sd * m * 0.028, -m * 0.135, m * 0.024, { blinkAmt: bl });
      ctx.restore();
    },
  });
})();
