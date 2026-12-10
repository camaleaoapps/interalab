// js/simuladores/energia/mod2_hidreletrica.js
// Simulador Interativo da Usina Hidrelétrica (copiado do Módulo 1 para o card do Módulo 2)

document.addEventListener('DOMContentLoaded', () => {
    initSimuladorMod2Hidreletrica();
});

function initSimuladorMod2Hidreletrica() {
    const canvas = document.getElementById('canvas-mod2-hidro');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const sliderQ = document.getElementById('slider-mod2-hidro-q');
    const valQDisplay = document.getElementById('val-mod2-hidro-q');
    const sliderH = document.getElementById('slider-mod2-hidro-h');
    const valHDisplay = document.getElementById('val-mod2-hidro-h');
    const lblH = document.getElementById('lbl-mod2-hidro-h');
    const lblPelecHidro = document.getElementById('lbl-mod2-hidro-pelec');

    let tempo = 0;
    let vazaoQ = parseFloat(sliderQ ? sliderQ.value : 20); // 10 a 40 m³/s
    let alturaH = parseFloat(sliderH ? sliderH.value : 100); // 50 a 150 m
    const etaHidro = 0.90;
    const g = 10; // N/kg
    const rho = 1000; // kg/m³

    function updateHidroPowerUI() {
        const potTotal = (rho * vazaoQ * g * alturaH) / 1e6;
        const potElec = potTotal * etaHidro;
        if (lblPelecHidro) lblPelecHidro.textContent = potElec.toFixed(1);
    }
    updateHidroPowerUI();

    const sideParticles = [];
    for (let i = 0; i < 85; i++) {
        sideParticles.push({
            s: Math.random(),
            lane: (Math.random() - 0.5) * 0.78
        });
    }

    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        if (rect.width <= 0) return;
        const targetH = Math.max(240, Math.min(360, Math.round(rect.width * (350 / 880))));
        canvas.style.height = `${targetH}px`;
        canvas.width = rect.width * dpr;
        canvas.height = targetH * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    if (sliderQ) {
        sliderQ.addEventListener('input', (e) => {
            vazaoQ = parseFloat(e.target.value);
            if (valQDisplay) valQDisplay.textContent = vazaoQ.toFixed(1);
            updateHidroPowerUI();
        });
    }

    if (sliderH) {
        sliderH.addEventListener('input', (e) => {
            alturaH = parseFloat(e.target.value);
            if (valHDisplay) valHDisplay.textContent = alturaH.toFixed(0);
            if (lblH) lblH.textContent = alturaH.toFixed(0);
            updateHidroPowerUI();
        });
    }

    function drawLeaderLabel(x1, y1, x2, y2, text, align = 'center', subtext = null) {
        ctx.save();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.font = "13px Georgia, 'Times New Roman', serif";
        ctx.textAlign = align;
        ctx.textBaseline = 'bottom';
        ctx.fillText(text, x2, y2 - 3);

        if (subtext) {
            ctx.font = "italic 12.5px Georgia, 'Times New Roman', serif";
            ctx.fillText(subtext, x2, y2 + 13);
        }
        ctx.restore();
    }

    function drawSoilHatch(points) {
        ctx.save();
        ctx.strokeStyle = '#78716c';
        ctx.lineWidth = 1;
        for (let i = 0; i < points.length - 1; i++) {
            const p1 = points[i];
            const p2 = points[i + 1];
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const len = Math.hypot(dx, dy);
            const steps = Math.floor(len / 10);
            for (let s = 0; s < steps; s++) {
                const t = s / steps;
                const hx = p1.x + dx * t;
                const hy = p1.y + dy * t;
                ctx.beginPath();
                ctx.moveTo(hx, hy);
                ctx.lineTo(hx - 5, hy + 7);
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    function renderHidreletrica(W, H) {
        const Sx = W / 880;
        const Sy = H / 350;
        ctx.save();
        ctx.scale(Sx, Sy);

        const potTotalMW = (rho * vazaoQ * g * alturaH) / 1e6;
        const potEletricaMW = potTotalMW * etaHidro;

        const waterY = 82 - (alturaH - 100) * 0.42;
        const tailraceY = 278;

        // 0. TÍTULO DO SIMULADOR
        ctx.fillStyle = '#0f172a';
        ctx.font = "bold 22px system-ui, -apple-system, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Usina Hidrelétrica', 440, 26);

        // 1. RESERVATÓRIO E BARRAGEM
        ctx.fillStyle = '#c7dafc';
        ctx.beginPath();
        ctx.moveTo(0, waterY);
        for (let x = 0; x <= 232; x += 12) {
            ctx.lineTo(x, waterY + Math.sin(x * 0.07 + tempo * 2.5) * 1.8);
        }
        ctx.lineTo(232, 305);
        ctx.lineTo(0, 305);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= 232; x += 8) {
            const wy = waterY + Math.sin(x * 0.07 + tempo * 2.5) * 1.8;
            if (x === 0) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
        }
        ctx.stroke();

        ctx.fillStyle = '#3b6fd8';
        ctx.font = "15px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'left';
        ctx.fillText('reservatório', 62, waterY + 32);

        // Colina da cidade ao fundo à direita
        ctx.fillStyle = '#f3f1e6';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(620, 260);
        ctx.quadraticCurveTo(695, 198, 860, 198);
        ctx.lineTo(860, 278);
        ctx.lineTo(620, 278);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Corpo de concreto da Barragem
        ctx.fillStyle = '#d6d3cd';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(232, 42);
        ctx.lineTo(274, 42);
        ctx.lineTo(274, 65);
        ctx.lineTo(392, 305);
        ctx.lineTo(232, 305);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Galeria de inspeção interna
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(255, 272, 7, Math.PI, 0);
        ctx.lineTo(262, 282);
        ctx.lineTo(248, 282);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#334155';
        ctx.font = "13px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.fillText('barragem', 310, 262);

        // 2. CONDUTO FORÇADO, COMPORTA E GRADE
        const pipeHalfW = 11;
        ctx.fillStyle = '#dbeafe';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(232, 182 - pipeHalfW);
        ctx.lineTo(330, 182 - pipeHalfW);
        ctx.lineTo(388, 268 - pipeHalfW);
        ctx.lineTo(485, 268 - pipeHalfW);
        ctx.lineTo(485, 268 + pipeHalfW);
        ctx.lineTo(380, 268 + pipeHalfW);
        ctx.lineTo(322, 182 + pipeHalfW);
        ctx.lineTo(232, 182 + pipeHalfW);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Tubo de sucção e Canal de Fuga
        ctx.fillStyle = '#dbeafe';
        ctx.beginPath();
        ctx.moveTo(492, 276);
        ctx.lineTo(532, 276);
        ctx.lineTo(552, 290);
        ctx.lineTo(860, 280);
        ctx.lineTo(860, 308);
        ctx.lineTo(492, 308);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(552, 290);
        for (let x = 555; x <= 860; x += 10) {
            ctx.lineTo(x, 284 + Math.sin(x * 0.09 + tempo * 3) * 1.5);
        }
        ctx.stroke();

        ctx.fillStyle = '#3b6fd8';
        ctx.font = "13px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.fillText('canal de fuga', 765, 275);

        // Poço vertical da comporta
        const gateOpenFrac = (vazaoQ - 10) / 30;
        const gateBottomY = 182 + pipeHalfW - (8 + gateOpenFrac * 13);

        ctx.fillStyle = '#e5e7eb';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.2;
        ctx.fillRect(246, 42, 12, 140);
        ctx.strokeRect(246, 42, 12, 140);

        ctx.fillStyle = '#475569';
        ctx.fillRect(247, gateBottomY - 42, 10, 42);
        ctx.strokeRect(247, gateBottomY - 42, 10, 42);

        ctx.fillStyle = '#d1d5db';
        ctx.fillRect(240, 26, 24, 16);
        ctx.strokeRect(240, 26, 24, 16);
        ctx.beginPath();
        ctx.arc(252, 34, 4, 0, Math.PI * 2);
        ctx.stroke();

        drawLeaderLabel(252, 26, 252, 18, 'comporta', 'center');

        // Grade de proteção inclinada
        ctx.save();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(218, 162);
        ctx.lineTo(228, 202);
        ctx.stroke();
        ctx.restore();
        drawLeaderLabel(220, 164, 198, 148, 'grade', 'right');

        // Linhas tracejadas azuis de sucção na entrada da grade
        ctx.save();
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        for (let r = -2; r <= 2; r++) {
            ctx.beginPath();
            ctx.moveTo(168, 182 + r * 9);
            ctx.lineTo(228, 182 + r * 3.5);
            ctx.stroke();
        }
        ctx.restore();

        // Rótulo do Conduto Forçado e Vazão Q
        ctx.save();
        ctx.fillStyle = '#1e293b';
        ctx.font = "13.5px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.fillText('conduto forçado', 356, 134);
        ctx.font = "italic 13px Georgia, 'Times New Roman', serif";
        ctx.fillText(`Q = ${vazaoQ.toFixed(1)} m³/s`, 356, 152);
        ctx.restore();

        // 3. PARTÍCULAS DE ÁGUA NO CONDUTO FORÇADO E CANAL DE FUGA
        const speedSide = 0.0035 * (vazaoQ / 20) * Math.sqrt(alturaH / 100);
        ctx.fillStyle = '#2563eb';
        sideParticles.forEach(p => {
            p.s = (p.s + speedSide) % 1;
            let px = 0, py = 0;
            const s = p.s;
            if (s < 0.22) {
                const t = s / 0.22;
                px = 225 + t * 101;
                py = 182 + p.lane * 16;
            } else if (s < 0.45) {
                const t = (s - 0.22) / 0.23;
                px = 326 + t * 58 + p.lane * 10;
                py = 182 + t * 86;
            } else if (s < 0.62) {
                const t = (s - 0.45) / 0.17;
                px = 384 + t * 128;
                py = 268 + p.lane * 14;
            } else if (s < 0.70) {
                const t = (s - 0.62) / 0.08;
                px = 505 + t * 22 + p.lane * 18;
                py = 268 + t * 28;
            } else {
                const t = (s - 0.70) / 0.30;
                px = 527 + t * 330;
                py = 296 + p.lane * 16;
            }
            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fill();
        });

        // 4. TERRENO / SOLO COM HACHURAS TÉCNICAS NA BASE
        ctx.fillStyle = '#d8cab8';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 145);
        ctx.quadraticCurveTo(125, 200, 232, 305);
        ctx.lineTo(492, 305);
        ctx.lineTo(492, 308);
        ctx.lineTo(860, 308);
        ctx.lineTo(860, 326);
        ctx.lineTo(0, 326);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(0, 145);
        ctx.quadraticCurveTo(125, 200, 232, 305);
        ctx.stroke();

        drawSoilHatch([
            { x: 0, y: 145 },
            { x: 80, y: 182 },
            { x: 160, y: 235 },
            { x: 232, y: 305 },
            { x: 490, y: 305 },
            { x: 860, y: 308 }
        ]);

        // 5. CASA DE FORÇA (GERADOR, TURBINA E TRANSFORMADOR ELEVADOR)
        ctx.fillStyle = '#c4c1ba';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(392, 252, 248, 53);
        ctx.strokeRect(392, 252, 248, 53);

        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(392, 186, 248, 68);
        ctx.strokeRect(392, 186, 248, 68);

        ctx.fillStyle = '#9ca3af';
        ctx.fillRect(386, 180, 260, 6);
        ctx.strokeRect(386, 180, 260, 6);

        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1;
        [198, 222].forEach(wy => {
            ctx.fillRect(404, wy, 18, 16);
            ctx.strokeRect(404, wy, 18, 16);
            ctx.beginPath();
            ctx.moveTo(413, wy);
            ctx.lineTo(413, wy + 16);
            ctx.moveTo(404, wy + 8);
            ctx.lineTo(422, wy + 8);
            ctx.stroke();
        });

        // Gerador em corte
        const genX = 512;
        const genY = 212;
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(genX - 56, genY, 112, 36);
        ctx.strokeRect(genX - 56, genY, 112, 36);

        ctx.fillStyle = '#c26d2d';
        ctx.fillRect(genX - 48, genY + 5, 22, 26);
        ctx.strokeRect(genX - 48, genY + 5, 22, 26);
        ctx.fillRect(genX + 26, genY + 5, 22, 26);
        ctx.strokeRect(genX + 26, genY + 5, 22, 26);

        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(genX - 24, genY + 5, 48, 26);
        ctx.strokeRect(genX - 24, genY + 5, 48, 26);
        ctx.save();
        ctx.beginPath();
        ctx.rect(genX - 24, genY + 5, 48, 26);
        ctx.clip();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        const rotorShift = (tempo * 45) % 12;
        for (let rx = genX - 30 + rotorShift; rx <= genX + 30; rx += 12) {
            ctx.beginPath();
            ctx.moveTo(rx, genY + 5);
            ctx.lineTo(rx, genY + 31);
            ctx.stroke();
        }
        ctx.restore();

        // Eixo vertical
        ctx.fillStyle = '#64748b';
        ctx.fillRect(genX - 5, genY + 36, 10, 16);
        ctx.strokeRect(genX - 5, genY + 36, 10, 16);

        // Voluta em corte lateral
        ctx.fillStyle = '#dbeafe';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(genX - 52, 268, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(genX + 52, 268, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rotor da Turbina Francis
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(genX - 28, 258);
        ctx.lineTo(genX + 28, 258);
        ctx.lineTo(genX + 18, 278);
        ctx.lineTo(genX - 18, 278);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.6;
        const bladeShift = (tempo * 40) % 10;
        for (let bx = genX - 20 + bladeShift; bx <= genX + 18; bx += 10) {
            ctx.beginPath();
            ctx.moveTo(bx, 258);
            ctx.lineTo(bx - 4, 278);
            ctx.stroke();
        }
        ctx.restore();

        // Chamadas "gerador" e "turbina"
        ctx.save();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(genX + 56, genY + 24);
        ctx.lineTo(646, genY + 24);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(genX + 66, 265);
        ctx.lineTo(646, 265);
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.font = "13px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('gerador', 650, genY + 24);
        ctx.fillText('turbina', 650, 265);
        ctx.restore();

        // Transformador Elevador
        const trX = 574;
        const trY = 148;
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(genX + 56, genY + 12);
        ctx.lineTo(605, genY + 12);
        ctx.lineTo(605, trY + 32);
        ctx.stroke();

        ctx.fillStyle = '#9ca3af';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(trX, trY, 44, 32);
        ctx.strokeRect(trX, trY, 44, 32);

        [trX + 10, trX + 22, trX + 34].forEach(bx => {
            ctx.fillStyle = '#92400e';
            ctx.fillRect(bx - 2.5, trY - 10, 5, 10);
            ctx.strokeRect(bx - 2.5, trY - 10, 5, 10);
        });

        drawLeaderLabel(trX + 22, trY - 10, trX + 10, trY - 26, 'transformador elevador', 'center');

        // 6. TORRE DE TRANSMISSÃO, CIDADE E COTA DE ALTURA h
        const twX = 706;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(twX - 4, 152);
        ctx.lineTo(twX - 11, 212);
        ctx.moveTo(twX + 4, 152);
        ctx.lineTo(twX + 11, 212);
        ctx.moveTo(twX - 12, 160);
        ctx.lineTo(twX + 12, 160);
        ctx.moveTo(twX - 14, 174);
        ctx.lineTo(twX + 14, 174);
        ctx.moveTo(twX - 5, 160);
        ctx.lineTo(twX + 8, 184);
        ctx.moveTo(twX + 5, 160);
        ctx.lineTo(twX - 8, 184);
        ctx.moveTo(twX - 8, 184);
        ctx.lineTo(twX + 10, 210);
        ctx.moveTo(twX + 8, 184);
        ctx.lineTo(twX - 10, 210);
        ctx.stroke();

        // Cabos elétricos em catenária
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.2;
        [0, 1, 2].forEach(c => {
            const bx = trX + 10 + c * 12;
            const by = trY - 10;
            const tx = twX - 10 + c * 10;
            const ty = 160 + (c === 1 ? 0 : 10);
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.quadraticCurveTo((bx + tx) / 2, by + 18, tx, ty);
            ctx.quadraticCurveTo((tx + 742) / 2, ty + 14, 742, 176 + c * 6);
            ctx.stroke();
        });

        // Cidade
        ctx.fillStyle = '#dfd39b';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(738, 152, 34, 62);
        ctx.strokeRect(738, 152, 34, 62);
        ctx.fillStyle = '#78716c';
        ctx.fillRect(735, 148, 40, 4);
        ctx.strokeRect(735, 148, 40, 4);

        const glowAlpha = Math.min(1, 0.35 + (potEletricaMW / 45) * 0.65);
        ctx.fillStyle = `rgba(250, 204, 21, ${glowAlpha})`;
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 2; col++) {
                ctx.fillRect(744 + col * 13, 157 + row * 13, 8, 8);
                ctx.strokeRect(744 + col * 13, 157 + row * 13, 8, 8);
            }
        }

        [
            { x: 780, y: 184, w: 28, h: 24 },
            { x: 814, y: 180, w: 28, h: 24 }
        ].forEach(h => {
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(h.x, h.y, h.w, h.h);
            ctx.strokeRect(h.x, h.y, h.w, h.h);
            ctx.fillStyle = '#c84b31';
            ctx.beginPath();
            ctx.moveTo(h.x - 4, h.y);
            ctx.lineTo(h.x + h.w / 2, h.y - 12);
            ctx.lineTo(h.x + h.w + 4, h.y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = `rgba(250, 204, 21, ${glowAlpha})`;
            ctx.fillRect(h.x + 5, h.y + 6, 7, 7);
            ctx.strokeRect(h.x + 5, h.y + 6, 7, 7);
            ctx.fillRect(h.x + 16, h.y + 6, 7, 7);
            ctx.strokeRect(h.x + 16, h.y + 6, 7, 7);
        });

        [846, 862].forEach((ax, idx) => {
            const ay = idx === 0 ? 186 : 182;
            ctx.strokeStyle = '#57534e';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(ax, ay + 18);
            ctx.stroke();
            ctx.fillStyle = '#9dc183';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(ax, ay - 2, 7.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        });

        ctx.fillStyle = '#1e293b';
        ctx.font = "14px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.fillText('cidade', 775, 134);

        // Linha de Cota de Altura h
        ctx.save();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(232, waterY);
        ctx.lineTo(862, waterY);
        ctx.stroke();
        ctx.setLineDash([]);

        const dimX = 858;
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(dimX, waterY + 2);
        ctx.lineTo(dimX, tailraceY - 2);
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(dimX, waterY);
        ctx.lineTo(dimX - 3.5, waterY + 8);
        ctx.lineTo(dimX + 3.5, waterY + 8);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(dimX, tailraceY);
        ctx.lineTo(dimX - 3.5, tailraceY - 8);
        ctx.lineTo(dimX + 3.5, tailraceY - 8);
        ctx.closePath();
        ctx.fill();

        ctx.font = "italic 15.5px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'right';
        ctx.fillText(`h = ${alturaH.toFixed(0)} m`, dimX - 7, Math.min(115, waterY + 32));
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
            renderHidreletrica(W, H);
        }
        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
}
