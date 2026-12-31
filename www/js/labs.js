/* MathSpace — Planimetriya 2D, Stereometriya 3D, Grafik Lab va Natural Sonlar Lab */
// ---------- LABORATORIES ----------
    function switchLab(lab) {
      ui.activeLab = lab;
      ['plane', 'stereo', 'graph', 'natural'].forEach(l => {
        document.getElementById(`labpanel-${l}`).classList.toggle('hidden', l !== lab);
        const tab = document.getElementById(`labtab-${l}`);
        if (!tab) return;
        if (l === lab) {
          const style = l === 'plane'
            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35'
            : l === 'stereo'
              ? 'bg-violet-500/20 text-violet-300 border-violet-500/35'
              : l === 'graph'
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/35'
                : 'bg-amber-500/20 text-amber-300 border-amber-500/35';
          tab.className = `px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition ${style}`;
        } else {
          tab.className = 'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 text-slate-300 border border-slate-800 hover:text-white transition';
        }
      });
      setTimeout(refreshActiveLab, 30);
    }

    function refreshActiveLab() {
      if (ui.activeLab === 'plane') updatePlaneLab();
      else if (ui.activeLab === 'stereo') updateStereoLab();
      else if (ui.activeLab === 'graph') updateGraphLab();
      else if (ui.activeLab === 'natural') { analyzeNatural(); calcGcdLcm(); }
    }

    function setupCanvasDPR(canvas) {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : 640;
      const h = parent ? parent.clientHeight : 420;
      if (w < 10 || h < 10) return null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { ctx, w, h };
    }

    // --- LAB 1: PLANIMETRIYA ---
    let planeShape = 'tri';
    function setPlaneShape(shape) {
      planeShape = shape;
      ['tri', 'rect', 'circle'].forEach(s => {
        const btn = document.getElementById(`pl-shape-${s}`);
        btn.className = s === shape
          ? 'py-2 rounded-xl text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 transition'
          : 'py-2 rounded-xl text-xs font-semibold bg-slate-900 text-slate-300 border border-slate-800 transition';
      });
      document.getElementById('pl-ctrl-b').classList.toggle('hidden', shape === 'circle');
      document.getElementById('pl-label-a').textContent = shape === 'tri' ? 'a katet' : shape === 'rect' ? 'Uzunlik (a)' : 'Radius (r)';
      document.getElementById('pl-label-b').textContent = shape === 'tri' ? 'b katet' : 'Kenglik (b)';
      updatePlaneLab();
    }

    function updatePlaneLab() {
      try {
        const a = Number(document.getElementById('pl-a').value);
        const b = Number(document.getElementById('pl-b').value);
        document.getElementById('pl-val-a').textContent = `${a} sm`;
        document.getElementById('pl-val-b').textContent = `${b} sm`;

        const metrics = document.getElementById('pl-metrics');
        const badge = document.getElementById('pl-badge');
        if (planeShape === 'tri') {
          const c = Math.hypot(a, b);
          badge.textContent = '△ ABC (90°)';
          metrics.innerHTML = `
            <div class="flex justify-between"><span class="text-slate-400">Gipotenuza (c):</span><span class="text-cyan-300 font-bold">${c.toFixed(2)} sm</span></div>
            <div class="flex justify-between"><span class="text-slate-400">Yuza (S):</span><span class="text-emerald-300 font-bold">${((a * b) / 2).toFixed(2)} sm²</span></div>
            <div class="flex justify-between"><span class="text-slate-400">Perimetr (P):</span><span class="text-amber-300 font-bold">${(a + b + c).toFixed(2)} sm</span></div>
          `;
        } else if (planeShape === 'rect') {
          const d = Math.hypot(a, b);
          badge.textContent = '▭ ABCD';
          metrics.innerHTML = `
            <div class="flex justify-between"><span class="text-slate-400">Diagonal (d):</span><span class="text-cyan-300 font-bold">${d.toFixed(2)} sm</span></div>
            <div class="flex justify-between"><span class="text-slate-400">Yuza (S):</span><span class="text-emerald-300 font-bold">${(a * b).toFixed(2)} sm²</span></div>
            <div class="flex justify-between"><span class="text-slate-400">Perimetr (P):</span><span class="text-amber-300 font-bold">${(2 * (a + b)).toFixed(2)} sm</span></div>
          `;
        } else {
          badge.textContent = '◯ DOIRA';
          metrics.innerHTML = `
            <div class="flex justify-between"><span class="text-slate-400">Diametr (d):</span><span class="text-cyan-300 font-bold">${(2 * a).toFixed(2)} sm</span></div>
            <div class="flex justify-between"><span class="text-slate-400">Yuza (S=πr²):</span><span class="text-emerald-300 font-bold">${(Math.PI * a * a).toFixed(2)} sm²</span></div>
            <div class="flex justify-between"><span class="text-slate-400">Uzunlik (2πr):</span><span class="text-amber-300 font-bold">${(2 * Math.PI * a).toFixed(2)} sm</span></div>
          `;
        }

        const canvas = document.getElementById('plane-canvas');
        const info = setupCanvasDPR(canvas);
        if (!info) return;
        const { ctx, w, h } = info;
        ctx.clearRect(0, 0, w, h);

        const maxDim = planeShape === 'circle' ? a * 2 + 2 : Math.max(a, b) + 3;
        const unit = Math.min((w - 80) / maxDim, (h - 80) / maxDim, 34);

        // Background grid
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
        ctx.lineWidth = 1;
        for (let x = (w / 2) % unit; x < w; x += unit) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = (h / 2) % unit; y < h; y += unit) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }

        ctx.font = 'bold 13px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (planeShape === 'tri') {
          const pw = a * unit, ph = b * unit;
          const x0 = (w - pw) / 2, y0 = (h + ph) / 2;
          ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x0 + pw, y0);
          ctx.lineTo(x0, y0 - ph);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Right angle square
          const sq = Math.min(16, unit * 0.45);
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x0, y0 - sq, sq, sq);

          ctx.fillStyle = '#e2e8f0';
          ctx.fillText(`a = ${a}`, x0 + pw / 2, y0 + 20);
          ctx.fillText(`b = ${b}`, x0 - 30, y0 - ph / 2);
          ctx.fillStyle = '#22d3ee';
          ctx.fillText(`c = ${Math.hypot(a, b).toFixed(2)}`, x0 + pw / 2 + 24, y0 - ph / 2 - 14);
        } else if (planeShape === 'rect') {
          const pw = a * unit, ph = b * unit;
          const x0 = (w - pw) / 2, y0 = (h - ph) / 2;
          ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 2.5;
          ctx.fillRect(x0, y0, pw, ph);
          ctx.strokeRect(x0, y0, pw, ph);

          ctx.setLineDash([6, 5]);
          ctx.strokeStyle = '#22d3ee';
          ctx.beginPath(); ctx.moveTo(x0, y0 + ph); ctx.lineTo(x0 + pw, y0); ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#e2e8f0';
          ctx.fillText(`a = ${a}`, x0 + pw / 2, y0 + ph + 20);
          ctx.fillText(`b = ${b}`, x0 - 30, y0 + ph / 2);
          ctx.fillStyle = '#22d3ee';
          ctx.fillText(`d = ${Math.hypot(a, b).toFixed(2)}`, x0 + pw / 2, y0 + ph / 2 - 14);
        } else {
          const cx = w / 2, cy = h / 2, r = a * unit;
          ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
          ctx.fillStyle = '#22d3ee';
          ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#e2e8f0';
          ctx.fillText(`r = ${a}`, cx + r / 2, cy - 16);
        }
      } catch (e) {}
    }

    // --- LAB 2: STEREOMETRIYA 3D ---
    let stereoShape = 'cube';
    let stRotX = 0.45, stRotY = 0.65;
    let stAuto = true;
    let stDrag = false, stLastX = 0, stLastY = 0;

    function setStereoShape(shape) {
      stereoShape = shape;
      ['cube', 'box', 'pyramid', 'cylinder'].forEach(s => {
        const btn = document.getElementById(`st-shape-${s}`);
        btn.className = s === shape
          ? 'py-2 rounded-xl text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/35 transition'
          : 'py-2 rounded-xl text-xs font-semibold bg-slate-900 text-slate-300 border border-slate-800 transition';
      });
      document.getElementById('st-ctrl-b').classList.toggle('hidden', shape !== 'box');
      document.getElementById('st-ctrl-c').classList.toggle('hidden', shape === 'cube');
      document.getElementById('st-label-a').textContent = shape === 'cylinder' ? 'Radius (r)' : shape === 'pyramid' ? 'Asos tomoni (a)' : 'Uzunlik (a)';
      document.getElementById('st-badge').textContent = shape.toUpperCase();
      updateStereoLab();
    }

    function toggleStereoAuto() {
      stAuto = !stAuto;
      document.getElementById('st-btn-auto').textContent = `Avto-aylanish: ${stAuto ? 'Yoqilgan' : 'O‘chirilgan'}`;
    }

    function updateStereoLab() {
      try {
        const a = Number(document.getElementById('st-a').value);
        const b = Number(document.getElementById('st-b').value);
        const h = Number(document.getElementById('st-c').value);
        document.getElementById('st-val-a').textContent = `${a} sm`;
        document.getElementById('st-val-b').textContent = `${b} sm`;
        document.getElementById('st-val-c').textContent = `${h} sm`;

        const metrics = document.getElementById('st-metrics');
        if (stereoShape === 'cube') {
          metrics.innerHTML = `
            <div class="flex justify-between"><span class="text-slate-400">Hajm (V=a³):</span><span class="text-violet-300 font-bold">${(a ** 3).toFixed(1)} sm³</span></div>
            <div class="flex justify-between"><span class="text-slate-400">To‘la sirt (6a²):</span><span class="text-cyan-300 font-bold">${(6 * a * a).toFixed(1)} sm²</span></div>
            <div class="flex justify-between"><span class="text-slate-400">Diagonal (a√3):</span><span class="text-emerald-300 font-bold">${(a * Math.sqrt(3)).toFixed(2)} sm</span></div>
          `;
        } else if (stereoShape === 'box') {
          const V = a * b * h;
          const S = 2 * (a * b + b * h + a * h);
          const d = Math.hypot(a, b, h);
          metrics.innerHTML = `
            <div class="flex justify-between"><span class="text-slate-400">Hajm (V=abc):</span><span class="text-violet-300 font-bold">${V.toFixed(1)} sm³</span></div>
            <div class="flex justify-between"><span class="text-slate-400">To‘la sirt (S):</span><span class="text-cyan-300 font-bold">${S.toFixed(1)} sm²</span></div>
            <div class="flex justify-between"><span class="text-slate-400">Diagonal (d):</span><span class="text-emerald-300 font-bold">${d.toFixed(2)} sm</span></div>
          `;
        } else if (stereoShape === 'pyramid') {
          const slant = Math.hypot(a / 2, h);
          const V = (a * a * h) / 3;
          const S = a * a + 2 * a * slant;
          metrics.innerHTML = `
            <div class="flex justify-between"><span class="text-slate-400">Hajm (⅓a²h):</span><span class="text-violet-300 font-bold">${V.toFixed(2)} sm³</span></div>
            <div class="flex justify-between"><span class="text-slate-400">Apotema (l):</span><span class="text-amber-300 font-bold">${slant.toFixed(2)} sm</span></div>
            <div class="flex justify-between"><span class="text-slate-400">To‘la sirt (S):</span><span class="text-cyan-300 font-bold">${S.toFixed(2)} sm²</span></div>
          `;
        } else {
          const V = Math.PI * a * a * h;
          const Slat = 2 * Math.PI * a * h;
          const Stot = Slat + 2 * Math.PI * a * a;
          metrics.innerHTML = `
            <div class="flex justify-between"><span class="text-slate-400">Hajm (πr²h):</span><span class="text-violet-300 font-bold">${V.toFixed(2)} sm³</span></div>
            <div class="flex justify-between"><span class="text-slate-400">Yon sirt (2πrh):</span><span class="text-amber-300 font-bold">${Slat.toFixed(2)} sm²</span></div>
            <div class="flex justify-between"><span class="text-slate-400">To‘la sirt (S):</span><span class="text-cyan-300 font-bold">${Stot.toFixed(2)} sm²</span></div>
          `;
        }

        const canvas = document.getElementById('stereo-canvas');
        const info = setupCanvasDPR(canvas);
        if (!info) return;
        const { ctx, w, h: ch } = info;
        ctx.clearRect(0, 0, w, ch);

        // Build 3D vertices and edges centered at (0, 0, 0)
        const verts = [];
        const edges = [];

        if (stereoShape === 'cube' || stereoShape === 'box') {
          const hx = a / 2;
          const hy = (stereoShape === 'cube' ? a : h) / 2;
          const hz = (stereoShape === 'cube' ? a : b) / 2;
          verts.push(
            [-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz],
            [-hx, -hy, hz],  [hx, -hy, hz],  [hx, hy, hz],  [-hx, hy, hz]
          );
          edges.push(
            [0, 1], [1, 2], [2, 3], [3, 0],
            [4, 5], [5, 6], [6, 7], [7, 4],
            [0, 4], [1, 5], [2, 6], [3, 7]
          );
        } else if (stereoShape === 'pyramid') {
          const ha = a / 2;
          const hh = h / 2;
          verts.push(
            [-ha, hh, -ha], [ha, hh, -ha], [ha, hh, ha], [-ha, hh, ha],
            [0, -hh, 0]
          );
          edges.push(
            [0, 1], [1, 2], [2, 3], [3, 0],
            [0, 4], [1, 4], [2, 4], [3, 4]
          );
        } else {
          const segs = 24;
          const r = a * 0.72;
          const hh = h / 2;
          for (let i = 0; i < segs; i++) {
            const ang = (i / segs) * Math.PI * 2;
            const x = Math.cos(ang) * r;
            const z = Math.sin(ang) * r;
            verts.push([x, -hh, z]);
            verts.push([x, hh, z]);
            const top = i * 2;
            const bot = i * 2 + 1;
            const nextTop = ((i + 1) % segs) * 2;
            const nextBot = ((i + 1) % segs) * 2 + 1;
            edges.push([top, nextTop], [bot, nextBot]);
            if (i % 3 === 0) edges.push([top, bot]);
          }
        }

        // Rotate and project vertices with perspective
        const cosY = Math.cos(stRotY), sinY = Math.sin(stRotY);
        const cosX = Math.cos(stRotX), sinX = Math.sin(stRotX);
        const maxR = Math.max(...verts.map(v => Math.hypot(v[0], v[1], v[2])), 1);
        const baseScale = (Math.min(w, ch) * 0.34) / maxR;
        const fov = maxR * 4.2;

        const projected = verts.map(([vx, vy, vz]) => {
          const rx = vx * cosY - vz * sinY;
          const rz1 = vx * sinY + vz * cosY;
          const ry = vy * cosX - rz1 * sinX;
          const rz = vy * sinX + rz1 * cosX;
          const persp = fov / (fov + rz);
          return {
            x: w / 2 + rx * baseScale * persp,
            y: ch / 2 + ry * baseScale * persp,
            z: rz
          };
        });

        // Subtle radial glow at center
        const grad = ctx.createRadialGradient(w / 2, ch / 2, 10, w / 2, ch / 2, Math.min(w, ch) * 0.45);
        grad.addColorStop(0, 'rgba(139, 92, 246, 0.14)');
        grad.addColorStop(1, 'rgba(5, 9, 20, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, ch);

        // Sort edges back-to-front for crisp depth perception
        const sortedEdges = edges.map(([i, j]) => ({
          a: projected[i],
          b: projected[j],
          zAvg: (projected[i].z + projected[j].z) / 2
        })).sort((e1, e2) => e2.zAvg - e1.zAvg);

        sortedEdges.forEach(({ a: p1, b: p2, zAvg }) => {
          const depthRatio = 1 - Math.max(0, Math.min(1, (zAvg + maxR) / (2 * maxR)));
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineWidth = 1.3 + depthRatio * 1.3;
          ctx.strokeStyle = depthRatio > 0.45
            ? `rgba(167, 139, 250, ${0.45 + depthRatio * 0.5})`
            : `rgba(34, 211, 238, ${0.22 + depthRatio * 0.45})`;
          ctx.stroke();
        });

        // Draw vertex nodes for polyhedra
        if (stereoShape !== 'cylinder') {
          projected.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = '#22d3ee';
            ctx.fill();
          });
        }
      } catch (e) {}
    }

    // --- LAB 3: KVADRAT TENGLAMA & GRAFIK LAB ---
    function formatEquationLabel(a, b, c) {
      const parts = [];
      if (a !== 0) {
        parts.push(a === 1 ? 'x²' : a === -1 ? '−x²' : `${a}x²`);
      }
      if (b !== 0) {
        const absB = Math.abs(b);
        const term = absB === 1 ? 'x' : `${absB}x`;
        if (parts.length === 0) parts.push(b < 0 ? `−${term}` : term);
        else parts.push(b < 0 ? `− ${term}` : `+ ${term}`);
      }
      if (c !== 0 || parts.length === 0) {
        const absC = Math.abs(c);
        if (parts.length === 0) parts.push(c < 0 ? `−${absC}` : `${absC}`);
        else parts.push(c < 0 ? `− ${absC}` : `+ ${absC}`);
      }
      return `y = ${parts.join(' ')}`;
    }

    function updateGraphLab() {
      try {
        const a = Number(document.getElementById('gr-a').value);
        const b = Number(document.getElementById('gr-b').value);
        const c = Number(document.getElementById('gr-c').value);
        document.getElementById('gr-val-a').textContent = String(a);
        document.getElementById('gr-val-b').textContent = String(b);
        document.getElementById('gr-val-c').textContent = String(c);
        document.getElementById('graph-live-label').textContent = formatEquationLabel(a, b, c);

        const metrics = document.getElementById('gr-metrics');
        const roots = [];
        let vertex = null;

        if (a === 0) {
          if (b === 0) {
            metrics.innerHTML = `
              <div class="text-slate-400">O‘zgarmas funksiya (to‘g‘ri gorizontal chiziq)</div>
              <div class="flex justify-between"><span class="text-slate-400">Kesishish (OY):</span><span class="text-cyan-300 font-bold">(0; ${c})</span></div>
            `;
          } else {
            const xRoot = -c / b;
            roots.push(xRoot);
            metrics.innerHTML = `
              <div class="text-slate-400">Chiziqli funksiya (a = 0)</div>
              <div class="flex justify-between"><span class="text-slate-400">Ildiz (x):</span><span class="text-emerald-300 font-bold">${xRoot.toFixed(2)}</span></div>
              <div class="flex justify-between"><span class="text-slate-400">OY kesishish:</span><span class="text-cyan-300 font-bold">(0; ${c})</span></div>
            `;
          }
        } else {
          const D = b * b - 4 * a * c;
          const x0 = -b / (2 * a);
          const y0 = a * x0 * x0 + b * x0 + c;
          vertex = { x: x0, y: y0 };
          let rootsText = 'Haqiqiy ildiz yo‘q';
          if (D > 0) {
            const sq = Math.sqrt(D);
            const x1 = (-b - sq) / (2 * a);
            const x2 = (-b + sq) / (2 * a);
            roots.push(x1, x2);
            rootsText = `${x1.toFixed(2)}; ${x2.toFixed(2)}`;
          } else if (D === 0) {
            roots.push(x0);
            rootsText = `${x0.toFixed(2)}`;
          }
          metrics.innerHTML = `
            <div class="flex justify-between"><span class="text-slate-400">Diskriminant (D):</span><span class="text-amber-300 font-bold">${D.toFixed(2)}</span></div>
            <div class="flex justify-between"><span class="text-slate-400">Uchi (x₀; y₀):</span><span class="text-violet-300 font-bold">(${x0.toFixed(2)}; ${y0.toFixed(2)})</span></div>
            <div class="flex justify-between"><span class="text-slate-400">OY kesishish:</span><span class="text-cyan-300 font-bold">(0; ${c})</span></div>
            <div class="flex justify-between gap-2"><span class="text-slate-400">Ildizlar:</span><span class="text-emerald-300 font-bold text-right">${rootsText}</span></div>
          `;
        }

        const canvas = document.getElementById('graph-canvas');
        const info = setupCanvasDPR(canvas);
        if (!info) return;
        const { ctx, w, h } = info;
        ctx.clearRect(0, 0, w, h);

        const cx = w / 2;
        const cy = h / 2;
        const range = 10;
        const unit = Math.min(w, h) / (range * 2);

        const toPxX = x => cx + x * unit;
        const toPxY = y => cy - y * unit;

        // Grid lines
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
        ctx.lineWidth = 1;
        for (let i = -20; i <= 20; i++) {
          const px = toPxX(i);
          if (px >= 0 && px <= w) {
            ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();
          }
          const py = toPxY(i);
          if (py >= 0 && py <= h) {
            ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
          }
        }

        // Main axes
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();

        ctx.font = '11px JetBrains Mono, monospace';
        ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        for (let i = -10; i <= 10; i += 2) {
          if (i === 0) continue;
          const px = toPxX(i);
          if (px > 16 && px < w - 16) ctx.fillText(String(i), px, cy + 5);
        }
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        for (let i = -10; i <= 10; i += 2) {
          if (i === 0) continue;
          const py = toPxY(i);
          if (py > 14 && py < h - 14) ctx.fillText(String(i), cx - 6, py);
        }

        // Axis of symmetry for parabola
        if (vertex) {
          const sx = toPxX(vertex.x);
          ctx.setLineDash([5, 5]);
          ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, h); ctx.stroke();
          ctx.setLineDash([]);
        }

        // Function curve
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        let started = false;
        for (let px = 0; px <= w; px += 2) {
          const x = (px - cx) / unit;
          const y = a * x * x + b * x + c;
          const py = toPxY(y);
          if (py >= -h && py <= h * 2) {
            if (!started) { ctx.moveTo(px, py); started = true; }
            else ctx.lineTo(px, py);
          } else {
            started = false;
          }
        }
        ctx.stroke();

        // Plot real roots
        roots.forEach(rx => {
          const px = toPxX(rx);
          if (px >= 0 && px <= w) {
            ctx.beginPath();
            ctx.arc(px, cy, 5.5, 0, Math.PI * 2);
            ctx.fillStyle = '#34d399';
            ctx.fill();
            ctx.strokeStyle = '#060a14';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        });

        // Plot vertex
        if (vertex) {
          const vx = toPxX(vertex.x);
          const vy = toPxY(vertex.y);
          if (vx >= 0 && vx <= w && vy >= 0 && vy <= h) {
            ctx.beginPath();
            ctx.arc(vx, vy, 5.5, 0, Math.PI * 2);
            ctx.fillStyle = '#a78bfa';
            ctx.fill();
            ctx.strokeStyle = '#060a14';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
      } catch (e) {}
    }

    // --- LAB 4: NATURAL SONLAR LAB ---
    function analyzeNatural() {
      const box = document.getElementById('nat-result');
      const inputEl = document.getElementById('nat-input');
      if (!box || !inputEl) return;

      const n = Math.floor(Number(inputEl.value));
      if (!Number.isFinite(n) || n < 2 || n > 9999999) {
        box.innerHTML = '<div class="rounded-xl bg-rose-500/15 border border-rose-500/35 p-3 text-rose-200 text-xs">Iltimos, 2 dan 9 999 999 gacha bo‘lgan natural son kiriting.</div>';
        return;
      }

      // Prime factorization
      let temp = n;
      const factors = [];
      for (let d = 2; d * d <= temp; d++) {
        if (temp % d === 0) {
          let exp = 0;
          while (temp % d === 0) { temp /= d; exp++; }
          factors.push({ p: d, e: exp });
        }
      }
      if (temp > 1) factors.push({ p: temp, e: 1 });

      const isPrime = factors.length === 1 && factors[0].e === 1;
      const factorStr = factors.map(f => (f.e > 1 ? `${f.p}^${f.e}` : `${f.p}`)).join(' · ');
      const divCount = factors.reduce((acc, f) => acc * (f.e + 1), 1);
      const digitSum = String(n).split('').reduce((sum, ch) => sum + Number(ch), 0);

      const checks = [2, 3, 4, 5, 6, 8, 9, 10, 11].map(d => {
        const ok = n % d === 0;
        return `<span class="px-2.5 py-1 rounded-lg font-mono text-xs border ${ok ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35' : 'bg-slate-900 text-slate-500 border-slate-800'}">${d} ${ok ? '✓' : '×'}</span>`;
      }).join('');

      box.innerHTML = `
        <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-4 space-y-2.5 font-mono text-xs sm:text-sm">
          <div class="flex justify-between gap-2"><span class="text-slate-400">Turi:</span><span class="font-bold ${isPrime ? 'text-amber-300' : 'text-cyan-300'}">${isPrime ? 'Tub son' : 'Murakkab son'}</span></div>
          <div class="flex justify-between gap-2"><span class="text-slate-400">Kanonik yoyilma:</span><span class="text-white font-bold break-words text-right">${n} = ${factorStr}</span></div>
          <div class="flex justify-between gap-2"><span class="text-slate-400">Bo‘luvchilar soni τ(n):</span><span class="text-emerald-300 font-bold">${divCount} ta</span></div>
          <div class="flex justify-between gap-2"><span class="text-slate-400">Raqamlar yig‘indisi:</span><span class="text-violet-300 font-bold">${digitSum}</span></div>
        </div>
        <div class="space-y-1.5">
          <div class="text-xs text-slate-400">Bo‘linish belgilari:</div>
          <div class="flex flex-wrap gap-1.5">${checks}</div>
        </div>
      `;
    }

    function calcGcdLcm() {
      const box = document.getElementById('gcd-result');
      const aEl = document.getElementById('gcd-a');
      const bEl = document.getElementById('gcd-b');
      if (!box || !aEl || !bEl) return;

      const a0 = Math.floor(Number(aEl.value));
      const b0 = Math.floor(Number(bEl.value));
      if (!Number.isFinite(a0) || !Number.isFinite(b0) || a0 < 1 || b0 < 1 || a0 > 999999 || b0 > 999999) {
        box.innerHTML = '<div class="rounded-xl bg-rose-500/15 border border-rose-500/35 p-3 text-rose-200 text-xs">Iltimos, 1 dan 999 999 gacha bo‘lgan musbat butun sonlar kiriting.</div>';
        return;
      }

      let x = Math.max(a0, b0);
      let y = Math.min(a0, b0);
      const steps = [];
      while (y !== 0 && steps.length < 40) {
        const q = Math.floor(x / y);
        const r = x % y;
        steps.push(`${x} = ${y} · ${q} + ${r}`);
        x = y;
        y = r;
      }
      const g = x || 1;
      const l = (a0 / g) * b0;

      box.innerHTML = `
        <div class="grid grid-cols-2 gap-3 font-mono">
          <div class="rounded-xl bg-slate-950/80 border border-cyan-500/30 p-3.5 text-center">
            <div class="text-[11px] text-slate-400">EKUB(${a0}, ${b0})</div>
            <div class="text-xl font-extrabold text-cyan-300 mt-0.5">${g}</div>
          </div>
          <div class="rounded-xl bg-slate-950/80 border border-emerald-500/30 p-3.5 text-center">
            <div class="text-[11px] text-slate-400">EKUK(${a0}, ${b0})</div>
            <div class="text-xl font-extrabold text-emerald-300 mt-0.5">${l}</div>
          </div>
        </div>
        ${g === 1 ? '<div class="text-xs text-amber-300 font-semibold">Bu sonlar o‘zaro tub sonlar (EKUB = 1).</div>' : ''}
        <div class="rounded-xl bg-slate-950/75 border border-slate-800 p-3.5 space-y-1.5 font-mono text-xs text-slate-200">
          <div class="text-slate-400 font-sans font-semibold mb-1">Evklid qadamlari:</div>
          ${steps.map((s, idx) => `<div><span class="text-cyan-400">${idx + 1})</span> ${esc(s)}</div>`).join('')}
        </div>
      `;
    }
