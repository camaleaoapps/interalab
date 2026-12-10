// js/simuladores/energia/mod2_geotermica.js
// Simulador Interativo da Usina Geotérmica (copiado do Módulo 1 para o card 7 do Módulo 2)

document.addEventListener('DOMContentLoaded', () => {
    initSimuladorMod2Geotermica();
});

function initSimuladorMod2Geotermica() {
    const canvas = document.getElementById('canvas-mod2-geotermo');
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

    const sliderPgeo = document.getElementById('slider-mod2-geotermo-pterm');
    const valPgeoDisplay = document.getElementById('val-mod2-geotermo-pterm');
    const lblPtermGeotermo = document.getElementById('lbl-mod2-geotermo-pterm');
    const lblEtaGeotermo = document.getElementById('lbl-mod2-geotermo-eta');
    const lblPelecGeotermo = document.getElementById('lbl-mod2-geotermo-pelec');
    const lblTempGeotermo = document.getElementById('lbl-mod2-geotermo-temp');
    const geoModeBtns = document.querySelectorAll('.mod2-geo-mode-btn');

    let tempo = 0;
    let potGeotermicaMW = parseFloat(sliderPgeo ? sliderPgeo.value : 100);
    let etaGeotermica = 0.15;
    let tempReservatorio = 240;
    let tipoGeotermo = 'flash';

    function updateGeotermoUI() {
        if (lblPtermGeotermo) lblPtermGeotermo.textContent = potGeotermicaMW.toFixed(0);
        if (lblEtaGeotermo) lblEtaGeotermo.textContent = (etaGeotermica * 100).toFixed(0);
        if (lblPelecGeotermo) lblPelecGeotermo.textContent = (potGeotermicaMW * etaGeotermica).toFixed(1);
        if (lblTempGeotermo) lblTempGeotermo.textContent = tempReservatorio.toFixed(0);
    }
    updateGeotermoUI();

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

    geoModeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            geoModeBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = '#f8fafc';
                b.style.color = '#475569';
                b.style.borderColor = '#cbd5e1';
            });
            btn.classList.add('active');
            btn.style.background = '#eff6ff';
            btn.style.color = '#1d4ed8';
            btn.style.borderColor = '#93c5fd';
            tipoGeotermo = btn.getAttribute('data-geo');
            if (tipoGeotermo === 'dry') {
                etaGeotermica = 0.20;
                tempReservatorio = 280;
            } else if (tipoGeotermo === 'binary') {
                etaGeotermica = 0.10;
                tempReservatorio = 160;
            } else {
                etaGeotermica = 0.15;
                tempReservatorio = 240;
            }
            updateGeotermoUI();
        });
    });

    if (sliderPgeo) {
        sliderPgeo.addEventListener('input', (e) => {
            potGeotermicaMW = parseFloat(e.target.value);
            if (valPgeoDisplay) valPgeoDisplay.textContent = potGeotermicaMW.toFixed(0);
            updateGeotermoUI();
        });
    }

    function renderUsinaGeotermica(W, H) {
        const Sx = W / 880;
        const Sy = H / 380;
        ctx.save();
        ctx.scale(Sx, Sy);
        const VW = 880;

        const potElecMW = potGeotermicaMW * etaGeotermica;
        const velRot = 3.5 + (potGeotermicaMW / 100) * 3.0;
        const flowRate = 0.35 + (potGeotermicaMW / 100) * 0.45;

        // --------------------------------------------------------------------
        // 0. TÍTULO DO SIMULADOR (FIEL À IMAGEM: ENERGIA GEOTÉRMICA)
        // --------------------------------------------------------------------
        ctx.fillStyle = '#0f172a';
        ctx.font = "bold 22px system-ui, -apple-system, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('ENERGIA GEOTÉRMICA', 440, 24);

        const yGround = 138;

        // --------------------------------------------------------------------
        // 1. CAMADAS GEOLÓGICAS DO SUBSOLO (y = 138 a 380)
        // --------------------------------------------------------------------

        // A. Camada 1: Solo e Rochas Superiores / Sedimentos (y = 138 a 230)
        ctx.fillStyle = '#3a291f';
        ctx.fillRect(0, yGround, VW, 230 - yGround);

        // Bandas geológicas sedimentares estratificadas
        const strata = [
            { y: 154, h: 10, col: '#453227' },
            { y: 170, h: 8, col: '#2e1f17' },
            { y: 188, h: 14, col: '#4a372c' },
            { y: 210, h: 12, col: '#2a1c15' }
        ];
        strata.forEach(st => {
            ctx.fillStyle = st.col;
            ctx.beginPath();
            ctx.moveTo(0, st.y);
            ctx.quadraticCurveTo(220, st.y - 2, 440, st.y + 1);
            ctx.quadraticCurveTo(660, st.y + 3, VW, st.y - 1);
            ctx.lineTo(VW, st.y + st.h);
            ctx.lineTo(0, st.y + st.h);
            ctx.closePath();
            ctx.fill();
        });

        // B. Camada 2: Aquífero Hidrotermal ("Água quente sob pressão", y = 230 a 298)
        // Água pressurizada em rochas porosas/fraturas profundas (sem bolhas artificiais de ar)
        const gradAquifero = ctx.createLinearGradient(0, 230, 0, 298);
        gradAquifero.addColorStop(0, '#0284c7');
        gradAquifero.addColorStop(0.5, '#0369a1');
        gradAquifero.addColorStop(1, '#075985');
        ctx.fillStyle = gradAquifero;
        ctx.fillRect(0, 230, VW, 68);

        // Matriz porosa sutil da rocha permeável saturada
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        for (let gx = 15; gx < VW; gx += 45) {
            for (let gy = 236; gy < 294; gy += 16) {
                ctx.beginPath();
                ctx.arc(gx + ((gy % 32 === 0) ? 12 : 0), gy, 1.2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Linhas de fluxo convectivo hidrotermal (do poço de injeção para o poço de produção)
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
        ctx.lineWidth = 1.3;
        for (let row = 0; row < 4; row++) {
            const py = 242 + row * 14;
            ctx.beginPath();
            ctx.moveTo(770, py);
            ctx.bezierCurveTo(580, py + Math.sin(tempo * 0.5 + row) * 4, 320, py - Math.cos(tempo * 0.5 + row) * 4, 120, py);
            ctx.stroke();
        }

        // Rótulo: Aquífero hidrotermal / Água quente
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Água quente sob pressão (~240°C)', 440, 268);

        // C. Camada 3: Rocha Quente (Hot Dry Rock, y = 298 a 342)
        const gradRocha = ctx.createLinearGradient(0, 298, 0, 342);
        gradRocha.addColorStop(0, '#601b12');
        gradRocha.addColorStop(0.5, '#782315');
        gradRocha.addColorStop(1, '#8d2919');
        ctx.fillStyle = gradRocha;
        ctx.fillRect(0, 298, VW, 44);

        // Fissuras térmicas na rocha quente
        ctx.strokeStyle = '#c2410c';
        ctx.lineWidth = 1.2;
        const cracks = [80, 190, 310, 520, 640, 780];
        cracks.forEach((cx, idx) => {
            ctx.beginPath();
            ctx.moveTo(cx, 342);
            ctx.lineTo(cx - 8, 325);
            ctx.lineTo(cx + (idx % 2 === 0 ? 10 : -6), 312);
            ctx.lineTo(cx + 2, 298);
            ctx.stroke();
        });

        // Rótulo: Rocha quente
        ctx.fillStyle = '#fdba74';
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Rocha quente', 440, 324);

        // D. Camada 4: Magma Viscoso (y = 342 a 380)
        // Aspecto de rocha fundida densa e viscosa (silicatos fundidos com crosta semi-sólida)
        const gradMagma = ctx.createLinearGradient(0, 342, 0, 380);
        gradMagma.addColorStop(0, '#581c0c');   // Crosta semi-sólida escura de transição
        gradMagma.addColorStop(0.2, '#831843'); // Massa densa viscosa
        gradMagma.addColorStop(0.5, '#991b1b'); // Magma rubro viscoso profundo
        gradMagma.addColorStop(0.8, '#c2410c'); // Incandescência viscosa
        gradMagma.addColorStop(1, '#ea580c');   // Calor geotérmico do manto
        ctx.fillStyle = gradMagma;

        // Limite superior do magma com ondulações lentas e viscosas (não líquidas)
        ctx.beginPath();
        ctx.moveTo(0, 380);
        ctx.lineTo(0, 344);
        for (let x = 0; x <= VW; x += 25) {
            const my = 344 + Math.sin(x * 0.012 + tempo * 0.18) * 1.8 + Math.cos(x * 0.024 + 1.1) * 1.0;
            ctx.lineTo(x, my);
        }
        ctx.lineTo(VW, 380);
        ctx.closePath();
        ctx.fill();

        // Placas de crosta em resfriamento flutuando lentamente sobre o magma viscoso
        const crustPlates = [
            { x1: 15, x2: 135 },
            { x1: 155, x2: 285 },
            { x1: 305, x2: 435 },
            { x1: 455, x2: 585 },
            { x1: 605, x2: 735 },
            { x1: 755, x2: 865 }
        ];
        ctx.fillStyle = '#451a03';
        crustPlates.forEach(cp => {
            const cy1 = 344 + Math.sin(cp.x1 * 0.012 + tempo * 0.18) * 1.8;
            const cy2 = 344 + Math.sin(cp.x2 * 0.012 + tempo * 0.18) * 1.8;
            ctx.beginPath();
            ctx.moveTo(cp.x1, cy1);
            ctx.lineTo(cp.x2, cy2);
            ctx.lineTo(cp.x2, cy2 + 4.5);
            ctx.lineTo(cp.x1, cy1 + 4.5);
            ctx.closePath();
            ctx.fill();
        });

        // Fissuras incandescentes entre as placas de magma viscoso
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.4;
        [145, 295, 445, 595, 745].forEach(fx => {
            const fy = 344 + Math.sin(fx * 0.012 + tempo * 0.18) * 1.8;
            ctx.beginPath();
            ctx.moveTo(fx - 4, fy + 1);
            ctx.lineTo(fx + 4, fy + 1);
            ctx.stroke();
        });

        // Rótulo: Magma
        ctx.fillStyle = '#fef3c7';
        ctx.font = "bold 16px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 4;
        ctx.fillText('Magma (Calor Geotérmico)', 440, 368);
        ctx.shadowBlur = 0;

        // Faixa de grama na superfície (y = 133 a 138)
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(0, 133, VW, 5);
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(0, 137, VW, 2);

        // --------------------------------------------------------------------
        // 2. TORRE DE ALTA TENSÃO E TRANSMISSÃO (À ESQUERDA)
        // --------------------------------------------------------------------
        const twX = 72;
        const twBaseY = 134;
        const twTopY = 48;

        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(twX - 22, twBaseY);
        ctx.lineTo(twX - 6, twTopY);
        ctx.moveTo(twX + 22, twBaseY);
        ctx.lineTo(twX + 6, twTopY);

        const twSteps = [twBaseY - 18, twBaseY - 38, twBaseY - 58, twBaseY - 74];
        twSteps.forEach((sy, i) => {
            const wHalf = 20 - i * 3.5;
            ctx.moveTo(twX - wHalf, sy);
            ctx.lineTo(twX + wHalf, sy);
            if (i > 0) {
                const prevY = twSteps[i - 1];
                const prevW = 20 - (i - 1) * 3.5;
                ctx.moveTo(twX - prevW, prevY);
                ctx.lineTo(twX + wHalf, sy);
                ctx.moveTo(twX + prevW, prevY);
                ctx.lineTo(twX - wHalf, sy);
            }
        });
        ctx.moveTo(twX - 32, twTopY + 18);
        ctx.lineTo(twX + 32, twTopY + 18);
        ctx.moveTo(twX - 26, twTopY + 36);
        ctx.lineTo(twX + 26, twTopY + 36);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        [-30, 30].forEach(ix => {
            ctx.fillRect(twX + ix - 1.5, twTopY + 18, 3, 10);
            ctx.beginPath();
            ctx.arc(twX + ix, twTopY + 28, 2.5, 0, Math.PI * 2);
            ctx.fill();
        });

        // Cabos elétricos partindo para a rede externa (duas fases para a esquerda)
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(twX - 30, twTopY + 28);
        ctx.bezierCurveTo(twX - 50, twTopY + 33, 20, twTopY + 24, 0, twTopY + 28);
        ctx.moveTo(twX - 26, twTopY + 44);
        ctx.bezierCurveTo(twX - 46, twTopY + 49, 20, twTopY + 40, 0, twTopY + 44);
        ctx.stroke();

        // --------------------------------------------------------------------
        // HELPER FUNCTIONS (Setas, Chevrons e Badges)
        // --------------------------------------------------------------------
        function drawPipeArrow(cx, cy, dir, col) {
            ctx.save();
            ctx.translate(cx, cy);
            if (dir === 'up') ctx.rotate(-Math.PI / 2);
            else if (dir === 'down') ctx.rotate(Math.PI / 2);
            else if (dir === 'left') ctx.rotate(Math.PI);

            ctx.fillStyle = col;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(4.5, 0);
            ctx.lineTo(-4.5, -4);
            ctx.lineTo(-2, 0);
            ctx.lineTo(-4.5, 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        function drawWhiteBadge(bx, by, bw, bh, text) {
            ctx.save();
            ctx.beginPath();
            safeRoundRect(ctx, bx - bw / 2, by - bh / 2, bw, bh, 6);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.strokeStyle = '#93c5fd';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.fillStyle = '#0369a1';
            ctx.font = "bold 13px system-ui, sans-serif";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, bx, by);
            ctx.restore();
        }

        // --------------------------------------------------------------------
        // 3. BASES E FUNDAÇÕES DE CONCRETO
        // --------------------------------------------------------------------
        const plinthTgX = 185;
        const plinthTgW = 235;
        ctx.fillStyle = '#334155';
        ctx.fillRect(plinthTgX, yGround - 5, plinthTgW, 5);

        const plinthTowX = 500;
        const plinthTowW = 150;
        ctx.fillStyle = '#334155';
        ctx.fillRect(plinthTowX, yGround - 5, plinthTowW, 5);

        // Coordenadas das tubulações
        const pipeWellL_X = 120; // Poço de produção
        const pipeWellR_X = 770; // Poço de injeção
        const pipeHorizY = 114;  // Altura do eixo horizontal dos tubos
        const pipeOuterW = 14;   // Largura externa do tubo metálico
        const pipeLumenW = 9;    // Largura interna do lúmen

        // Conexões com os equipamentos:
        const turbInletX = 195;  // Flange de entrada da turbina
        const genOutletX = 415;  // Flange de saída de vapor do conjunto gerador
        const towInletX  = 512;  // Flange de entrada nas torres de resfriamento
        const towOutletX = 638;  // Flange de saída de água fria das torres

        // --------------------------------------------------------------------
        // 4. TUBULAÇÃO TRECHO 1: POÇO DE PRODUÇÃO -> ENTRADA DA TURBINA
        // --------------------------------------------------------------------
        // Casca metálica externa
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = pipeOuterW;
        ctx.lineCap = 'butt';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pipeWellL_X, 265);
        ctx.lineTo(pipeWellL_X, pipeHorizY);
        ctx.lineTo(turbInletX, pipeHorizY);
        ctx.stroke();

        // Lúmen interno (Vapor quente avermelhado / âmbar)
        ctx.strokeStyle = '#fee2e2';
        ctx.lineWidth = pipeLumenW;
        ctx.beginPath();
        ctx.moveTo(pipeWellL_X, 265);
        ctx.lineTo(pipeWellL_X, pipeHorizY);
        ctx.lineTo(turbInletX, pipeHorizY);
        ctx.stroke();

        // Flange na entrada da turbina
        ctx.fillStyle = '#475569';
        ctx.fillRect(turbInletX - 5, pipeHorizY - 10, 5, 20);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(turbInletX - 5, pipeHorizY - 10, 5, 20);

        // Filtro / Tela perfurada na base do poço (y = 250 a 268)
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(pipeWellL_X - 9, 250, 18, 18);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(pipeWellL_X - 9, 250, 18, 18);
        for (let r = 0; r < 3; r++) {
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(pipeWellL_X - 7, 253 + r * 5, 14, 2);
        }

        // Setas animadas no Trecho 1 (Vapor vermelho subindo e entrando na turbina com velocidade suave)
        const numArrowsV = 5;
        for (let i = 0; i < numArrowsV; i++) {
            const frac = (i / numArrowsV + tempo * 0.15 * flowRate) % 1;
            const ay = 255 - frac * 125;
            drawPipeArrow(pipeWellL_X, ay, 'up', '#ef4444');
        }
        const numArrowsH1 = 2;
        for (let i = 0; i < numArrowsH1; i++) {
            const frac = (i / numArrowsH1 + tempo * 0.15 * flowRate) % 1;
            const ax = (pipeWellL_X + 12) + frac * (turbInletX - pipeWellL_X - 18);
            drawPipeArrow(ax, pipeHorizY, 'right', '#ef4444');
        }

        // Rótulo didático sobre o tubo de vapor de entrada
        ctx.fillStyle = '#dc2626';
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Vapor (~240°C)', (pipeWellL_X + turbInletX) / 2 - 4, pipeHorizY - 12);

        // --------------------------------------------------------------------
        // 5. CONJUNTO TURBINA A VAPOR E GERADOR ELÉTRICO
        // --------------------------------------------------------------------
        // Pés de suporte metálicos estruturais ancorados no solo
        ctx.fillStyle = '#1e293b';
        [turbInletX + 14, 288, 332, genOutletX - 12].forEach(fx => {
            ctx.fillRect(fx - 3, yGround - 8, 6, 8);
        });

        // A. TURBINA A VAPOR (Esquerda: corte cônico com palhetas de expansão)
        const turbBoxX = turbInletX;
        const turbBoxY = 90;
        const turbBoxW = 100;
        const turbBoxH = 46;

        // Carcaça externa da turbina
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        safeRoundRect(ctx, turbBoxX, turbBoxY, turbBoxW, turbBoxH, 6);
        ctx.fill();
        ctx.stroke();

        // Câmara interna de expansão de vapor (fundo escuro de alto contraste)
        const innerTx = turbBoxX + 6;
        const innerTy = turbBoxY + 6;
        const innerTw = turbBoxW - 12;
        const innerTh = turbBoxH - 12;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        safeRoundRect(ctx, innerTx, innerTy, innerTw, innerTh, 4);
        ctx.fill();

        // Câmara cônica de expansão (alargando da esquerda para a direita)
        ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
        ctx.beginPath();
        ctx.moveTo(innerTx + 4, pipeHorizY - 8);
        ctx.lineTo(innerTx + innerTw - 4, pipeHorizY - 15);
        ctx.lineTo(innerTx + innerTw - 4, pipeHorizY + 15);
        ctx.lineTo(innerTx + 4, pipeHorizY + 8);
        ctx.closePath();
        ctx.fill();

        // Palhetas curvas rotativas da turbina (estágios de expansão crescente)
        const bladesCount = 6;
        for (let b = 0; b < bladesCount; b++) {
            const bx = innerTx + 10 + b * 12.5;
            const bH = 12 + b * 3.8;
            const by = pipeHorizY - bH / 2;
            const bladeAngle = Math.sin(tempo * velRot + b * 0.9);

            ctx.fillStyle = (b % 2 === 0) ? '#cbd5e1' : '#94a3b8';
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(bx - 2, by);
            ctx.lineTo(bx + 3, by + bH / 2 + bladeAngle * 2.5);
            ctx.lineTo(bx - 2, by + bH);
            ctx.lineTo(bx - 4, by + bH / 2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        // Partículas dinâmicas de vapor expandindo pela turbina
        for (let p = 0; p < 4; p++) {
            const frac = (tempo * 0.9 * velRot + p * 0.25) % 1;
            const px = innerTx + 6 + frac * (innerTw - 12);
            const py = pipeHorizY + Math.sin(tempo * 6 + p * 2) * (5 + frac * 8);
            const pr = 1.2 + frac * 1.5;
            ctx.fillStyle = 'rgba(254, 202, 202, 0.85)';
            ctx.beginPath();
            ctx.arc(px, py, pr, 0, Math.PI * 2);
            ctx.fill();
        }

        // B. EIXO DE TRANSMISSÃO E ACOPLAMENTO MECÂNICO (Centro)
        const coupX = turbBoxX + turbBoxW;
        const coupW = 20;
        ctx.fillStyle = '#475569';
        ctx.fillRect(coupX, pipeHorizY - 3, coupW, 6);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        ctx.strokeRect(coupX, pipeHorizY - 3, coupW, 6);

        // Mancal de apoio no centro do acoplamento
        ctx.fillStyle = '#64748b';
        ctx.fillRect(coupX + 6, pipeHorizY - 1, 8, yGround - pipeHorizY - 4);
        ctx.fillStyle = '#334155';
        ctx.fillRect(coupX + 4, pipeHorizY - 4, 12, 5);

        // C. GERADOR ELÉTRICO (Direita)
        const genBoxX = coupX + coupW;
        const genBoxY = 90;
        const genBoxW = genOutletX - genBoxX;
        const genBoxH = 46;

        // Carcaça metálica cinza escuro do gerador
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        safeRoundRect(ctx, genBoxX, genBoxY, genBoxW, genBoxH, 6);
        ctx.fill();
        ctx.stroke();

        // Aletas de resfriamento do estator (ranhuras horizontais)
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.8;
        for (let r = 0; r < 5; r++) {
            const ry = genBoxY + 8 + r * 6.5;
            ctx.beginPath();
            ctx.moveTo(genBoxX + 6, ry);
            ctx.lineTo(genBoxX + genBoxW - 6, ry);
            ctx.stroke();
        }

        // Núcleo do rotor eletromagnético central (brilho eletromagnético animado)
        const coreX = genBoxX + 16;
        const coreY = pipeHorizY - 8;
        const coreW = genBoxW - 32;
        const coreH = 16;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(coreX, coreY, coreW, coreH);

        const gradRotor = ctx.createLinearGradient(coreX, 0, coreX + coreW, 0);
        gradRotor.addColorStop(0, '#f59e0b');
        gradRotor.addColorStop(0.5, '#fef08a');
        gradRotor.addColorStop(1, '#f59e0b');
        ctx.fillStyle = gradRotor;
        ctx.beginPath();
        ctx.ellipse(coreX + coreW / 2, pipeHorizY, coreW / 2 - 2, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Buchas isoladoras verticais de cerâmica no topo do gerador
        const genBushX1 = genBoxX + 22;
        const genBushX2 = genBoxX + genBoxW - 22;
        const bushTopY = genBoxY - 20;

        [genBushX1, genBushX2].forEach(bx => {
            ctx.fillStyle = '#64748b';
            ctx.fillRect(bx - 4, genBoxY - 3, 8, 4);
            for (let d = 0; d < 4; d++) {
                const dy = genBoxY - 6 - d * 3.5;
                ctx.fillStyle = (d % 2 === 0) ? '#cbd5e1' : '#94a3b8';
                ctx.fillRect(bx - 5.5, dy, 11, 2.5);
            }
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(bx - 1.5, bushTopY, 3, 5);
            ctx.beginPath();
            ctx.arc(bx, bushTopY, 3, 0, Math.PI * 2);
            ctx.fill();
        });

        // Cabos elétricos partindo das buchas do gerador para a torre de transmissão (dois fios distintos e paralelos)
        const towConX1 = twX + 30; // Isolador superior da torre (x = 102)
        const towConY1 = twTopY + 28; // y = 76
        const towConX2 = twX + 26; // Isolador inferior da torre (x = 98)
        const towConY2 = twTopY + 44; // y = 92

        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        // Fio 1: Sai da bucha direita (genBushX2) até o isolador superior da torre com caimento suave
        ctx.moveTo(genBushX2, bushTopY);
        ctx.quadraticCurveTo((genBushX2 + towConX1) / 2, bushTopY + 6, towConX1, towConY1);
        // Fio 2: Sai da bucha esquerda (genBushX1) até o isolador inferior da torre com caimento suave
        ctx.moveTo(genBushX1, bushTopY);
        ctx.quadraticCurveTo((genBushX1 + towConX2) / 2, bushTopY + 14, towConX2, towConY2);
        ctx.stroke();

        // Rótulo limpo sem setas/chevrons de sentido de energia
        ctx.fillStyle = '#0284c7';
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Linhas de transmissão', 210, 48);

        // Flange na saída do conjunto (para o condensador)
        ctx.fillStyle = '#475569';
        ctx.fillRect(genOutletX, pipeHorizY - 10, 5, 20);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(genOutletX, pipeHorizY - 10, 5, 20);

        // Badge branco nítido: "Turbina e gerador"
        drawWhiteBadge((turbBoxX + genOutletX) / 2, 162, 136, 26, 'Turbina e gerador');

        // --------------------------------------------------------------------
        // 6. TUBULAÇÃO TRECHO 2: SAÍDA DO CONJUNTO -> TORRES DE RESFRIAMENTO
        // --------------------------------------------------------------------
        // Tubo externo de exaustão de vapor
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = pipeOuterW;
        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.moveTo(genOutletX + 5, pipeHorizY);
        ctx.lineTo(towInletX, pipeHorizY);
        ctx.stroke();

        // Lúmen interno (Vapor em resfriamento: tom púrpura/lavanda)
        ctx.strokeStyle = '#fae8ff';
        ctx.lineWidth = pipeLumenW;
        ctx.beginPath();
        ctx.moveTo(genOutletX + 5, pipeHorizY);
        ctx.lineTo(towInletX, pipeHorizY);
        ctx.stroke();

        // Flange de entrada nas torres
        ctx.fillStyle = '#475569';
        ctx.fillRect(towInletX - 5, pipeHorizY - 10, 5, 20);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(towInletX - 5, pipeHorizY - 10, 5, 20);

        // Setas animadas no Trecho 2 (Vapor de exaustão em tom púrpura/violeta com velocidade suave)
        const numArrowsH2 = 2;
        for (let i = 0; i < numArrowsH2; i++) {
            const frac = (i / numArrowsH2 + tempo * 0.15 * flowRate) % 1;
            const ax = (genOutletX + 10) + frac * (towInletX - genOutletX - 20);
            drawPipeArrow(ax, pipeHorizY, 'right', '#c026d3');
        }

        // Rótulo didático sobre o tubo de exaustão
        ctx.fillStyle = '#9333ea';
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Vapor p/ resfriar', (genOutletX + towInletX) / 2, pipeHorizY - 11);

        // --------------------------------------------------------------------
        // 7. TORRES DE RESFRIAMENTO (CONDENSADORAS)
        // --------------------------------------------------------------------
        const tow1X = 540;
        const tow2X = 610;

        // Tubo de passagem pelo interior do conjunto das torres
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = pipeOuterW;
        ctx.beginPath();
        ctx.moveTo(towInletX, pipeHorizY);
        ctx.lineTo(towOutletX, pipeHorizY);
        ctx.stroke();

        // Lúmen com gradiente de condensação (Púrpura -> Azul ciano)
        const gradCond = ctx.createLinearGradient(towInletX, 0, towOutletX, 0);
        gradCond.addColorStop(0, '#fae8ff');
        gradCond.addColorStop(0.5, '#c084fc');
        gradCond.addColorStop(1, '#e0f2fe');
        ctx.strokeStyle = gradCond;
        ctx.lineWidth = pipeLumenW;
        ctx.beginPath();
        ctx.moveTo(towInletX, pipeHorizY);
        ctx.lineTo(towOutletX, pipeHorizY);
        ctx.stroke();

        // Setas de transição nas torres (de púrpura para azul)
        drawPipeArrow(560, pipeHorizY, 'right', '#a855f7');
        drawPipeArrow(590, pipeHorizY, 'right', '#38bdf8');

        // Desenho das 2 torres de resfriamento
        [tow1X, tow2X].forEach(cx => {
            const bW = 52;
            const bY = 96;
            const tH = 40;

            // Base cilíndrica/trapezoidal da torre
            ctx.fillStyle = '#94a3b8';
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1.5;
            safeRoundRect(ctx, cx - bW / 2, bY, bW, tH, 4);
            ctx.fill();
            ctx.stroke();

            // Chaminé superior
            const cW = 26;
            const cTop = 70;
            ctx.fillStyle = '#64748b';
            ctx.fillRect(cx - cW / 2, cTop, cW, bY - cTop);
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1;
            ctx.strokeRect(cx - cW / 2, cTop, cW, bY - cTop);

            // Borda do topo da chaminé
            ctx.fillStyle = '#334155';
            ctx.fillRect(cx - cW / 2 - 2, cTop, cW + 4, 3);
        });

        // Plumas de vapor de água ascendentes
        function drawVaporCloud(cx, cy, tOffset) {
            ctx.save();
            const puffTime = tempo * 1.5 + tOffset;
            const waveY = Math.sin(puffTime) * 3;
            ctx.fillStyle = '#7dd3fc';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1;

            const puffs = [
                { dx: -13, dy: waveY + 2, r: 12 },
                { dx: 0, dy: waveY - 6, r: 15 },
                { dx: 13, dy: waveY + 3, r: 11 }
            ];
            puffs.forEach(p => {
                ctx.beginPath();
                ctx.arc(cx + p.dx, cy + p.dy, p.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            });
            ctx.restore();
        }

        drawVaporCloud(tow1X, 56, 0);
        drawVaporCloud(tow2X, 54, 1.4);

        // Rótulo: "Vapor" centralizado acima das torres
        ctx.fillStyle = '#0284c7';
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Vapor', (tow1X + tow2X) / 2, 42);

        // Badge inferior: "Torres de resfriamento"
        drawWhiteBadge((tow1X + tow2X) / 2, 162, 156, 26, 'Torres de resfriamento');

        // --------------------------------------------------------------------
        // 8. TUBULAÇÃO TRECHO 3: SAÍDA DAS TORRES -> POÇO DE INJEÇÃO
        // --------------------------------------------------------------------
        // Flange na saída das torres
        ctx.fillStyle = '#475569';
        ctx.fillRect(towOutletX, pipeHorizY - 10, 5, 20);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(towOutletX, pipeHorizY - 10, 5, 20);

        // Casca metálica externa do tubo de retorno e poço de injeção
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = pipeOuterW;
        ctx.lineCap = 'butt';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(towOutletX + 5, pipeHorizY);
        ctx.lineTo(pipeWellR_X, pipeHorizY);
        ctx.lineTo(pipeWellR_X, 285);
        ctx.stroke();

        // Lúmen interno (Água líquida fria / azul celeste límpido)
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = pipeLumenW;
        ctx.beginPath();
        ctx.moveTo(towOutletX + 5, pipeHorizY);
        ctx.lineTo(pipeWellR_X, pipeHorizY);
        ctx.lineTo(pipeWellR_X, 285);
        ctx.stroke();

        // Difusor perfurado de injeção no aquífero (y = 270 a 288)
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(pipeWellR_X - 9, 270, 18, 18);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(pipeWellR_X - 9, 270, 18, 18);
        for (let r = 0; r < 3; r++) {
            ctx.fillStyle = '#0284c7';
            ctx.fillRect(pipeWellR_X - 7, 273 + r * 5, 14, 2);
        }

        // Setas animadas no Trecho 3 (Água resfriada azul avançando e descendo com velocidade suave)
        const numArrowsH3 = 2;
        for (let i = 0; i < numArrowsH3; i++) {
            const frac = (i / numArrowsH3 + tempo * 0.15 * flowRate) % 1;
            const ax = (towOutletX + 12) + frac * (pipeWellR_X - towOutletX - 22);
            drawPipeArrow(ax, pipeHorizY, 'right', '#0284c7');
        }
        for (let i = 0; i < numArrowsV; i++) {
            const frac = (i / numArrowsV + tempo * 0.15 * flowRate) % 1;
            const ay = (pipeHorizY + 12) + frac * (285 - pipeHorizY - 22);
            drawPipeArrow(pipeWellR_X, ay, 'down', '#0284c7');
        }

        // Rótulo didático sobre o tubo de água fria
        ctx.fillStyle = '#0284c7';
        ctx.font = "bold 11.5px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Água resfriada (~50°C)', (towOutletX + pipeWellR_X) / 2, pipeHorizY - 11);

        // --------------------------------------------------------------------
        // 9. RÓTULOS SUBSOLO DOS POÇOS
        // --------------------------------------------------------------------
        // Rótulo vertical esquerdo: "Vapor"
        ctx.save();
        ctx.translate(pipeWellL_X - 18, 205);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Vapor', 0, 0);
        ctx.restore();

        // Rótulo direito: "Poço de injeção"
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 13.5px system-ui, sans-serif";
        ctx.textAlign = 'right';
        ctx.fillText('Poço', pipeWellR_X - 14, 195);
        ctx.fillText('de', pipeWellR_X - 14, 210);
        ctx.fillText('injeção', pipeWellR_X - 14, 225);

        // Rótulo vertical direito: "Água de retorno"
        ctx.save();
        ctx.translate(pipeWellR_X + 22, 205);
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 14px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Água de retorno', 0, 0);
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
            renderUsinaGeotermica(W, H);
        }
        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
}
