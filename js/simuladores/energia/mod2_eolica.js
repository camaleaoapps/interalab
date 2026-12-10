// js/simuladores/energia/mod2_eolica.js
// Simulador Interativo da Usina Eólica (copiado do Módulo 1 para o card 2 do Módulo 2)

document.addEventListener('DOMContentLoaded', () => {
    initSimuladorMod2Eolica();
});

function initSimuladorMod2Eolica() {
    const canvas = document.getElementById('canvas-mod2-eolica');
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

    const sliderVentoVel = document.getElementById('slider-mod2-eolica-vel');
    const valVentoVelDisplay = document.getElementById('val-mod2-eolica-vel');
    const lblEolicaVel = document.getElementById('lbl-mod2-eolica-vel');
    const lblEolicaCp = document.getElementById('lbl-mod2-eolica-cp');
    const lblEolicaPelec = document.getElementById('lbl-mod2-eolica-pelec');
    const lblEolicaCasas = document.getElementById('lbl-mod2-eolica-casas');
    const eolicaModeBtns = document.querySelectorAll('.mod2-eolica-mode-btn');

    let tempo = 0;
    let ventoVel = parseFloat(sliderVentoVel ? sliderVentoVel.value : 11.0);
    const eolicaCp = 0.45;
    let eolicaRotorAngle = 0;

    function calcEolicaPower(v) {
        if (v < 3.0 || v > 21.0) return 0;
        if (v >= 12.0) return 2.5;
        const frac = (v - 3.0) / (12.0 - 3.0);
        return 2.5 * Math.pow(frac, 2.6);
    }

    function updateEolicaUI() {
        if (lblEolicaVel) lblEolicaVel.textContent = ventoVel.toFixed(1);
        if (lblEolicaCp) lblEolicaCp.textContent = (eolicaCp * 100).toFixed(0);
        const pElec = calcEolicaPower(ventoVel);
        if (lblEolicaPelec) lblEolicaPelec.textContent = pElec.toFixed(2);
        const numCasas = Math.round(pElec * 1330);
        if (lblEolicaCasas) lblEolicaCasas.textContent = `~${numCasas.toLocaleString('pt-BR')}`;
    }
    updateEolicaUI();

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

    eolicaModeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            eolicaModeBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = '#f8fafc';
                b.style.color = '#475569';
                b.style.borderColor = '#cbd5e1';
            });
            btn.classList.add('active');
            btn.style.background = '#eff6ff';
            btn.style.color = '#1d4ed8';
            btn.style.borderColor = '#93c5fd';
            const vel = parseFloat(btn.getAttribute('data-vel'));
            ventoVel = vel;
            if (sliderVentoVel) sliderVentoVel.value = vel;
            if (valVentoVelDisplay) valVentoVelDisplay.textContent = vel.toFixed(1);
            updateEolicaUI();
        });
    });

    if (sliderVentoVel) {
        sliderVentoVel.addEventListener('input', (e) => {
            ventoVel = parseFloat(e.target.value);
            if (valVentoVelDisplay) valVentoVelDisplay.textContent = ventoVel.toFixed(1);
            updateEolicaUI();
        });
    }

    function renderUsinaEolica(W, H) {
        const Sx = W / 880;
        const Sy = H / 380;
        ctx.save();
        ctx.scale(Sx, Sy);
        const VW = 880;

        const pElecMW = calcEolicaPower(ventoVel);
        // Velocidade angular de rotação das pás proporcional à velocidade do vento
        const rotSpeed = (ventoVel < 3.0) ? 0.003 : (0.012 + (ventoVel / 12) * 0.045);
        eolicaRotorAngle += rotSpeed;
        const numCasas = Math.round(pElecMW * 1330);

        const yGround = 345;

        // --------------------------------------------------------------------
        // 0. CÉU, COLINAS E HORIZONTE DE FUNDO
        // --------------------------------------------------------------------
        // Céu suave e límpido
        const gradSky = ctx.createLinearGradient(0, 0, 0, yGround);
        gradSky.addColorStop(0, '#f8fafc');
        gradSky.addColorStop(0.6, '#f1f5f9');
        gradSky.addColorStop(1, '#e2e8f0');
        ctx.fillStyle = gradSky;
        ctx.fillRect(0, 0, VW, yGround);

        // Colinas verdes suaves no horizonte
        ctx.fillStyle = '#bbf7d0';
        ctx.beginPath();
        ctx.moveTo(0, yGround);
        ctx.quadraticCurveTo(200, 315, 420, yGround);
        ctx.lineTo(0, yGround);
        ctx.fill();

        ctx.fillStyle = '#86efac';
        ctx.beginPath();
        ctx.moveTo(380, yGround);
        ctx.quadraticCurveTo(550, 310, 720, yGround);
        ctx.lineTo(380, yGround);
        ctx.fill();

        // Camada do Solo (Subsolo)
        ctx.fillStyle = '#65a30d';
        ctx.fillRect(0, yGround, VW, 5); // Grama verde viva
        ctx.fillStyle = '#4d7c0f';
        ctx.fillRect(0, yGround + 4, VW, 3);

        const gradEarth = ctx.createLinearGradient(0, yGround + 7, 0, 380);
        gradEarth.addColorStop(0, '#78350f');
        gradEarth.addColorStop(1, '#451a03');
        ctx.fillStyle = gradEarth;
        ctx.fillRect(0, yGround + 7, VW, 380 - (yGround + 7));

        // --------------------------------------------------------------------
        // 1. TÍTULO: TURBINA EÓLICA (ESTILO EDITORIAL FIEL À IMAGEM)
        // --------------------------------------------------------------------
        ctx.textAlign = 'right';
        ctx.fillStyle = '#64748b';
        ctx.font = "bold 22px system-ui, sans-serif";
        ctx.fillText('TURBINA', 840, 42);

        ctx.fillStyle = '#1e3a8a';
        ctx.font = "bold 34px system-ui, sans-serif";
        ctx.fillText('EÓLICA', 840, 76);

        // Helper para linhas de chamada técnica (Callout Leader Lines)
        function drawCallout(x1, y1, x2, y2, x3, text, align = 'left') {
            ctx.save();
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.lineTo(x3, y2);
            ctx.stroke();

            // Ponto indicador
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.arc(x1, y1, 2.2, 0, Math.PI * 2);
            ctx.fill();

            // Texto da chamada
            ctx.fillStyle = '#0f172a';
            ctx.font = "bold 11px system-ui, sans-serif";
            ctx.textAlign = align;
            ctx.textBaseline = 'middle';
            const tx = (align === 'left') ? x3 + 5 : x3 - 5;
            ctx.fillText(text, tx, y2);
            ctx.restore();
        }

        // --------------------------------------------------------------------
        // 2. VENTO: SETAS E FILETES HORIZONTAIS DE AR (À ESQUERDA)
        // --------------------------------------------------------------------
        const windYLevels = [55, 95, 140, 185];
        windYLevels.forEach((wy, idx) => {
            const arrowW = 60;
            const arrowH = 14;
            const wx = 50 + Math.sin(tempo * 2 + idx) * 8;

            // Corpo da seta com gradiente ciano suave
            const gradWind = ctx.createLinearGradient(wx, 0, wx + arrowW, 0);
            gradWind.addColorStop(0, 'rgba(186, 230, 253, 0.2)');
            gradWind.addColorStop(0.7, '#38bdf8');
            gradWind.addColorStop(1, '#0284c7');
            ctx.fillStyle = gradWind;

            ctx.beginPath();
            ctx.moveTo(wx, wy - arrowH / 2);
            ctx.lineTo(wx + arrowW - 14, wy - arrowH / 2);
            ctx.lineTo(wx + arrowW - 14, wy - arrowH);
            ctx.lineTo(wx + arrowW, wy);
            ctx.lineTo(wx + arrowW - 14, wy + arrowH);
            ctx.lineTo(wx + arrowW - 14, wy + arrowH / 2);
            ctx.lineTo(wx, wy + arrowH / 2);
            ctx.closePath();
            ctx.fill();
        });

        // Rótulo VENTO centralizado
        ctx.fillStyle = '#0f172a';
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('VENTO', 75, 122);

        // Filetes de ar animados soprando em direção às pás
        if (ventoVel >= 3.0) {
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
            ctx.lineWidth = 1.2;
            for (let l = 0; l < 5; l++) {
                const lx = (tempo * ventoVel * 12 + l * 45) % 190;
                const ly = 45 + l * 34;
                ctx.beginPath();
                ctx.moveTo(lx, ly);
                ctx.lineTo(lx + 25, ly);
                ctx.stroke();
            }
        }

        // --------------------------------------------------------------------
        // 3. TORRE EÓLICA E FUNDAÇÃO (TUBULAR STEEL TOWER)
        // --------------------------------------------------------------------
        const towerTopX = 296;
        const towerTopY = 126;
        const towerBaseX = 296;
        const towerBaseY = yGround;
        const topRadius = 11;
        const baseRadius = 23;

        // Bloco de fundação em concreto no solo
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(towerBaseX - baseRadius - 8, towerBaseY - 6, (baseRadius + 8) * 2, 7);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(towerBaseX - baseRadius - 8, towerBaseY - 6, (baseRadius + 8) * 2, 7);

        // Corpo exterior cônico da torre metálica
        const gradTower = ctx.createLinearGradient(towerBaseX - baseRadius, 0, towerBaseX + baseRadius, 0);
        gradTower.addColorStop(0, '#f1f5f9');
        gradTower.addColorStop(0.3, '#ffffff');
        gradTower.addColorStop(0.7, '#e2e8f0');
        gradTower.addColorStop(1, '#94a3b8');
        ctx.fillStyle = gradTower;
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(towerTopX - topRadius, towerTopY);
        ctx.lineTo(towerBaseX - baseRadius, towerBaseY);
        ctx.lineTo(towerBaseX + baseRadius, towerBaseY);
        ctx.lineTo(towerTopX + topRadius, towerTopY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Janela de corte vertical interno na torre (Cutaway shaft)
        const cutTopW = 10;
        const cutBaseW = 18;
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(towerTopX - cutTopW / 2, towerTopY + 12);
        ctx.lineTo(towerBaseX - cutBaseW / 2, towerBaseY - 14);
        ctx.lineTo(towerBaseX + cutBaseW / 2, towerBaseY - 14);
        ctx.lineTo(towerTopX + cutTopW / 2, towerTopY + 12);
        ctx.closePath();
        ctx.fill();

        // --------------------------------------------------------------------
        // 4. CABOS DE ENERGIA INTERNOS (DESCENDO PELA TORRE)
        // --------------------------------------------------------------------
        const cableTopX = 296;
        const cableTopY = 120;
        const cableBaseY = towerBaseY - 12; // 318
        const transX = 390;
        const transY = yGround - 34; // 311
        const transW = 48;
        const transH = 28;
        const pylonBaseX = 525;
        const pylonTopY = 215;
        const houseDistrictY = 220;
        const distPoleX = 642;

        // Função auxiliar para desenhar chevrons direcionais de corrente
        function drawFlowChevron(cx, cy, dir, col, sz) {
            sz = sz || 4;
            ctx.save();
            ctx.translate(cx, cy);
            if (dir === 'down') ctx.rotate(Math.PI / 2);
            else if (dir === 'up') ctx.rotate(-Math.PI / 2);
            else if (dir === 'left') ctx.rotate(Math.PI);
            ctx.fillStyle = col || '#ffffff';
            ctx.strokeStyle = '#d97706';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(sz, 0);
            ctx.lineTo(-sz, -sz * 0.85);
            ctx.lineTo(-sz * 0.3, 0);
            ctx.lineTo(-sz, sz * 0.85);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        // Canaleta / Cabo de cobre dourado descendo pela torre e correndo até a entrada do transformador
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(310, 116);
        ctx.quadraticCurveTo(cableTopX, 116, cableTopX, towerTopY + 12);
        ctx.lineTo(cableTopX, cableBaseY);
        ctx.lineTo(transX, cableBaseY);
        ctx.stroke();

        // Núcleo brilhante do cabo
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // --------------------------------------------------------------------
        // 5. NACELE E CÂMARA DE CORTE (GEARBOX + GERADOR)
        // --------------------------------------------------------------------
        const nacX = 212;
        const nacY = 88;
        const nacW = 114;
        const nacH = 40;

        // Flange giratória de azimute (Yaw ring) no topo da torre
        ctx.fillStyle = '#64748b';
        ctx.fillRect(towerTopX - topRadius - 2, towerTopY - 4, (topRadius + 2) * 2, 5);

        // Carcaça externa da nacele
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        safeRoundRect(ctx, nacX, nacY, nacW, nacH, 7);
        ctx.fill();
        ctx.stroke();

        // Câmara interna de inspeção mecânica (fundo escuro)
        const inNacX = nacX + 16;
        const inNacY = nacY + 5;
        const inNacW = nacW - 22;
        const inNacH = nacH - 10;
        ctx.fillStyle = '#0f172a';
        safeRoundRect(ctx, inNacX, inNacY, inNacW, inNacH, 4);
        ctx.fill();

        // Eixo de baixa velocidade (Low-speed shaft) ligando o cubo à caixa de engrenagens
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(nacX - 4, 105, 26, 6);

        // A. CAIXA DE ENGRENAGENS (ROTOR MULTIPLICADOR)
        const gearX = nacX + 22;
        const gearY = 96;
        const gearW = 30;
        const gearH = 24;

        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1;
        safeRoundRect(ctx, gearX, gearY, gearW, gearH, 3);
        ctx.fill();
        ctx.stroke();

        // Engrenagem giratória visível dentro da caixa
        ctx.save();
        ctx.translate(gearX + gearW / 2, gearY + gearH / 2);
        ctx.rotate(eolicaRotorAngle);
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 0.8;
        for (let g = 0; g < 6; g++) {
            ctx.rotate(Math.PI / 3);
            ctx.fillRect(-2, -8, 4, 16);
        }
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Eixo de alta velocidade acoplando a caixa ao gerador
        ctx.fillStyle = '#64748b';
        ctx.fillRect(gearX + gearW, 106, 10, 4);

        // B. GERADOR ELÉTRICO
        const genX = gearX + gearW + 10;
        const genY = 95;
        const genW = 38;
        const genH = 26;

        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.2;
        safeRoundRect(ctx, genX, genY, genW, genH, 3);
        ctx.fill();
        ctx.stroke();

        // Ranhuras do estator do gerador
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        for (let r = 0; r < 4; r++) {
            const ry = genY + 5 + r * 5;
            ctx.beginPath();
            ctx.moveTo(genX + 4, ry);
            ctx.lineTo(genX + genW - 4, ry);
            ctx.stroke();
        }

        // Núcleo com indução eletromagnética pulsante (brilho proporcional à potência)
        if (pElecMW > 0.05) {
            const glowAlpha = 0.35 + Math.sin(tempo * 6) * 0.25;
            ctx.fillStyle = `rgba(245, 158, 11, ${glowAlpha})`;
            ctx.beginPath();
            ctx.ellipse(genX + genW / 2, genY + genH / 2, genW / 2 - 6, 4, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // --------------------------------------------------------------------
        // 6. CUBO E PÁS GIRATÓRIAS (ROTOR BLADES)
        // --------------------------------------------------------------------
        const hubX = 208;
        const hubY = 108;
        const bladeRadius = 88;
        const bladeMaxW = 7.5;

        // Função auxiliar de desenho de uma pá aerodinâmica com perfil aerofólio e sombra
        function drawAerofoilBlade(angle) {
            ctx.save();
            ctx.translate(hubX, hubY);
            ctx.rotate(angle);

            // Bordo de ataque e perfil de sucção (claro)
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(0, -3.5);
            ctx.quadraticCurveTo(bladeRadius * 0.28, -bladeMaxW, bladeRadius, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Bordo de fuga e perfil de pressão (sombra cinza suave)
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath();
            ctx.moveTo(0, 3.5);
            ctx.quadraticCurveTo(bladeRadius * 0.28, bladeMaxW * 0.75, bladeRadius, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.restore();
        }

        // Desenhar as 3 pás espaçadas em 120° (2π/3 radianos)
        drawAerofoilBlade(eolicaRotorAngle);
        drawAerofoilBlade(eolicaRotorAngle + (Math.PI * 2) / 3);
        drawAerofoilBlade(eolicaRotorAngle + (Math.PI * 4) / 3);

        // Ogiva / Nariz do Cubo do Rotor (Nose cone aerodinâmico)
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(hubX + 2, hubY - 11);
        ctx.quadraticCurveTo(hubX - 22, hubY, hubX + 2, hubY + 11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // --------------------------------------------------------------------
        // 7. OPERADOR / ENGENHEIRO TÉCNICO NO SOLO (COM TABLET E CAPACETE)
        // --------------------------------------------------------------------
        const opX = 246;
        const opY = yGround - 32;

        // Corpo / Pernas
        ctx.fillStyle = '#1e3a8a'; // Calça de trabalho azul
        ctx.fillRect(opX - 4, opY + 20, 4, 12);
        ctx.fillRect(opX + 1, opY + 20, 4, 12);

        // Colete refletivo amarelo/laranja
        ctx.fillStyle = '#facc15';
        ctx.fillRect(opX - 6, opY + 9, 13, 12);
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(opX - 4, opY + 12, 9, 3);

        // Cabeça e Capacete de Segurança
        ctx.fillStyle = '#fed7aa'; // Rosto
        ctx.beginPath();
        ctx.arc(opX, opY + 5, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#eab308'; // Capacete
        ctx.beginPath();
        ctx.arc(opX, opY + 3.5, 5.5, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(opX - 6.5, opY + 2.5, 13, 2);

        // Prancheta / Tablet de monitoramento
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(opX - 8, opY + 14, 6, 7);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(opX - 8, opY + 14, 6, 7);

        // Árvores no entorno da torre
        function drawTree(tx, ty, r, col) {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(tx - 2, ty, 4, yGround - ty);
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(tx, ty - r * 0.4, r, 0, Math.PI * 2);
            ctx.fill();
        }
        drawTree(165, yGround - 22, 14, '#15803d');
        drawTree(145, yGround - 16, 10, '#166534');

        // --------------------------------------------------------------------
        // 8. TRANSFORMADOR ELEVADOR DE TENSÃO
        // --------------------------------------------------------------------
        // Base de concreto do transformador
        ctx.fillStyle = '#64748b';
        ctx.fillRect(transX - 4, yGround - 6, transW + 8, 6);

        // Tanque metálico do transformador
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        safeRoundRect(ctx, transX, transY, transW, transH, 3);
        ctx.fill();
        ctx.stroke();

        // Aletas de resfriamento do transformador
        for (let f = 0; f < 5; f++) {
            const fx = transX + 6 + f * 8.5;
            ctx.fillStyle = '#64748b';
            ctx.fillRect(fx, transY + 2, 2.5, transH - 4);
        }

        // Buchas isoladoras no topo do transformador
        [transX + 12, transX + transW - 12].forEach(bx => {
            ctx.fillStyle = '#475569';
            ctx.fillRect(bx - 2.5, transY - 8, 5, 8);
            ctx.beginPath();
            ctx.arc(bx, transY - 8, 2, 0, Math.PI * 2);
            ctx.fill();
        });

        // Selo / Símbolo de Alta Tensão / Raio (badge de passagem do cabo)
        const badgeX = transX + transW + 18;
        const badgeY = cableBaseY;
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(badgeX, badgeY, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Raio relâmpago de energia dentro do selo
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(badgeX + 1, badgeY - 7);
        ctx.lineTo(badgeX - 4, badgeY);
        ctx.lineTo(badgeX, badgeY);
        ctx.lineTo(badgeX - 2, badgeY + 7);
        ctx.lineTo(badgeX + 4, badgeY - 1);
        ctx.lineTo(badgeX, badgeY - 1);
        ctx.closePath();
        ctx.fill();

        // Conduto de alta tensão saindo do transformador, passando pelo selo ⚡ e subindo pela torre de transmissão
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(transX + transW, cableBaseY);
        ctx.lineTo(pylonBaseX, cableBaseY);
        ctx.lineTo(pylonBaseX, pylonTopY + 35);
        ctx.lineTo(pylonBaseX + 27, pylonTopY + 35);
        ctx.stroke();

        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // --------------------------------------------------------------------
        // 9. TORRE DE TRANSMISSÃO EM TRELIÇA METÁLICA
        // --------------------------------------------------------------------
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;

        // Montantes principais da torre de transmissão
        ctx.beginPath();
        ctx.moveTo(pylonBaseX - 18, yGround);
        ctx.lineTo(pylonBaseX - 5, pylonTopY);
        ctx.lineTo(pylonBaseX + 5, pylonTopY);
        ctx.lineTo(pylonBaseX + 18, yGround);
        ctx.stroke();

        // Travessas e contraventamentos em X
        const pylonSteps = [yGround - 24, yGround - 50, yGround - 76, yGround - 98];
        pylonSteps.forEach((sy, idx) => {
            const wHalf = 16 - idx * 3.2;
            ctx.beginPath();
            ctx.moveTo(pylonBaseX - wHalf, sy);
            ctx.lineTo(pylonBaseX + wHalf, sy);
            if (idx > 0) {
                const prevY = pylonSteps[idx - 1];
                const prevW = 16 - (idx - 1) * 3.2;
                ctx.moveTo(pylonBaseX - prevW, prevY);
                ctx.lineTo(pylonBaseX + wHalf, sy);
                ctx.moveTo(pylonBaseX + prevW, prevY);
                ctx.lineTo(pylonBaseX - wHalf, sy);
            }
            ctx.stroke();
        });

        // Cruzetas superiores e isoladores
        ctx.beginPath();
        ctx.moveTo(pylonBaseX - 25, pylonTopY + 16);
        ctx.lineTo(pylonBaseX + 25, pylonTopY + 16);
        ctx.moveTo(pylonBaseX - 27, pylonTopY + 35);
        ctx.lineTo(pylonBaseX + 27, pylonTopY + 35);
        ctx.stroke();

        // Isoladores de suspensão na ponta das cruzetas
        const wireTowerX = pylonBaseX + 27;
        const wireTowerY = pylonTopY + 43;
        ctx.fillStyle = '#64748b';
        ctx.fillRect(wireTowerX - 1.5, pylonTopY + 35, 3, 7);
        ctx.beginPath();
        ctx.arc(wireTowerX, wireTowerY, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // --------------------------------------------------------------------
        // 10. POSTE DE DISTRIBUIÇÃO E CONEXÕES ELÉTRICAS DIRETAS ÀS RESIDÊNCIAS
        // --------------------------------------------------------------------
        // A. Poste de distribuição residencial
        ctx.fillStyle = '#78350f';
        ctx.fillRect(distPoleX - 2, 185, 4, yGround - 185);

        // Cruzeta do poste
        ctx.fillStyle = '#92400e';
        ctx.fillRect(distPoleX - 10, 190, 20, 3.5);

        // Isoladores do poste
        const wirePoleX = distPoleX - 8;
        const wirePoleY = 190;
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(wirePoleX - 1, 187, 2.5, 3);
        ctx.fillRect(distPoleX + 6.5, 187, 2.5, 3);

        // Transformador de distribuição de poste (Can-type)
        ctx.fillStyle = '#64748b';
        ctx.fillRect(distPoleX + 2, 196, 7, 12);
        ctx.beginPath();
        ctx.arc(distPoleX + 5.5, 196, 3.5, Math.PI, 0);
        ctx.fill();

        // B. Linha de transmissão aérea (Torre -> Poste com curvatura de catenária)
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(wireTowerX, wireTowerY);
        ctx.quadraticCurveTo((wireTowerX + wirePoleX) / 2, wireTowerY + 8, wirePoleX, wirePoleY);
        ctx.stroke();

        // Linha secundária de transmissão
        ctx.beginPath();
        ctx.moveTo(wireTowerX, wireTowerY + 3);
        ctx.quadraticCurveTo((wireTowerX + wirePoleX) / 2, wireTowerY + 11, wirePoleX + 15, wirePoleY);
        ctx.stroke();

        // C. Ramais de ligação aérea conectando DIRETAMENTE às Residências
        const h1X = 665;
        const h1Y = 192;
        const h2X = 708;
        const h2Y = 175;
        const h3X = 746;
        const h3Y = 188;

        // Fios aéreos de baixa tensão chegando e conectando nas residências
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;

        // 1. Ramal Poste -> Casa 1 (mastro de entrada no telhado)
        ctx.beginPath();
        ctx.moveTo(distPoleX + 8, 198);
        ctx.quadraticCurveTo((distPoleX + h1X) / 2, 196, h1X + 4, h1Y - 10);
        ctx.stroke();

        // Mastro e eletroduto de entrada da Casa 1
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(h1X + 4, h1Y - 10);
        ctx.lineTo(h1X + 4, h1Y);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(h1X + 4, h1Y - 10, 2, 0, Math.PI * 2);
        ctx.fill();

        // 2. Ramal Casa 1 -> Prédio Central (Casa 2)
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(h1X + 4, h1Y - 8);
        ctx.quadraticCurveTo((h1X + h2X) / 2, 180, h2X + 3, h2Y + 4);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(h2X + 3, h2Y + 4, 2, 0, Math.PI * 2);
        ctx.fill();

        // 3. Ramal Prédio Central -> Casa 3 (mastro no telhado)
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(h2X + 3, h2Y + 4);
        ctx.quadraticCurveTo((h2X + h3X) / 2, 184, h3X + 4, h3Y - 10);
        ctx.stroke();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(h3X + 4, h3Y - 10);
        ctx.lineTo(h3X + 4, h3Y);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(h3X + 4, h3Y - 10, 2, 0, Math.PI * 2);
        ctx.fill();

        // Silhueta urbana dos edifícios no horizonte (Skyline da Cidade)
        ctx.fillStyle = '#bfdbfe';
        const bldgs = [
            { x: 670, y: 145, w: 22, h: 75 },
            { x: 694, y: 130, w: 26, h: 90 },
            { x: 722, y: 155, w: 24, h: 65 },
            { x: 748, y: 140, w: 30, h: 80 },
            { x: 780, y: 160, w: 28, h: 60 },
            { x: 810, y: 148, w: 22, h: 72 }
        ];
        bldgs.forEach(bd => {
            ctx.fillRect(bd.x, bd.y, bd.w, bd.h);
        });

        // Residências no primeiro plano do consumidor
        // Casa 1 (Esquerda)
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(h1X, h1Y, 32, 28);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(h1X, h1Y, 32, 28);
        // Telhado triangular
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(h1X - 3, h1Y);
        ctx.lineTo(h1X + 16, h1Y - 14);
        ctx.lineTo(h1X + 35, h1Y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Casa 2 (Prédio residencial central)
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(h2X, h2Y, 28, 45);
        ctx.strokeRect(h2X, h2Y, 28, 45);

        // Casa 3 (Direita)
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(h3X, h3Y, 36, 32);
        ctx.strokeRect(h3X, h3Y, 36, 32);
        // Telhado
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(h3X - 3, h3Y);
        ctx.lineTo(h3X + 18, h3Y - 14);
        ctx.lineTo(h3X + 39, h3Y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Janelas iluminadas com eletricidade limpa
        const isLit = (pElecMW > 0.05);
        const winColor = isLit ? '#fef08a' : '#64748b';
        ctx.fillStyle = winColor;

        // Janelas Casa 1
        ctx.fillRect(h1X + 5, h1Y + 6, 7, 7);
        ctx.fillRect(h1X + 18, h1Y + 6, 7, 7);
        // Janelas Casa 2 (Prédio)
        for (let r = 0; r < 3; r++) {
            ctx.fillRect(h2X + 5, h2Y + 6 + r * 12, 6, 7);
            ctx.fillRect(h2X + 16, h2Y + 6 + r * 12, 6, 7);
        }
        // Janelas Casa 3
        ctx.fillRect(h3X + 6, h3Y + 6, 8, 8);
        ctx.fillRect(h3X + 22, h3Y + 6, 8, 8);

        // Caixas de medidor elétrico residenciais
        [ { x: h1X + 2, y: h1Y + 16 }, { x: h2X + 2, y: h2Y + 32 }, { x: h3X + 2, y: h3Y + 18 } ].forEach(m => {
            ctx.fillStyle = isLit ? '#22c55e' : '#64748b';
            ctx.fillRect(m.x, m.y, 3, 4);
        });

        // Brilho / Centelhas de energia limpa (Sparkles)
        if (isLit) {
            function drawSparkle(sx, sy, size) {
                ctx.fillStyle = '#38bdf8';
                ctx.beginPath();
                ctx.moveTo(sx, sy - size);
                ctx.lineTo(sx + size * 0.3, sy - size * 0.3);
                ctx.lineTo(sx + size, sy);
                ctx.lineTo(sx + size * 0.3, sy + size * 0.3);
                ctx.lineTo(sx, sy + size);
                ctx.lineTo(sx - size * 0.3, sy + size * 0.3);
                ctx.lineTo(sx - size, sy);
                ctx.lineTo(sx - size * 0.3, sy - size * 0.3);
                ctx.closePath();
                ctx.fill();
            }
            drawSparkle(652, 175, 4.5);
            drawSparkle(660, 162, 3);
            drawSparkle(790, 172, 4);
        }

        // Base da plataforma dos consumidores
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(635, houseDistrictY);
        ctx.lineTo(820, houseDistrictY);
        ctx.stroke();

        // Árvores no entorno rural
        drawTree(595, yGround - 18, 12, '#16a34a');
        drawTree(618, yGround - 22, 15, '#15803d');

        // --------------------------------------------------------------------
        // FLUXO DE CORRENTE ANIMADA EM TODA A REDE (DA TURBINA AO CONSUMIDOR)
        // --------------------------------------------------------------------
        if (pElecMW > 0.05) {
            const flowSpeed = (ventoVel < 3.0) ? 0 : (0.35 + (ventoVel / 11) * 0.45);
            const flowCycle = (tempo * flowSpeed) % 1;

            // 1. Descida pela torre eólica
            const numVert1 = 4;
            for (let i = 0; i < numVert1; i++) {
                const frac = (i / numVert1 + flowCycle) % 1;
                const cy = (towerTopY + 22) + frac * (cableBaseY - towerTopY - 34);
                drawFlowChevron(cableTopX, cy, 'down', '#ffffff', 4);
            }

            // 2. Base da torre até a entrada do transformador
            const numHoriz1 = 3;
            for (let i = 0; i < numHoriz1; i++) {
                const frac = (i / numHoriz1 + flowCycle) % 1;
                const cx = (cableTopX + 8) + frac * (transX - cableTopX - 14);
                drawFlowChevron(cx, cableBaseY, 'right', '#ffffff', 4);
            }

            // 3. No transformador: indução e passagem de corrente
            const indPulse = 0.4 + Math.sin(tempo * 8) * 0.35;
            ctx.fillStyle = `rgba(245, 158, 11, ${indPulse})`;
            safeRoundRect(ctx, transX + 4, transY + 3, transW - 8, transH - 6, 2);
            ctx.fill();
            const transFrac = (flowCycle * 1.5) % 1;
            drawFlowChevron(transX + 8 + transFrac * (transW - 16), cableBaseY, 'right', '#ffffff', 3.5);

            // 4. Transformador -> Selo ⚡ -> Torre de transmissão
            const numHoriz2 = 3;
            for (let i = 0; i < numHoriz2; i++) {
                const frac = (i / numHoriz2 + flowCycle) % 1;
                const cx = (transX + transW + 4) + frac * (pylonBaseX - (transX + transW + 8));
                drawFlowChevron(cx, cableBaseY, 'right', '#ffffff', 4);
            }

            // 5. Subida pela torre de transmissão
            const numVertPylon = 2;
            for (let i = 0; i < numVertPylon; i++) {
                const frac = (i / numVertPylon + flowCycle) % 1;
                const cy = (cableBaseY - 4) - frac * (cableBaseY - (pylonTopY + 45));
                drawFlowChevron(pylonBaseX, cy, 'up', '#ffffff', 3.5);
            }

            // 6. Linha aérea Torre -> Poste de distribuição
            const numAirDots = 3;
            for (let i = 0; i < numAirDots; i++) {
                const frac = (i / numAirDots + flowCycle) % 1;
                const t = frac;
                const px = (1 - t) * (1 - t) * wireTowerX + 2 * (1 - t) * t * ((wireTowerX + wirePoleX) / 2) + t * t * wirePoleX;
                const py = (1 - t) * (1 - t) * wireTowerY + 2 * (1 - t) * t * (wireTowerY + 8) + t * t * wirePoleY;
                ctx.save();
                ctx.fillStyle = '#fef08a';
                ctx.shadowColor = '#f59e0b';
                ctx.shadowBlur = 5;
                ctx.beginPath();
                ctx.arc(px, py, 2.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // 7. Ramais aéreos entrando nas residências
            function drawCablePulse(x1, y1, x2, y2, phaseShift) {
                const frac = (flowCycle * 1.6 + phaseShift) % 1;
                const px = x1 + frac * (x2 - x1);
                const py = y1 + frac * (y2 - y1);
                ctx.save();
                ctx.fillStyle = '#fef08a';
                ctx.shadowColor = '#f59e0b';
                ctx.shadowBlur = 4;
                ctx.beginPath();
                ctx.arc(px, py, 2.2, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
            drawCablePulse(distPoleX + 8, 198, h1X + 4, h1Y - 10, 0);
            drawCablePulse(h1X + 4, h1Y - 8, h2X + 3, h2Y + 4, 0.33);
            drawCablePulse(h2X + 3, h2Y + 4, h3X + 4, h3Y - 10, 0.66);
        }

        // --------------------------------------------------------------------
        // 11. LINHAS DE CHAMADA E RÓTULOS (EXATAMENTE COMO NA IMAGEM DE REFERÊNCIA)
        // --------------------------------------------------------------------
        // 1. PÁS GIRATÓRIAS
        drawCallout(214, 55, 240, 44, 300, 'PÁS GIRATÓRIAS', 'left');

        // 2. ROTOR
        drawCallout(250, 96, 268, 72, 318, 'ROTOR', 'left');

        // 3. GERADOR
        drawCallout(304, 96, 320, 60, 368, 'GERADOR', 'left');

        // 4. NACELE
        drawCallout(326, 124, 345, 142, 385, 'NACELE', 'left');

        // 5. CABOS DE ENERGIA
        drawCallout(296, 168, 330, 168, 380, 'CABOS DE ENERGIA', 'left');

        // 6. TORRE
        drawCallout(304, 220, 330, 220, 365, 'TORRE', 'left');

        // 7. TRANSFORMADOR
        drawCallout(transX + transW / 2, transY, transX + transW / 2, 285, 380, 'TRANSFORMADOR', 'right');

        // 8. TORRE DE TRANSMISSÃO
        drawCallout(pylonBaseX, yGround - 4, pylonBaseX, 364, 460, 'TORRE DE TRANSMISSÃO', 'right');

        // 9. CONSUMIDOR
        ctx.fillStyle = '#1e3a8a';
        ctx.font = "bold 13.5px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('CONSUMIDOR', 726, 145);

        // Badge branco nítido com resumo da geração (posicionado perfeitamente abaixo da base residencial)
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#93c5fd';
        ctx.lineWidth = 1.3;
        ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
        ctx.shadowBlur = 4;
        safeRoundRect(ctx, 650, 238, 168, 24, 5);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#0284c7';
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${pElecMW.toFixed(2)} MW • ~${numCasas.toLocaleString('pt-BR')} casas`, 734, 250);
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
            renderUsinaEolica(W, H);
        }
        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
}
