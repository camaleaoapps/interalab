// js/simuladores/energia/2_usinas.js
// Laboratório Virtual do Módulo 2: Usinas Geradoras de Energia Elétrica (Estilo Técnico Chiong Lab)

document.addEventListener('DOMContentLoaded', () => {
    initSimuladorUsinas();
});

function initSimuladorUsinas() {
    const canvas = document.getElementById('canvas-usinas-sim');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Abas principais
    const tabBtns = document.querySelectorAll('.plant-tab-btn');
    const ctrlHidro = document.getElementById('ctrl-plant-hidro');
    const ctrlTermica = document.getElementById('ctrl-plant-termica');
    const ctrlEolicaSolar = document.getElementById('ctrl-plant-eolica-solar');

    // Controles Aba 1 (Hidrelétrica)
    const sliderQ = document.getElementById('slider-u-q');
    const valQ = document.getElementById('val-u-q');
    const sliderH = document.getElementById('slider-u-h');
    const valH = document.getElementById('val-u-h');
    const lblH = document.getElementById('lbl-u-h');

    // Controles Aba 2 (Usinas a Vapor)
    const heatSourceBtns = document.querySelectorAll('.heat-source-btn');
    const sliderCalor = document.getElementById('slider-u-calor');
    const valCalor = document.getElementById('val-u-calor');

    // Controles Aba 3 (Eólica vs Fotovoltaica)
    const cleanModeBtns = document.querySelectorAll('.clean-mode-btn');
    const sliderIntensidade = document.getElementById('slider-u-intensidade');
    const valIntensidade = document.getElementById('val-u-intensidade');
    const lblIntensidade = document.getElementById('lbl-u-intensidade');

    // Estado
    let abaAtiva = 'hidreletrica'; // 'hidreletrica', 'termica', 'eolica_solar'
    let fonteTermica = 'termoeletrica'; // 'termoeletrica', 'nuclear', 'heliotermica', 'geotermica'
    let modoLimpo = 'eolica'; // 'eolica' ou 'fotovoltaica'
    let tempo = 0;

    // Parâmetros numéricos
    let vazaoQ = 20;
    let alturaH = 100;
    let potTermicaMW = 100;
    let intensidadeLimpa = 12; // vento em m/s (4..20) ou irradiação relativa

    const maxHistory = 340;
    const histHidro = Array(maxHistory).fill(18.0);
    const histTermica = Array(maxHistory).fill(38.0);
    const histLimpa = Array(maxHistory).fill(8.5);

    // Partículas
    const sideParticles = Array.from({ length: 85 }, () => ({
        s: Math.random(),
        lane: (Math.random() - 0.5) * 0.78
    }));
    const topTurbineParticles = Array.from({ length: 105 }, () => ({
        s: Math.random(),
        offset: (Math.random() - 0.5) * 0.75
    }));
    const steamParticles = Array.from({ length: 75 }, () => ({
        s: Math.random(),
        lane: (Math.random() - 0.5) * 0.7
    }));
    const windSolarParticles = Array.from({ length: 65 }, () => ({
        x: Math.random(),
        y: Math.random()
    }));

    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Eventos das Abas
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            abaAtiva = btn.getAttribute('data-plant');
            if (ctrlHidro) ctrlHidro.style.display = (abaAtiva === 'hidreletrica') ? 'flex' : 'none';
            if (ctrlTermica) ctrlTermica.style.display = (abaAtiva === 'termica') ? 'flex' : 'none';
            if (ctrlEolicaSolar) ctrlEolicaSolar.style.display = (abaAtiva === 'eolica_solar') ? 'flex' : 'none';
        });
    });

    if (sliderQ) {
        sliderQ.addEventListener('input', (e) => {
            vazaoQ = parseFloat(e.target.value);
            if (valQ) valQ.textContent = vazaoQ.toFixed(1);
        });
    }
    if (sliderH) {
        sliderH.addEventListener('input', (e) => {
            alturaH = parseFloat(e.target.value);
            if (valH) valH.textContent = alturaH.toFixed(0);
            if (lblH) lblH.textContent = alturaH.toFixed(0);
        });
    }

    heatSourceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            heatSourceBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = '#fff';
                b.style.color = '#334155';
                b.style.borderColor = '#cbd5e1';
            });
            btn.classList.add('active');
            btn.style.background = '#1e3a8a';
            btn.style.color = '#fff';
            btn.style.borderColor = '#1e3a8a';
            fonteTermica = btn.getAttribute('data-source');
        });
    });

    if (sliderCalor) {
        sliderCalor.addEventListener('input', (e) => {
            potTermicaMW = parseFloat(e.target.value);
            if (valCalor) valCalor.textContent = potTermicaMW.toFixed(0);
        });
    }

    cleanModeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            cleanModeBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = '#fff';
                b.style.color = '#334155';
                b.style.borderColor = '#cbd5e1';
            });
            btn.classList.add('active');
            btn.style.background = '#1e3a8a';
            btn.style.color = '#fff';
            btn.style.borderColor = '#1e3a8a';
            modoLimpo = btn.getAttribute('data-clean');

            if (lblIntensidade && sliderIntensidade) {
                if (modoLimpo === 'eolica') {
                    lblIntensidade.innerHTML = `Velocidade do Vento: <span id="val-u-intensidade" style="color: #0284c7; font-family: monospace;">${intensidadeLimpa}</span> m/s`;
                } else {
                    lblIntensidade.innerHTML = `Radiação Solar Incidente: <span id="val-u-intensidade" style="color: #d97706; font-family: monospace;">${(intensidadeLimpa * 5).toFixed(0)}</span> MW`;
                }
            }
        });
    });

    if (sliderIntensidade) {
        sliderIntensidade.addEventListener('input', (e) => {
            intensidadeLimpa = parseFloat(e.target.value);
            const span = document.getElementById('val-u-intensidade');
            if (span) {
                span.textContent = (modoLimpo === 'eolica')
                    ? intensidadeLimpa.toFixed(0)
                    : (intensidadeLimpa * 5).toFixed(0);
            }
        });
    }

    // Utilitários de desenho técnico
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

    // ========================================================================
    // ABA 1: USINA HIDRELÉTRICA (ESTILO CHIONG LAB)
    // ========================================================================
    function renderHidreletrica(W) {
        const S = W / 880;
        ctx.save();
        ctx.scale(S, 1);

        const etaHidro = 0.90;
        const potTotalMW = (1000 * vazaoQ * 10 * alturaH) / 1e6;
        const potEletricaMW = potTotalMW * etaHidro;
        const potPerdaMW = potTotalMW - potEletricaMW;
        const velAgua = Math.sqrt(2 * 10 * alturaH);

        histHidro.push(potEletricaMW);
        if (histHidro.length > maxHistory) histHidro.shift();

        const waterY = 82 - (alturaH - 100) * 0.42;
        const tailraceY = 278;

        // Reservatório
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

        // Colina da cidade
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

        // Barragem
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

        ctx.fillStyle = '#f8fafc';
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

        // Conduto forçado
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

        // Canal de fuga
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

        // Comporta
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
        drawLeaderLabel(252, 26, 252, 18, 'comporta', 'center');

        // Grade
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

        // Rótulo conduto forçado (sem barra vertical)
        ctx.fillStyle = '#1e293b';
        ctx.font = "13.5px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.fillText('conduto forçado', 356, 134);
        ctx.font = "italic 13px Georgia, 'Times New Roman', serif";
        ctx.fillText(`Q = ${vazaoQ.toFixed(1)} m³/s`, 356, 152);

        // Partículas de água
        const speedSide = 0.0035 * (vazaoQ / 20) * Math.sqrt(alturaH / 100);
        ctx.fillStyle = '#2563eb';
        sideParticles.forEach(p => {
            p.s = (p.s + speedSide) % 1;
            let px = 0, py = 0;
            const s = p.s;
            if (s < 0.22) {
                px = 225 + (s / 0.22) * 101;
                py = 182 + p.lane * 16;
            } else if (s < 0.45) {
                const t = (s - 0.22) / 0.23;
                px = 326 + t * 58 + p.lane * 10;
                py = 182 + t * 86;
            } else if (s < 0.62) {
                px = 384 + ((s - 0.45) / 0.17) * 128;
                py = 268 + p.lane * 14;
            } else if (s < 0.70) {
                const t = (s - 0.62) / 0.08;
                px = 505 + t * 22 + p.lane * 18;
                py = 268 + t * 28;
            } else {
                px = 527 + ((s - 0.70) / 0.30) * 330;
                py = 296 + p.lane * 16;
            }
            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fill();
        });

        // Solo e hachuras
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

        // Casa de força
        ctx.fillStyle = '#c4c1ba';
        ctx.fillRect(392, 252, 248, 53);
        ctx.strokeRect(392, 252, 248, 53);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(392, 186, 248, 68);
        ctx.strokeRect(392, 186, 248, 68);
        ctx.fillStyle = '#9ca3af';
        ctx.fillRect(386, 180, 260, 6);
        ctx.strokeRect(386, 180, 260, 6);

        const genX = 512, genY = 212;
        ctx.fillStyle = '#94a3b8';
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

        ctx.fillStyle = '#64748b';
        ctx.fillRect(genX - 5, genY + 36, 10, 16);
        ctx.strokeRect(genX - 5, genY + 36, 10, 16);

        ctx.fillStyle = '#dbeafe';
        ctx.beginPath();
        ctx.arc(genX - 52, 268, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(genX + 52, 268, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(genX - 28, 258);
        ctx.lineTo(genX + 28, 258);
        ctx.lineTo(genX + 18, 278);
        ctx.lineTo(genX - 18, 278);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Chamadas gerador e turbina
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(genX + 56, genY + 24);
        ctx.lineTo(646, genY + 24);
        ctx.moveTo(genX + 66, 265);
        ctx.lineTo(646, 265);
        ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.font = "13px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'left';
        ctx.fillText('gerador', 650, genY + 28);
        ctx.fillText('turbina', 650, 269);

        // Transformador e Torre
        const trX = 574, trY = 148;
        ctx.fillStyle = '#9ca3af';
        ctx.fillRect(trX, trY, 44, 32);
        ctx.strokeRect(trX, trY, 44, 32);
        drawLeaderLabel(trX + 22, trY - 10, trX + 10, trY - 26, 'transformador elevador', 'center');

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
        ctx.stroke();

        // Cidade
        ctx.fillStyle = '#dfd39b';
        ctx.fillRect(738, 152, 34, 62);
        ctx.strokeRect(738, 152, 34, 62);
        ctx.fillStyle = '#1e293b';
        ctx.font = "14px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.fillText('cidade', 775, 134);

        // Barra Sankey do meio
        const barY = 365;
        const barH = Math.max(18, Math.min(34, 14 + (potTotalMW / 20) * 12));
        const x0 = 32, wGPE = 200, wKE = 215, wElec = 250;
        const xElec = x0 + wGPE + wKE;
        const elecH = barH * etaHidro;

        ctx.fillStyle = '#334155';
        ctx.font = "14px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'left';
        ctx.fillText('Ep gravitacional', x0, barY - 8);
        ctx.fillText('Ec da água', x0 + wGPE + 8, barY - 8);
        ctx.textAlign = 'center';
        ctx.fillText('turbina + gerador', xElec, barY - 8);
        ctx.textAlign = 'right';
        ctx.fillText('elétrica', xElec + wElec - 15, barY - 8);

        ctx.fillStyle = '#3b6fd8';
        ctx.fillRect(x0, barY, wGPE, barH);
        ctx.strokeRect(x0, barY, wGPE, barH);
        ctx.fillStyle = '#6c93e0';
        ctx.fillRect(x0 + wGPE, barY, wKE, barH);
        ctx.strokeRect(x0 + wGPE, barY, wKE, barH);

        ctx.fillStyle = '#c89653';
        ctx.beginPath();
        ctx.moveTo(xElec, barY);
        ctx.lineTo(xElec + wElec, barY);
        ctx.lineTo(xElec + wElec, barY - 6);
        ctx.lineTo(xElec + wElec + 24, barY + elecH / 2);
        ctx.lineTo(xElec + wElec, barY + elecH + 6);
        ctx.lineTo(xElec + wElec, barY + elecH);
        ctx.lineTo(xElec, barY + elecH);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.font = "15px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`${potTotalMW.toFixed(1)} MW`, x0 + wGPE / 2, barY + barH / 2 + 1);
        ctx.fillText(`${potTotalMW.toFixed(1)} MW`, x0 + wGPE + wKE / 2, barY + barH / 2 + 1);
        ctx.fillStyle = '#1e293b';
        ctx.fillText(`${potEletricaMW.toFixed(1)} MW`, xElec + wElec / 2, barY + elecH / 2 + 1);

        // Seta vermelha de calor
        const lossY = barY + barH;
        ctx.strokeStyle = '#c83e37';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(xElec, lossY - 2);
        ctx.bezierCurveTo(xElec + 18, lossY + 5, xElec + 26, lossY + 25, xElec + 26, lossY + 46);
        ctx.stroke();
        ctx.fillStyle = '#c83e37';
        ctx.font = "bold 14px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'left';
        ctx.fillText(`calor e atrito: ${potPerdaMW.toFixed(1)} MW`, xElec + 36, lossY + 42);

        ctx.fillStyle = '#334155';
        ctx.font = "13.5px Georgia, 'Times New Roman', serif";
        ctx.fillText(`Ep convertida por segundo = ρ·Q·g·h = ${potTotalMW.toFixed(1)} MW  |  v = √(2gh) = ${velAgua.toFixed(1)} m/s`, x0, barY + barH + 28);

        // Vista superior da turbina (inferior esquerdo)
        const tvX = 205, tvY = 595;
        ctx.fillStyle = '#1e293b';
        ctx.font = "14.5px Georgia, 'Times New Roman', serif";
        ctx.fillText('a turbina, vista de cima (voluta espiral)', 32, 488);
        ctx.fillStyle = '#dbeafe';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(tvX, tvY, 68, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rotor girando
        ctx.save();
        ctx.translate(tvX, tvY);
        ctx.rotate(tempo * 3.2);
        ctx.strokeStyle = '#1e293b';
        for (let b = 0; b < 12; b++) {
            const ba = (b / 12) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ba) * 34, Math.sin(ba) * 34);
            ctx.lineTo(Math.cos(ba - 0.6) * 10, Math.sin(ba - 0.6) * 10);
            ctx.stroke();
        }
        ctx.restore();

        const topSpeed = 0.0042 * (vazaoQ / 20);
        ctx.fillStyle = '#2563eb';
        topTurbineParticles.forEach(pt => {
            pt.s = (pt.s + topSpeed) % 1;
            const ang = Math.PI + pt.s * Math.PI * 2.5;
            const rad = 62 * (1 - pt.s * 0.82) + pt.offset * 6;
            ctx.beginPath();
            ctx.arc(tvX + Math.cos(ang) * rad, tvY + Math.sin(ang) * rad, 2.3, 0, Math.PI * 2);
            ctx.fill();
        });

        // Gráfico P(t) (inferior direito)
        drawGraphChiongLab(485, 530, 310, 135, histHidro, 54, potEletricaMW, 'potência elétrica gerada (MW)', `P = ${potEletricaMW.toFixed(1)} MW  |  Q = ${vazaoQ.toFixed(1)} m³/s`);
        ctx.restore();
    }

    // ========================================================================
    // ABA 2: USINAS TÉRMICAS A VAPOR (TERMOELÉTRICA, NUCLEAR, HELIOTÉRMICA, GEOTÉRMICA)
    // ========================================================================
    function renderUsinaVapor(W) {
        const S = W / 880;
        ctx.save();
        ctx.scale(S, 1);

        const cfgFontes = {
            termoeletrica: {
                titulo: 'Caldeira de Combustão',
                sub: 'Carvão / Gás / Biomassa',
                energiaPrimaria: 'E. química (combustível)',
                eta: 0.38,
                corFonte: '#ef4444'
            },
            nuclear: {
                titulo: 'Reator Nuclear (PWR)',
                sub: 'Fissão do Urânio-235',
                energiaPrimaria: 'E. nuclear (urânio)',
                eta: 0.35,
                corFonte: '#8b5cf6'
            },
            heliotermica: {
                titulo: 'Torre Solar Concentrada',
                sub: 'Espelhos Heliostatos',
                energiaPrimaria: 'E. radiante solar',
                eta: 0.32,
                corFonte: '#f59e0b'
            },
            geotermica: {
                titulo: 'Reservatório Geotérmico',
                sub: 'Calor Interno da Terra',
                energiaPrimaria: 'E. térmica subterrânea',
                eta: 0.25,
                corFonte: '#10b981'
            }
        };

        const info = cfgFontes[fonteTermica];
        const potElecMW = potTermicaMW * info.eta;
        const potCondensadorMW = potTermicaMW - potElecMW;

        histTermica.push(potElecMW);
        if (histTermica.length > maxHistory) histTermica.shift();

        // Solo com hachuras na base (y = 302)
        ctx.fillStyle = '#d8cab8';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(0, 302, 880, 24);
        ctx.beginPath();
        ctx.moveTo(0, 302);
        ctx.lineTo(880, 302);
        ctx.stroke();
        drawSoilHatch([{ x: 0, y: 302 }, { x: 440, y: 302 }, { x: 880, y: 302 }]);

        // 1. FONTE DE CALOR À ESQUERDA (x = 45..225)
        ctx.fillStyle = '#e5e7eb';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(55, 110, 150, 192);
        ctx.strokeRect(55, 110, 150, 192);

        // Brilho térmico na caldeira/reator
        const gradHeat = ctx.createRadialGradient(130, 225, 10, 130, 225, 65);
        gradHeat.addColorStop(0, 'rgba(239, 68, 68, 0.75)');
        gradHeat.addColorStop(1, 'rgba(254, 215, 170, 0.1)');
        ctx.fillStyle = gradHeat;
        ctx.fillRect(62, 120, 136, 172);

        if (fonteTermica === 'nuclear') {
            // Cúpula arredondada do vaso de contenção nuclear + varetas de urânio
            ctx.beginPath();
            ctx.arc(130, 110, 75, Math.PI, 0);
            ctx.fillStyle = '#d1d5db';
            ctx.fill();
            ctx.stroke();
            for (let rx = 95; rx <= 165; rx += 18) {
                ctx.fillStyle = '#7c3aed';
                ctx.fillRect(rx - 4, 175, 8, 85);
                ctx.strokeRect(rx - 4, 175, 8, 85);
            }
        } else if (fonteTermica === 'heliotermica') {
            // Espelhos inclinados na base refletindo sol para o receptor
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.arc(130, 145, 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        } else if (fonteTermica === 'geotermica') {
            // Tubos descendo para o subsolo quente
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(95, 250, 70, 52);
        } else {
            // Chamas de combustão na fornalha
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.arc(130, 245, 32, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = '#1e293b';
        ctx.font = "bold 13.5px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.fillText(info.titulo, 130, 82);
        ctx.font = "italic 12.5px Georgia, 'Times New Roman', serif";
        ctx.fillText(info.sub, 130, 99);

        // 2. DUTO DE VAPOR EM ALTA PRESSÃO (Topo) + DUTO DE RETORNO DE ÁGUA (Base)
        ctx.fillStyle = '#fee2e2';
        ctx.strokeStyle = '#1e293b';
        ctx.fillRect(205, 132, 165, 18);
        ctx.strokeRect(205, 132, 165, 18);

        ctx.fillStyle = '#dbeafe';
        ctx.fillRect(205, 262, 165, 16);
        ctx.strokeRect(205, 262, 165, 16);

        // Partículas de vapor (vermelhas no topo) e água condensada (azuis na base)
        steamParticles.forEach(p => {
            p.s = (p.s + 0.0045 * (potTermicaMW / 100)) % 1;
            if (p.s < 0.5) {
                const t = p.s / 0.5;
                ctx.fillStyle = '#dc2626';
                ctx.beginPath();
                ctx.arc(208 + t * 160, 141 + p.lane * 10, 2.5, 0, Math.PI * 2);
                ctx.fill();
            } else {
                const t = (p.s - 0.5) / 0.5;
                ctx.fillStyle = '#2563eb';
                ctx.beginPath();
                ctx.arc(368 - t * 160, 270 + p.lane * 8, 2.5, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        ctx.fillStyle = '#b91c1c';
        ctx.font = "13px Georgia, 'Times New Roman', serif";
        ctx.fillText('vapor em alta pressão', 288, 124);
        ctx.fillStyle = '#1d4ed8';
        ctx.fillText('água líquida (retorno)', 288, 294);

        // 3. TURBINA A VAPOR + GERADOR + CONDENSADOR + TORRE DE RESFRIAMENTO
        // Turbina a vapor trapezoidal
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(370, 126);
        ctx.lineTo(465, 108);
        ctx.lineTo(465, 174);
        ctx.lineTo(370, 156);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.fillText('turbina a vapor', 418, 98);

        // Eixo acoplando turbina ao gerador
        ctx.fillStyle = '#475569';
        ctx.fillRect(465, 136, 30, 10);
        ctx.strokeRect(465, 136, 30, 10);

        // Gerador elétrico
        ctx.fillStyle = '#c26d2d';
        ctx.fillRect(495, 114, 88, 54);
        ctx.strokeRect(495, 114, 88, 54);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(512, 122, 54, 38);
        ctx.strokeRect(512, 122, 54, 38);
        ctx.fillStyle = '#1e293b';
        ctx.fillText('gerador elétrico', 539, 104);

        // Condensador abaixo da turbina
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(375, 225, 85, 62);
        ctx.strokeRect(375, 225, 85, 62);
        ctx.fillStyle = '#1e293b';
        ctx.fillText('condensador', 418, 218);

        // Torre de resfriamento hiperbólica à direita
        ctx.fillStyle = '#d6d3cd';
        ctx.beginPath();
        ctx.moveTo(645, 302);
        ctx.quadraticCurveTo(662, 215, 655, 145);
        ctx.lineTo(725, 145);
        ctx.quadraticCurveTo(718, 215, 735, 302);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.fillText('torre de resfriamento', 690, 132);

        // Barra Sankey do meio
        const barY = 365, barH = 26, x0 = 32;
        const w1 = 210, w2 = 210, w3 = 230;
        const xElec = x0 + w1 + w2;
        const elecH = barH * info.eta;

        ctx.fillStyle = '#334155';
        ctx.font = "14px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'left';
        ctx.fillText(info.energiaPrimaria, x0, barY - 8);
        ctx.fillText('E. térmica (vapor)', x0 + w1 + 8, barY - 8);
        ctx.fillText('E. elétrica útil', xElec + 8, barY - 8);

        ctx.fillStyle = info.corFonte;
        ctx.fillRect(x0, barY, w1, barH);
        ctx.strokeRect(x0, barY, w1, barH);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(x0 + w1, barY, w2, barH);
        ctx.strokeRect(x0 + w1, barY, w2, barH);

        ctx.fillStyle = '#c89653';
        ctx.beginPath();
        ctx.moveTo(xElec, barY);
        ctx.lineTo(xElec + w3, barY);
        ctx.lineTo(xElec + w3, barY - 5);
        ctx.lineTo(xElec + w3 + 22, barY + elecH / 2);
        ctx.lineTo(xElec + w3, barY + elecH + 5);
        ctx.lineTo(xElec + w3, barY + elecH);
        ctx.lineTo(xElec, barY + elecH);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 14px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${potTermicaMW.toFixed(0)} MW`, x0 + w1 / 2, barY + barH / 2);
        ctx.fillText(`${potTermicaMW.toFixed(0)} MW`, x0 + w1 + w2 / 2, barY + barH / 2);
        ctx.fillStyle = '#1e293b';
        ctx.fillText(`${potElecMW.toFixed(1)} MW (${(info.eta * 100).toFixed(0)}%)`, xElec + w3 / 2, barY + elecH / 2);

        // Seta vermelha de calor rejeitado no condensador
        ctx.strokeStyle = '#c83e37';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(xElec, barY + barH);
        ctx.bezierCurveTo(xElec + 18, barY + barH + 8, xElec + 26, barY + barH + 26, xElec + 26, barY + barH + 45);
        ctx.stroke();
        ctx.fillStyle = '#c83e37';
        ctx.textAlign = 'left';
        ctx.fillText(`calor dissipado no condensador: ${potCondensadorMW.toFixed(1)} MW (${((1 - info.eta) * 100).toFixed(0)}%)`, xElec + 36, barY + barH + 42);

        // Vista inferior esquerda: Rotor da Turbina a Vapor
        const tvX = 205, tvY = 595;
        ctx.fillStyle = '#1e293b';
        ctx.font = "14.5px Georgia, 'Times New Roman', serif";
        ctx.fillText('estágio de pás da turbina a vapor', 32, 488);
        ctx.fillStyle = '#fee2e2';
        ctx.strokeStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(tvX, tvY, 66, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.translate(tvX, tvY);
        ctx.rotate(tempo * 4.5);
        for (let b = 0; b < 16; b++) {
            const a = (b / 16) * Math.PI * 2;
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
            ctx.lineTo(Math.cos(a) * 58, Math.sin(a) * 58);
            ctx.stroke();
        }
        ctx.restore();

        drawGraphChiongLab(485, 530, 310, 135, histTermica, 90, potElecMW, 'potência elétrica gerada (MW)', `P(elétrica) = ${potElecMW.toFixed(1)} MW  |  η = ${(info.eta * 100).toFixed(0)}%`);
        ctx.restore();
    }

    // ========================================================================
    // ABA 3: USINA EÓLICA VS. PAINEL SOLAR FOTOVOLTAICO
    // ========================================================================
    function renderEolicaSolar(W) {
        const S = W / 880;
        ctx.save();
        ctx.scale(S, 1);

        const isEolica = (modoLimpo === 'eolica');
        const eta = isEolica ? 0.42 : 0.22;
        const potInMW = isEolica ? (intensidadeLimpa * 2.5) : (intensidadeLimpa * 5);
        const potUtilMW = potInMW * eta;
        const potPerdaMW = potInMW - potUtilMW;

        histLimpa.push(potUtilMW);
        if (histLimpa.length > maxHistory) histLimpa.shift();

        // Solo na base
        ctx.fillStyle = '#d8cab8';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(0, 302, 880, 24);
        drawSoilHatch([{ x: 0, y: 302 }, { x: 440, y: 302 }, { x: 880, y: 302 }]);

        if (isEolica) {
            // Corte técnico da Nacela do Aerogerador
            // Torre cônica
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath();
            ctx.moveTo(355, 155);
            ctx.lineTo(385, 155);
            ctx.lineTo(398, 302);
            ctx.lineTo(342, 302);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Nacela em corte mostrando Eixo, Multiplicador e Gerador
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(285, 102, 185, 58);
            ctx.strokeRect(285, 102, 185, 58);

            // Multiplicador e Gerador internos
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(325, 114, 42, 34);
            ctx.strokeRect(325, 114, 42, 34);
            ctx.fillStyle = '#c26d2d';
            ctx.fillRect(390, 114, 58, 34);
            ctx.strokeRect(390, 114, 58, 34);

            // Cubo e Pás girando na frente da nacela
            const hubX = 272, hubY = 131;
            const bladeLen = 92 * Math.abs(Math.sin(tempo * 3));
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(hubX - 6, hubY - bladeLen, 12, bladeLen * 2);
            ctx.strokeRect(hubX - 6, hubY - bladeLen, 12, bladeLen * 2);
            ctx.beginPath();
            ctx.arc(hubX, hubY, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Partículas de vento
            ctx.fillStyle = '#0284c7';
            windSolarParticles.forEach(wp => {
                wp.x = (wp.x + 0.004 * (intensidadeLimpa / 10)) % 1;
                const px = 30 + wp.x * 520;
                const py = 55 + wp.y * 210;
                ctx.beginPath();
                ctx.arc(px, py, 2.3, 0, Math.PI * 2);
                ctx.fill();
            });

            drawLeaderLabel(272, 105, 220, 72, 'pás do rotor (E. mecânica)', 'center');
            drawLeaderLabel(346, 114, 346, 72, 'multiplicador', 'center');
            drawLeaderLabel(420, 114, 450, 72, 'gerador elétrico', 'center');
        } else {
            // Corte técnico do Painel Solar Fotovoltaico + Inversor (SEM TURBINA!)
            // Placa inclinada
            ctx.save();
            ctx.translate(260, 210);
            ctx.rotate(-0.28);
            ctx.fillStyle = '#1d4ed8';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1.5;
            ctx.fillRect(-130, -14, 260, 14);
            ctx.strokeRect(-130, -14, 260, 14);
            ctx.fillStyle = '#93c5fd';
            ctx.fillRect(-130, 0, 260, 14);
            ctx.strokeRect(-130, 0, 260, 14);
            ctx.restore();

            // Fótons solares amarelos incidindo sobre o painel
            ctx.fillStyle = '#eab308';
            windSolarParticles.forEach(sp => {
                sp.y = (sp.y + 0.005) % 1;
                const px = 110 + sp.x * 260;
                const py = 35 + sp.y * 165;
                ctx.beginPath();
                ctx.arc(px, py, 3, 0, Math.PI * 2);
                ctx.fill();
            });

            // Inversor CC -> CA conectado à direita
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(485, 175, 95, 65);
            ctx.strokeRect(485, 175, 95, 65);
            ctx.fillStyle = '#1e293b';
            ctx.font = "bold 13px Georgia, 'Times New Roman', serif";
            ctx.textAlign = 'center';
            ctx.fillText('Inversor CC → CA', 532, 205);
            ctx.font = "12px Georgia, 'Times New Roman', serif";
            ctx.fillText('(sem turbina)', 532, 224);

            drawLeaderLabel(250, 175, 220, 115, 'célula fotovoltaica de silício', 'center', 'conversão direta: luz → elétrica');
        }

        // Barra Sankey do meio
        const barY = 365, barH = 26, x0 = 32, w1 = 220, w2 = 220, w3 = 220;
        const xElec = x0 + w1 + w2;
        const elecH = barH * eta;

        ctx.fillStyle = '#334155';
        ctx.font = "14px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'left';
        ctx.fillText(isEolica ? 'E. cinética dos ventos' : 'E. luminosa solar (fótons)', x0, barY - 8);
        ctx.fillText(isEolica ? 'rotação mecânica (turbina)' : 'efeito fotovoltaico (direto)', x0 + w1 + 8, barY - 8);
        ctx.fillText('E. elétrica gerada', xElec + 8, barY - 8);

        ctx.fillStyle = isEolica ? '#0ea5e9' : '#eab308';
        ctx.fillRect(x0, barY, w1, barH);
        ctx.strokeRect(x0, barY, w1, barH);
        ctx.fillStyle = isEolica ? '#38bdf8' : '#fde047';
        ctx.fillRect(x0 + w1, barY, w2, barH);
        ctx.strokeRect(x0 + w1, barY, w2, barH);

        ctx.fillStyle = '#c89653';
        ctx.beginPath();
        ctx.moveTo(xElec, barY);
        ctx.lineTo(xElec + w3, barY);
        ctx.lineTo(xElec + w3, barY - 5);
        ctx.lineTo(xElec + w3 + 22, barY + elecH / 2);
        ctx.lineTo(xElec + w3, barY + elecH + 5);
        ctx.lineTo(xElec + w3, barY + elecH);
        ctx.lineTo(xElec, barY + elecH);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.font = "bold 14px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${potInMW.toFixed(1)} MW`, x0 + w1 / 2, barY + barH / 2);
        ctx.fillText(`${potUtilMW.toFixed(1)} MW (${(eta * 100).toFixed(0)}%)`, xElec + w3 / 2, barY + elecH / 2);

        // Vista inferior esquerda: Rotor Eólico de 3 pás ou Junção P-N Fotovoltaica
        const tvX = 205, tvY = 595;
        ctx.fillStyle = '#1e293b';
        ctx.font = "14.5px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'left';
        ctx.fillText(isEolica ? 'rotor eólico visto de frente' : 'junção semicondutora de silício (efeito fotovoltaico)', 32, 488);

        if (isEolica) {
            ctx.save();
            ctx.translate(tvX, tvY);
            ctx.rotate(tempo * (intensidadeLimpa / 5));
            for (let p = 0; p < 3; p++) {
                ctx.save();
                ctx.rotate((p * Math.PI * 2) / 3);
                ctx.fillStyle = '#f8fafc';
                ctx.strokeStyle = '#1e293b';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(-8, -68);
                ctx.lineTo(4, -68);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }
            ctx.restore();
        } else {
            ctx.fillStyle = '#dbeafe';
            ctx.fillRect(tvX - 85, tvY - 45, 170, 45);
            ctx.strokeRect(tvX - 85, tvY - 45, 170, 45);
            ctx.fillStyle = '#bfdbfe';
            ctx.fillRect(tvX - 85, tvY, 170, 45);
            ctx.strokeRect(tvX - 85, tvY, 170, 45);
            ctx.fillStyle = '#1e293b';
            ctx.font = "13px Georgia, 'Times New Roman', serif";
            ctx.textAlign = 'center';
            ctx.fillText('Camada Silício Tipo-N (elétrons livres)', tvX, tvY - 18);
            ctx.fillText('Camada Silício Tipo-P (lacunas)', tvX, tvY + 26);
        }

        drawGraphChiongLab(485, 530, 310, 135, histLimpa, 45, potUtilMW, 'potência elétrica gerada (MW)', `P = ${potUtilMW.toFixed(1)} MW  |  η = ${(eta * 100).toFixed(0)}%`);
        ctx.restore();
    }

    // Gráfico Cartesiano Limpo Estilo Chiong Lab
    function drawGraphChiongLab(gx, gy, gw, gh, historyArr, maxVal, currentVal, title, bottomLabel) {
        ctx.save();
        ctx.fillStyle = '#1e293b';
        ctx.font = "14.5px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'left';
        ctx.fillText(title, gx - 10, 488);
        ctx.fillStyle = '#64748b';
        ctx.font = "13px Georgia, 'Times New Roman', serif";
        ctx.fillText('os últimos 12 s', gx - 10, 506);

        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(gx, gy - 10);
        ctx.lineTo(gx, gy + gh);
        ctx.lineTo(gx + gw + 12, gy + gh);
        ctx.stroke();

        ctx.strokeStyle = '#8c5a2b';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i < historyArr.length; i++) {
            const px = gx + (i / (maxHistory - 1)) * gw;
            const py = gy + gh - (Math.min(maxVal, historyArr[i]) / maxVal) * gh;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.stroke();

        const curPy = gy + gh - (Math.min(maxVal, currentVal) / maxVal) * gh;
        ctx.fillStyle = '#c89653';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(gx + gw, curPy, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#8c5a2b';
        ctx.font = "15px Georgia, 'Times New Roman', serif";
        ctx.fillText(bottomLabel, gx - 5, gy + gh + 32);
        ctx.restore();
    }

    function loop() {
        const rect = canvas.getBoundingClientRect();
        const W = rect.width;
        const H = rect.height;

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);

        tempo += 0.025;

        if (abaAtiva === 'hidreletrica') {
            renderHidreletrica(W);
        } else if (abaAtiva === 'termica') {
            renderUsinaVapor(W);
        } else {
            renderEolicaSolar(W);
        }

        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
}
