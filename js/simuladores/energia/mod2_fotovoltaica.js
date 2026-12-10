// js/simuladores/energia/mod2_fotovoltaica.js
// Simulador Interativo do Sistema Fotovoltaico Residencial Conectado à Rede (on-grid):
// Painel Solar -> Corrente Contínua -> Inversor -> Corrente Alternada -> Casa -> Medidor Bidirecional <-> Rede Elétrica

document.addEventListener('DOMContentLoaded', () => {
    initSimuladorMod2Fotovoltaica();
});

function initSimuladorMod2Fotovoltaica() {
    const canvas = document.getElementById('canvas-mod2-foto');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function safeRoundRect(c, x, y, w, h, r = 0) {
        if (typeof c.roundRect === 'function') {
            try {
                c.roundRect(x, y, w, h, r);
                return;
            } catch (e) {}
        }
        let rad = (typeof r === 'number') ? r : (Array.isArray(r) ? (r[0] || 0) : 0);
        rad = Math.min(rad, w / 2, h / 2);
        c.moveTo(x + rad, y);
        c.arcTo(x + w, y, x + w, y + h, rad);
        c.arcTo(x + w, y + h, x, y + h, rad);
        c.arcTo(x, y + h, x, y, rad);
        c.arcTo(x, y, x + w, y, rad);
        c.closePath();
    }

    // Controles (HTML)
    const sliderIrrad = document.getElementById('slider-mod2-foto-irrad');
    const valIrradDisplay = document.getElementById('val-mod2-foto-irrad');
    const sliderCons = document.getElementById('slider-mod2-foto-cons');
    const valConsDisplay = document.getElementById('val-mod2-foto-cons');
    const lblIrrad = document.getElementById('lbl-mod2-foto-irrad');
    const lblEta = document.getElementById('lbl-mod2-foto-eta');
    const lblPelec = document.getElementById('lbl-mod2-foto-pelec');
    const lblCons = document.getElementById('lbl-mod2-foto-cons');
    const lblSaldo = document.getElementById('lbl-mod2-foto-saldo');
    const fotoModeBtns = document.querySelectorAll('.mod2-foto-mode-btn');

    // Estado físico
    let tempo = 0;
    let irradiancia = parseFloat(sliderIrrad ? sliderIrrad.value : 1000); // W/m²
    let consumoKW = parseFloat(sliderCons ? sliderCons.value : 1.5);      // kW consumidos pela casa
    const etaCelula = 0.22;       // 22% (silício monocristalino)
    const potPicoKW = 5.0;        // sistema residencial de ~5 kWp (≈ 22,7 m² de módulos)

    function calcGeracaoKW(g) {
        if (g <= 20) return 0;
        return potPicoKW * (g / 1000);
    }

    function updateFotoUI() {
        const gen = calcGeracaoKW(irradiancia);
        const saldo = gen - consumoKW;
        if (lblIrrad) lblIrrad.textContent = irradiancia.toFixed(0);
        if (lblEta) lblEta.textContent = (etaCelula * 100).toFixed(0);
        if (lblPelec) lblPelec.textContent = gen.toFixed(1);
        if (lblCons) lblCons.textContent = consumoKW.toFixed(1);
        if (lblSaldo) {
            if (saldo > 0.05) {
                lblSaldo.textContent = `+${saldo.toFixed(1)} kW (exporta p/ rede)`;
                lblSaldo.style.color = '#16a34a';
            } else if (saldo < -0.05) {
                lblSaldo.textContent = `${saldo.toFixed(1)} kW (importa da rede)`;
                lblSaldo.style.color = '#0369a1';
            } else {
                lblSaldo.textContent = '0.0 kW (equilíbrio)';
                lblSaldo.style.color = '#64748b';
            }
        }
    }
    updateFotoUI();

    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        if (rect.width <= 0) return;
        const targetH = Math.max(250, Math.min(380, Math.round(rect.width * (380 / 880))));
        canvas.style.height = `${targetH}px`;
        canvas.width = rect.width * dpr;
        canvas.height = targetH * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    fotoModeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            fotoModeBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = '#f8fafc';
                b.style.color = '#475569';
                b.style.borderColor = '#cbd5e1';
            });
            btn.classList.add('active');
            btn.style.background = '#eff6ff';
            btn.style.color = '#1d4ed8';
            btn.style.borderColor = '#93c5fd';
            const gVal = parseFloat(btn.getAttribute('data-irrad'));
            irradiancia = gVal;
            if (sliderIrrad) sliderIrrad.value = gVal;
            if (valIrradDisplay) valIrradDisplay.textContent = gVal.toFixed(0);
            updateFotoUI();
        });
    });

    if (sliderIrrad) {
        sliderIrrad.addEventListener('input', (e) => {
            irradiancia = parseFloat(e.target.value);
            if (valIrradDisplay) valIrradDisplay.textContent = irradiancia.toFixed(0);
            updateFotoUI();
        });
    }
    if (sliderCons) {
        sliderCons.addEventListener('input', (e) => {
            consumoKW = parseFloat(e.target.value);
            if (valConsDisplay) valConsDisplay.textContent = consumoKW.toFixed(1);
            updateFotoUI();
        });
    }

    // ------------------------------------------------------------------
    // Helpers de desenho
    // ------------------------------------------------------------------
    function samplePath(path, f) {
        let total = 0;
        const lens = [];
        for (let i = 0; i < path.length - 1; i++) {
            const l = Math.hypot(path[i + 1].x - path[i].x, path[i + 1].y - path[i].y);
            lens.push(l);
            total += l;
        }
        let d = f * total;
        for (let i = 0; i < lens.length; i++) {
            if (d <= lens[i] || i === lens.length - 1) {
                const t = lens[i] > 0 ? Math.min(1, d / lens[i]) : 0;
                const a = path[i], b = path[i + 1];
                return {
                    x: a.x + (b.x - a.x) * t,
                    y: a.y + (b.y - a.y) * t,
                    ang: Math.atan2(b.y - a.y, b.x - a.x)
                };
            }
            d -= lens[i];
        }
        return { x: path[0].x, y: path[0].y, ang: 0 };
    }

    function strokePath(path, col, w) {
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
        ctx.stroke();
        ctx.restore();
    }

    function drawFlow(path, n, speed, dir, col, sz) {
        for (let i = 0; i < n; i++) {
            let f = (i / n + dir * tempo * speed) % 1;
            if (f < 0) f += 1;
            const p = samplePath(path, f);
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.ang + (dir < 0 ? Math.PI : 0));
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.moveTo(sz, 0);
            ctx.lineTo(-sz * 0.7, -sz * 0.65);
            ctx.lineTo(-sz * 0.3, 0);
            ctx.lineTo(-sz * 0.7, sz * 0.65);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
    }

    function drawArrowHead(x, y, ang, col, sz) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(sz, 0);
        ctx.lineTo(-sz * 0.6, -sz * 0.7);
        ctx.lineTo(-sz * 0.6, sz * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    function drawCloud(cx, cy, scale, alpha) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.strokeStyle = `rgba(148, 163, 184, ${alpha * 0.7})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(-18, 4, 12, Math.PI * 0.5, Math.PI * 1.5);
        ctx.arc(-6, -6, 15, Math.PI * 1.0, Math.PI * 1.85);
        ctx.arc(12, -4, 13, Math.PI * 1.15, Math.PI * 1.95);
        ctx.arc(22, 4, 10, Math.PI * 1.5, Math.PI * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    // Interpolação bilinear em um quadrilátero [TL, TR, BR, BL]
    function quadPt(q, u, v) {
        const tx = q[0].x + u * (q[1].x - q[0].x);
        const ty = q[0].y + u * (q[1].y - q[0].y);
        const bx = q[3].x + u * (q[2].x - q[3].x);
        const by = q[3].y + u * (q[2].y - q[3].y);
        return { x: tx + v * (bx - tx), y: ty + v * (by - ty) };
    }

    function drawSolarGrid(q, cols, rows, isDay, glintU) {
        const grad = ctx.createLinearGradient(q[0].x, q[0].y, q[2].x, q[2].y);
        if (isDay) {
            grad.addColorStop(0, '#1e40af');
            grad.addColorStop(0.5, '#2563eb');
            grad.addColorStop(1, '#1d4ed8');
        } else {
            grad.addColorStop(0, '#0f172a');
            grad.addColorStop(1, '#1e293b');
        }
        ctx.fillStyle = grad;
        ctx.strokeStyle = isDay ? '#e2e8f0' : '#64748b';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(q[0].x, q[0].y);
        ctx.lineTo(q[1].x, q[1].y);
        ctx.lineTo(q[2].x, q[2].y);
        ctx.lineTo(q[3].x, q[3].y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = isDay ? 'rgba(226, 232, 240, 0.8)' : 'rgba(100, 116, 139, 0.5)';
        ctx.lineWidth = 0.9;
        for (let c = 1; c < cols; c++) {
            const a = quadPt(q, c / cols, 0), b = quadPt(q, c / cols, 1);
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        for (let r = 1; r < rows; r++) {
            const a = quadPt(q, 0, r / rows), b = quadPt(q, 1, r / rows);
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }

        // Brilho que varre o painel quando há luz
        if (isDay && glintU !== null) {
            const g1 = quadPt(q, Math.max(0, glintU - 0.07), 0);
            const g2 = quadPt(q, Math.min(1, glintU + 0.07), 0);
            const g3 = quadPt(q, Math.min(1, glintU + 0.07), 1);
            const g4 = quadPt(q, Math.max(0, glintU - 0.07), 1);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
            ctx.beginPath();
            ctx.moveTo(g1.x, g1.y); ctx.lineTo(g2.x, g2.y); ctx.lineTo(g3.x, g3.y); ctx.lineTo(g4.x, g4.y);
            ctx.closePath();
            ctx.fill();
        }
    }

    // ------------------------------------------------------------------
    // Cena principal
    // ------------------------------------------------------------------
    function renderSistemaFotovoltaico(W, H) {
        const Sx = W / 880;
        const Sy = H / 380;
        ctx.save();
        ctx.scale(Sx, Sy);
        const VW = 880;
        const yGround = 340;

        const isDay = irradiancia > 25;
        const isCloudy = isDay && irradiancia < 680;
        const sunFrac = Math.min(1, irradiancia / 1000);
        const gen = calcGeracaoKW(irradiancia);
        const saldo = gen - consumoKW;
        const exporta = saldo > 0.05;
        const importa = saldo < -0.05;
        const txt = isDay ? '#0f172a' : '#e2e8f0';

        // -------- Céu --------
        const sky = ctx.createLinearGradient(0, 0, 0, yGround);
        if (isDay) {
            if (isCloudy) {
                sky.addColorStop(0, '#cbd5e1');
                sky.addColorStop(1, '#f1f5f9');
            } else {
                sky.addColorStop(0, '#bae6fd');
                sky.addColorStop(1, '#f0f9ff');
            }
        } else {
            sky.addColorStop(0, '#020617');
            sky.addColorStop(1, '#1e293b');
        }
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, VW, yGround);

        if (!isDay) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
            [[60, 24], [120, 120], [340, 36], [430, 96], [610, 70], [820, 40], [850, 130]].forEach(s => {
                ctx.beginPath(); ctx.arc(s[0], s[1], 1.3, 0, Math.PI * 2); ctx.fill();
            });
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(214, 68, 17, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#0b1325';
            ctx.beginPath(); ctx.arc(221, 64, 15.5, 0, Math.PI * 2); ctx.fill();
        }

        // -------- Solo --------
        ctx.fillStyle = isDay ? '#e2f5e1' : '#14281c';
        ctx.fillRect(0, yGround, VW, 380 - yGround);
        ctx.strokeStyle = isDay ? '#65a30d' : '#365314';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, yGround);
        ctx.lineTo(VW, yGround);
        ctx.stroke();

        // -------- Sol (atrás do painel) --------
        const sunX = 210, sunY = 74;
        if (isDay) {
            const haloR = 40 + sunFrac * 16 + Math.sin(tempo * 4) * 2;
            const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, haloR);
            halo.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
            halo.addColorStop(0.5, 'rgba(251, 191, 36, 0.4)');
            halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath(); ctx.arc(sunX, sunY, haloR, 0, Math.PI * 2); ctx.fill();

            // Raios solares (picos laranja ao redor do disco)
            ctx.fillStyle = '#f59e0b';
            const nRays = 14;
            const rayLen = 12 + sunFrac * 10;
            for (let i = 0; i < nRays; i++) {
                const a = (i / nRays) * Math.PI * 2 + tempo * 0.25;
                ctx.beginPath();
                ctx.moveTo(sunX + Math.cos(a - 0.12) * 30, sunY + Math.sin(a - 0.12) * 30);
                ctx.lineTo(sunX + Math.cos(a) * (30 + rayLen), sunY + Math.sin(a) * (30 + rayLen));
                ctx.lineTo(sunX + Math.cos(a + 0.12) * 30, sunY + Math.sin(a + 0.12) * 30);
                ctx.closePath();
                ctx.fill();
            }
            const sunGrad = ctx.createRadialGradient(sunX - 6, sunY - 6, 4, sunX, sunY, 29);
            sunGrad.addColorStop(0, '#fef08a');
            sunGrad.addColorStop(1, '#f59e0b');
            ctx.fillStyle = sunGrad;
            ctx.beginPath(); ctx.arc(sunX, sunY, 28, 0, Math.PI * 2); ctx.fill();
        }

        // -------- Painel Solar (esquerda) --------
        const panelQ = [
            { x: 34, y: 52 },   // TL
            { x: 158, y: 36 },  // TR
            { x: 196, y: 148 }, // BR
            { x: 68, y: 170 }   // BL
        ];
        drawSolarGrid(panelQ, 6, 5, isDay, isDay ? ((tempo * 0.35) % 1.4) - 0.2 : null);

        // Fótons indo do sol até o painel
        if (isDay) {
            const target = quadPt(panelQ, 0.78, 0.38);
            for (let k = 0; k < 3; k++) {
                const prog = (k / 3 + tempo * 0.4) % 1;
                const px = sunX - 10 + (target.x - sunX + 10) * prog;
                const py = sunY + 14 + (target.y - sunY - 14) * prog;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
                ctx.beginPath(); ctx.arc(px, py, 2.4, 0, Math.PI * 2); ctx.fill();
            }
            if (isCloudy) {
                const a = Math.min(0.92, 0.55 + (680 - irradiancia) / 900);
                const drift = Math.sin(tempo * 0.6) * 8;
                drawCloud(230 + drift, 70, 1.15, a);
                drawCloud(150 - drift * 0.6, 40, 0.9, a * 0.9);
            }
        }

        // Rótulo "Painel Solar Fotovoltaico"
        ctx.fillStyle = txt;
        ctx.font = "bold 17px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('Painel Solar', 262, 96);
        ctx.fillText('Fotovoltaico', 262, 118);

        // -------- Rede Elétrica: poste e cabos aéreos --------
        const poleX = 690;
        ctx.strokeStyle = isDay ? '#1e293b' : '#94a3b8';
        ctx.lineWidth = 1.3;
        [[430, 8, 685, 26], [450, 18, 685, 34], [520, 4, 685, 20]].forEach(c => {
            ctx.beginPath();
            ctx.moveTo(c[0], c[1]);
            ctx.quadraticCurveTo((c[0] + c[2]) / 2, Math.max(c[1], c[3]) + 12, c[2], c[3]);
            ctx.stroke();
        });
        [[695, 26, 880, 12], [695, 34, 880, 30]].forEach(c => {
            ctx.beginPath();
            ctx.moveTo(c[0], c[1]);
            ctx.quadraticCurveTo((c[0] + c[2]) / 2, Math.max(c[1], c[3]) + 12, c[2], c[3]);
            ctx.stroke();
        });
        ctx.fillStyle = '#292524';
        ctx.fillRect(poleX - 5, 8, 10, yGround - 8);
        ctx.fillStyle = '#44403c';
        ctx.fillRect(poleX - 22, 40, 44, 4);
        // Transformador
        ctx.fillStyle = '#6b7280';
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        safeRoundRect(ctx, poleX - 24, 48, 48, 40, 5);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#4b5563';
        ctx.lineWidth = 1;
        for (let i = 1; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(poleX - 24 + i * 12, 52);
            ctx.lineTo(poleX - 24 + i * 12, 84);
            ctx.stroke();
        }

        ctx.fillStyle = txt;
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.fillText('Rede Elétrica', 730, 66);

        // -------- Fios (caminhos) --------
        const dcPath = [{ x: 132, y: 160 }, { x: 132, y: 300 }, { x: 200, y: 300 }];
        const acGenPath = [{ x: 300, y: 300 }, { x: 410, y: 300 }];
        const houseMeterPath = [{ x: 640, y: 300 }, { x: 762, y: 300 }];
        const meterGridPath = [{ x: 790, y: 250 }, { x: 790, y: 104 }, { x: 695, y: 104 }];

        strokePath(dcPath, '#1e3a8a', 5);
        strokePath(acGenPath, '#dc2626', 5);
        strokePath(houseMeterPath, '#dc2626', 5);
        strokePath(meterGridPath, '#dc2626', 5);

        // -------- Inversor --------
        const invX = 200, invY = 252, invW = 100, invH = 88;
        const invGrad = ctx.createLinearGradient(invX, invY, invX + invW, invY + invH);
        invGrad.addColorStop(0, '#d1d5db');
        invGrad.addColorStop(1, '#9ca3af');
        ctx.fillStyle = invGrad;
        ctx.strokeStyle = '#4b5563';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        safeRoundRect(ctx, invX, invY, invW, invH, 5);
        ctx.fill();
        ctx.stroke();
        // visor LCD do inversor
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(invX + 26, invY + 62, 48, 12);
        ctx.fillStyle = gen > 0.05 ? '#4ade80' : '#475569';
        ctx.font = "bold 9px monospace";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${gen.toFixed(1)} kW`, invX + 50, invY + 68.5);
        // símbolo = / ~
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(invX + 24, invY + 20); ctx.lineTo(invX + 40, invY + 20);
        ctx.moveTo(invX + 24, invY + 26); ctx.lineTo(invX + 40, invY + 26);
        ctx.moveTo(invX + 28, invY + 44); ctx.lineTo(invX + 72, invY + 20);
        ctx.stroke();
        ctx.beginPath();
        for (let sx = 0; sx <= 16; sx += 2) {
            const wx = invX + 56 + sx;
            const wy = invY + 40 - Math.sin((sx / 16) * Math.PI * 2 + (gen > 0.05 ? tempo * 6 : 0)) * 3.5;
            if (sx === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
        }
        ctx.stroke();

        ctx.fillStyle = txt;
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('Inversor', invX + invW / 2, 363);

        // -------- Casa --------
        // corpo
        ctx.fillStyle = '#e5e7eb';
        ctx.strokeStyle = '#6b7280';
        ctx.lineWidth = 1.5;
        ctx.fillRect(410, 244, 230, yGround - 244);
        ctx.strokeRect(410, 244, 230, yGround - 244);
        // lateral em sombra
        ctx.fillStyle = 'rgba(100, 116, 139, 0.18)';
        ctx.fillRect(560, 244, 80, yGround - 244);
        // chaminé
        ctx.fillStyle = '#9ca3af';
        ctx.strokeStyle = '#4b5563';
        ctx.fillRect(566, 144, 22, 34);
        ctx.strokeRect(566, 144, 22, 34);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(562, 138, 30, 8);
        // telhado azul
        ctx.fillStyle = '#2563eb';
        ctx.strokeStyle = '#1e3a8a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(396, 246);
        ctx.lineTo(462, 172);
        ctx.lineTo(600, 172);
        ctx.lineTo(650, 246);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // painel solar no telhado
        const roofQ = [
            { x: 492, y: 190 }, { x: 552, y: 190 }, { x: 502, y: 236 }, { x: 440, y: 236 }
        ];
        drawSolarGrid(roofQ, 5, 3, isDay, isDay ? (((tempo * 0.35) + 0.4) % 1.4) - 0.2 : null);

        // porta
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#6b7280';
        ctx.lineWidth = 1.3;
        ctx.fillRect(428, 280, 36, yGround - 280);
        ctx.strokeRect(428, 280, 36, yGround - 280);
        ctx.fillStyle = '#9ca3af';
        ctx.beginPath(); ctx.arc(458, 312, 2, 0, Math.PI * 2); ctx.fill();

        // janelas (acendem conforme o consumo)
        const winAlpha = Math.min(1, 0.22 + (consumoKW / 4) * 0.78);
        [[492, 266], [548, 266]].forEach(w => {
            ctx.fillStyle = `rgba(253, 224, 71, ${winAlpha})`;
            ctx.strokeStyle = '#6b7280';
            ctx.lineWidth = 1.3;
            ctx.fillRect(w[0], w[1], 38, 38);
            ctx.strokeRect(w[0], w[1], 38, 38);
            ctx.beginPath();
            ctx.moveTo(w[0] + 19, w[1]); ctx.lineTo(w[0] + 19, w[1] + 38);
            ctx.moveTo(w[0], w[1] + 19); ctx.lineTo(w[0] + 38, w[1] + 19);
            ctx.stroke();
        });

        // -------- Medidor de Energia Bidirecional --------
        const mX = 762, mY = 250, mW = 56, mH = 82;
        const mGrad = ctx.createLinearGradient(mX, mY, mX + mW, mY);
        mGrad.addColorStop(0, '#e5e7eb');
        mGrad.addColorStop(1, '#9ca3af');
        ctx.fillStyle = mGrad;
        ctx.strokeStyle = '#4b5563';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        safeRoundRect(ctx, mX, mY, mW, mH, 8);
        ctx.fill();
        ctx.stroke();
        // visor (vidro redondo)
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#374151';
        ctx.beginPath(); ctx.arc(mX + mW / 2, mY + 34, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // disco girante
        const diskRun = (exporta || importa) ? tempo * (importa ? -1 : 1) * 4 : 0;
        ctx.save();
        ctx.translate(mX + mW / 2, mY + 46);
        ctx.fillStyle = '#d1d5db';
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ef4444';
        const mark = Math.cos(diskRun) * 12;
        ctx.fillRect(mark - 1.5, -3.5, 3, 7);
        ctx.restore();
        // display LCD
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(mX + 10, mY + 23, mW - 20, 13);
        ctx.fillStyle = exporta ? '#4ade80' : (importa ? '#7dd3fc' : '#94a3b8');
        ctx.font = "bold 9px monospace";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const sign = exporta ? '+' : (importa ? '-' : '');
        ctx.fillText(`${sign}${Math.abs(saldo).toFixed(1)}kW`, mX + mW / 2, mY + 29.5);
        // parafuso inferior e base
        ctx.fillStyle = '#6b7280';
        ctx.fillRect(mX + mW / 2 - 6, mY + mH - 10, 12, 8);

        ctx.fillStyle = txt;
        ctx.font = "bold 14px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('Medidor de Energia', 800, 358);
        ctx.fillText('Bidirecional', 800, 374);

        // -------- Rótulos das correntes --------
        ctx.font = "11px system-ui, sans-serif";
        ctx.fillStyle = txt;
        ctx.textAlign = 'right';
        ctx.fillText('Corrente', 122, 226);
        ctx.fillText('Contínua', 122, 240);
        ctx.textAlign = 'center';
        ctx.fillText('Corrente Alternada', 355, 322);
        ctx.fillText('(Gerada)', 355, 335);
        ctx.textAlign = 'left';
        ctx.fillText('Corrente', 800, 166);
        ctx.fillText('Alternada', 800, 180);

        // -------- Fluxos animados --------
        if (gen > 0.05) {
            const sp = 0.25 + sunFrac * 0.4;
            drawFlow(dcPath, 5, sp, 1, '#93c5fd', 5.2);
            drawFlow(acGenPath, 4, sp, 1, '#fde68a', 5.2);
        }
        if (exporta) {
            const sp = 0.2 + Math.min(1, saldo / 5) * 0.4;
            drawFlow(houseMeterPath, 5, sp, 1, '#fde68a', 5.2);
            drawFlow(meterGridPath, 7, sp, 1, '#fde68a', 5.2);
        } else if (importa) {
            const sp = 0.2 + Math.min(1, -saldo / 5) * 0.4;
            drawFlow(houseMeterPath, 5, sp, -1, '#bae6fd', 5.2);
            drawFlow(meterGridPath, 7, sp, -1, '#bae6fd', 5.2);
        }

        // Setas duplas estáticas (como no esquema): meio do trecho casa↔medidor e vertical
        const arrCol = isDay ? '#0f172a' : '#e2e8f0';
        ctx.strokeStyle = arrCol;
        ctx.lineWidth = 2;
        // horizontal casa <-> medidor
        ctx.beginPath(); ctx.moveTo(682, 318); ctx.lineTo(742, 318); ctx.stroke();
        drawArrowHead(682, 318, Math.PI, arrCol, 6);
        drawArrowHead(742, 318, 0, arrCol, 6);
        // vertical medidor <-> rede
        ctx.beginPath(); ctx.moveTo(850, 150); ctx.lineTo(850, 200); ctx.stroke();
        drawArrowHead(850, 150, -Math.PI / 2, arrCol, 6);
        drawArrowHead(850, 200, Math.PI / 2, arrCol, 6);

        // -------- Painel de status (topo central) --------
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.strokeStyle = exporta ? '#16a34a' : (importa ? '#0284c7' : '#94a3b8');
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        safeRoundRect(ctx, 396, 10, 250, 50, 8);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#334155';
        ctx.font = "bold 11.5px system-ui, sans-serif";
        ctx.fillText(`Geração ${gen.toFixed(1)} kW  •  Consumo ${consumoKW.toFixed(1)} kW`, 521, 26);
        ctx.font = "bold 12.5px system-ui, sans-serif";
        if (exporta) {
            ctx.fillStyle = '#15803d';
            ctx.fillText(`Exportando ${saldo.toFixed(1)} kW para a rede →`, 521, 46);
        } else if (importa) {
            ctx.fillStyle = '#0369a1';
            ctx.fillText(`← Importando ${(-saldo).toFixed(1)} kW da rede`, 521, 46);
        } else {
            ctx.fillStyle = '#64748b';
            ctx.fillText('Geração = Consumo (sem troca com a rede)', 521, 46);
        }
        ctx.restore();

        ctx.restore();
    }

    function loop() {
        const rect = canvas.getBoundingClientRect();
        const W = rect.width;
        const H = rect.height;
        if (W > 0 && H > 0) {
            ctx.clearRect(0, 0, W, H);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, W, H);
            tempo += 0.025;
            renderSistemaFotovoltaico(W, H);
        }
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
}
