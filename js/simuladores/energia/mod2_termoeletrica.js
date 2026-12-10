// js/simuladores/energia/mod2_termoeletrica.js
// Simulador Interativo da Usina Termoelétrica (copiado do Módulo 1 para o card 5 do Módulo 2)

document.addEventListener('DOMContentLoaded', () => {
    initSimuladorMod2Termoeletrica();
});

function initSimuladorMod2Termoeletrica() {
    const canvas = document.getElementById('canvas-mod2-termo');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const maxHistory = 360;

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

    const fuelBtns = document.querySelectorAll('.mod2-fuel-type-btn');
    const sliderPterm = document.getElementById('slider-mod2-termo-pterm');
    const valPtermDisplay = document.getElementById('val-mod2-termo-pterm');
    const lblPterm = document.getElementById('lbl-mod2-termo-pterm');
    const lblEtaTermo = document.getElementById('lbl-mod2-termo-eta');
    const lblPelecTermo = document.getElementById('lbl-mod2-termo-pelec');

    let tempo = 0;
    let combustivelTermo = 'carvao';
    let potTermicaMW = parseFloat(sliderPterm ? sliderPterm.value : 100);

    const cfgCombustiveis = {
        carvao: {
            nome: 'Carvão Mineral',
            eta: 0.38,
            corChama: '#f97316',
            corPrimaria: '#b91c1c',
            sub: 'Fornalha a Carvão Pulverizado'
        },
        petroleo: {
            nome: 'Petróleo / Óleo',
            eta: 0.40,
            corChama: '#ea580c',
            corPrimaria: '#c2410c',
            sub: 'Queimador de Óleo Combustível'
        },
        gas: {
            nome: 'Gás Natural',
            eta: 0.44,
            corChama: '#06b6d4',
            corPrimaria: '#0284c7',
            sub: 'Combustor de Gás Natural'
        },
        biomassa: {
            nome: 'Biomassa (Bagaço)',
            eta: 0.32,
            corChama: '#eab308',
            corPrimaria: '#16a34a',
            sub: 'Caldeira de Bagaço de Cana'
        }
    };

    const historyTermoP = [];
    const initTermoP = potTermicaMW * cfgCombustiveis[combustivelTermo].eta;
    for (let i = 0; i < maxHistory; i++) historyTermoP.push(initTermoP);

    const chimneySmokeParticles = [];
    for (let i = 0; i < 45; i++) {
        chimneySmokeParticles.push({
            x: 104 + (Math.random() - 0.5) * 20,
            y: 70 - Math.random() * 65,
            vx: -0.10 - Math.random() * 0.12,
            vy: -(0.18 + Math.random() * 0.22),
            r: 4 + Math.random() * 8,
            alpha: 0.2 + Math.random() * 0.45
        });
    }

    const chimneyInternalSmoke = [];
    for (let i = 0; i < 35; i++) {
        chimneyInternalSmoke.push({
            x: 104 + (Math.random() - 0.5) * 22,
            y: 160 + Math.random() * 105,
            vy: -(0.22 + Math.random() * 0.26),
            r: 3 + Math.random() * 6,
            alpha: 0.3 + Math.random() * 0.4
        });
    }

    const flueGasParticles = [];
    for (let i = 0; i < 30; i++) {
        flueGasParticles.push({
            x: 95 + Math.random() * 125,
            y: 274 + (Math.random() - 0.5) * 10,
            vx: -(0.20 + Math.random() * 0.22),
            r: 3 + Math.random() * 5
        });
    }

    const fuelPipeParticles = [];
    for (let i = 0; i < 22; i++) {
        fuelPipeParticles.push({ s: Math.random() });
    }

    const boilerBubbles = [];
    for (let i = 0; i < 35; i++) {
        boilerBubbles.push({
            x: 216 + Math.random() * 92,
            y: 185 + Math.random() * 55,
            r: 1.5 + Math.random() * 2.5,
            vy: 0.16 + Math.random() * 0.26,
            wobble: Math.random() * Math.PI * 2
        });
    }

    const steamFlowParticles = [];
    for (let i = 0; i < 38; i++) {
        steamFlowParticles.push({ s: Math.random() });
    }

    const coolingWaterParticles = [];
    for (let i = 0; i < 48; i++) {
        coolingWaterParticles.push({ s: Math.random() });
    }

    const condensateReturnParticles = [];
    for (let i = 0; i < 24; i++) {
        condensateReturnParticles.push({ s: Math.random() });
    }

    const powerLinePulses = [];
    for (let i = 0; i < 16; i++) {
        powerLinePulses.push({ s: Math.random() });
    }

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

    fuelBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            fuelBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = '#f8fafc';
                b.style.color = '#475569';
                b.style.borderColor = '#cbd5e1';
            });
            btn.classList.add('active');
            btn.style.background = '#eff6ff';
            btn.style.color = '#1d4ed8';
            btn.style.borderColor = '#93c5fd';
            combustivelTermo = btn.getAttribute('data-fuel');
            const info = cfgCombustiveis[combustivelTermo];
            if (lblEtaTermo) lblEtaTermo.textContent = (info.eta * 100).toFixed(0);
            if (lblPelecTermo) lblPelecTermo.textContent = (potTermicaMW * info.eta).toFixed(1);
        });
    });

    if (sliderPterm) {
        sliderPterm.addEventListener('input', (e) => {
            potTermicaMW = parseFloat(e.target.value);
            if (valPtermDisplay) valPtermDisplay.textContent = potTermicaMW.toFixed(0);
            if (lblPterm) lblPterm.textContent = potTermicaMW.toFixed(0);
            const info = cfgCombustiveis[combustivelTermo];
            if (lblPelecTermo) lblPelecTermo.textContent = (potTermicaMW * info.eta).toFixed(1);
        });
    }

    function renderTermoeletrica(W, H) {
        const Sx = W / 880;
        const Sy = H / 380;
        ctx.save();
        ctx.scale(Sx, Sy);
        const VW = 880;

        const info = cfgCombustiveis[combustivelTermo];
        const eta = info.eta;
        const potElecMW = potTermicaMW * eta;
        const potPerdaTotalMW = potTermicaMW - potElecMW;
        const potChamineMW = potTermicaMW * 0.12; // ~12% calor perdido nos gases de combustão
        const potCondensadorMW = potPerdaTotalMW - potChamineMW; // ~50% calor rejeitado no condensador
        const velRot = 4.0 + (potTermicaMW / 100) * 3.5;

        // Atualizar histórico de potência elétrica gerada
        historyTermoP.push(potElecMW);
        if (historyTermoP.length > maxHistory) historyTermoP.shift();

        // --------------------------------------------------------------------
        // CENÁRIO COMPLETO ISOMÉTRICO (FIEL À IMAGEM DE REFERÊNCIA)
        // --------------------------------------------------------------------

        // Helper para rótulos idênticos ao diagrama (ponto, linha e texto em caixa alta)
        function drawDiagramLabel(px, py, lx, ly, text, align = 'center') {
            ctx.save();
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(lx, ly);
            ctx.stroke();

            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.font = "bold 13px system-ui, -apple-system, sans-serif";
            ctx.textAlign = align;
            ctx.textBaseline = (ly < py) ? 'bottom' : 'top';
            ctx.fillText(text, lx, ly + ((ly < py) ? -3 : 3));
            ctx.restore();
        }

        // 1. COLINAS VERDES AO FUNDO
        // Colina distante (direita)
        ctx.fillStyle = '#4d7c0f';
        ctx.beginPath();
        ctx.moveTo(560, 255);
        ctx.quadraticCurveTo(710, 160, 880, 125);
        ctx.lineTo(880, 310);
        ctx.lineTo(560, 310);
        ctx.closePath();
        ctx.fill();

        // Colina intermediária com grama mais viva
        ctx.fillStyle = '#65a30d';
        ctx.beginPath();
        ctx.moveTo(510, 255);
        ctx.quadraticCurveTo(680, 195, 880, 180);
        ctx.lineTo(880, 310);
        ctx.lineTo(510, 310);
        ctx.closePath();
        ctx.fill();

        // Gramado em declive no solo da usina
        ctx.fillStyle = '#84cc16';
        ctx.beginPath();
        ctx.moveTo(0, 255);
        ctx.lineTo(170, 255);
        ctx.quadraticCurveTo(340, 240, 560, 255);
        ctx.lineTo(690, 255);
        ctx.lineTo(690, 315);
        ctx.lineTo(0, 315);
        ctx.closePath();
        ctx.fill();

        // 2. CORTE DO SOLO SUBTERRÂNEO (Camada marrom)
        ctx.fillStyle = '#b45309';
        ctx.fillRect(0, 260, 690, 55);

        // Faixa superior de terra escura logo abaixo da grama
        ctx.fillStyle = '#78350f';
        ctx.fillRect(0, 260, 690, 6);

        // 3. RESERVATÓRIO / RIO ("ÁGUA FRIA") À DIREITA
        // Muro de contenção / talude de concreto
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(685, 250, 7, 65);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.strokeRect(685, 250, 7, 65);

        // Água do rio/lago com ondas animadas na superfície
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.moveTo(692, 252);
        for (let x = 692; x <= 880; x += 10) {
            ctx.lineTo(x, 252 + Math.sin(x * 0.08 + tempo * 3.5) * 2.2);
        }
        ctx.lineTo(880, 315);
        ctx.lineTo(692, 315);
        ctx.closePath();
        ctx.fill();

        // Ondinhas mais claras na superfície da água
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let x = 692; x <= 880; x += 8) {
            const wy = 252 + Math.sin(x * 0.08 + tempo * 3.5) * 2.2;
            if (x === 692) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
        }
        ctx.stroke();

        // 4. DUTO SUBTERRÂNEO DE COMBUSTÍVEL (CARVÃO, PETRÓLEO OU GÁS NATURAL)
        // Tubo amarelo
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillStyle = '#facc15';

        // Linha horizontal
        ctx.beginPath();
        ctx.moveTo(10, 287);
        ctx.lineTo(240, 287);
        ctx.lineTo(240, 275);
        ctx.lineTo(252, 275);
        ctx.lineTo(252, 299);
        ctx.lineTo(10, 299);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Partículas fluindo pelo duto de combustível
        fuelPipeParticles.forEach(p => {
            p.s = (p.s + 0.005 + (potTermicaMW / 250) * 0.006) % 1;
            const px = 12 + p.s * 230;
            ctx.fillStyle = '#ea580c';
            ctx.beginPath();
            ctx.arc(px, 293, 2.5, 0, Math.PI * 2);
            ctx.fill();
        });

        // Rótulo: CARVÃO, PETRÓLEO OU GÁS NATURAL
        drawDiagramLabel(130, 298, 25, 322, 'CARVÃO, PETRÓLEO OU GÁS NATURAL', 'left');

        // 5. DUTO HORIZONTAL DE FUMAÇA/EXAUSTÃO (Fornalha -> Chaminé)
        ctx.fillStyle = '#334155';
        ctx.fillRect(80, 263, 135, 20);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(80, 263, 135, 20);

        // Fumaça densa fluindo no duto subterrâneo para a esquerda
        flueGasParticles.forEach(p => {
            p.x += p.vx * (0.8 + (potTermicaMW / 100) * 0.5);
            if (p.x < 85) p.x = 210;
            ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // 6. CHAMINÉ CÔNICA COM CORTE EM PERSPECTIVA (CHAMINÉ)
        // Base de apoio de concreto
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(68, 260, 72, 8);
        ctx.strokeRect(68, 260, 72, 8);

        // Torre da chaminé (cerâmica / tijolo alaranjado claro)
        ctx.fillStyle = '#fdba74';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(86, 75);
        ctx.lineTo(122, 75);
        ctx.lineTo(134, 260);
        ctx.lineTo(74, 260);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Borda circular do topo
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.ellipse(104, 75, 18, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Furo interno da chaminé no topo
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.ellipse(104, 75, 12, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Abertura / Janela de corte no terço inferior da chaminé
        ctx.fillStyle = '#7c2d12'; // interior escuro do duto
        ctx.beginPath();
        ctx.moveTo(80, 160);
        ctx.lineTo(128, 160);
        ctx.lineTo(130, 260);
        ctx.lineTo(78, 260);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Borda branca do corte
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Fumaça subindo dentro do corte da chaminé
        chimneyInternalSmoke.forEach(p => {
            p.y += p.vy;
            if (p.y < 160) p.y = 260;
            ctx.fillStyle = `rgba(241, 245, 249, ${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // Pluma de fumaça cinza ondulando saindo do topo da chaminé
        chimneySmokeParticles.forEach(p => {
            p.y += p.vy;
            p.x += p.vx;
            p.r += 0.08;
            p.alpha -= 0.005;
            if (p.y < 10 || p.alpha <= 0) {
                p.x = 104 + (Math.random() - 0.5) * 16;
                p.y = 75;
                p.r = 4 + Math.random() * 5;
                p.alpha = 0.25 + Math.random() * 0.35;
            }
            ctx.fillStyle = `rgba(148, 163, 184, ${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // Rótulo: CHAMINÉ
        drawDiagramLabel(115, 115, 165, 80, 'CHAMINÉ', 'left');

        // 7. ESTRUTURA DO EDIFÍCIO EM CORTE AXONOMÉTRICO
        // Paredes internas de fundo
        ctx.fillStyle = '#cbd5e1';
        // Sala da Caldeira (esquerda)
        ctx.fillRect(195, 120, 145, 135);
        // Sala de Máquinas Turbina/Gerador (direita)
        ctx.fillRect(340, 175, 225, 80);
        // Porão / Subsolo do Condensador
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(320, 255, 205, 50);

        // Parede de corte de concreto (frente cortada com bordas grossas pretas)
        ctx.fillStyle = '#f1f5f9';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;

        // Fachada recortada do prédio
        ctx.beginPath();
        // Contorno externo
        ctx.moveTo(180, 105);
        ctx.lineTo(345, 95);
        ctx.lineTo(345, 160);
        ctx.lineTo(575, 160);
        ctx.lineTo(575, 260);
        ctx.lineTo(180, 260);
        ctx.closePath();
        ctx.stroke();

        // Moldura / Platibanda superior laranja do telhado (idêntica à imagem)
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.moveTo(175, 105);
        ctx.lineTo(345, 95);
        ctx.lineTo(345, 103);
        ctx.lineTo(175, 113);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(345, 160);
        ctx.lineTo(575, 160);
        ctx.lineTo(575, 168);
        ctx.lineTo(345, 168);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 8. FORNALHA E QUEIMADORES (Sob a Caldeira)
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(215, 255);
        ctx.lineTo(295, 255);
        ctx.lineTo(280, 278);
        ctx.lineTo(230, 278);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Labaredas de fogo nos queimadores
        for (let fl = 0; fl < 7; fl++) {
            const fx = 236 + fl * 6;
            const hFlame = 8 + Math.sin(tempo * 12 + fl * 2) * 5 + (potTermicaMW / 250) * 6;
            ctx.fillStyle = (combustivelTermo === 'gas') ? '#06b6d4' : ((fl % 2 === 0) ? '#f97316' : '#facc15');
            ctx.beginPath();
            ctx.moveTo(fx - 3, 276);
            ctx.lineTo(fx, 276 - hFlame);
            ctx.lineTo(fx + 3, 276);
            ctx.closePath();
            ctx.fill();
        }

        // Fumaça cinza subindo das chamas para a esquerda
        ctx.fillStyle = 'rgba(203, 213, 225, 0.7)';
        for (let s = 0; s < 4; s++) {
            const sx = 235 - s * 6 + Math.sin(tempo * 6 + s) * 2;
            const sy = 265 - s * 2;
            ctx.beginPath();
            ctx.arc(sx, sy, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        // 9. CALDEIRA (CALDEIRA)
        // Vaso de pressão com cantos arredondados
        ctx.fillStyle = '#fed7aa'; // Carcaça isolada creme/laranja claro
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        safeRoundRect(ctx, 208, 130, 94, 122, 6);
        ctx.fill();
        ctx.stroke();

        // Gradiente interno de calor: Vermelho no topo (vapor superaquecido) para azul na base (água)
        const gradBoiler = ctx.createLinearGradient(214, 136, 214, 246);
        gradBoiler.addColorStop(0, '#dc2626');   // vermelho fogo
        gradBoiler.addColorStop(0.35, '#ea580c'); // laranja
        gradBoiler.addColorStop(0.70, '#0284c7'); // transição azul
        gradBoiler.addColorStop(1, '#1d4ed8');   // azul água fria
        ctx.fillStyle = gradBoiler;
        ctx.beginPath();
        safeRoundRect(ctx, 214, 136, 82, 110, 4);
        ctx.fill();

        // Bolhas de ebulição da água subindo na caldeira
        boilerBubbles.forEach(b => {
            b.y -= b.vy * (potTermicaMW / 100);
            b.x += Math.sin(tempo * 6 + b.wobble) * 0.4;
            if (b.y < 140) {
                b.y = 240;
                b.x = 218 + Math.random() * 74;
            }
            ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // Rótulo: CALDEIRA
        drawDiagramLabel(285, 132, 285, 95, 'CALDEIRA', 'center');

        // 10. DUTO DE VAPOR SUPERAQUECIDO (Caldeira -> Turbina)
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillStyle = '#ea580c';

        // Tubulação vermelha saindo do topo-direito da caldeira e indo para a turbina
        ctx.beginPath();
        ctx.moveTo(296, 150);
        ctx.lineTo(312, 150);
        ctx.lineTo(312, 184);
        ctx.lineTo(375, 184);
        ctx.lineTo(375, 192);
        ctx.lineTo(304, 192);
        ctx.lineTo(304, 158);
        ctx.lineTo(296, 158);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Partículas de vapor de alta velocidade no duto
        steamFlowParticles.forEach(p => {
            p.s = (p.s + 0.0035 * (0.8 + (potTermicaMW / 250) * 0.4)) % 1;
            let sx, sy;
            if (p.s < 0.2) {
                const t = p.s / 0.2;
                sx = 296 + t * 16; sy = 154;
            } else if (p.s < 0.5) {
                const t = (p.s - 0.2) / 0.3;
                sx = 308; sy = 154 + t * 34;
            } else {
                const t = (p.s - 0.5) / 0.5;
                sx = 308 + t * 67; sy = 188;
            }
            ctx.fillStyle = '#fee2e2';
            ctx.beginPath();
            ctx.arc(sx, sy, 2, 0, Math.PI * 2);
            ctx.fill();
        });

        // 11. TURBINA A VAPOR (TURBINA)
        // Carcaça cônica externa (laranja)
        ctx.fillStyle = '#ea580c';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(375, 180);
        ctx.lineTo(440, 165);
        ctx.lineTo(440, 218);
        ctx.lineTo(375, 204);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Fundo interno da turbina
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath();
        ctx.moveTo(380, 183);
        ctx.lineTo(435, 170);
        ctx.lineTo(435, 213);
        ctx.lineTo(380, 201);
        ctx.closePath();
        ctx.fill();

        // Eixo central de aço
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(375, 190, 75, 5);

        // 4 Discos de expansão do rotor (diâmetros crescentes) com efeito giratório
        const diskRadii = [8, 12, 16, 21];
        const diskXs = [390, 403, 417, 432];
        for (let d = 0; d < 4; d++) {
            const rx = diskXs[d];
            const rh = diskRadii[d];

            // Disco cinza-metálico em perspectiva
            ctx.fillStyle = '#e2e8f0';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.ellipse(rx, 192.5, 3.5, rh, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Palhetas / reflexos girando no disco
            const spinA = tempo * velRot + d * 0.8;
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(rx, 192.5 - Math.sin(spinA) * rh * 0.8);
            ctx.lineTo(rx, 192.5 + Math.sin(spinA) * rh * 0.8);
            ctx.stroke();
        }

        // Duto de escape vertical descendo da turbina para o condensador
        ctx.fillStyle = '#ea580c';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(418, 218, 12, 40);
        ctx.strokeRect(418, 218, 12, 40);

        // Vapor expandido descendo para o condensador
        for (let d = 0; d < 3; d++) {
            const dy = 222 + ((tempo * 20 + d * 12) % 32);
            ctx.fillStyle = '#fca5a5';
            ctx.beginPath();
            ctx.arc(424, dy, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        // Rótulo: TURBINA
        drawDiagramLabel(415, 170, 440, 130, 'TURBINA', 'center');

        // 12. GERADOR ELÉTRICO (GERADOR)
        // Eixo de acoplamento da turbina ao gerador
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(440, 190, 20, 6);
        ctx.strokeRect(440, 190, 20, 6);

        // Carcaça do Gerador (bege/madeira clara)
        ctx.fillStyle = '#fed7aa';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.3;
        ctx.fillRect(460, 168, 70, 46);
        ctx.strokeRect(460, 168, 70, 46);

        // Interior escuro do estator
        ctx.fillStyle = '#7c2d12';
        ctx.fillRect(466, 174, 58, 34);

        // Rotor cilíndrico interno girando (preto/chumbo com faixa animada)
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(470, 178, 50, 26);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        // Brilho rotativo no rotor
        const rGlowY = 181 + ((tempo * 25) % 20);
        ctx.beginPath();
        ctx.moveTo(472, rGlowY);
        ctx.lineTo(518, rGlowY);
        ctx.stroke();

        // Terminal do gerador na parede direita
        ctx.fillStyle = '#16a34a'; // placa verde
        ctx.fillRect(530, 180, 6, 22);
        ctx.strokeRect(530, 180, 6, 22);

        // 3 Isoladores cerâmicos vermelhos
        for (let ins = 0; ins < 3; ins++) {
            const iy = 184 + ins * 6;
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(536, iy - 2, 8, 4);
            ctx.strokeRect(536, iy - 2, 8, 4);

            // Cabo saindo do isolador até a torre de transmissão
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(544, iy);
            ctx.quadraticCurveTo(570, iy + 5, 610, 165 + ins * 8);
            ctx.stroke();
        }

        // Rótulo: GERADOR
        drawDiagramLabel(495, 168, 520, 115, 'GERADOR', 'center');

        // 13. TORRE DE TRANSMISSÃO E LINHA DE ELETRICIDADE (ELETRICIDADE)
        // Torre 1 (Principal): Base de concreto
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(600, 252, 60, 6);
        ctx.strokeRect(600, 252, 60, 6);

        // Treliça metálica de aço da torre 1
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        // Pernas principais
        ctx.moveTo(608, 252); ctx.lineTo(628, 120);
        ctx.moveTo(652, 252); ctx.lineTo(632, 120);
        // Braços cruzados no topo
        ctx.moveTo(615, 140); ctx.lineTo(645, 140);
        ctx.moveTo(610, 165); ctx.lineTo(650, 165);
        ctx.stroke();

        // Travessas em X da treliça
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let ty = 165; ty < 240; ty += 22) {
            ctx.moveTo(612 + (ty - 165) * 0.1, ty);
            ctx.lineTo(648 - (ty - 165) * 0.1, ty + 22);
            ctx.moveTo(648 - (ty - 165) * 0.1, ty);
            ctx.lineTo(612 + (ty - 165) * 0.1, ty + 22);
        }
        ctx.stroke();

        // Torre 2 (Distante, no topo da colina verde à direita)
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(815, 145); ctx.lineTo(825, 78);
        ctx.moveTo(837, 145); ctx.lineTo(827, 78);
        ctx.moveTo(818, 92);  ctx.lineTo(834, 92);
        ctx.moveTo(814, 108); ctx.lineTo(838, 108);
        ctx.stroke();

        // 3 Cabos de alta tensão suspensos entre a Torre 1 e a Torre 2
        for (let c = 0; c < 3; c++) {
            const startY = 165 + c * 8;
            const endY = 92 + c * 8;
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(650, startY);
            ctx.quadraticCurveTo(735, startY + 28, 818, endY);
            ctx.stroke();

            // Cabo continuando além da torre 2
            ctx.beginPath();
            ctx.moveTo(834, endY);
            ctx.quadraticCurveTo(860, endY + 12, 880, endY + 8);
            ctx.stroke();
        }

        // Pulsos de eletricidade viajando pelos fios
        powerLinePulses.forEach(p => {
            p.s = (p.s + 0.012) % 1;
            const px = 650 + p.s * (818 - 650);
            const py = (1 - p.s) * (1 - p.s) * 165 + 2 * (1 - p.s) * p.s * 193 + p.s * p.s * 92;
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(px, py, 2.8, 0, Math.PI * 2);
            ctx.fill();
        });

        // Rótulo: ELETRICIDADE
        drawDiagramLabel(650, 165, 665, 95, 'ELETRICIDADE', 'left');

        // 14. CONDENSADOR, SERPENTINA E CIRCUITO DE RESFRIAMENTO COM O LAGO
        // A) Tanque do condensador (no porão)
        ctx.fillStyle = '#ea580c';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        safeRoundRect(ctx, 345, 258, 120, 48, 6);
        ctx.fill();
        ctx.stroke();

        // Interior do condensador com gradiente térmico (vermelho em cima onde o vapor chega, azul na base)
        const gradCond = ctx.createLinearGradient(350, 262, 350, 302);
        gradCond.addColorStop(0, '#dc2626');   // vapor quente da exaustão da turbina
        gradCond.addColorStop(0.45, '#0284c7'); // névoa e gotículas condensando
        gradCond.addColorStop(1, '#1d4ed8');   // poço de condensado líquido
        ctx.fillStyle = gradCond;
        ctx.beginPath();
        safeRoundRect(ctx, 350, 262, 110, 40, 4);
        ctx.fill();

        // B) TUBULAÇÕES SÓLIDAS EXTERNAS ENTRE O CONDENSADOR E O LAGO (x = 465 até 692)
        // 1. Duto Superior de Retorno: ÁGUA QUENTE / MORNA (vermelho) retornando ao lago
        // Contorno externo preto
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(464, 265, 228, 10);
        // Preenchimento vermelho (água aquecida após resfriar o condensador)
        const gradHotPipe = ctx.createLinearGradient(465, 270, 692, 270);
        gradHotPipe.addColorStop(0, '#f97316'); // início alaranjado
        gradHotPipe.addColorStop(1, '#ef4444'); // vermelho intenso quente
        ctx.fillStyle = gradHotPipe;
        ctx.fillRect(465, 267, 227, 6);

        // Flange / saída na parede do lago (x = 692)
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(688, 264, 5, 12);
        ctx.strokeRect(688, 264, 5, 12);

        // 2. Duto Inferior de Captação: ÁGUA FRIA (azul) captada do fundo do lago
        // Contorno externo preto
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(464, 289, 228, 10);
        // Preenchimento azul límpido
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(465, 291, 227, 6);

        // Flange / ralo de entrada na parede do lago (x = 692)
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(688, 288, 5, 12);
        ctx.strokeRect(688, 288, 5, 12);

        // C) PLUMA TÉRMICA NO LAGO (Água quente dispersando na superfície do lago)
        const lakePlume = ctx.createRadialGradient(692, 270, 2, 712, 270, 36);
        lakePlume.addColorStop(0, 'rgba(239, 68, 68, 0.85)');
        lakePlume.addColorStop(0.35, 'rgba(249, 115, 22, 0.45)');
        lakePlume.addColorStop(0.75, 'rgba(2, 132, 199, 0.15)');
        lakePlume.addColorStop(1, 'rgba(2, 132, 199, 0)');
        ctx.fillStyle = lakePlume;
        ctx.beginPath();
        ctx.arc(712, 270, 36, 0, Math.PI * 2);
        ctx.fill();

        // Ondulações térmicas tênues na água do lago próximo à descarga
        for (let rw = 0; rw < 3; rw++) {
            const rRad = 8 + ((tempo * 12 + rw * 10) % 28);
            const rAlpha = Math.max(0, 0.5 - (rRad / 28) * 0.5);
            ctx.strokeStyle = `rgba(252, 165, 165, ${rAlpha})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(694, 270, rRad, -Math.PI * 0.45, Math.PI * 0.45);
            ctx.stroke();
        }

        // D) SERPENTINA DE RESFRIAMENTO DENTRO DO CONDENSADOR (Troca de calor)
        ctx.beginPath();
        ctx.moveTo(465, 294);
        ctx.lineTo(370, 294);
        ctx.arc(370, 288, 6, Math.PI * 0.5, Math.PI * 1.5, false);
        ctx.lineTo(445, 282);
        ctx.arc(445, 276, 6, Math.PI * 0.5, -Math.PI * 0.5, true);
        ctx.lineTo(465, 270);
        // Borda preta da tubulação da serpentina
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 7.5;
        ctx.stroke();
        // Núcleo líquido da serpentina (gradiente do azul frio ao vermelho quente)
        const gradSerp = ctx.createLinearGradient(370, 294, 465, 270);
        gradSerp.addColorStop(0, '#38bdf8');   // entra frio na base
        gradSerp.addColorStop(0.4, '#0284c7');
        gradSerp.addColorStop(0.7, '#fb923c'); // esquenta no meio
        gradSerp.addColorStop(1, '#ef4444');   // sai quente no topo
        ctx.strokeStyle = gradSerp;
        ctx.lineWidth = 4.2;
        ctx.stroke();

        // E) PARTÍCULAS DE ÁGUA NO CIRCUITO DO LAGO (Seguem 100% a tubulação em velocidade suave)
        // Comprimento total da trajetória: L = 322 + 18.85 + 75 + 18.85 + 247 = 681.7 px
        coolingWaterParticles.forEach(p => {
            p.s = (p.s + 0.0016 * (0.8 + (potTermicaMW / 250) * 0.4)) % 1;
            const d = p.s * 681.7;
            let wx, wy, col;
            if (d < 322) {
                // Segmento 1: Duto inferior vindo do lago (692 -> 370 na horizontal y = 294)
                wx = 692 - d;
                wy = 294;
                col = (wx > 465) ? '#60a5fa' : '#38bdf8'; // azul água fria
            } else if (d < 340.85) {
                // Segmento 2: Curva inferior na serpentina em x=370, subindo de y=294 para y=282
                const prog = (d - 322) / 18.85;
                wx = 370 - Math.sin(prog * Math.PI) * 6;
                wy = 294 - prog * 12;
                col = '#38bdf8';
            } else if (d < 415.85) {
                // Segmento 3: Passagem central da serpentina (370 -> 445 na horizontal y = 282)
                const rem = d - 340.85;
                wx = 370 + rem;
                wy = 282;
                col = (rem < 40) ? '#38bdf8' : '#fb923c'; // aquecendo
            } else if (d < 434.7) {
                // Segmento 4: Curva superior na serpentina em x=445, subindo de y=282 para y=270
                const prog = (d - 415.85) / 18.85;
                wx = 445 + Math.sin(prog * Math.PI) * 6;
                wy = 282 - prog * 12;
                col = '#f97316';
            } else {
                // Segmento 5: Duto superior retornando ao lago (445 -> 692 na horizontal y = 270)
                const rem = d - 434.7;
                wx = 445 + rem;
                wy = 270;
                col = (wx < 465) ? '#f97316' : '#ef4444'; // vermelho água quente voltando ao lago
            }
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(wx, wy, 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

        // Rótulos informativos com setas de sentido de fluxo
        // Água Quente (Retorno)
        ctx.fillStyle = '#ef4444';
        ctx.font = "bold 11px 'Segoe UI', Georgia, serif";
        ctx.textAlign = 'center';
        ctx.fillText('ÁGUA QUENTE (RETORNO) →', 578, 260);

        // Água Fria (Captação)
        ctx.fillStyle = '#0284c7';
        ctx.fillText('← ÁGUA FRIA (CAPTAÇÃO)', 578, 313);

        // 15. CICLO FECHADO RANKINE: RETORNO DE CONDENSADO PARA A CALDEIRA
        // Tubo de retorno rigorosamente ortogonal:
        // Sai da base do condensador (360, 302) -> desce a (360, 314) -> horizontal a (325, 314)
        // -> sobe verticalmente por (325, 275 bomba) até (325, 226) -> entra horizontal na caldeira em (296, 226)
        ctx.beginPath();
        ctx.moveTo(360, 302);
        ctx.lineTo(360, 314);
        ctx.lineTo(325, 314);
        ctx.lineTo(325, 226);
        ctx.lineTo(296, 226);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 10;
        ctx.lineCap = 'butt';
        ctx.lineJoin = 'miter';
        ctx.stroke();

        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 6;
        ctx.stroke();

        // Bomba de circulação / condensado (centrada exatamente no duto vertical em x=325, y=275)
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(325, 275, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rotor da bomba girando (4 pás azuis)
        ctx.save();
        ctx.translate(325, 275);
        ctx.rotate(tempo * 6);
        for (let bp = 0; bp < 4; bp++) {
            const bAng = (bp / 4) * Math.PI * 2;
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(bAng) * 7.8, Math.sin(bAng) * 7.8);
            ctx.stroke();
        }
        ctx.restore();

        // Cubo central da bomba
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(325, 275, 3, 0, Math.PI * 2);
        ctx.fill();

        // Rótulo da Bomba
        ctx.fillStyle = '#0f172a';
        ctx.font = "bold 9.5px 'Segoe UI', sans-serif";
        ctx.textAlign = 'right';
        ctx.fillText('BOMBA', 311, 278);

        // Gotículas de condensado circulando no ciclo fechado (100% no eixo da tubulação)
        // Comprimento total: 12 + 35 + 88 + 29 = 164 px
        condensateReturnParticles.forEach(p => {
            p.s = (p.s + 0.0020 * (0.8 + (potTermicaMW / 250) * 0.4)) % 1;
            const d = p.s * 164;
            let rx, ry;
            if (d < 12) {
                // Descendo da base do condensador
                rx = 360;
                ry = 302 + d;
            } else if (d < 47) {
                // Horizontal para a esquerda até o alinhamento da bomba
                rx = 360 - (d - 12);
                ry = 314;
            } else if (d < 135) {
                // Subindo pelo duto vertical e atravessando a bomba
                rx = 325;
                ry = 314 - (d - 47);
            } else {
                // Horizontal para a esquerda adentrando o fundo da caldeira
                rx = 325 - (d - 135);
                ry = 226;
            }
            ctx.fillStyle = '#93c5fd';
            ctx.beginPath();
            ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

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
            renderTermoeletrica(W, H);
        }
        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
}
