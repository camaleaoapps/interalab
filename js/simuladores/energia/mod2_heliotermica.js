// js/simuladores/energia/mod2_heliotermica.js
// Simulador Interativo da Usina Heliotérmica (copiado do Módulo 1 para o card 4 do Módulo 2)

document.addEventListener('DOMContentLoaded', () => {
    initSimuladorMod2Heliotermica();
});

function initSimuladorMod2Heliotermica() {
    const canvas = document.getElementById('canvas-mod2-helio');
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

    const sliderHelioDni = document.getElementById('slider-mod2-helio-dni');
    const valHelioDniDisplay = document.getElementById('val-mod2-helio-dni');
    const lblHelioDni = document.getElementById('lbl-mod2-helio-dni');
    const lblHelioTsais = document.getElementById('lbl-mod2-helio-tsais');
    const lblHelioPelec = document.getElementById('lbl-mod2-helio-pelec');
    const lblHelioStorage = document.getElementById('lbl-mod2-helio-storage');
    const helioModeBtns = document.querySelectorAll('.mod2-helio-mode-btn');

    let tempo = 0;
    let helioDni = parseFloat(sliderHelioDni ? sliderHelioDni.value : 950);
    let helioTurbineAngle = 0;
    const helioMaxStorageHours = 10;
    let helioStorageLevel = 0.85;

    function calcHelioPhysics(dni) {
        let tSaisQuentes = 290;
        let pElecMW = 0;
        let storageHours = helioStorageLevel * helioMaxStorageHours;

        if (dni > 50) {
            tSaisQuentes = 290 + (565 - 290) * Math.min(1.0, dni / 750);
            pElecMW = 50.0 * Math.min(1.0, dni / 800);
        } else {
            if (storageHours > 0.5) {
                tSaisQuentes = 550;
                pElecMW = 45.0;
            } else {
                tSaisQuentes = 290;
                pElecMW = 0;
            }
        }
        return { tSaisQuentes, pElecMW, storageHours };
    }

    function updateHelioUI() {
        const phys = calcHelioPhysics(helioDni);
        if (lblHelioDni) lblHelioDni.textContent = helioDni.toFixed(0);
        if (lblHelioTsais) lblHelioTsais.textContent = phys.tSaisQuentes.toFixed(0);
        if (lblHelioPelec) lblHelioPelec.textContent = phys.pElecMW.toFixed(1);
        if (lblHelioStorage) {
            const pct = Math.round(helioStorageLevel * 100);
            lblHelioStorage.textContent = `${phys.storageHours.toFixed(1)} h (${pct}%)`;
        }
    }
    updateHelioUI();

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

    helioModeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            helioModeBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = '#f8fafc';
                b.style.color = '#475569';
                b.style.borderColor = '#cbd5e1';
            });
            btn.classList.add('active');
            btn.style.background = '#eff6ff';
            btn.style.color = '#1d4ed8';
            btn.style.borderColor = '#93c5fd';
            const dniVal = parseFloat(btn.getAttribute('data-dni'));
            helioDni = dniVal;
            if (sliderHelioDni) sliderHelioDni.value = dniVal;
            if (valHelioDniDisplay) valHelioDniDisplay.textContent = dniVal.toFixed(0);
            updateHelioUI();
        });
    });

    if (sliderHelioDni) {
        sliderHelioDni.addEventListener('input', (e) => {
            helioDni = parseFloat(e.target.value);
            if (valHelioDniDisplay) valHelioDniDisplay.textContent = helioDni.toFixed(0);
            updateHelioUI();
        });
    }

    function renderUsinaHeliotermica(W, H) {
        const Sx = W / 880;
        const Sy = H / 380;
        ctx.save();
        ctx.scale(Sx, Sy);
        const VW = 880;

        const phys = calcHelioPhysics(helioDni);
        const isDay = (helioDni > 50);
        const pElec = phys.pElecMW;
        const tSais = phys.tSaisQuentes;
        const rotSpeed = (pElec < 1.0) ? 0.003 : (0.02 + (pElec / 50.0) * 0.075);
        helioTurbineAngle += rotSpeed;

        const yGround = 340;

        // Função auxiliar: Crachás / Badges numéricos circulares (1 a 8)
        function drawNumBadge(num, cx, cy) {
            ctx.save();
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 11px system-ui, sans-serif";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(num.toString(), cx, cy);
            ctx.restore();
        }

        // Função auxiliar: Chevrons animados ao longo dos feixes de luz
        function drawBeamChevron(x0, y0, x1, y1, prog, col, sz) {
            const cx = x0 + prog * (x1 - x0);
            const cy = y0 + prog * (y1 - y0);
            const ang = Math.atan2(y1 - y0, x1 - x0);
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(ang);
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.moveTo(sz, 0);
            ctx.lineTo(-sz * 0.7, -sz * 0.6);
            ctx.lineTo(-sz * 0.3, 0);
            ctx.lineTo(-sz * 0.7, sz * 0.6);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        // Função auxiliar: Brilho cintilante/especular no espelho refletor
        function drawMirrorGlint(mx, my, intensity) {
            ctx.save();
            ctx.translate(mx, my);
            const rad = 11 * intensity;
            const flare = ctx.createRadialGradient(0, 0, 1, 0, 0, rad);
            flare.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
            flare.addColorStop(0.35, 'rgba(254, 240, 138, 0.8)');
            flare.addColorStop(1, 'rgba(245, 158, 11, 0)');
            ctx.fillStyle = flare;
            ctx.beginPath();
            ctx.arc(0, 0, rad, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            const arm = 6.5 * intensity;
            ctx.moveTo(-arm, 0); ctx.lineTo(arm, 0);
            ctx.moveTo(0, -arm); ctx.lineTo(0, arm);
            ctx.stroke();
            ctx.restore();
        }

        // --------------------------------------------------------------------
        // 0. CÉU E HORIZONTE DO DESERTO
        // --------------------------------------------------------------------
        if (isDay) {
            const gradSky = ctx.createLinearGradient(0, 0, 0, yGround);
            gradSky.addColorStop(0, '#fef9c3'); // Brilho dourado/solar no zênite
            gradSky.addColorStop(0.25, '#eff6ff');
            gradSky.addColorStop(0.8, '#f8fafc');
            gradSky.addColorStop(1, '#e2e8f0');
            ctx.fillStyle = gradSky;
            ctx.fillRect(0, 0, VW, yGround);
        } else {
            // Modo noturno: céu escuro de lua com estrelas
            const gradNight = ctx.createLinearGradient(0, 0, 0, yGround);
            gradNight.addColorStop(0, '#020617');
            gradNight.addColorStop(0.6, '#0f172a');
            gradNight.addColorStop(1, '#1e293b');
            ctx.fillStyle = gradNight;
            ctx.fillRect(0, 0, VW, yGround);

            // Estrelas cintilantes
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            const stars = [
                {x: 60, y: 35}, {x: 130, y: 70}, {x: 210, y: 40}, {x: 290, y: 85},
                {x: 380, y: 30}, {x: 430, y: 65}, {x: 610, y: 45}, {x: 680, y: 25}
            ];
            stars.forEach(st => {
                ctx.beginPath();
                ctx.arc(st.x, st.y, 1.2, 0, Math.PI * 2);
                ctx.fill();
            });

            // Lua crescente
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(100, 50, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#020617';
            ctx.beginPath();
            ctx.arc(106, 48, 13, 0, Math.PI * 2);
            ctx.fill();
        }

        // Solo / Planície árida de instalação solar
        ctx.fillStyle = isDay ? '#f8fafc' : '#1e293b';
        ctx.fillRect(0, yGround, VW, 40);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, yGround);
        ctx.lineTo(VW, yGround);
        ctx.stroke();

        // Camada geológica subterrânea (faixa fina na base para manter rótulos legíveis)
        ctx.fillStyle = '#475569';
        ctx.fillRect(0, yGround + 34, VW, 6);

        // --------------------------------------------------------------------
        // 1. LUZ SOLAR INCIDENTE (FEIXES SOLARES DO CÉU ATÉ OS HELIOSTATOS)
        // --------------------------------------------------------------------
        // Coordenadas exatas de 2 espelhos-alvo no campo de 4 colunas (c=0..3)
        // r=3, c=1 -> (102.5, 320) | r=1, c=3 -> (211.9, 270)
        const targetM1 = { x: 103, y: 320 };
        const targetM2 = { x: 212, y: 270 };

        if (isDay) {
            const sunAlpha = Math.min(0.42, 0.16 + (helioDni / 1000) * 0.26);

            // Feixe incidente 1: do céu diretamente para o helióstato 1 (r=3, c=1)
            const incGrad1 = ctx.createLinearGradient(52, 0, targetM1.x, targetM1.y);
            incGrad1.addColorStop(0, `rgba(254, 240, 138, ${sunAlpha * 1.05})`);
            incGrad1.addColorStop(0.5, `rgba(251, 191, 36, ${sunAlpha})`);
            incGrad1.addColorStop(1, `rgba(254, 240, 138, ${sunAlpha * 1.2})`);
            ctx.fillStyle = incGrad1;

            ctx.beginPath();
            ctx.moveTo(38, 0);
            ctx.lineTo(66, 0);
            ctx.lineTo(targetM1.x + 10, targetM1.y);
            ctx.lineTo(targetM1.x - 10, targetM1.y);
            ctx.closePath();
            ctx.fill();

            // Feixe incidente 2: do céu diretamente para o helióstato 2 (r=1, c=3)
            const incGrad2 = ctx.createLinearGradient(169, 0, targetM2.x, targetM2.y);
            incGrad2.addColorStop(0, `rgba(254, 240, 138, ${sunAlpha * 1.05})`);
            incGrad2.addColorStop(0.5, `rgba(251, 191, 36, ${sunAlpha})`);
            incGrad2.addColorStop(1, `rgba(254, 240, 138, ${sunAlpha * 1.2})`);
            ctx.fillStyle = incGrad2;

            ctx.beginPath();
            ctx.moveTo(155, 0);
            ctx.lineTo(183, 0);
            ctx.lineTo(targetM2.x + 8, targetM2.y);
            ctx.lineTo(targetM2.x - 8, targetM2.y);
            ctx.closePath();
            ctx.fill();

            // Chevrons animados indicando o fluxo descendente da luz solar (▼)
            for (let i = 0; i < 3; i++) {
                const prog = (i / 3 + tempo * 0.35) % 1;
                drawBeamChevron(52, 0, targetM1.x, targetM1.y, prog, 'rgba(255, 255, 255, 0.75)', 5.5);
                drawBeamChevron(169, 0, targetM2.x, targetM2.y, prog, 'rgba(255, 255, 255, 0.75)', 5.5);
            }

            // Rótulo elegante "Luz solar"
            ctx.fillStyle = '#d97706';
            ctx.font = "bold 15px Georgia, serif";
            ctx.textAlign = 'center';
            ctx.fillText('Luz solar', 122, 75);
        }

        // --------------------------------------------------------------------
        // 2. CAMPO DE HELIÓSTATOS (ESPELHOS EM PERSPECTIVA ISOMÉTRICA)
        // --------------------------------------------------------------------
        const rows = 4;
        const totalColsRef = 7; // Grade original de 7 fileiras
        const visibleCols = 4;  // Removidas as 3 fileiras mais próximas dos tanques 1 e 2
        const hStartX = 32;
        const hEndX = 390;
        const hTopY = 248;
        const hBottomY = 326;

        // Desenho dos pedestais e espelhos refletores
        for (let r = 0; r < rows; r++) {
            const rowFrac = r / (rows - 1);
            const ry = hTopY + rowFrac * (hBottomY - hTopY);
            const rScale = 0.65 + rowFrac * 0.45;
            const mw = 16 * rScale;
            const mh = 11 * rScale;

            for (let c = 0; c < visibleCols; c++) {
                const colFrac = c / (totalColsRef - 1);
                const hx = (hStartX + rowFrac * 15) + colFrac * ((hEndX - hStartX) - rowFrac * 25);
                const tilt = 0.35 + (c * 0.02);

                // Pedestal metálico no solo
                ctx.fillStyle = '#64748b';
                ctx.fillRect(hx - 1, ry, 2, 7 * rScale);

                // Face do espelho refletor (azul/cinza espelhado)
                ctx.save();
                ctx.translate(hx, ry - mh / 2);
                ctx.rotate(-tilt);

                // Borda metálica da moldura
                ctx.fillStyle = '#cbd5e1';
                ctx.strokeStyle = '#334155';
                ctx.lineWidth = 0.8;
                ctx.fillRect(-mw / 2, -mh / 2, mw, mh);
                ctx.strokeRect(-mw / 2, -mh / 2, mw, mh);

                // Superfície de vidro refletivo com brilho de luz
                ctx.fillStyle = isDay ? '#e0f2fe' : '#334155';
                ctx.fillRect(-mw / 2 + 1, -mh / 2 + 1, mw - 2, mh - 2);

                if (isDay) {
                    ctx.fillStyle = 'rgba(254, 240, 138, 0.65)';
                    ctx.beginPath();
                    ctx.moveTo(-mw / 2 + 2, mh / 2 - 2);
                    ctx.lineTo(mw / 2 - 2, -mh / 2 + 2);
                    ctx.lineTo(mw / 2 - 2, mh / 2 - 2);
                    ctx.closePath();
                    ctx.fill();
                }

                ctx.restore();
            }
        }

        // Rótulo e linha de chamada do campo de helióstatos
        ctx.strokeStyle = isDay ? '#475569' : '#94a3b8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(158, 331);
        ctx.lineTo(148, 342);
        ctx.stroke();

        ctx.fillStyle = isDay ? '#0f172a' : '#e2e8f0';
        ctx.font = "11px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.fillText('A luz solar é refletida nos heliostatos', 40, 353);
        ctx.fillText('e direcionada ao receptor', 40, 366);

        // --------------------------------------------------------------------
        // 3. FEIXES CONVERGENTES REFLETIDOS PARA O RECEPTOR NO TOPO DA TORRE
        // --------------------------------------------------------------------
        const towerX = 495;
        const receiverTopY = 40;
        const receiverH = 45;
        const receiverMidY = receiverTopY + receiverH / 2;
        const recTargetX = towerX - 11; // Face esquerda receptora

        if (isDay) {
            const beamAlpha = Math.min(0.65, 0.26 + (helioDni / 1000) * 0.36);

            // Feixe Refletido 1: do helióstato 1 até o receptor
            const refGrad1 = ctx.createLinearGradient(targetM1.x, targetM1.y, recTargetX, receiverMidY);
            refGrad1.addColorStop(0, `rgba(254, 240, 138, ${beamAlpha * 0.85})`);
            refGrad1.addColorStop(0.6, `rgba(253, 224, 71, ${beamAlpha})`);
            refGrad1.addColorStop(1, `rgba(255, 255, 255, ${Math.min(0.9, beamAlpha * 1.25)})`);
            ctx.fillStyle = refGrad1;

            ctx.beginPath();
            ctx.moveTo(targetM1.x - 10, targetM1.y);
            ctx.lineTo(targetM1.x + 10, targetM1.y);
            ctx.lineTo(recTargetX, receiverMidY + 12);
            ctx.lineTo(recTargetX, receiverMidY - 12);
            ctx.closePath();
            ctx.fill();

            // Feixe Refletido 2: do helióstato 2 até o receptor
            const refGrad2 = ctx.createLinearGradient(targetM2.x, targetM2.y, recTargetX, receiverMidY);
            refGrad2.addColorStop(0, `rgba(254, 240, 138, ${beamAlpha * 0.85})`);
            refGrad2.addColorStop(0.6, `rgba(253, 224, 71, ${beamAlpha})`);
            refGrad2.addColorStop(1, `rgba(255, 255, 255, ${Math.min(0.9, beamAlpha * 1.25)})`);
            ctx.fillStyle = refGrad2;

            ctx.beginPath();
            ctx.moveTo(targetM2.x - 8, targetM2.y);
            ctx.lineTo(targetM2.x + 8, targetM2.y);
            ctx.lineTo(recTargetX, receiverMidY + 8);
            ctx.lineTo(recTargetX, receiverMidY - 8);
            ctx.closePath();
            ctx.fill();

            // Chevrons animados indicando o feixe convergindo no receptor (▲)
            for (let i = 0; i < 3; i++) {
                const prog = (i / 3 + tempo * 0.45) % 1;
                drawBeamChevron(targetM1.x, targetM1.y, recTargetX, receiverMidY, prog, 'rgba(255, 255, 255, 0.85)', 5.5);
                drawBeamChevron(targetM2.x, targetM2.y, recTargetX, receiverMidY, prog, 'rgba(255, 255, 255, 0.85)', 5.5);
            }

            // Detalhes de reflexão especular (brilho cintilante) nos dois espelhos atingidos
            const glintIntensity = 0.5 + (helioDni / 1000) * 0.5;
            drawMirrorGlint(targetM1.x, targetM1.y, glintIntensity);
            drawMirrorGlint(targetM2.x, targetM2.y, glintIntensity);
        }

        // --------------------------------------------------------------------
        // 4. TORRE CENTRAL E EDIFÍCIO ANEXO DA BASE
        // --------------------------------------------------------------------
        // Edifício cilíndrico anexo na base da torre
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        safeRoundRect(ctx, towerX - 10, 232, 58, yGround - 232, 8);
        ctx.fill();
        ctx.stroke();

        // Linhas de perspectiva cilíndrica da base
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.ellipse(towerX + 19, 232, 29, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Corpo cilíndrico principal da torre de concreto
        const towerTopW = 18;
        const towerBaseW = 28;
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(towerX - towerBaseW / 2, yGround);
        ctx.lineTo(towerX - towerTopW / 2, receiverTopY + receiverH);
        ctx.lineTo(towerX + towerTopW / 2, receiverTopY + receiverH);
        ctx.lineTo(towerX + towerBaseW / 2, yGround);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Sombreamento cilíndrico na face direita da torre
        ctx.fillStyle = 'rgba(71, 85, 105, 0.25)';
        ctx.beginPath();
        ctx.moveTo(towerX, yGround);
        ctx.lineTo(towerX, receiverTopY + receiverH);
        ctx.lineTo(towerX + towerTopW / 2, receiverTopY + receiverH);
        ctx.lineTo(towerX + towerBaseW / 2, yGround);
        ctx.closePath();
        ctx.fill();

        // --------------------------------------------------------------------
        // 5. RECEPTOR SOLAR NO TOPO DA TORRE (POINT 3)
        // --------------------------------------------------------------------
        const recW = 22;
        const recH = receiverH;
        const recX = towerX - recW / 2;
        const recY = receiverTopY;

        // Cilindro do receptor
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        safeRoundRect(ctx, recX, recY, recW, recH, 3);
        ctx.fill();
        ctx.stroke();

        // Serpentina interna de tubos de sais no receptor
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let s = 0; s < 4; s++) {
            const sy = recY + 8 + s * 8;
            if (s % 2 === 0) {
                ctx.moveTo(recX + 4, sy);
                ctx.lineTo(recX + recW - 4, sy);
            } else {
                ctx.moveTo(recX + recW - 4, sy);
                ctx.lineTo(recX + 4, sy);
            }
        }
        ctx.stroke();

        // Brilho térmico incandescente do receptor quando concentrando sol
        if (isDay) {
            const glowR = 18 + (helioDni / 1000) * 16 + Math.sin(tempo * 6) * 3;
            const glowGrad = ctx.createRadialGradient(recX + 4, receiverMidY, 2, recX + 4, receiverMidY, glowR);
            glowGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
            glowGrad.addColorStop(0.35, 'rgba(254, 240, 138, 0.8)');
            glowGrad.addColorStop(0.7, 'rgba(245, 158, 11, 0.45)');
            glowGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
            ctx.fillStyle = glowGrad;
            ctx.beginPath();
            ctx.arc(recX + 4, receiverMidY, glowR, 0, Math.PI * 2);
            ctx.fill();
        }

        // --------------------------------------------------------------------
        // 6. CIRCUITOS DE SAIS FUNDIDOS (SUBIDA DE SAIS FRIOS E DESCIDA DE QUENTES)
        // --------------------------------------------------------------------
        const pipeColdX = towerX - 4;
        const pipeHotX = towerX + 5;
        const tank1X = 432;
        const tank1Y = 250;
        const tank2X = 428;
        const tank2Y = 296;
        const tankW = 34;
        const tankH = 38;

        // Tubo de subida (Sais Frios ~290°C - do Tanque 1 para o topo)
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(tank1X + tankW / 2, tank1Y);
        ctx.lineTo(pipeColdX, tank1Y);
        ctx.lineTo(pipeColdX, recY + 12);
        ctx.stroke();

        // Tubo de descida (Sais Quentes ~565°C - do receptor para o Tanque 2)
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(recX + recW - 4, recY + recH - 8);
        ctx.lineTo(pipeHotX, recY + recH - 8);
        ctx.lineTo(pipeHotX, tank2Y + 15);
        ctx.lineTo(tank2X + tankW, tank2Y + 15);
        ctx.stroke();

        // Animação de fluxo de sais nas tubulações
        if (pElec > 0.05 || isDay) {
            const flowSpeed = tempo * 2.2;
            // Sais frios subindo (▲)
            for (let i = 0; i < 4; i++) {
                const frac = (i / 4 + flowSpeed * 0.25) % 1;
                const py = (yGround - 110) - frac * (yGround - 110 - (recY + 18));
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(pipeColdX, py, 1.8, 0, Math.PI * 2);
                ctx.fill();
            }

            // Sais quentes descendo (▼)
            for (let i = 0; i < 4; i++) {
                const frac = (i / 4 + flowSpeed * 0.25) % 1;
                const py = (recY + 30) + frac * (tank2Y + 10 - (recY + 30));
                ctx.fillStyle = '#fef08a';
                ctx.beginPath();
                ctx.arc(pipeHotX, py, 2.2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // --------------------------------------------------------------------
        // 7. TANQUES DE ARMAZENAMENTO TÉRMICO (SAIS FRIOS E SAIS QUENTES)
        // --------------------------------------------------------------------
        // Função auxiliar de tanque cilíndrico
        function drawStorageTank(tx, ty, tw, th, title, saltColor, isHot) {
            // Corpo do tanque cilíndrico
            ctx.fillStyle = '#94a3b8';
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            safeRoundRect(ctx, tx, ty, tw, th, 4);
            ctx.fill();
            ctx.stroke();

            // Topo cilíndrico
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath();
            ctx.ellipse(tx + tw / 2, ty, tw / 2, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Janela de corte mostrando o sal fundido líquido dentro
            const inW = tw - 10;
            const inH = th - 12;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(tx + 5, ty + 6, inW, inH);

            // Nível de sais fundidos
            const saltH = inH * (isHot ? helioStorageLevel : (1 - helioStorageLevel * 0.7));
            ctx.fillStyle = saltColor;
            ctx.fillRect(tx + 5, ty + 6 + (inH - saltH), inW, saltH);

            // Shimmer / Textura térmica nos sais
            if (isHot) {
                const pulse = 0.6 + Math.sin(tempo * 6) * 0.3;
                ctx.fillStyle = `rgba(254, 240, 138, ${pulse})`;
                ctx.fillRect(tx + 7, ty + 8 + (inH - saltH), inW - 4, 2.5);
            }
        }

        // Tanque 1 (Sais frios - Point 1)
        drawStorageTank(tank1X, tank1Y, tankW, tankH, 'Tanque 1', '#0284c7', false);

        // Tanque 2 (Sais quentes - Point 4)
        drawStorageTank(tank2X, tank2Y, tankW, tankH + 4, 'Tanque 2', '#ea580c', true);

        // --------------------------------------------------------------------
        // 8. TROCADOR DE CALOR / GERADOR DE VAPOR (POINT 5) E CIRCUITOS
        // --------------------------------------------------------------------
        const hxX = 562;
        const hxY = 268;
        const hxW = 44;
        const hxH = 56;

        const turbX = 638;
        const turbY = 226;
        const turbW = 84;
        const turbH = 48;
        const axisY = turbY + turbH / 2; // 250

        // Duto de retorno de sais resfriados (do trocador de calor de volta ao Tanque 1 - sais frios)
        const saltRetY = tank1Y + 29; // 279 (alinhado com a saída superior da serpentina)
        ctx.save();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2.8;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.moveTo(hxX, saltRetY);
        ctx.lineTo(tank1X + tankW, saltRetY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Animação dos sais resfriados voltando ao Tanque 1 (◄)
        if (pElec > 0.05) {
            for (let i = 0; i < 3; i++) {
                const frac = (i / 3 + tempo * 0.5) % 1;
                const px = hxX - frac * (hxX - (tank1X + tankW));
                ctx.fillStyle = '#fed7aa';
                ctx.beginPath();
                ctx.arc(px, saltRetY, 2.1, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Duto de sais quentes saindo do Tanque 2 para o trocador de calor (5)
        const saltHotY = tank2Y + 19; // 315 (alinhado com a entrada inferior da serpentina)
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tank2X + tankW, saltHotY);
        ctx.lineTo(hxX, saltHotY);
        ctx.stroke();

        // Animação dos sais quentes indo ao trocador de calor (►)
        if (pElec > 0.05) {
            for (let i = 0; i < 3; i++) {
                const frac = (i / 3 + tempo * 0.55) % 1;
                const px = (tank2X + tankW) + frac * (hxX - (tank2X + tankW));
                ctx.fillStyle = '#fef08a';
                ctx.beginPath();
                ctx.arc(px, saltHotY, 2.2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Suportes estruturais da turbina e do gerador (atrás das tubulações)
        ctx.fillStyle = '#64748b';
        ctx.fillRect(turbX + 10, turbY + turbH, 6, yGround - (turbY + turbH));
        ctx.fillRect(758, turbY + turbH - 1, 6, yGround - (turbY + turbH - 1));
        ctx.fillRect(798, turbY + turbH - 1, 6, yGround - (turbY + turbH - 1));

        // DUTO DE RETORNO DE ÁGUA CONDENSADA (sai por baixo da turbina e retorna ao trocador de calor)
        // Desenhado ANTES do cano de vapor quente para passar visualmente por trás dele
        const condOutX = turbX + turbW - 18; // 704
        const condRetY = 314;
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 8;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(condOutX, turbY + turbH);
        ctx.lineTo(condOutX, condRetY);
        ctx.lineTo(hxX + hxW, condRetY);
        ctx.stroke();

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(condOutX, turbY + turbH);
        ctx.lineTo(condOutX, condRetY);
        ctx.lineTo(hxX + hxW, condRetY);
        ctx.stroke();

        // Chevrons animados de água condensada retornando para ser reaquecida (▼ e ◄)
        if (pElec > 0.05) {
            for (let i = 0; i < 3; i++) {
                const prog = (i / 3 + tempo * 0.45) % 1;
                if (prog < 0.3) {
                    const pDown = prog / 0.3;
                    drawBeamChevron(condOutX, turbY + turbH + 2, condOutX, condRetY, pDown, '#e0f2fe', 3.4);
                } else {
                    const pLeft = (prog - 0.3) / 0.7;
                    drawBeamChevron(condOutX, condRetY, hxX + hxW + 2, condRetY, pLeft, '#e0f2fe', 3.4);
                }
            }
        }

        // Carcaça do Trocador de Calor / Gerador de Vapor (Point 5)
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        safeRoundRect(ctx, hxX, hxY, hxW, hxH, 5);
        ctx.fill();
        ctx.stroke();

        // Janela interna em corte do trocador de calor (água sendo aquecida em vapor)
        const hxInX = hxX + 5;
        const hxInY = hxY + 5;
        const hxInW = hxW - 10;
        const hxInH = hxH - 10;
        const hxWaterGrad = ctx.createLinearGradient(0, hxInY, 0, hxInY + hxInH);
        hxWaterGrad.addColorStop(0, '#e0f2fe');
        hxWaterGrad.addColorStop(0.45, '#7dd3fc');
        hxWaterGrad.addColorStop(1, '#0284c7');
        ctx.fillStyle = hxWaterGrad;
        ctx.fillRect(hxInX, hxInY, hxInW, hxInH);

        // Serpentina tubular contínua (4 passos horizontais com curvas em U suaves)
        // Entra quente em baixo (saltHotY = 315) e sai resfriada em cima (saltRetY = 279)
        const coilR = 6; // 3 curvas em U * 12px = 36px (315 -> 303 -> 291 -> 279)
        const coilLeft = hxInX + 9;             // 576 (curva esquerda alcança 570)
        const coilRight = hxInX + hxInW - 10;   // 591 (curva direita alcança 597)
        const cY0 = saltHotY;                   // 315
        const cY1 = saltHotY - 2 * coilR;       // 303
        const cY2 = saltHotY - 4 * coilR;       // 291
        const cY3 = saltHotY - 6 * coilR;       // 279 (= saltRetY)

        function traceSerpentinaPath() {
            ctx.beginPath();
            ctx.moveTo(hxX, cY0);
            ctx.lineTo(coilRight, cY0);
            ctx.arc(coilRight, cY0 - coilR, coilR, Math.PI / 2, -Math.PI / 2, true);
            ctx.lineTo(coilLeft, cY1);
            ctx.arc(coilLeft, cY1 - coilR, coilR, Math.PI / 2, -Math.PI / 2, false);
            ctx.lineTo(coilRight, cY2);
            ctx.arc(coilRight, cY2 - coilR, coilR, Math.PI / 2, -Math.PI / 2, true);
            ctx.lineTo(hxX, cY3);
        }

        // Borda metálica externa da serpentina (dá volume tubular 3D)
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 4.6;
        traceSerpentinaPath();
        ctx.stroke();

        // Núcleo interno da serpentina com gradiente térmico (vermelho quente -> laranja resfriando)
        const coilGrad = ctx.createLinearGradient(0, cY0, 0, cY3);
        coilGrad.addColorStop(0, '#ef4444');
        coilGrad.addColorStop(0.55, '#f97316');
        coilGrad.addColorStop(1, '#fb923c');
        ctx.strokeStyle = coilGrad;
        ctx.lineWidth = 2.6;
        traceSerpentinaPath();
        ctx.stroke();
        ctx.restore();

        // Partículas brilhantes do fluido quente circulando por dentro da serpentina
        if (pElec > 0.05) {
            const segs = [
                { type: 'line', x0: hxX, y0: cY0, x1: coilRight, y1: cY0, len: coilRight - hxX },
                { type: 'arc', cx: coilRight, cy: cY0 - coilR, r: coilR, a0: Math.PI / 2, a1: -Math.PI / 2, len: Math.PI * coilR },
                { type: 'line', x0: coilRight, y0: cY1, x1: coilLeft, y1: cY1, len: coilRight - coilLeft },
                { type: 'arc', cx: coilLeft, cy: cY1 - coilR, r: coilR, a0: Math.PI / 2, a1: 1.5 * Math.PI, len: Math.PI * coilR },
                { type: 'line', x0: coilLeft, y0: cY2, x1: coilRight, y1: cY2, len: coilRight - coilLeft },
                { type: 'arc', cx: coilRight, cy: cY2 - coilR, r: coilR, a0: Math.PI / 2, a1: -Math.PI / 2, len: Math.PI * coilR },
                { type: 'line', x0: coilRight, y0: cY3, x1: hxX, y1: cY3, len: coilRight - hxX }
            ];
            const totalLen = segs.reduce((acc, s) => acc + s.len, 0);
            for (let k = 0; k < 4; k++) {
                let d = ((k / 4 + tempo * 0.35) % 1) * totalLen;
                let px = hxX, py = cY0;
                for (let s of segs) {
                    if (d <= s.len) {
                        const f = d / s.len;
                        if (s.type === 'line') {
                            px = s.x0 + f * (s.x1 - s.x0);
                            py = s.y0 + f * (s.y1 - s.y0);
                        } else {
                            const ang = s.a0 + f * (s.a1 - s.a0);
                            px = s.cx + Math.cos(ang) * s.r;
                            py = s.cy + Math.sin(ang) * s.r;
                        }
                        break;
                    }
                    d -= s.len;
                }
                ctx.fillStyle = '#fef08a';
                ctx.beginPath();
                ctx.arc(px, py, 1.4, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Pequenas bolhas de vaporização subindo na água ao redor da serpentina
        if (pElec > 0.05) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            for (let b = 0; b < 5; b++) {
                const frac = (b / 5 + tempo * 0.75) % 1;
                const bx = hxInX + 5 + ((b * 7) % (hxInW - 10));
                const by = (hxInY + hxInH - 5) - frac * (hxInH - 10);
                ctx.beginPath();
                ctx.arc(bx, by, 1.3 + frac * 0.7, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // --------------------------------------------------------------------
        // 9. VAPOR D'ÁGUA, TURBINA A VAPOR (EM CORTE) E GERADOR (POINTS 6 E 7)
        // --------------------------------------------------------------------
        // Cano de vapor quente saindo do topo do trocador (5) para a entrada esquerda da turbina
        const steamUpX = hxX + hxW / 2; // 583
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 9.5;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(steamUpX, hxY);
        ctx.lineTo(steamUpX, axisY);
        ctx.lineTo(turbX, axisY);
        ctx.stroke();

        ctx.strokeStyle = '#f0f9ff';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(steamUpX, hxY);
        ctx.lineTo(steamUpX, axisY);
        ctx.lineTo(turbX, axisY);
        ctx.stroke();

        // Chevrons/puffs de vapor superaquecido correndo pelo cano para dentro da turbina (▲ ►)
        if (pElec > 0.05) {
            for (let v = 0; v < 3; v++) {
                const prog = (v / 3 + tempo * 0.75) % 1;
                if (prog < 0.3) {
                    const pUp = prog / 0.3;
                    drawBeamChevron(steamUpX, hxY - 2, steamUpX, axisY, pUp, '#0284c7', 3.6);
                } else {
                    const pRight = (prog - 0.3) / 0.7;
                    drawBeamChevron(steamUpX, axisY, turbX - 2, axisY, pRight, '#0284c7', 3.6);
                }
            }
        }

        // A. TURBINA A VAPOR EM CORTE TRANSPARENTE (O VAPOR PASSA POR DENTRO E GIRA AS PALHETAS)
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        safeRoundRect(ctx, turbX, turbY, turbW, turbH, 6);
        ctx.fill();
        ctx.stroke();

        // Câmara interna escura em corte
        const tInX = turbX + 5;
        const tInY = turbY + 5;
        const tInW = turbW - 10;
        const tInH = turbH - 10;
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        safeRoundRect(ctx, tInX, tInY, tInW, tInH, 3);
        ctx.fill();

        // Cone de expansão do vapor atravessando o interior da turbina
        const steamConeGrad = ctx.createLinearGradient(tInX, 0, tInX + tInW, 0);
        steamConeGrad.addColorStop(0, pElec > 0.05 ? 'rgba(224, 242, 254, 0.55)' : 'rgba(148, 163, 184, 0.15)');
        steamConeGrad.addColorStop(1, pElec > 0.05 ? 'rgba(56, 189, 248, 0.25)' : 'rgba(148, 163, 184, 0.08)');
        ctx.fillStyle = steamConeGrad;
        ctx.beginPath();
        ctx.moveTo(tInX + 2, axisY - 7);
        ctx.lineTo(tInX + tInW - 2, axisY - 16);
        ctx.lineTo(tInX + tInW - 2, axisY + 16);
        ctx.lineTo(tInX + 2, axisY + 7);
        ctx.closePath();
        ctx.fill();

        // Eixo central rotativo atravessando a turbina
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(tInX + 4, axisY - 2.5, tInW - 4, 5);

        // Estágios de palhetas giratórias dentro da turbina (crescem com a expansão do vapor)
        const stageCount = 5;
        for (let b = 0; b < stageCount; b++) {
            const bx = tInX + 11 + b * 13;
            const bH = 13 + b * 4.2;
            const by = axisY - bH / 2;
            const osc = Math.sin(helioTurbineAngle * 2.4 + b * 1.0);

            ctx.fillStyle = (b % 2 === 0) ? '#e2e8f0' : '#94a3b8';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(bx - 2, by);
            ctx.lineTo(bx + 3.5, by + bH / 2 + osc * 3);
            ctx.lineTo(bx - 2, by + bH);
            ctx.lineTo(bx - 4, by + bH / 2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        // Fluxo animado de partículas de vapor atravessando a turbina e impulsionando as pás
        if (pElec > 0.05) {
            for (let p = 0; p < 6; p++) {
                const frac = (p / 6 + tempo * 0.9) % 1;
                const px = tInX + 4 + frac * (tInW - 8);
                const spread = 5 + frac * 9;
                const py = axisY + Math.sin(tempo * 7 + p * 1.9) * spread;
                ctx.fillStyle = frac < 0.65 ? 'rgba(240, 249, 255, 0.9)' : 'rgba(125, 211, 252, 0.85)';
                ctx.beginPath();
                ctx.arc(px, py, 1.8 + frac * 1.1, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // B. EIXO MECÂNICO ACOPLANDO TURBINA AO GERADOR
        const shaftX = turbX + turbW; // 722
        const shaftW = 28;
        const shaftY = axisY - 3.5;
        const shaftH = 7;

        // Mancal central de apoio do eixo
        ctx.fillStyle = '#64748b';
        ctx.fillRect(shaftX + 11, axisY, 6, yGround - axisY);
        ctx.fillStyle = '#334155';
        ctx.fillRect(shaftX + 8, axisY - 5, 12, 10);

        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.fillRect(shaftX, shaftY, shaftW, shaftH);
        ctx.strokeRect(shaftX, shaftY, shaftW, shaftH);

        // Marcações animadas no eixo para mostrar visualmente a rotação transmitida ao gerador
        if (pElec > 0.05) {
            const stripeOff = (helioTurbineAngle * 2.5) % 6;
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1.2;
            [shaftX + 4, shaftX + 22].forEach(sx => {
                ctx.beginPath();
                ctx.moveTo(sx, shaftY + (stripeOff % shaftH));
                ctx.lineTo(sx + 3, shaftY + ((stripeOff + 2) % shaftH));
                ctx.stroke();
            });
        }

        // C. GERADOR ELÉTRICO (POINT 7)
        const genX = shaftX + shaftW; // 750
        const genY = turbY + 1;       // 227
        const genW = 62;
        const genH = turbH - 2;       // 46

        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        safeRoundRect(ctx, genX, genY, genW, genH, 5);
        ctx.fill();
        ctx.stroke();

        // Aletas de resfriamento do estator do gerador
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        for (let r = 0; r < 5; r++) {
            const ry = genY + 8 + r * 7.5;
            ctx.beginPath();
            ctx.moveTo(genX + 5, ry);
            ctx.lineTo(genX + genW - 5, ry);
            ctx.stroke();
        }

        // Janela central do rotor eletromagnético
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(genX + 12, axisY - 8, genW - 24, 16);

        // Brilho de indução eletromagnética dinâmica no gerador
        if (pElec > 0.05) {
            const glow = 0.55 + Math.sin(tempo * 8) * 0.3;
            ctx.fillStyle = `rgba(245, 158, 11, ${glow})`;
            ctx.beginPath();
            ctx.ellipse(genX + genW / 2, axisY, (genW - 28) / 2, 5.5, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // --------------------------------------------------------------------
        // 10. TRANSFORMADOR ELEVADOR E REDE DE TRANSMISSÃO (POINT 8)
        // --------------------------------------------------------------------
        const transX = 728;
        const transY = 132;
        const transW = 44;
        const transH = 34;

        // Três cabos elétricos conectando o gerador ao transformador
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.2;
        [ -7, 0, 7 ].forEach((off, idx) => {
            const startX = genX + genW / 2 + off;
            const startY = genY;
            const ctrlX = startX + 8;
            const ctrlY = (startY + transY + transH) / 2;
            const endX = transX + transW / 2 + off * 1.5;
            const endY = transY + transH;

            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
            ctx.stroke();

            // Pulsos de corrente elétrica seguindo exatamente a curva Bézier até o transformador
            if (pElec > 0.05) {
                const t = (tempo * 1.6 + idx * 0.33) % 1;
                const mt = 1 - t;
                const px = mt * mt * startX + 2 * mt * t * ctrlX + t * t * endX;
                const py = mt * mt * startY + 2 * mt * t * ctrlY + t * t * endY;
                ctx.fillStyle = '#fef08a';
                ctx.beginPath();
                ctx.arc(px, py, 2.2, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        // Tanque e aletas do transformador
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        safeRoundRect(ctx, transX, transY, transW, transH, 3);
        ctx.fill();
        ctx.stroke();

        for (let f = 0; f < 5; f++) {
            ctx.fillStyle = '#64748b';
            ctx.fillRect(transX + 5 + f * 7.5, transY + 3, 2.5, transH - 6);
        }

        // Buchas no topo do transformador
        [ transX + 10, transX + 22, transX + 34 ].forEach(bx => {
            ctx.fillStyle = '#475569';
            ctx.fillRect(bx - 1.5, transY - 6, 3, 6);
        });

        // Seta curva de energia subindo do transformador para a torre de transmissão
        if (pElec > 0.05) {
            ctx.fillStyle = '#0284c7';
            ctx.beginPath();
            ctx.moveTo(transX + 6, transY - 8);
            ctx.quadraticCurveTo(transX - 10, 74, 774, 54);
            ctx.lineTo(776, 45);
            ctx.lineTo(792, 57);
            ctx.lineTo(778, 70);
            ctx.lineTo(780, 61);
            ctx.quadraticCurveTo(transX + 2, 83, transX + 16, transY - 6);
            ctx.closePath();
            ctx.fill();
        }

        // Torre de transmissão de alta tensão em treliça metálica (com X-bracing, cruzetas triangulares e isoladores)
        const pylonX = 828;
        const pylonTopY = 10;
        const pylonBaseY = 124;

        // Níveis verticais da estrutura (y e meia-largura da torre)
        const pylonLevels = [
            { y: 28, hw: 6.5 },
            { y: 52, hw: 9.5 },
            { y: 76, hw: 13 },
            { y: 100, hw: 17 },
            { y: pylonBaseY, hw: 22 }
        ];

        ctx.save();
        ctx.strokeStyle = isDay ? '#475569' : '#94a3b8';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Montantes externos (pernas laterais + pico piramidal)
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(pylonX - 22, pylonBaseY);
        ctx.lineTo(pylonX - 6.5, 28);
        ctx.lineTo(pylonX, pylonTopY);
        ctx.lineTo(pylonX + 6.5, 28);
        ctx.lineTo(pylonX + 22, pylonBaseY);
        ctx.stroke();

        // Treliça interna em X + travessas horizontais em todos os vãos
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        // Pico até primeiro nível
        ctx.moveTo(pylonX - 6.5, 28);
        ctx.lineTo(pylonX + 6.5, 28);
        for (let i = 0; i < pylonLevels.length - 1; i++) {
            const topL = pylonLevels[i];
            const botL = pylonLevels[i + 1];
            // Travessa horizontal inferior
            ctx.moveTo(pylonX - botL.hw, botL.y);
            ctx.lineTo(pylonX + botL.hw, botL.y);
            // Diagonais cruzadas em X
            ctx.moveTo(pylonX - topL.hw, topL.y);
            ctx.lineTo(pylonX + botL.hw, botL.y);
            ctx.moveTo(pylonX + topL.hw, topL.y);
            ctx.lineTo(pylonX - botL.hw, botL.y);
        }
        ctx.stroke();

        // Duas cruzetas treliçadas triangulares (superior e inferior)
        const crossArms = [
            { y: 34, topY: 22, span: 30 },
            { y: 58, topY: 45, span: 36 }
        ];
        crossArms.forEach(arm => {
            // Barra principal horizontal e tirantes inclinados formando a cruzeta triangular
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(pylonX - arm.span, arm.y);
            ctx.lineTo(pylonX + arm.span, arm.y);
            ctx.stroke();

            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(pylonX - 7, arm.topY);
            ctx.lineTo(pylonX - arm.span, arm.y);
            ctx.moveTo(pylonX + 7, arm.topY);
            ctx.lineTo(pylonX + arm.span, arm.y);
            // Mãos-francesas internas na cruzeta
            ctx.moveTo(pylonX - arm.span * 0.55, arm.y);
            ctx.lineTo(pylonX - 8, arm.topY + 4);
            ctx.moveTo(pylonX + arm.span * 0.55, arm.y);
            ctx.lineTo(pylonX + 8, arm.topY + 4);
            ctx.stroke();

            // Cadeias de isoladores de porcelana penduradas nas pontas da cruzeta
            [-arm.span, arm.span].forEach(dx => {
                const ix = pylonX + dx;
                ctx.strokeStyle = '#334155';
                ctx.lineWidth = 1.3;
                ctx.beginPath();
                ctx.moveTo(ix, arm.y);
                ctx.lineTo(ix, arm.y + 8);
                ctx.stroke();

                // Discos isoladores cerâmicos
                ctx.fillStyle = '#0284c7';
                for (let d = 0; d < 3; d++) {
                    ctx.fillRect(ix - 2.2, arm.y + 2 + d * 2.2, 4.4, 1.3);
                }
            });
            ctx.strokeStyle = isDay ? '#475569' : '#94a3b8';
        });

        // Sapatas de fundação nos pés da torre
        ctx.fillStyle = '#64748b';
        ctx.fillRect(pylonX - 25, pylonBaseY, 6, 3);
        ctx.fillRect(pylonX + 19, pylonBaseY, 6, 3);

        // Cabos de transmissão de alta tensão em catenária suave (saindo dos isoladores)
        ctx.strokeStyle = isDay ? '#1e293b' : '#cbd5e1';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        // Cabo para-raios no topo
        ctx.moveTo(pylonX, pylonTopY);
        ctx.quadraticCurveTo(pylonX + 26, pylonTopY + 5, 880, pylonTopY + 3);
        // Fase superior (direita e esquerda)
        ctx.moveTo(pylonX + 30, 34 + 8);
        ctx.quadraticCurveTo(pylonX + 42, 47, 880, 44);
        ctx.moveTo(pylonX - 30, 34 + 8);
        ctx.quadraticCurveTo(pylonX - 46, 46, 766, 38);
        // Fase inferior (direita e esquerda)
        ctx.moveTo(pylonX + 36, 58 + 8);
        ctx.quadraticCurveTo(pylonX + 45, 71, 880, 68);
        ctx.moveTo(pylonX - 36, 58 + 8);
        ctx.quadraticCurveTo(pylonX - 48, 70, 768, 63);
        ctx.stroke();
        ctx.restore();

        // --------------------------------------------------------------------
        // 11. CRONOGRAMA NUMÉRICO (BADGES 1 A 8) E RÓTULOS DIDÁTICOS
        // --------------------------------------------------------------------
        const txtCol = isDay ? '#0f172a' : '#e2e8f0';

        // (1) Tanque 1 sais frios
        drawNumBadge(1, tank1X - 8, tank1Y + 12);
        ctx.fillStyle = txtCol;
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'right';
        ctx.fillText('Tanque 1', tank1X - 18, tank1Y + 8);
        ctx.font = "10.5px system-ui, sans-serif";
        ctx.fillText('sais frios (~290°C)', tank1X - 18, tank1Y + 22);

        // (2) Solução salina é bombeada para o receptor
        drawNumBadge(2, towerX - 18, 140);
        ctx.fillStyle = txtCol;
        ctx.font = "10.5px system-ui, sans-serif";
        ctx.textAlign = 'right';
        ctx.fillText('A solução', towerX - 30, 134);
        ctx.fillText('salina é', towerX - 30, 146);
        ctx.fillText('bombeada', towerX - 30, 158);
        ctx.fillText('p/ o receptor', towerX - 30, 170);

        // (3) Receptor com concentração de raios solares
        drawNumBadge(3, towerX + 18, recY + 12);
        ctx.fillStyle = txtCol;
        ctx.font = "10px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.fillText('No "receptor" são concentrados', towerX + 30, recY + 6);
        ctx.fillText('os raios solares; eles aquecem e', towerX + 30, recY + 18);
        ctx.fillText('fundem os sais, que vão ser', towerX + 30, recY + 30);
        ctx.fillText('armazenados no tanque 2', towerX + 30, recY + 42);

        // (4) Tanque 2 sais quentes
        drawNumBadge(4, tank2X - 8, tank2Y + 14);
        ctx.fillStyle = txtCol;
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'right';
        ctx.fillText('Tanque 2', tank2X - 18, tank2Y + 12);
        ctx.font = "10.5px system-ui, sans-serif";
        ctx.fillText('sais quentes (~565°C)', tank2X - 18, tank2Y + 26);

        // (5) Trocador de calor / gerador de vapor
        drawNumBadge(5, hxX - 10, 330);
        ctx.fillStyle = txtCol;
        ctx.font = "10.5px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.fillText('Trocador de calor: os sais', hxX - 6, yGround + 13);
        ctx.fillText('aquecem e vaporizam a água', hxX - 6, yGround + 26);

        // (6) Vapor de água
        drawNumBadge(6, steamUpX - 22, axisY - 16);
        ctx.fillStyle = txtCol;
        ctx.font = "bold 10px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.fillText('Vapor de água', steamUpX - 10, axisY - 13);

        // Rótulo de retorno da água condensada
        ctx.fillStyle = isDay ? '#0369a1' : '#7dd3fc';
        ctx.font = "600 9.5px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Água condensada (retorno)', (hxX + hxW + condOutX) / 2 + 4, condRetY + 14);

        // Turbina
        ctx.fillStyle = txtCol;
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Turbina', turbX + turbW / 2, turbY - 8);

        // (7) Gerador
        drawNumBadge(7, genX + 10, genY - 12);
        ctx.fillStyle = txtCol;
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.fillText('Gerador', genX + 23, genY - 8);

        // (8) Transformador (posicionado limpo à direita do transformador, sem tocar a torre)
        drawNumBadge(8, transX - 12, transY + 14);
        ctx.fillStyle = txtCol;
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.fillText('Transformador', transX + transW + 8, transY + 20);

        // Badge branco nítido com resumo da geração heliotérmica (sem sobrepor cabos ou badges)
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.3;
        ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        safeRoundRect(ctx, 530, 102, 176, 24, 5);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#d97706';
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const numCasas = Math.round(pElec * 1500);
        ctx.fillText(`${pElec.toFixed(1)} MW • ${tSais.toFixed(0)}°C • ~${numCasas.toLocaleString('pt-BR')} casas`, 618, 114);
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
            renderUsinaHeliotermica(W, H);
        }
        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
}
