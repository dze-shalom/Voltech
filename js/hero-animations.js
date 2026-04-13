/* ═══════════════════════════════════════════════════════
   VOLTTECH — hero-animations.js
   Three cycling hero animations:
     1. House Wiring  → cables trace through, house lights up
     2. Oscilloscope  → live waveform with CRT grid & scan dot
     3. Satellite Net → dish beams up to satellite → rains signal to buildings
═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Theme helpers ── */
  function isDark()  { return document.documentElement.getAttribute('data-theme') !== 'light'; }
  function accent()  { return isDark() ? '#00d4ff' : '#1040b8'; }
  function dimLine() { return isDark() ? 'rgba(0,212,255,0.10)' : 'rgba(16,64,184,0.10)'; }

  /* ════════════════════════════════════════════════════
     ANIMATION 1 — HOUSE WIRING → POWER  (cinematic)
     Depth layering: sky gradient → ground → shadow →
     house body with wall texture → roof with tiles →
     chimney → door with arch → windows with depth.
     Phase A: wires trace with bright spark head + glow trail.
     Phase B: lights ignite one by one, warm light pools
              on walls and ground, bulb blooms, meter swings.
  ════════════════════════════════════════════════════ */
  function HouseAnimation(canvas) {
    const ctx = canvas.getContext('2d');
    let W, H, raf;
    let phase = 'wiring', wireIndex = 0, wireT = 0;
    let litTimer = 0, flkT = 0, sparkTrails = [];

    function resize() {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    }
    function px(x) { return x * W; }
    function py(y) { return y * H; }
    function lerp(a,b,t){ return a + (b-a)*t; }
    function easeOut(t){ return 1 - Math.pow(1-t, 3); }

    /* ── Scene background ── */
    function drawBackground(glow) {
      /* sky gradient */
      const sky = ctx.createLinearGradient(0, 0, 0, py(0.72));
      if (isDark()) {
        sky.addColorStop(0, glow > 0 ? `rgba(4,8,28,1)` : 'rgba(4,8,20,1)');
        sky.addColorStop(1, glow > 0 ? `rgba(8,16,40,1)` : 'rgba(6,10,26,1)');
      } else {
        sky.addColorStop(0, glow > 0 ? 'rgba(200,220,255,1)' : 'rgba(180,205,245,1)');
        sky.addColorStop(1, glow > 0 ? 'rgba(220,235,255,1)' : 'rgba(205,220,250,1)');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, py(0.72));

      /* ground */
      const grd = ctx.createLinearGradient(0, py(0.88), 0, H);
      if (isDark()) {
        grd.addColorStop(0, glow > 0.3 ? 'rgba(15,28,55,1)' : 'rgba(8,14,30,1)');
        grd.addColorStop(1, 'rgba(4,8,18,1)');
      } else {
        grd.addColorStop(0, 'rgba(180,200,230,1)');
        grd.addColorStop(1, 'rgba(160,185,220,1)');
      }
      ctx.fillStyle = grd;
      ctx.fillRect(0, py(0.88), W, H);

      /* ground line */
      ctx.beginPath();
      ctx.moveTo(0, py(0.88)); ctx.lineTo(W, py(0.88));
      ctx.strokeStyle = isDark() ? 'rgba(0,212,255,0.12)' : 'rgba(16,64,184,0.15)';
      ctx.lineWidth = 1; ctx.stroke();

      /* warm light pool on ground when lit */
      if (glow > 0) {
        const pool = ctx.createRadialGradient(px(0.50), py(0.90), 0, px(0.50), py(0.90), px(0.38));
        pool.addColorStop(0, `rgba(255,200,60,${glow * 0.18})`);
        pool.addColorStop(1, 'transparent');
        ctx.fillStyle = pool;
        ctx.fillRect(0, py(0.82), W, py(0.18));
      }
    }

    /* ── House shadow ── */
    function drawShadow(glow) {
      ctx.save();
      ctx.globalAlpha = 0.35 + glow * 0.15;
      /* cast shadow ellipse on ground */
      ctx.beginPath();
      ctx.ellipse(px(0.52), py(0.895), px(0.34), py(0.025), 0, 0, Math.PI*2);
      ctx.fillStyle = isDark() ? 'rgba(0,0,0,0.7)' : 'rgba(100,130,180,0.35)';
      ctx.fill();
      ctx.restore();
    }

    /* ── House walls with gradient depth ── */
    function drawHouseBody(glow) {
      const wallBody = [
        [px(0.14), py(0.88)],
        [px(0.14), py(0.455)],
        [px(0.50), py(0.195)],
        [px(0.86), py(0.455)],
        [px(0.86), py(0.88)],
      ];

      /* deep side-face: right wall slightly lighter = 3D feel */
      ctx.beginPath();
      ctx.moveTo(px(0.86), py(0.455));
      ctx.lineTo(px(0.86), py(0.88));
      ctx.lineTo(px(0.88), py(0.90));
      ctx.lineTo(px(0.88), py(0.465));
      ctx.closePath();
      ctx.fillStyle = isDark()
        ? `rgba(6,14,32,${0.9 + glow*0.08})`
        : `rgba(190,210,240,${0.9})`;
      ctx.fill();

      /* main wall face */
      ctx.beginPath();
      wallBody.forEach(([x,y],i) => i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y));
      ctx.closePath();
      const wallGrad = ctx.createLinearGradient(px(0.14), 0, px(0.86), 0);
      if (isDark()) {
        wallGrad.addColorStop(0, `rgba(12,24,55,${0.95})`);
        wallGrad.addColorStop(0.5, `rgba(16,30,65,${0.95})`);
        wallGrad.addColorStop(1, `rgba(10,20,48,${0.95})`);
      } else {
        wallGrad.addColorStop(0, 'rgba(215,228,252,0.97)');
        wallGrad.addColorStop(0.5, 'rgba(225,235,255,0.97)');
        wallGrad.addColorStop(1, 'rgba(205,222,248,0.97)');
      }
      ctx.fillStyle = wallGrad;
      ctx.fill();

      /* wall warm glow overlay when lit */
      if (glow > 0) {
        const wg = ctx.createRadialGradient(px(0.50), py(0.65), 0, px(0.50), py(0.65), px(0.45));
        wg.addColorStop(0, `rgba(255,180,40,${glow * 0.12})`);
        wg.addColorStop(1, 'transparent');
        ctx.fillStyle = wg; ctx.fill();
      }

      /* outline */
      ctx.beginPath();
      wallBody.forEach(([x,y],i) => i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y));
      ctx.closePath();
      ctx.strokeStyle = isDark()
        ? `rgba(0,212,255,${0.28 + glow*0.55})`
        : `rgba(16,64,184,${0.30 + glow*0.45})`;
      ctx.lineWidth = 1.8;
      ctx.shadowBlur  = glow > 0.2 ? 14 : 0;
      ctx.shadowColor = accent();
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    /* ── Roof with tile texture ── */
    function drawRoof(glow) {
      const ac = accent();
      /* Roof face */
      ctx.beginPath();
      ctx.moveTo(px(0.10), py(0.46));
      ctx.lineTo(px(0.50), py(0.185));
      ctx.lineTo(px(0.90), py(0.46));
      ctx.closePath();
      const roofGrad = ctx.createLinearGradient(px(0.10), py(0.46), px(0.90), py(0.185));
      if (isDark()) {
        roofGrad.addColorStop(0, 'rgba(8,18,42,0.98)');
        roofGrad.addColorStop(1, 'rgba(14,26,58,0.98)');
      } else {
        roofGrad.addColorStop(0, 'rgba(100,125,175,0.97)');
        roofGrad.addColorStop(1, 'rgba(130,155,200,0.97)');
      }
      ctx.fillStyle = roofGrad; ctx.fill();

      /* tile lines — horizontal rows */
      ctx.save();
      ctx.clip();
      const rows = 6;
      for (let r = 1; r <= rows; r++) {
        const ty = lerp(py(0.46), py(0.185), r/rows);
        ctx.beginPath();
        ctx.moveTo(px(0.10), ty); ctx.lineTo(px(0.90), ty);
        ctx.strokeStyle = isDark() ? 'rgba(0,212,255,0.06)' : 'rgba(16,64,184,0.08)';
        ctx.lineWidth = 1; ctx.stroke();
      }
      /* vertical tile breaks */
      for (let c = -4; c <= 4; c++) {
        ctx.beginPath();
        ctx.moveTo(px(0.50) + c*px(0.10), py(0.46));
        ctx.lineTo(px(0.50) + c*px(0.05), py(0.185));
        ctx.strokeStyle = isDark() ? 'rgba(0,212,255,0.04)' : 'rgba(16,64,184,0.06)';
        ctx.lineWidth = 1; ctx.stroke();
      }
      ctx.restore();

      /* ridge line */
      ctx.beginPath();
      ctx.moveTo(px(0.10), py(0.46));
      ctx.lineTo(px(0.50), py(0.185));
      ctx.lineTo(px(0.90), py(0.46));
      ctx.strokeStyle = isDark()
        ? `rgba(0,212,255,${0.35 + glow*0.50})`
        : `rgba(16,64,184,${0.38 + glow*0.40})`;
      ctx.lineWidth = 2.2;
      ctx.shadowBlur  = glow > 0 ? 10 : 0;
      ctx.shadowColor = ac;
      ctx.stroke(); ctx.shadowBlur = 0;

      /* eave line */
      ctx.beginPath();
      ctx.moveTo(px(0.10), py(0.46)); ctx.lineTo(px(0.90), py(0.46));
      ctx.strokeStyle = isDark() ? 'rgba(0,212,255,0.22)' : 'rgba(16,64,184,0.25)';
      ctx.lineWidth = 1.5; ctx.stroke();

      /* chimney */
      const chx = px(0.70), chy = py(0.245);
      const chw = px(0.065), chh = py(0.10);
      ctx.fillStyle   = isDark() ? 'rgba(10,20,45,0.95)' : 'rgba(140,160,200,0.95)';
      ctx.strokeStyle = isDark() ? `rgba(0,212,255,${0.25+glow*0.45})` : `rgba(16,64,184,${0.28+glow*0.40})`;
      ctx.lineWidth   = 1.5;
      ctx.fillRect(chx, chy - chh, chw, chh);
      ctx.strokeRect(chx, chy - chh, chw, chh);
      /* chimney cap */
      ctx.fillStyle = isDark() ? 'rgba(6,14,32,0.95)' : 'rgba(110,135,180,0.95)';
      ctx.fillRect(chx - 3, chy - chh - 5, chw + 6, 6);
      ctx.strokeRect(chx - 3, chy - chh - 5, chw + 6, 6);
      /* smoke when lit */
      if (glow > 0.5) {
        for (let s = 0; s < 3; s++) {
          const sy2 = chy - chh - 14 - s*10;
          const sw  = Math.sin(flkT*0.08 + s) * 4;
          ctx.beginPath();
          ctx.arc(chx + chw/2 + sw, sy2, 4 + s*2, 0, Math.PI*2);
          ctx.fillStyle = `rgba(200,220,255,${glow * (0.08 - s*0.022)})`;
          ctx.fill();
        }
      }
    }

    /* ── Door with arched top ── */
    function drawDoor(glow) {
      const dx = px(0.41), dy = py(0.67);
      const dw = px(0.18), dh = py(0.21);
      const ac = isDark()
        ? `rgba(0,212,255,${0.35 + glow*0.50})`
        : `rgba(16,64,184,${0.38 + glow*0.42})`;

      /* door fill */
      ctx.fillStyle = isDark()
        ? `rgba(6,14,38,${0.92 + glow*0.06})`
        : `rgba(170,195,235,0.92)`;
      ctx.beginPath();
      ctx.moveTo(dx, dy + dh);
      ctx.lineTo(dx, dy + dh*0.3);
      ctx.arc(dx + dw/2, dy + dh*0.3, dw/2, Math.PI, 0);
      ctx.lineTo(dx + dw, dy + dh);
      ctx.closePath();
      ctx.fill();

      /* door frame */
      ctx.strokeStyle = ac; ctx.lineWidth = 1.8;
      ctx.stroke();

      /* door panels */
      ctx.strokeStyle = ac; ctx.lineWidth = 1; ctx.globalAlpha = 0.4;
      ctx.strokeRect(dx + dw*0.12, dy + dh*0.38, dw*0.35, dh*0.3);
      ctx.strokeRect(dx + dw*0.53, dy + dh*0.38, dw*0.35, dh*0.3);
      ctx.globalAlpha = 1;

      /* door knob */
      ctx.beginPath();
      ctx.arc(dx + dw*0.78, dy + dh*0.60, 3.5, 0, Math.PI*2);
      ctx.fillStyle   = glow > 0.3 ? `rgba(255,200,80,${0.5+glow*0.5})` : accent();
      ctx.shadowBlur  = glow > 0.3 ? 8 : 0;
      ctx.shadowColor = 'rgba(255,200,80,1)';
      ctx.fill(); ctx.shadowBlur = 0;

      /* door light above — small porch light */
      if (glow > 0) {
        const plx = dx + dw/2, ply = dy - py(0.025);
        const plight = ctx.createRadialGradient(plx, ply+py(0.025), 0, plx, ply, px(0.12));
        plight.addColorStop(0, `rgba(255,220,100,${glow*0.45})`);
        plight.addColorStop(1, 'transparent');
        ctx.fillStyle = plight;
        ctx.fillRect(dx - px(0.08), ply - py(0.04), dw + px(0.16), py(0.10));
        /* fixture */
        ctx.beginPath(); ctx.arc(plx, ply, 4, 0, Math.PI*2);
        ctx.fillStyle = `rgba(255,220,100,${glow})`;
        ctx.shadowBlur = 10; ctx.shadowColor = 'rgba(255,220,100,1)';
        ctx.fill(); ctx.shadowBlur = 0;
      }
    }

    /* ── Windows with depth ── */
    const wins = [
      { fx:0.165, fy:0.52, fw:0.175, fh:0.14 },
      { fx:0.660, fy:0.52, fw:0.175, fh:0.14 },
      { fx:0.415, fy:0.295, fw:0.170, fh:0.115 },
    ];

    function drawWindows(glow, flicker) {
      wins.forEach((w, wi) => {
        const wx = px(w.fx), wy = py(w.fy), ww = px(w.fw), wh = py(w.fh);
        const b  = glow * (0.75 + 0.25 * flicker);
        /* each window lights up with a slight stagger */
        const wb = Math.max(0, Math.min(1, b - wi * 0.08));

        /* exterior glow bleeding on wall */
        if (wb > 0) {
          const gOut = ctx.createRadialGradient(wx+ww/2, wy+wh/2, 0, wx+ww/2, wy+wh/2, ww*2.2);
          gOut.addColorStop(0, `rgba(255,200,60,${wb * 0.38})`);
          gOut.addColorStop(1, 'transparent');
          ctx.fillStyle = gOut;
          ctx.fillRect(wx - ww, wy - wh, ww*3, wh*3);
        }

        /* window recess shadow (depth) */
        ctx.fillStyle = isDark()
          ? `rgba(2,6,18,${0.85 - wb*0.60})`
          : `rgba(140,165,210,${0.6 - wb*0.40})`;
        ctx.fillRect(wx-2, wy-2, ww+4, wh+4);

        /* glass pane */
        if (wb > 0) {
          /* warm amber glass */
          const glass = ctx.createLinearGradient(wx, wy, wx+ww, wy+wh);
          glass.addColorStop(0, `rgba(255,${175+65*flicker},50,${wb*0.92})`);
          glass.addColorStop(0.6, `rgba(255,${155+75*flicker},30,${wb*0.88})`);
          glass.addColorStop(1, `rgba(220,${130+60*flicker},20,${wb*0.80})`);
          ctx.fillStyle = glass;
        } else {
          ctx.fillStyle = isDark() ? 'rgba(8,18,44,0.88)' : 'rgba(160,185,225,0.88)';
        }
        ctx.fillRect(wx, wy, ww, wh);

        /* specular highlight top-left corner */
        if (wb > 0) {
          const spec = ctx.createLinearGradient(wx, wy, wx+ww*0.4, wy+wh*0.4);
          spec.addColorStop(0, `rgba(255,255,220,${wb*0.35})`);
          spec.addColorStop(1, 'transparent');
          ctx.fillStyle = spec;
          ctx.fillRect(wx, wy, ww, wh);
        }

        /* frame */
        ctx.strokeStyle = isDark()
          ? `rgba(0,212,255,${0.30 + wb*0.60})`
          : `rgba(16,64,184,${0.32 + wb*0.50})`;
        ctx.lineWidth = 1.8;
        ctx.strokeRect(wx, wy, ww, wh);
        /* muntins */
        ctx.beginPath();
        ctx.moveTo(wx+ww/2, wy); ctx.lineTo(wx+ww/2, wy+wh);
        ctx.moveTo(wx, wy+wh/2); ctx.lineTo(wx+ww, wy+wh/2);
        ctx.globalAlpha = 0.55 + wb*0.35; ctx.stroke(); ctx.globalAlpha = 1;
      });
    }

    /* ── Hanging bulb above house ── */
    function drawBulb(glow, flicker) {
      const bx = px(0.50), by = py(0.075);
      const br  = px(0.048);
      const b   = glow * (0.78 + 0.22*flicker);

      /* cord */
      ctx.beginPath();
      ctx.moveTo(bx, py(0.005));
      ctx.lineTo(bx, by - br);
      ctx.strokeStyle = isDark() ? 'rgba(0,212,255,0.22)' : 'rgba(16,64,184,0.25)';
      ctx.lineWidth = 1.5; ctx.stroke();

      /* far glow bloom */
      if (b > 0) {
        const bloom = ctx.createRadialGradient(bx, by, 0, bx, by, br*8);
        bloom.addColorStop(0, `rgba(255,230,80,${b*0.50})`);
        bloom.addColorStop(0.5, `rgba(255,200,40,${b*0.18})`);
        bloom.addColorStop(1, 'transparent');
        ctx.fillStyle = bloom;
        ctx.beginPath(); ctx.arc(bx, by, br*8, 0, Math.PI*2); ctx.fill();
      }

      /* glass globe */
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI*2);
      if (b > 0) {
        const gg = ctx.createRadialGradient(bx - br*0.3, by - br*0.3, 0, bx, by, br);
        gg.addColorStop(0, `rgba(255,255,220,${0.5 + b*0.5})`);
        gg.addColorStop(0.5, `rgba(255,${200+55*flicker},80,${0.4+b*0.55})`);
        gg.addColorStop(1, `rgba(200,120,20,${0.3+b*0.40})`);
        ctx.fillStyle = gg;
      } else {
        ctx.fillStyle = isDark() ? 'rgba(10,22,50,0.7)' : 'rgba(180,205,240,0.7)';
      }
      ctx.shadowBlur  = b > 0 ? 24 : 0;
      ctx.shadowColor = 'rgba(255,220,60,0.9)';
      ctx.fill(); ctx.shadowBlur = 0;

      /* filament */
      ctx.beginPath();
      ctx.moveTo(bx - br*0.25, by + br*0.20);
      ctx.lineTo(bx,            by - br*0.05);
      ctx.lineTo(bx + br*0.25, by + br*0.20);
      ctx.strokeStyle = b > 0 ? `rgba(255,255,200,${b})` : 'rgba(60,100,140,0.35)';
      ctx.lineWidth = 1.8; ctx.stroke();

      /* metal base (Edison socket) */
      const bh = br * 0.55;
      const bg = ctx.createLinearGradient(bx-br*0.38, by+br*0.75, bx+br*0.38, by+br*0.75+bh);
      bg.addColorStop(0, isDark() ? '#1a3060' : '#8899cc');
      bg.addColorStop(0.5, isDark() ? '#2a4880' : '#aabbdd');
      bg.addColorStop(1, isDark() ? '#0e1e40' : '#7788bb');
      ctx.fillStyle   = bg;
      ctx.strokeStyle = accent();
      ctx.lineWidth   = 1;
      ctx.fillRect(bx-br*0.38, by+br*0.75, br*0.76, bh);
      ctx.strokeRect(bx-br*0.38, by+br*0.75, br*0.76, bh);
      /* socket rings */
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        ctx.moveTo(bx-br*0.38, by+br*0.75 + r*(bh/3));
        ctx.lineTo(bx+br*0.38, by+br*0.75 + r*(bh/3));
        ctx.strokeStyle = isDark() ? 'rgba(0,212,255,0.18)' : 'rgba(16,64,184,0.18)';
        ctx.lineWidth = 0.8; ctx.stroke();
      }
    }

    /* ── Electric meter box ── */
    function drawMeter(glow) {
      const mx = px(0.885), my = py(0.57);
      const mw = px(0.08),  mh = py(0.145);
      const ac = accent();

      /* box shadow */
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(mx+3, my+3, mw, mh);

      /* box body */
      const mbg = ctx.createLinearGradient(mx, my, mx+mw, my+mh);
      mbg.addColorStop(0, isDark() ? 'rgba(10,20,45,0.97)' : 'rgba(195,215,245,0.97)');
      mbg.addColorStop(1, isDark() ? 'rgba(8,15,35,0.97)'  : 'rgba(175,200,235,0.97)');
      ctx.fillStyle = mbg; ctx.fillRect(mx, my, mw, mh);
      ctx.strokeStyle = isDark()
        ? `rgba(0,212,255,${0.30+glow*0.55})`
        : `rgba(16,64,184,${0.32+glow*0.48})`;
      ctx.lineWidth = 1.5; ctx.strokeRect(mx, my, mw, mh);

      /* dial face */
      ctx.beginPath();
      ctx.arc(mx+mw/2, my+mh*0.42, mw*0.30, 0, Math.PI*2);
      ctx.fillStyle = isDark() ? 'rgba(4,10,24,0.95)' : 'rgba(220,235,255,0.95)';
      ctx.fill();
      ctx.strokeStyle = ac; ctx.lineWidth = 1; ctx.globalAlpha = 0.5; ctx.stroke();
      ctx.globalAlpha = 1;

      /* needle — swings from left to right as glow increases */
      const ang = -2.0 + easeOut(glow) * 2.5;
      ctx.beginPath();
      ctx.moveTo(mx+mw/2, my+mh*0.42);
      ctx.lineTo(
        mx+mw/2 + Math.cos(ang)*mw*0.26,
        my+mh*0.42 - Math.sin(ang)*mh*0.22
      );
      ctx.strokeStyle = glow > 0.3 ? `rgba(255,200,60,${0.6+glow*0.4})` : ac;
      ctx.lineWidth = 1.8;
      ctx.shadowBlur  = glow > 0.3 ? 8 : 0;
      ctx.shadowColor = 'rgba(255,200,60,1)';
      ctx.stroke(); ctx.shadowBlur = 0;

      /* LED indicator */
      ctx.beginPath(); ctx.arc(mx+mw*0.75, my+mh*0.80, 3.5, 0, Math.PI*2);
      ctx.fillStyle = glow > 0.5 ? `rgba(0,255,120,${0.5+glow*0.5})` : 'rgba(60,80,100,0.6)';
      ctx.shadowBlur  = glow > 0.5 ? 8 : 0;
      ctx.shadowColor = '#00ff78';
      ctx.fill(); ctx.shadowBlur = 0;

      /* label */
      ctx.fillStyle   = ac; ctx.globalAlpha = 0.55;
      ctx.font        = `600 8px "Inter", monospace`;
      ctx.textAlign   = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText('kWh', mx+mw/2, my+mh+12);
      ctx.globalAlpha = 1;
    }

    /* ── Wires ── */
    const wires = [
      { x1:.885,y1:.65,  cx:.80,cy:.65,  x2:.80,y2:.86,  col:'#00d4ff', label:'MAIN' },
      { x1:.80, y1:.74,  cx:.30,cy:.74,  x2:.30,y2:.585, col:'#00aaff', label:'L1'   },
      { x1:.80, y1:.71,  cx:.73,cy:.71,  x2:.73,y2:.585, col:'#00bbff', label:'L2'   },
      { x1:.80, y1:.675, cx:.80,cy:.32,  x2:.50,y2:.215, col:'#64ffda', label:'ATTIC'},
      { x1:.50, y1:.215, cx:.50,cy:.655, x2:.41,y2:.655, col:'#64ffda', label:'DOOR' },
    ];

    /* Get points along L-path */
    function getWirePoints(w) {
      return [
        [px(w.x1), py(w.y1)],
        [px(w.cx), py(w.y1)],
        [px(w.cx), py(w.cy)],
        [px(w.x2), py(w.cy)],
        [px(w.x2), py(w.y2)],
      ];
    }

    function drawWire(w, progress, alpha, lit) {
      const pts = getWirePoints(w);
      const segs = [];
      for (let i = 0; i < pts.length-1; i++) {
        segs.push(Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1]));
      }
      const total = segs.reduce((a,b)=>a+b, 0) || 1;
      let rem = progress * total;

      const col = lit ? w.col : (isDark() ? 'rgba(0,212,255,0.25)' : 'rgba(16,64,184,0.25)');

      /* glow pass */
      ctx.save();
      ctx.strokeStyle = w.col;
      ctx.lineWidth   = 5;
      ctx.globalAlpha = alpha * 0.18;
      ctx.shadowBlur  = 14;
      ctx.shadowColor = w.col;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      let r2 = rem;
      for (let i = 0; i < segs.length && r2 > 0; i++) {
        const t = Math.min(1, r2/segs[i]);
        ctx.lineTo(pts[i][0]+(pts[i+1][0]-pts[i][0])*t, pts[i][1]+(pts[i+1][1]-pts[i][1])*t);
        r2 -= segs[i];
      }
      ctx.stroke(); ctx.restore();

      /* core wire */
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth   = 2;
      ctx.globalAlpha = alpha;
      ctx.shadowBlur  = lit ? 8 : 0;
      ctx.shadowColor = w.col;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      let r3 = rem;
      for (let i = 0; i < segs.length && r3 > 0; i++) {
        const t = Math.min(1, r3/segs[i]);
        ctx.lineTo(pts[i][0]+(pts[i+1][0]-pts[i][0])*t, pts[i][1]+(pts[i+1][1]-pts[i][1])*t);
        r3 -= segs[i];
      }
      ctx.stroke(); ctx.restore();

      /* travelling spark head */
      if (progress > 0 && progress < 1) {
        let r4 = rem, sx2 = pts[0][0], sy2 = pts[0][1];
        for (let i = 0; i < segs.length && r4 > 0; i++) {
          if (r4 >= segs[i]) { sx2 = pts[i+1][0]; sy2 = pts[i+1][1]; r4 -= segs[i]; }
          else {
            const t = r4/segs[i];
            sx2 = pts[i][0]+(pts[i+1][0]-pts[i][0])*t;
            sy2 = pts[i][1]+(pts[i+1][1]-pts[i][1])*t;
            break;
          }
        }
        /* spark bloom */
        const spk = ctx.createRadialGradient(sx2, sy2, 0, sx2, sy2, 12);
        spk.addColorStop(0, w.col); spk.addColorStop(1, 'transparent');
        ctx.fillStyle = spk; ctx.globalAlpha = 0.7;
        ctx.beginPath(); ctx.arc(sx2, sy2, 12, 0, Math.PI*2); ctx.fill();
        ctx.globalAlpha = 1;
        /* bright core dot */
        ctx.beginPath(); ctx.arc(sx2, sy2, 3.5, 0, Math.PI*2);
        ctx.fillStyle = '#fff';
        ctx.shadowBlur = 16; ctx.shadowColor = w.col;
        ctx.fill(); ctx.shadowBlur = 0;
        /* small trailing sparks */
        sparkTrails.push({ x:sx2, y:sy2, col:w.col, life:1 });
      }
    }

    /* status label */
    const statusLabels = ['WIRING IN PROGRESS...', 'CIRCUIT COMPLETE ✓', 'FULLY POWERED ✓'];
    let statusIdx = 0;

    function draw() {
      ctx.clearRect(0, 0, W, H);

      const glow    = phase === 'lit' ? Math.min(1, litTimer / 55) : 0;
      const flicker = phase === 'lit' ? (0.5 + 0.5*Math.sin(flkT*0.55 + 0.3) * Math.sin(flkT*0.13)) : 0;

      drawBackground(glow);
      drawShadow(glow);

      /* draw spark trails (fade out) */
      sparkTrails.forEach(s => {
        ctx.beginPath(); ctx.arc(s.x, s.y, 2*s.life, 0, Math.PI*2);
        ctx.fillStyle = s.col; ctx.globalAlpha = s.life * 0.55;
        ctx.fill(); ctx.globalAlpha = 1;
      });
      sparkTrails = sparkTrails.filter(s => s.life > 0.05);
      sparkTrails.forEach(s => { s.life *= 0.82; });

      drawRoof(glow);
      drawHouseBody(glow);
      drawDoor(glow);
      drawWindows(glow, flicker);
      drawMeter(glow);
      drawBulb(glow, flicker);

      /* wires */
      if (phase === 'wiring') {
        for (let i = 0; i < wireIndex; i++) drawWire(wires[i], 1, 0.85, true);
        if (wireIndex < wires.length)       drawWire(wires[wireIndex], wireT, 0.90, false);
      } else {
        wires.forEach(w => drawWire(w, 1, 0.28 + glow*0.50, true));
      }

      /* status */
      ctx.fillStyle   = accent(); ctx.globalAlpha = 0.55;
      ctx.font        = '500 11px "Inter", monospace';
      ctx.textAlign   = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText(phase === 'wiring' ? statusLabels[0] : statusLabels[2], px(0.04), H - 10);
      ctx.globalAlpha = 1;
    }

    function tick() {
      if (phase === 'wiring') {
        wireT += 0.020;
        if (wireT >= 1) {
          wireT = 0; wireIndex++;
          if (wireIndex >= wires.length) {
            setTimeout(() => { phase = 'lit'; litTimer = 0; }, 280);
          }
        }
      } else {
        litTimer++; flkT += 0.18;
        if (litTimer > 240) {
          phase = 'wiring'; wireIndex = 0; wireT = 0; litTimer = 0; sparkTrails = [];
        }
      }
      draw();
      raf = requestAnimationFrame(tick);
    }

    return {
      start() { resize(); phase='wiring'; wireIndex=0; wireT=0; litTimer=0; flkT=0; sparkTrails=[]; tick(); },
      stop()  { cancelAnimationFrame(raf); ctx.clearRect(0,0,W,H); },
      resize(){ resize(); }
    };
  }

  /* ════════════════════════════════════════════════════
     ANIMATION 2 — SERVICES HEX GRID → ALL SERVICES
     Six hexagons orbit a central VoltTech bolt.
     Each hex shows a service icon + label.
     A spotlight sweeps around highlighting one at a time.
     Connector lines pulse with travelling dots.
  ════════════════════════════════════════════════════ */
  function ServicesHexAnimation(canvas) {
    const ctx = canvas.getContext('2d');
    let W, H, raf, tick_n = 0, rotation = 0;
    let spotlight = 0;        // index of currently highlighted hex
    let spotT     = 0;        // frames in current spotlight

    const services = [
      { label: 'Domestic',    sub: 'Installation',  icon: drawIconHome      },
      { label: 'Commercial',  sub: 'Installation',  icon: drawIconBuilding  },
      { label: 'Solar',       sub: 'Systems',       icon: drawIconSolar     },
      { label: 'CCTV',        sub: 'Camera Setup',  icon: drawIconCamera    },
      { label: 'Maintenance', sub: 'Electrical',    icon: drawIconWrench    },
      { label: 'Starlink',    sub: 'Network',       icon: drawIconWifi      },
    ];

    /* ── Tiny icon drawers, drawn relative to (0,0) ── */
    function drawIconHome(s) {
      ctx.beginPath();
      ctx.moveTo(-s*.55, s*.25); ctx.lineTo(0, -s*.55); ctx.lineTo(s*.55, s*.25);
      ctx.closePath(); ctx.stroke();
      ctx.beginPath();
      ctx.rect(-s*.28, s*.25, s*.56, s*.32);
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(-s*.12, s*.30, s*.24, s*.27);
      ctx.stroke();
    }
    function drawIconBuilding(s) {
      ctx.beginPath(); ctx.rect(-s*.38, -s*.5, s*.76, s*.78); ctx.stroke();
      [[-s*.22,-s*.35],[s*.06,-s*.35],[-s*.22,-s*.12],[s*.06,-s*.12],[-s*.22,s*.10],[s*.06,s*.10]].forEach(([x,y]) => {
        ctx.beginPath(); ctx.rect(x, y, s*.14, s*.14); ctx.stroke();
      });
    }
    function drawIconSolar(s) {
      ctx.beginPath(); ctx.rect(-s*.52, -s*.15, s*.48, s*.32); ctx.stroke();
      ctx.beginPath(); ctx.rect(s*.02, -s*.15, s*.48, s*.32); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s*.28, s*.17); ctx.lineTo(-s*.28, s*.42); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s*.28, s*.17); ctx.lineTo(s*.28, s*.42); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s*.45, s*.42); ctx.lineTo(s*.45, s*.42); ctx.stroke();
      /* sun */
      ctx.beginPath(); ctx.arc(s*.0, -s*.38, s*.14, 0, Math.PI*2); ctx.stroke();
    }
    function drawIconCamera(s) {
      ctx.beginPath(); ctx.rect(-s*.48, -s*.25, s*.72, s*.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(-s*.12, 0, s*.17, 0, Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s*.24, -s*.18); ctx.lineTo(s*.54, -s*.30); ctx.lineTo(s*.54, s*.30); ctx.lineTo(s*.24, s*.18); ctx.closePath(); ctx.stroke();
    }
    function drawIconWrench(s) {
      ctx.save(); ctx.rotate(Math.PI/4);
      ctx.beginPath();
      ctx.arc(0, -s*.32, s*.18, 0, Math.PI*2); ctx.stroke();
      ctx.beginPath();
      ctx.rect(-s*.08, -s*.28, s*.16, s*.70); ctx.stroke();
      ctx.restore();
    }
    function drawIconWifi(s) {
      [s*.55, s*.38, s*.22].forEach((r, i) => {
        ctx.beginPath();
        ctx.arc(0, s*.15, r, -Math.PI*0.85, -Math.PI*0.15);
        ctx.strokeStyle = accent();
        ctx.lineWidth   = 1.8 - i*0.3;
        ctx.stroke();
      });
      ctx.beginPath(); ctx.arc(0, s*.15, s*.07, 0, Math.PI*2);
      ctx.fillStyle = accent(); ctx.fill();
    }

    function hexPoints(cx, cy, r, angleDeg) {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = (angleDeg + 60*i) * Math.PI/180;
        pts.push([cx + r*Math.cos(a), cy + r*Math.sin(a)]);
      }
      return pts;
    }

    function drawHex(cx, cy, r, angleDeg) {
      const pts = hexPoints(cx, cy, r, angleDeg);
      ctx.beginPath();
      pts.forEach(([x,y], i) => i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y));
      ctx.closePath();
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      const ac  = accent();
      const dim = dimLine();
      const cx  = W/2, cy = H/2;
      const outerR = Math.min(W, H) * 0.345;
      const hexR   = Math.min(W, H) * 0.128;

      /* ── Outer decorative ring with tick marks ── */
      const ringR = outerR + hexR * 1.38;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI*2);
      ctx.strokeStyle = ac; ctx.lineWidth = 1; ctx.globalAlpha = 0.07; ctx.stroke();
      ctx.globalAlpha = 1;

      for (let t = 0; t < 36; t++) {
        const a  = (Math.PI*2/36)*t + rotation*0.3;
        const r1 = ringR - 3;
        const r2 = ringR + (t % 6===0 ? 9 : 4);
        ctx.beginPath();
        ctx.moveTo(cx + r1*Math.cos(a), cy + r1*Math.sin(a));
        ctx.lineTo(cx + r2*Math.cos(a), cy + r2*Math.sin(a));
        ctx.strokeStyle = ac;
        ctx.lineWidth   = t%6===0 ? 1.4 : 0.8;
        ctx.globalAlpha = t%6===0 ? 0.35 : 0.12;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      /* ── Connector lines + travelling pulse dots ── */
      services.forEach((_, i) => {
        const angle = rotation + (Math.PI*2/6)*i;
        const hx = cx + outerR*Math.cos(angle);
        const hy = cy + outerR*Math.sin(angle);
        const innerEdge = Math.min(W,H)*0.118;

        const lx1 = cx + innerEdge*Math.cos(angle);
        const ly1 = cy + innerEdge*Math.sin(angle);
        const lx2 = hx - hexR*0.85*Math.cos(angle);
        const ly2 = hy - hexR*0.85*Math.sin(angle);

        /* line */
        ctx.beginPath();
        ctx.moveTo(lx1, ly1); ctx.lineTo(lx2, ly2);
        ctx.strokeStyle = i===spotlight ? ac : dim;
        ctx.lineWidth   = i===spotlight ? 1.2 : 0.8;
        ctx.globalAlpha = i===spotlight ? 0.5 : 0.18;
        ctx.stroke();
        ctx.globalAlpha = 1;

        /* travelling dot along the connector */
        const pulseT = ((tick_n*0.022 + i/6) % 1);
        const pdx = lx1 + (lx2-lx1)*pulseT;
        const pdy = ly1 + (ly2-ly1)*pulseT;
        ctx.beginPath();
        ctx.arc(pdx, pdy, i===spotlight ? 3 : 2, 0, Math.PI*2);
        ctx.fillStyle   = i===spotlight ? ac : dim;
        ctx.globalAlpha = i===spotlight ? 0.9 : 0.35;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      /* ── Six service hexagons ── */
      services.forEach((svc, i) => {
        const angle = rotation + (Math.PI*2/6)*i;
        const hx = cx + outerR*Math.cos(angle);
        const hy = cy + outerR*Math.sin(angle);
        const isLit = i === spotlight;

        /* pulse ring */
        const pulse = Math.sin(tick_n*0.055 + i*1.05);
        const pr    = hexR * (1.30 + 0.10*pulse);
        drawHex(hx, hy, pr, 30);
        ctx.strokeStyle = ac;
        ctx.lineWidth   = 1;
        ctx.globalAlpha = isLit ? 0.28 + 0.12*pulse : 0.06;
        ctx.stroke();
        ctx.globalAlpha = 1;

        /* fill */
        drawHex(hx, hy, hexR, 30);
        const grad = ctx.createRadialGradient(hx, hy, 0, hx, hy, hexR);
        if (isLit) {
          grad.addColorStop(0, isDark() ? 'rgba(0,212,255,0.22)' : 'rgba(16,64,184,0.18)');
          grad.addColorStop(1, isDark() ? 'rgba(0,212,255,0.04)' : 'rgba(16,64,184,0.04)');
        } else {
          grad.addColorStop(0, isDark() ? 'rgba(0,212,255,0.06)' : 'rgba(16,64,184,0.05)');
          grad.addColorStop(1, 'transparent');
        }
        ctx.fillStyle = grad; ctx.fill();

        /* border */
        ctx.strokeStyle = ac;
        ctx.lineWidth   = isLit ? 2 : 1.2;
        ctx.globalAlpha = isLit ? 0.88 : 0.30;
        ctx.shadowBlur  = isLit ? 16 : 0;
        ctx.shadowColor = ac;
        ctx.stroke();
        ctx.shadowBlur  = 0;
        ctx.globalAlpha = 1;

        /* icon */
        ctx.save();
        ctx.translate(hx, hy - hexR*0.10);
        ctx.strokeStyle = ac;
        ctx.lineWidth   = 1.6;
        ctx.globalAlpha = isLit ? 1 : 0.40;
        ctx.shadowBlur  = isLit ? 10 : 0;
        ctx.shadowColor = ac;
        svc.icon(hexR);
        ctx.shadowBlur  = 0;
        ctx.globalAlpha = 1;
        ctx.restore();

        /* label */
        ctx.fillStyle    = ac;
        ctx.globalAlpha  = isLit ? 1 : 0.38;
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.font         = `700 ${Math.max(8, hexR*0.26)}px "Syne", sans-serif`;
        ctx.fillText(svc.label, hx, hy + hexR*0.52);
        ctx.font         = `400 ${Math.max(7, hexR*0.20)}px "Inter", sans-serif`;
        ctx.globalAlpha  = isLit ? 0.65 : 0.25;
        ctx.fillText(svc.sub, hx, hy + hexR*0.72);
        ctx.globalAlpha  = 1;
      });

      /* ── Centre hex ── */
      const cR    = Math.min(W,H)*0.118;
      const cPulse = Math.sin(tick_n*0.06) * 3;
      drawHex(cx, cy, cR + cPulse, 30);
      const cGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cR);
      cGrad.addColorStop(0, isDark() ? 'rgba(0,212,255,0.20)' : 'rgba(16,64,184,0.16)');
      cGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = cGrad; ctx.fill();
      ctx.strokeStyle = ac; ctx.lineWidth = 2.2;
      ctx.globalAlpha = 0.85; ctx.shadowBlur = 18; ctx.shadowColor = ac;
      ctx.stroke();
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;

      /* bolt inside centre */
      ctx.fillStyle    = ac;
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.font         = `bold ${cR*0.95}px "Syne", sans-serif`;
      ctx.shadowBlur   = 14; ctx.shadowColor = ac;
      ctx.fillText('⚡', cx, cy);
      ctx.shadowBlur   = 0;

      /* label below centre */
      ctx.globalAlpha  = 0.50;
      ctx.font         = `600 ${Math.max(9, cR*0.30)}px "Syne", sans-serif`;
      ctx.fillStyle    = ac;
      ctx.fillText('VOLTTECH', cx, cy + cR*1.55);
      ctx.globalAlpha  = 1;
      ctx.textAlign    = 'left';
    }

    function tick() {
      rotation += 0.0022;
      tick_n++;
      spotT++;
      /* Move spotlight to next hex every 100 frames (~1.7s) */
      if (spotT > 100) { spotlight = (spotlight + 1) % 6; spotT = 0; }
      draw();
      raf = requestAnimationFrame(tick);
    }

    return {
      start() {
        W = canvas.width  = canvas.offsetWidth;
        H = canvas.height = canvas.offsetHeight;
        rotation = 0; tick_n = 0; spotlight = 0; spotT = 0;
        tick();
      },
      stop()  { cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); },
      resize(){ W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; }
    };
  }


  /* ════════════════════════════════════════════════════
     ANIMATION 3 — SATELLITE NETWORK → PROTECT (cinematic)
     Starfield background · detailed satellite with solar
     cell grid & metallic body · mechanical ground dish
     with struts & ribs · city skyline of varied buildings ·
     signal beams with glowing fade trails · buildings
     light up floor-by-floor · ONLINE badge per building.
  ════════════════════════════════════════════════════ */
  function SatelliteAnimation(canvas) {
    const ctx = canvas.getContext('2d');
    let W, H, raf, frameN = 0;
    let stage = 0, stageT = 0;
    let upPulses = [], downPulses = [];
    let online = [false,false,false,false], nextB = 0;
    let stars = [];

    function resize() {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
      stars = Array.from({length:60}, () => ({
        x: Math.random()*W, y: Math.random()*H*0.65,
        r: Math.random()*1.4+0.3,
        twinkle: Math.random()*Math.PI*2,
        speed: 0.018+Math.random()*0.038
      }));
    }
    function px(x){ return x*W; }
    function py(y){ return y*H; }

    /* ── Sky / ground background ── */
    function drawBackground() {
      const sky = ctx.createLinearGradient(0,0,0,H*0.75);
      if (isDark()) {
        sky.addColorStop(0,'rgba(2,4,16,1)');
        sky.addColorStop(0.65,'rgba(4,8,24,1)');
        sky.addColorStop(1,'rgba(6,12,30,1)');
      } else {
        sky.addColorStop(0,'rgba(155,190,238,1)');
        sky.addColorStop(1,'rgba(195,218,252,1)');
      }
      ctx.fillStyle=sky; ctx.fillRect(0,0,W,H*0.75);

      if (isDark()) {
        stars.forEach(s => {
          s.twinkle+=s.speed;
          const a=0.25+0.55*Math.sin(s.twinkle);
          ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
          ctx.fillStyle=`rgba(200,220,255,${a})`; ctx.fill();
        });
        /* subtle nebula glow */
        const neb=ctx.createRadialGradient(px(0.75),py(0.15),0,px(0.75),py(0.15),px(0.22));
        neb.addColorStop(0,'rgba(30,0,80,0.08)'); neb.addColorStop(1,'transparent');
        ctx.fillStyle=neb; ctx.fillRect(0,0,W,H*0.55);
      }

      /* ground */
      const gnd=ctx.createLinearGradient(0,H*0.75,0,H);
      if (isDark()) {
        gnd.addColorStop(0,'rgba(8,14,32,1)'); gnd.addColorStop(1,'rgba(4,8,18,1)');
      } else {
        gnd.addColorStop(0,'rgba(165,192,228,1)'); gnd.addColorStop(1,'rgba(145,175,215,1)');
      }
      ctx.fillStyle=gnd; ctx.fillRect(0,H*0.75,W,H*0.25);

      /* horizon glow */
      const hg=ctx.createLinearGradient(0,H*0.70,0,H*0.82);
      hg.addColorStop(0,isDark()?'rgba(0,212,255,0.055)':'rgba(16,64,184,0.05)');
      hg.addColorStop(1,'transparent');
      ctx.fillStyle=hg; ctx.fillRect(0,H*0.70,W,H*0.12);
    }

    /* ── Satellite with textured solar panels ── */
    function drawSatellite(glow) {
      const sx=px(0.50), sy=py(0.115);
      const a=accent();
      const bW=px(0.090), bH=py(0.088);
      const pW=px(0.120), pH=py(0.050);

      /* corona */
      if (glow>0) {
        const cor=ctx.createRadialGradient(sx,sy,0,sx,sy,px(0.24));
        cor.addColorStop(0,isDark()?`rgba(0,212,255,${glow*0.32})`:`rgba(16,64,184,${glow*0.26})`);
        cor.addColorStop(1,'transparent');
        ctx.fillStyle=cor; ctx.beginPath(); ctx.arc(sx,sy,px(0.24),0,Math.PI*2); ctx.fill();
      }

      /* helper: draw one solar panel */
      function solarPanel(ox, oy) {
        ctx.save(); ctx.translate(ox, oy);
        /* shadow */
        ctx.fillStyle='rgba(0,0,0,0.28)';
        ctx.fillRect(3,3,pW,pH);
        /* gradient body */
        const pg=ctx.createLinearGradient(0,0,pW,pH);
        pg.addColorStop(0,isDark()?'#0c2244':'#9ab8d8');
        pg.addColorStop(0.5,isDark()?'#102e58':'#b2cce8');
        pg.addColorStop(1,isDark()?'#081a34':'#88accc');
        ctx.fillStyle=pg; ctx.fillRect(0,0,pW,pH);
        /* cell grid */
        const cols=5,rows=2;
        ctx.strokeStyle=isDark()?'rgba(0,212,255,0.25)':'rgba(16,64,184,0.32)';
        ctx.lineWidth=0.8;
        for(let c=1;c<cols;c++){ctx.beginPath();ctx.moveTo(c*pW/cols,0);ctx.lineTo(c*pW/cols,pH);ctx.stroke();}
        for(let r=1;r<rows;r++){ctx.beginPath();ctx.moveTo(0,r*pH/rows);ctx.lineTo(pW,r*pH/rows);ctx.stroke();}
        /* cell tint (photovoltaic blue) */
        ctx.fillStyle=isDark()?'rgba(0,80,180,0.15)':'rgba(20,60,160,0.12)';
        ctx.fillRect(0,0,pW,pH);
        /* border */
        ctx.strokeStyle=a; ctx.lineWidth=1.3; ctx.globalAlpha=0.72; ctx.strokeRect(0,0,pW,pH); ctx.globalAlpha=1;
        ctx.restore();
      }

      /* left panel + arm */
      const lx=sx-bW/2-pW-px(0.008), ly=sy-pH/2;
      solarPanel(lx, ly);
      ctx.beginPath(); ctx.moveTo(lx+pW,sy); ctx.lineTo(sx-bW/2,sy);
      ctx.strokeStyle=a; ctx.lineWidth=1.5; ctx.globalAlpha=0.55; ctx.stroke(); ctx.globalAlpha=1;

      /* right panel + arm */
      const rx=sx+bW/2+px(0.008), ry=sy-pH/2;
      solarPanel(rx, ry);
      ctx.beginPath(); ctx.moveTo(rx,sy); ctx.lineTo(sx+bW/2,sy);
      ctx.strokeStyle=a; ctx.lineWidth=1.5; ctx.globalAlpha=0.55; ctx.stroke(); ctx.globalAlpha=1;

      /* body shadow */
      ctx.fillStyle='rgba(0,0,0,0.32)'; ctx.fillRect(sx-bW/2+5,sy-bH/2+5,bW,bH);
      /* body gradient */
      const bg2=ctx.createLinearGradient(sx-bW/2,sy-bH/2,sx+bW/2,sy+bH/2);
      if(isDark()){bg2.addColorStop(0,'#102450');bg2.addColorStop(0.4,'#162e60');bg2.addColorStop(1,'#0a1a3c');}
      else{bg2.addColorStop(0,'#ccdaf5');bg2.addColorStop(0.4,'#deeaff');bg2.addColorStop(1,'#b8cce8');}
      ctx.fillStyle=bg2; ctx.shadowBlur=glow>0?22:5; ctx.shadowColor=a;
      ctx.fillRect(sx-bW/2,sy-bH/2,bW,bH); ctx.shadowBlur=0;
      ctx.strokeStyle=a; ctx.lineWidth=1.8; ctx.globalAlpha=0.55+glow*0.40;
      ctx.strokeRect(sx-bW/2,sy-bH/2,bW,bH); ctx.globalAlpha=1;
      /* body cross-hatch detail */
      ctx.strokeStyle=isDark()?'rgba(0,212,255,0.10)':'rgba(16,64,184,0.12)'; ctx.lineWidth=0.7;
      ctx.beginPath(); ctx.moveTo(sx-bW/2,sy); ctx.lineTo(sx+bW/2,sy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx,sy-bH/2); ctx.lineTo(sx,sy+bH/2); ctx.stroke();

      /* antenna dish on body */
      ctx.save(); ctx.translate(sx-bW*0.15, sy-bH/2);
      ctx.strokeStyle=a; ctx.lineWidth=1.4; ctx.globalAlpha=0.75+glow*0.22;
      ctx.shadowBlur=glow>0?8:0; ctx.shadowColor=a;
      ctx.beginPath(); ctx.arc(0,0,px(0.024),Math.PI*1.12,Math.PI*1.88); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-py(0.038)); ctx.stroke();
      ctx.shadowBlur=0; ctx.globalAlpha=1; ctx.restore();

      /* blink LED */
      if (glow>0 && Math.sin(frameN*0.14)>0.4) {
        ctx.beginPath(); ctx.arc(sx+bW*0.30,sy-bH*0.25,3,0,Math.PI*2);
        ctx.fillStyle='#ff3030'; ctx.shadowBlur=9; ctx.shadowColor='#ff3030'; ctx.fill(); ctx.shadowBlur=0;
      }
    }

    /* ── Mechanical ground dish with struts ── */
    function drawDish() {
      const dx=px(0.215), dy=py(0.650);
      const a=accent();
      const dishR=px(0.072);

      /* transmitter building */
      const bX=px(0.115), bY=py(0.658), bW2=px(0.190), bH2=py(0.252);
      ctx.fillStyle='rgba(0,0,0,0.28)'; ctx.fillRect(bX+4,bY+4,bW2,bH2);
      const bbg=ctx.createLinearGradient(bX,bY,bX+bW2,bY+bH2);
      if(isDark()){bbg.addColorStop(0,'rgba(10,22,50,0.96)');bbg.addColorStop(1,'rgba(7,15,36,0.96)');}
      else{bbg.addColorStop(0,'rgba(195,215,248,0.96)');bbg.addColorStop(1,'rgba(175,200,235,0.96)');}
      ctx.fillStyle=bbg; ctx.fillRect(bX,bY,bW2,bH2);
      ctx.strokeStyle=isDark()?'rgba(0,212,255,0.28)':'rgba(16,64,184,0.30)';
      ctx.lineWidth=1.5; ctx.strokeRect(bX,bY,bW2,bH2);
      /* building windows */
      [[0.135,0.70],[0.195,0.70],[0.258,0.70],[0.135,0.77],[0.195,0.77],[0.258,0.77]].forEach(([fx,fy])=>{
        ctx.fillStyle=isDark()?'rgba(0,170,235,0.20)':'rgba(20,90,210,0.16)';
        ctx.strokeStyle=isDark()?'rgba(0,212,255,0.22)':'rgba(16,64,184,0.25)';
        ctx.lineWidth=0.8;
        ctx.fillRect(px(fx),py(fy),px(0.044),py(0.044));
        ctx.strokeRect(px(fx),py(fy),px(0.044),py(0.044));
      });
      /* parapet */
      ctx.fillStyle=isDark()?'rgba(8,18,44,0.98)':'rgba(158,185,228,0.98)';
      ctx.strokeStyle=isDark()?'rgba(0,212,255,0.25)':'rgba(16,64,184,0.28)'; ctx.lineWidth=1.2;
      ctx.fillRect(bX-3,py(0.650),bW2+6,py(0.026)); ctx.strokeRect(bX-3,py(0.650),bW2+6,py(0.026));

      /* mount post */
      ctx.beginPath(); ctx.moveTo(dx,py(0.650)); ctx.lineTo(dx,dy-dishR*0.12);
      ctx.strokeStyle=a; ctx.lineWidth=3.5; ctx.globalAlpha=0.72; ctx.stroke();
      /* struts */
      [[-0.028,-0.010],[0.028,0.010]].forEach(([ox,ix])=>{
        ctx.beginPath();
        ctx.moveTo(dx+px(ox),py(0.650)); ctx.lineTo(dx+px(ix),dy-dishR*0.08);
        ctx.lineWidth=1.4; ctx.stroke();
      });
      ctx.globalAlpha=1;

      /* dish */
      ctx.save(); ctx.translate(dx, dy);
      ctx.shadowBlur=14; ctx.shadowColor=a;
      /* dish fill gradient */
      const dg=ctx.createRadialGradient(0,0,0,0,0,dishR);
      dg.addColorStop(0,isDark()?'rgba(0,212,255,0.14)':'rgba(16,64,184,0.11)');
      dg.addColorStop(1,'transparent');
      ctx.beginPath(); ctx.arc(0,0,dishR,-Math.PI*0.95,Math.PI*0.05); ctx.lineTo(0,0); ctx.closePath();
      ctx.fillStyle=dg; ctx.fill();
      /* rim */
      ctx.beginPath(); ctx.arc(0,0,dishR,-Math.PI*0.95,Math.PI*0.05);
      ctx.strokeStyle=a; ctx.lineWidth=2.8; ctx.globalAlpha=0.90; ctx.stroke();
      /* ribs */
      for(let r=0;r<5;r++){
        const ra=-Math.PI*0.95+r*(Math.PI/4.2);
        ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(ra)*dishR,Math.sin(ra)*dishR);
        ctx.lineWidth=0.9; ctx.globalAlpha=0.28; ctx.stroke();
      }
      /* feedhorn */
      ctx.beginPath(); ctx.arc(0,-dishR*0.36,px(0.013),0,Math.PI*2);
      ctx.fillStyle=isDark()?'#1a3060':'#8899cc'; ctx.strokeStyle=a; ctx.lineWidth=1.2; ctx.globalAlpha=0.88;
      ctx.fill(); ctx.stroke();
      ctx.shadowBlur=0; ctx.globalAlpha=1; ctx.restore();
    }

    /* ── City skyline receiving signal ── */
    const bldgs=[
      {x:.520,y:.488,w:.058,h:.412,fl:6,kind:'tower' },
      {x:.590,y:.595,w:.050,h:.305,fl:4,kind:'office'},
      {x:.650,y:.428,w:.065,h:.472,fl:7,kind:'skyscraper'},
      {x:.725,y:.568,w:.055,h:.332,fl:5,kind:'office'},
      {x:.790,y:.642,w:.048,h:.258,fl:3,kind:'apt'   },
    ];
    const connectIdx=[0,1,2,3]; /* which building indices get connected */

    function drawBuildings() {
      const a=accent();
      bldgs.forEach((b,i)=>{
        const bx=px(b.x),by=py(b.y),bw=px(b.w),bh=py(b.h);
        const oi=connectIdx.indexOf(i), on=oi>=0&&online[oi];

        /* shadow */
        ctx.fillStyle='rgba(0,0,0,0.26)'; ctx.fillRect(bx+4,by+4,bw,bh);

        /* body */
        const bbg=ctx.createLinearGradient(bx,by,bx+bw*0.8,by+bh);
        if(isDark()){
          bbg.addColorStop(0,on?'rgba(14,28,60,0.97)':'rgba(9,18,42,0.95)');
          bbg.addColorStop(1,on?'rgba(10,20,50,0.97)':'rgba(6,12,28,0.95)');
        }else{
          bbg.addColorStop(0,on?'rgba(212,226,255,0.97)':'rgba(185,205,242,0.95)');
          bbg.addColorStop(1,on?'rgba(198,216,252,0.97)':'rgba(170,195,234,0.95)');
        }
        ctx.fillStyle=bbg; ctx.fillRect(bx,by,bw,bh);
        ctx.strokeStyle=on?a:(isDark()?'rgba(0,212,255,0.18)':'rgba(16,64,184,0.18)');
        ctx.lineWidth=on?1.9:1.0; ctx.shadowBlur=on?14:0; ctx.shadowColor=a;
        ctx.strokeRect(bx,by,bw,bh); ctx.shadowBlur=0;

        /* skyscraper setbacks */
        if(b.kind==='skyscraper'){
          ctx.fillStyle=isDark()?'rgba(12,24,54,0.97)':'rgba(200,218,250,0.97)';
          ctx.strokeStyle=on?a:(isDark()?'rgba(0,212,255,0.20)':'rgba(16,64,184,0.22)');
          ctx.lineWidth=1.0;
          ctx.fillRect(bx+bw*0.12,by-py(0.055),bw*0.76,py(0.055));
          ctx.strokeRect(bx+bw*0.12,by-py(0.055),bw*0.76,py(0.055));
          ctx.fillRect(bx+bw*0.28,by-py(0.095),bw*0.44,py(0.040));
          ctx.strokeRect(bx+bw*0.28,by-py(0.095),bw*0.44,py(0.040));
          /* spire */
          ctx.beginPath(); ctx.moveTo(bx+bw/2,by-py(0.095)); ctx.lineTo(bx+bw/2,by-py(0.135));
          ctx.strokeStyle=a; ctx.lineWidth=1.5; ctx.globalAlpha=on?0.85:0.32; ctx.stroke(); ctx.globalAlpha=1;
          if(on){ctx.beginPath();ctx.arc(bx+bw/2,by-py(0.135),3,0,Math.PI*2);ctx.fillStyle='#ff3030';ctx.shadowBlur=9;ctx.shadowColor='#ff3030';ctx.fill();ctx.shadowBlur=0;}
        }

        /* windows — lit randomly when online */
        const fh=bh/(b.fl+0.7);
        for(let f=0;f<b.fl;f++){
          const wy2=by+fh*0.44+f*fh;
          const nc=Math.max(1,Math.round(b.w*W/20));
          const ww2=bw/(nc*2.3);
          for(let c=0;c<nc;c++){
            const wx2=bx+ww2*0.6+c*(bw/nc);
            const wh2=fh*0.48;
            if(on){
              const lit=Math.sin(frameN*0.055+i*1.4+f*0.75+c*0.5)>-0.25;
              ctx.fillStyle=lit
                ?`rgba(255,${208+42*Math.sin(frameN*0.045+f+c)},65,${0.42+0.48*Math.sin(frameN*0.07+f*0.55+c*0.9)})`
                :(isDark()?'rgba(18,40,82,0.65)':'rgba(155,180,220,0.65)');
            }else{
              ctx.fillStyle=isDark()?'rgba(14,28,65,0.72)':'rgba(142,168,210,0.65)';
            }
            ctx.fillRect(wx2,wy2,ww2,wh2);
            ctx.strokeStyle=on?a:(isDark()?'rgba(0,212,255,0.11)':'rgba(16,64,184,0.13)');
            ctx.lineWidth=0.7; ctx.strokeRect(wx2,wy2,ww2,wh2);
          }
        }

        /* ONLINE badge */
        if(on){
          ctx.save();
          const bw3=60,bh3=17,bx3=bx+bw/2-30,by3=by-24;
          ctx.fillStyle=isDark()?'rgba(0,22,10,0.90)':'rgba(215,255,235,0.92)';
          ctx.beginPath(); ctx.roundRect(bx3,by3,bw3,bh3,3); ctx.fill();
          ctx.strokeStyle='#00e878'; ctx.lineWidth=1; ctx.stroke();
          ctx.beginPath(); ctx.arc(bx3+10,by3+8.5,3.5,0,Math.PI*2);
          ctx.fillStyle='#00e878'; ctx.shadowBlur=9; ctx.shadowColor='#00e878'; ctx.fill(); ctx.shadowBlur=0;
          ctx.fillStyle='#00e878'; ctx.font='bold 8px "Inter",monospace';
          ctx.textAlign='left'; ctx.textBaseline='middle';
          ctx.fillText('ONLINE',bx3+18,by3+8.5);
          ctx.restore();
        }
      });
      ctx.textAlign='left';
    }

    /* ── Signal beams with glow trails ── */
    function drawUpPulses(){
      const sx=px(0.50),sy=py(0.115),dx=px(0.215),dy=py(0.608);
      const a=accent();
      if(stage>=1){
        ctx.save(); ctx.beginPath(); ctx.moveTo(dx,dy);
        ctx.quadraticCurveTo(px(0.33),py(-0.06),sx,sy);
        ctx.strokeStyle=a; ctx.lineWidth=1; ctx.globalAlpha=0.07; ctx.stroke(); ctx.restore();
      }
      upPulses.forEach(p=>{
        const t=p.t;
        const bx=(1-t)*(1-t)*dx+2*(1-t)*t*px(0.33)+t*t*sx;
        const by=(1-t)*(1-t)*dy+2*(1-t)*t*py(-0.06)+t*t*sy;
        /* fade trail */
        for(let tr=0;tr<6;tr++){
          const tt=Math.max(0,t-tr*0.040);
          const tx2=(1-tt)*(1-tt)*dx+2*(1-tt)*tt*px(0.33)+tt*tt*sx;
          const ty2=(1-tt)*(1-tt)*dy+2*(1-tt)*tt*py(-0.06)+tt*tt*sy;
          ctx.beginPath(); ctx.arc(tx2,ty2,2.8-tr*0.38,0,Math.PI*2);
          ctx.fillStyle=a; ctx.globalAlpha=p.alpha*(0.42-tr*0.065); ctx.fill(); ctx.globalAlpha=1;
        }
        /* head bloom */
        const bl=ctx.createRadialGradient(bx,by,0,bx,by,11);
        bl.addColorStop(0,a); bl.addColorStop(1,'transparent');
        ctx.fillStyle=bl; ctx.globalAlpha=0.55; ctx.beginPath(); ctx.arc(bx,by,11,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
        ctx.beginPath(); ctx.arc(bx,by,3.5,0,Math.PI*2);
        ctx.fillStyle='#fff'; ctx.shadowBlur=15; ctx.shadowColor=a; ctx.fill(); ctx.shadowBlur=0;
      });
    }

    function drawDownPulses(){
      const sx=px(0.50),sy=py(0.115);
      const green=isDark()?'#00e878':'#006633';
      downPulses.forEach(p=>{
        const b=bldgs[connectIdx[p.bi]];
        const tx=px(b.x+b.w/2),ty=py(b.y);
        const t=p.t;
        const cpx2=sx+(tx-sx)*0.28,cpy2=py(0.30);
        const bpx=(1-t)*(1-t)*sx+2*(1-t)*t*cpx2+t*t*tx;
        const bpy=(1-t)*(1-t)*sy+2*(1-t)*t*cpy2+t*t*ty;
        /* trail */
        for(let tr=0;tr<6;tr++){
          const tt=Math.max(0,t-tr*0.036);
          const bpx2=(1-tt)*(1-tt)*sx+2*(1-tt)*tt*cpx2+tt*tt*tx;
          const bpy2=(1-tt)*(1-tt)*sy+2*(1-tt)*tt*cpy2+tt*tt*ty;
          ctx.beginPath(); ctx.arc(bpx2,bpy2,2.8-tr*0.38,0,Math.PI*2);
          ctx.fillStyle=green; ctx.globalAlpha=p.alpha*(0.38-tr*0.058); ctx.fill(); ctx.globalAlpha=1;
        }
        /* head bloom */
        const bl2=ctx.createRadialGradient(bpx,bpy,0,bpx,bpy,12);
        bl2.addColorStop(0,green); bl2.addColorStop(1,'transparent');
        ctx.fillStyle=bl2; ctx.globalAlpha=0.50; ctx.beginPath(); ctx.arc(bpx,bpy,12,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
        ctx.beginPath(); ctx.arc(bpx,bpy,3.5,0,Math.PI*2);
        ctx.fillStyle='#fff'; ctx.shadowBlur=14; ctx.shadowColor=green; ctx.fill(); ctx.shadowBlur=0;
      });
      /* dim static arcs to connected buildings */
      bldgs.forEach((b,i)=>{
        const oi=connectIdx.indexOf(i); if(oi<0||!online[oi]) return;
        const tx=px(b.x+b.w/2),ty=py(b.y);
        const cpx3=px(0.50)+(tx-px(0.50))*0.28,cpy3=py(0.30);
        ctx.save(); ctx.beginPath(); ctx.moveTo(px(0.50),py(0.115));
        ctx.quadraticCurveTo(cpx3,cpy3,tx,ty);
        ctx.strokeStyle=green; ctx.lineWidth=1; ctx.globalAlpha=0.07; ctx.stroke(); ctx.restore();
      });
    }

    /* stage machine */
    function updateStage(){
      stageT++;
      if(stage===0&&stageT>20){stage=1;stageT=0;}
      if(stage===1){
        if(stageT%14===0) upPulses.push({t:0,alpha:1});
        if(stageT>82){stage=2;stageT=0;}
      }
      if(stage===2&&stageT>26){stage=3;stageT=0;nextB=0;}
      if(stage===3){
        if(stageT%22===0&&nextB<4) downPulses.push({t:0,alpha:1,bi:nextB});
        downPulses.forEach(p=>{if(p.t>0.94&&!online[p.bi]){online[p.bi]=true;if(p.bi===nextB)nextB++;}});
        if(nextB>=4&&stageT>195){stage=0;stageT=0;upPulses=[];downPulses=[];online=[false,false,false,false];nextB=0;}
      }
      upPulses.forEach(p=>{p.t+=0.018;}); downPulses.forEach(p=>{p.t+=0.015;});
      upPulses=upPulses.filter(p=>p.t<=1.05); downPulses=downPulses.filter(p=>p.t<=1.05);
    }

    const stageLabels=['DISH READY','TRANSMITTING ↑','SATELLITE LOCK ✓','CONNECTING CLIENTS ↓'];

    function draw(){
      ctx.clearRect(0,0,W,H);
      updateStage();
      const satGlow=stage>=2?Math.min(1,stageT/26):(stage===1?0.18:0.06);
      drawBackground();
      drawSatellite(satGlow);
      drawDish();
      drawUpPulses();
      drawDownPulses();
      drawBuildings();
      ctx.fillStyle=accent(); ctx.globalAlpha=0.50;
      ctx.font='500 11px "Inter",monospace'; ctx.textAlign='left'; ctx.textBaseline='bottom';
      ctx.fillText(stageLabels[stage]||'',px(0.04),H-10);
      ctx.globalAlpha=1;
      frameN++;
      raf=requestAnimationFrame(draw);
    }

    return {
      start(){ resize(); frameN=0; stage=0; stageT=0; upPulses=[]; downPulses=[]; online=[false,false,false,false]; nextB=0; draw(); },
      stop() { cancelAnimationFrame(raf); ctx.clearRect(0,0,W,H); },
      resize(){ resize(); }
    };
  }


  /* ════════════════════════════════════════════════════
     PANEL CONTROLLER
  ════════════════════════════════════════════════════ */
  const PANELS = [
    { id:'panel-house', AnimClass: HouseAnimation        },
    { id:'panel-sat',   AnimClass: SatelliteAnimation    },
    { id:'panel-hex',   AnimClass: ServicesHexAnimation  },
  ];

  let current     = 0;
  let instances   = {};
  let rotateTimer = null;

  function switchTo(idx, auto) {
    const prev = PANELS[current];
    const next = PANELS[idx];
    if (!auto) clearInterval(rotateTimer);

    if (instances[prev.id]) instances[prev.id].stop();

    const prevEl  = document.getElementById(prev.id);
    const prevDot = document.querySelector(`.anim-dot[data-idx="${current}"]`);
    if (prevEl)  prevEl.classList.remove('active');
    if (prevDot) prevDot.classList.remove('active');

    current = idx;

    const nextEl  = document.getElementById(next.id);
    const nextDot = document.querySelector(`.anim-dot[data-idx="${current}"]`);
    if (nextEl)  nextEl.classList.add('active');
    if (nextDot) nextDot.classList.add('active');

    const cid    = 'canvas-' + next.id.replace('panel-', '');
    const canvas = document.getElementById(cid);
    if (canvas) {
      if (!instances[next.id]) instances[next.id] = new next.AnimClass(canvas);
      instances[next.id].start();
    }

    if (!auto) rotateTimer = setInterval(() => switchTo((current+1) % PANELS.length, true), 6500);
  }

  window.initHeroAnimations = function () {
    document.querySelectorAll('.anim-dot').forEach(dot => {
      dot.addEventListener('click', () => switchTo(+dot.dataset.idx, false));
    });

    switchTo(0, false);
    rotateTimer = setInterval(() => switchTo((current+1) % PANELS.length, true), 6500);

    new MutationObserver(() => {
      if (instances[PANELS[current].id]) instances[PANELS[current].id].start();
    }).observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] });

    window.addEventListener('resize', () => {
      if (instances[PANELS[current].id]?.resize) instances[PANELS[current].id].resize();
    });
  };

})();
