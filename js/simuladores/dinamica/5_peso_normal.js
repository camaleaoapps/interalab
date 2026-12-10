// js/simuladores/dinamica/5_peso_normal.js
// Simuladores Interativos do Módulo 5: Força Peso e Força Normal
// 1. Balança Gravitacional Interplanetária (Massa vs Peso)
// 2. Decomposição Vetorial no Plano Inclinado (Força Normal)

document.addEventListener('DOMContentLoaded', () => {
    initSimuladorGravidade();
    initSimuladorPlanoInclinado();
});

// ========================================================
// SIMULADOR 1: BALANÇA GRAVITACIONAL INTERPLANETÁRIA
// ========================================================
function initSimuladorGravidade() {
    const canvas = document.getElementById('canvas-gravidade');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const sliderMassa = document.getElementById('slider-massa-astro');
    const valMassaDisplay = document.getElementById('val-massa-astro');
    const astroBtns = document.querySelectorAll('.astro-btn');

    const displayMassa = document.getElementById('hud-massa');
    const displayGravidade = document.getElementById('hud-gravidade');
    const displayPeso = document.getElementById('hud-peso');
    const formulaCalculo = document.getElementById('formula-calculo-peso');
    const observacaoDidatica = document.getElementById('astro-obs-didatica');

    // Dados dos Astros
    const astros = {
        terra: {
            nome: "Terra",
            g: 9.8,
            corCeu: "#0f172a",
            corChao: "#15803d",
            corNome: "#38bdf8",
            detalhe: "Ao nível do mar na Terra, a gravidade padrão é de aproximadamente 9,8 m/s².",
            emoji: "🌍"
        },
        lua: {
            nome: "Lua",
            g: 1.6,
            corCeu: "#020617",
            corChao: "#64748b",
            corNome: "#cbd5e1",
            detalhe: "A Lua possui cerca de 1/6 da gravidade terrestre devido à sua menor massa.",
            emoji: "🌕"
        },
        marte: {
            nome: "Marte",
            g: 3.7,
            corCeu: "#2a1205",
            corChao: "#c2410c",
            corNome: "#fb923c",
            detalhe: "Marte possui massa intermediária, exercendo gravidade de aproximadamente 3,7 m/s².",
            emoji: "🔴"
        },
        jupiter: {
            nome: "Júpiter",
            g: 24.8,
            corCeu: "#3b1e08",
            corChao: "#d97706",
            corNome: "#facc15",
            detalhe: "O maior planeta do Sistema Solar possui campo gravitacional colossal (24,8 m/s²).",
            emoji: "🪐"
        }
    };

    let astroAtual = 'terra';
    let massaAtual = parseFloat(sliderMassa ? sliderMassa.value : 70);

    // Ajustar resolução para DPI alto
    function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }
    resizeCanvas();
    window.addEventListener('resize', () => {
        resizeCanvas();
        desenhar();
    });

    if (sliderMassa) {
        sliderMassa.addEventListener('input', (e) => {
            massaAtual = parseFloat(e.target.value);
            if (valMassaDisplay) valMassaDisplay.innerText = `${massaAtual} kg`;
            atualizarCalculos();
            desenhar();
        });
    }

    astroBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            astroBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            astroAtual = btn.getAttribute('data-astro');
            atualizarCalculos();
            desenhar();
        });
    });

    function atualizarCalculos() {
        const astro = astros[astroAtual];
        const peso = (massaAtual * astro.g).toFixed(1);

        if (displayMassa) displayMassa.innerText = `${massaAtual} kg`;
        if (displayGravidade) displayGravidade.innerText = `${astro.g} m/s²`;
        if (displayPeso) displayPeso.innerText = `${peso} N`;

        if (formulaCalculo) {
            formulaCalculo.innerHTML = `P = m · g &nbsp;➔&nbsp; P = <strong>${massaAtual} kg</strong> · <strong>${astro.g} m/s²</strong> = <span style="color: #38bdf8; font-weight: bold; font-size: 1.1rem;">${peso} N</span>`;
        }

        if (observacaoDidatica) {
            if (astroAtual === 'terra') {
                observacaoDidatica.innerHTML = `💡 <strong>Referência Terrestre:</strong> Com massa de <strong>${massaAtual} kg</strong>, a atração da Terra produz uma Força Peso de <strong>${peso} N</strong> dirigida ao centro da Terra.`;
            } else if (astroAtual === 'lua') {
                const pesoTerra = (massaAtual * astros.terra.g).toFixed(1);
                observacaoDidatica.innerHTML = `🌕 <strong>Exemplo do seu roteiro:</strong> Note que a massa do corpo continua sendo <strong>${massaAtual} kg</strong>! Mas na Lua seu peso cai de <strong>${pesoTerra} N</strong> para apenas <strong>${peso} N</strong> porque a gravidade lunar é 6 vezes menor.`;
            } else if (astroAtual === 'marte') {
                observacaoDidatica.innerHTML = `🔴 <strong>Em Marte:</strong> Com gravidade de 3,7 m/s², o peso de <strong>${peso} N</strong> é cerca de 38% do peso que ele teria na Terra. A inércia (massa) permanece exatamente <strong>${massaAtual} kg</strong>.`;
            } else if (astroAtual === 'jupiter') {
                observacaoDidatica.innerHTML = `🪐 <strong>Gravidade Extrema:</strong> Em Júpiter, o peso de <strong>${peso} N</strong> é mais que o dobro da Terra! Seria extremamente difícil levantar os próprios braços, embora a massa corporal continue <strong>${massaAtual} kg</strong>.`;
            }
        }
    }

    function desenhar() {
        const rect = canvas.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const astro = astros[astroAtual];
        const peso = massaAtual * astro.g;

        ctx.clearRect(0, 0, width, height);

        // Fundo do céu do astro
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, astro.corCeu);
        grad.addColorStop(0.75, "#0b0f19");
        grad.addColorStop(1, astro.corChao);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Estrelas de fundo
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        for (let i = 0; i < 25; i++) {
            const sx = ((i * 47) % width);
            const sy = ((i * 31) % (height * 0.6));
            ctx.fillRect(sx, sy, 1.5, 1.5);
        }

        // Chão do planeta
        const groundY = height - 40;
        ctx.fillStyle = astro.corChao;
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        ctx.lineTo(width, groundY);
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.fill();

        // Linha do horizonte
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        ctx.lineTo(width, groundY);
        ctx.stroke();

        // Suporte da Balança de Mola / Dinamômetro (Lado Esquerdo / Centro)
        const suporteX = width * 0.5;
        const suporteTopoY = 30;

        // Viga de sustentação no teto
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(suporteX - 45, suporteTopoY);
        ctx.lineTo(suporteX + 45, suporteTopoY);
        ctx.stroke();

        // Haste superior
        ctx.beginPath();
        ctx.moveTo(suporteX, suporteTopoY);
        ctx.lineTo(suporteX, suporteTopoY + 18);
        ctx.stroke();

        // Corpo do dinamômetro
        const dinoY = suporteTopoY + 18;
        const dinoW = 34;
        const dinoH = 80;
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(suporteX - dinoW / 2, dinoY, dinoW, dinoH, 6);
        ctx.fill();
        ctx.stroke();

        // Escala graduada no dinamômetro
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1;
        for (let y = dinoY + 10; y <= dinoY + dinoH - 10; y += 8) {
            ctx.beginPath();
            ctx.moveTo(suporteX - 10, y);
            ctx.lineTo(suporteX - 3, y);
            ctx.stroke();
        }

        // Deformação da Mola: proporcional ao Peso (0 a 3720 N max)
        const maxPesoPossivel = 150 * 24.8; // ~3720 N
        const deformacao = Math.min(100, Math.max(15, (peso / maxPesoPossivel) * 100));

        // Mola interna em zigue-zague
        const molaInicioY = dinoY + dinoH;
        const molaFimY = molaInicioY + deformacao;

        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(suporteX, molaInicioY);
        const segmentos = 8;
        const dy = (molaFimY - molaInicioY) / segmentos;
        for (let s = 1; s <= segmentos; s++) {
            const mx = (s % 2 === 1) ? suporteX + 8 : suporteX - 8;
            ctx.lineTo(mx, molaInicioY + s * dy);
        }
        ctx.lineTo(suporteX, molaFimY);
        ctx.stroke();

        // Gancho inferior
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(suporteX, molaFimY + 6, 6, Math.PI, 0);
        ctx.stroke();

        // O Objeto Suspenso (Bloco de massa m)
        const blocoW = 60 + (massaAtual / 150) * 30;
        const blocoH = 40 + (massaAtual / 150) * 20;
        const blocoY = molaFimY + 12;

        ctx.fillStyle = "#334155";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(suporteX - blocoW / 2, blocoY, blocoW, blocoH, 8);
        ctx.fill();
        ctx.stroke();

        // Texto da Massa no bloco
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`m = ${massaAtual} kg`, suporteX, blocoY + blocoH / 2);

        // VETOR FORÇA PESO (P) apontando verticalmente para baixo
        const vetorInicioY = blocoY + blocoH;
        const vetorTam = Math.min(75, Math.max(22, (peso / maxPesoPossivel) * 80 + 15));
        const vetorFimY = vetorInicioY + vetorTam;

        // Linha do vetor
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(suporteX, vetorInicioY);
        ctx.lineTo(suporteX, vetorFimY);
        ctx.stroke();

        // Ponta da seta
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.moveTo(suporteX, vetorFimY + 8);
        ctx.lineTo(suporteX - 6, vetorFimY);
        ctx.lineTo(suporteX + 6, vetorFimY);
        ctx.closePath();
        ctx.fill();

        // Rótulo do vetor
        ctx.fillStyle = "#fca5a5";
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`P = ${peso} N`, suporteX + 12, vetorInicioY + vetorTam / 2);

        // Selo do Planeta no Canto Superior Esquerdo
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(14, 14, 180, 52, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = astro.corNome;
        ctx.font = "bold 14px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`${astro.emoji} ${astro.nome}`, 24, 34);

        ctx.fillStyle = "#94a3b8";
        ctx.font = "11px system-ui, sans-serif";
        ctx.fillText(`g = ${astro.g} m/s²`, 24, 52);
    }

    atualizarCalculos();
    desenhar();
}


// ========================================================
// SIMULADOR 2: PLANO INCLINADO E FORÇA NORMAL
// ========================================================
function initSimuladorPlanoInclinado() {
    const canvas = document.getElementById('canvas-plano-inclinado');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const sliderAngulo = document.getElementById('slider-angulo-inclinacao');
    const valAnguloDisplay = document.getElementById('val-angulo-inclinacao');
    const sliderMassaPlano = document.getElementById('slider-massa-plano');
    const valMassaPlanoDisplay = document.getElementById('val-massa-plano');

    const valPesoDisplay = document.getElementById('hud-pi-peso');
    const valNormalDisplay = document.getElementById('hud-pi-normal');
    const valPxDisplay = document.getElementById('hud-pi-px');
    const obsInclinacao = document.getElementById('obs-inclinacao-didatica');

    let anguloGraus = parseFloat(sliderAngulo ? sliderAngulo.value : 30);
    let massaPlano = parseFloat(sliderMassaPlano ? sliderMassaPlano.value : 10);
    const g = 9.8;

    function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }
    resizeCanvas();
    window.addEventListener('resize', () => {
        resizeCanvas();
        desenhar();
    });

    if (sliderAngulo) {
        sliderAngulo.addEventListener('input', (e) => {
            anguloGraus = parseFloat(e.target.value);
            if (valAnguloDisplay) valAnguloDisplay.innerText = `${anguloGraus}°`;
            atualizarCalculos();
            desenhar();
        });
    }

    if (sliderMassaPlano) {
        sliderMassaPlano.addEventListener('input', (e) => {
            massaPlano = parseFloat(e.target.value);
            if (valMassaPlanoDisplay) valMassaPlanoDisplay.innerText = `${massaPlano} kg`;
            atualizarCalculos();
            desenhar();
        });
    }

    function atualizarCalculos() {
        const thetaRad = (anguloGraus * Math.PI) / 180;
        const peso = massaPlano * g;
        const normal = peso * Math.cos(thetaRad);
        const px = peso * Math.sin(thetaRad);

        if (valPesoDisplay) valPesoDisplay.innerText = `${peso.toFixed(1)} N`;
        if (valNormalDisplay) valNormalDisplay.innerText = `${normal.toFixed(1)} N`;
        if (valPxDisplay) valPxDisplay.innerText = `${px.toFixed(1)} N`;

        if (obsInclinacao) {
            if (anguloGraus === 0) {
                obsInclinacao.innerHTML = `🟢 <strong>Superfície Horizontal (θ = 0°):</strong> Situação 1 do seu documento! A Força Normal equilibra integralmente a Força Peso: <strong>N = P = ${peso.toFixed(1)} N</strong>. O bloco comprime a mesa com sua força total.`;
            } else if (anguloGraus > 0 && anguloGraus <= 45) {
                obsInclinacao.innerHTML = `📐 <strong>Plano Inclinado (θ = ${anguloGraus}°):</strong> O peso se decompõe. A Normal equilibra apenas a componente perpendicular <strong>Pᵧ = P · cos(${anguloGraus}°) = ${normal.toFixed(1)} N</strong>. A componente <strong>Pₓ = ${px.toFixed(1)} N</strong> tenta acelerar o bloco rampa abaixo.`;
            } else {
                obsInclinacao.innerHTML = `⚠️ <strong>Inclinação Alta (θ = ${anguloGraus}°):</strong> Como o ângulo é grande, cos(${anguloGraus}°) é muito pequeno. A força de compressão na rampa cai para <strong>${normal.toFixed(1)} N</strong> (quase nula), enquanto a força puxando para baixo (Pₓ) sobe para <strong>${px.toFixed(1)} N</strong>!`;
            }
        }
    }

    function desenhar() {
        const rect = canvas.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        ctx.clearRect(0, 0, width, height);

        // Fundo do laboratório
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, width, height);

        // Grade sutil de fundo
        ctx.strokeStyle = "rgba(51, 65, 85, 0.3)";
        ctx.lineWidth = 1;
        for (let x = 0; x < width; x += 30) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let y = 0; y < height; y += 30) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        const thetaRad = (anguloGraus * Math.PI) / 180;
        const peso = massaPlano * g;
        const normal = peso * Math.cos(thetaRad);
        const px = peso * Math.sin(thetaRad);

        // Dimensões da rampa
        const rampaOrigemX = width * 0.12;
        const rampaOrigemY = height - 50;
        const rampaComprimento = width * 0.74;

        const rampaFimX = rampaOrigemX + rampaComprimento * Math.cos(thetaRad);
        const rampaFimY = rampaOrigemY - rampaComprimento * Math.sin(thetaRad);

        // Desenhar a cunha/rampa
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(rampaOrigemX, rampaOrigemY);
        ctx.lineTo(rampaFimX, rampaFimY);
        ctx.lineTo(rampaFimX, rampaOrigemY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Linha do solo horizontal pontilhada
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(rampaOrigemX, rampaOrigemY);
        ctx.lineTo(rampaOrigemX + rampaComprimento, rampaOrigemY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Arco do ângulo θ na base
        if (anguloGraus > 0) {
            ctx.strokeStyle = "#facc15";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(rampaOrigemX, rampaOrigemY, 40, -thetaRad, 0);
            ctx.stroke();

            ctx.fillStyle = "#facc15";
            ctx.font = "bold 12px system-ui, sans-serif";
            ctx.fillText(`θ = ${anguloGraus}°`, rampaOrigemX + 48, rampaOrigemY - 10);
        }

        // Posição do Bloco (no meio da rampa)
        const distAoLongoDaRampa = rampaComprimento * 0.52;
        const blocoBaseX = rampaOrigemX + distAoLongoDaRampa * Math.cos(thetaRad);
        const blocoBaseY = rampaOrigemY - distAoLongoDaRampa * Math.sin(thetaRad);

        const blocoW = 56;
        const blocoH = 38;

        // Salvar estado e transformar coordenadas para o sistema da rampa
        ctx.save();
        ctx.translate(blocoBaseX, blocoBaseY);
        ctx.rotate(-thetaRad);

        // Bloco apoiado na rampa
        ctx.fillStyle = "#334155";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-blocoW / 2, -blocoH, blocoW, blocoH, 5);
        ctx.fill();
        ctx.stroke();

        // Rótulo da massa no bloco
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${massaPlano} kg`, 0, -blocoH / 2);

        // Centro de massa do bloco no sistema local
        const cmX = 0;
        const cmY = -blocoH / 2;

        // VETOR FORÇA NORMAL (N): Perpendicular à rampa para CIMA (eixo Y local negativo)
        const fatorEscala = 0.22;
        const tamNormal = Math.max(12, normal * fatorEscala);

        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cmX, cmY);
        ctx.lineTo(cmX, cmY - tamNormal);
        ctx.stroke();

        // Ponta de seta da Normal
        ctx.fillStyle = "#10b981";
        ctx.beginPath();
        ctx.moveTo(cmX, cmY - tamNormal - 7);
        ctx.lineTo(cmX - 5, cmY - tamNormal);
        ctx.lineTo(cmX + 5, cmY - tamNormal);
        ctx.closePath();
        ctx.fill();

        // Rótulo da Normal
        ctx.fillStyle = "#6ee7b7";
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`N = ${normal.toFixed(1)} N`, cmX + 8, cmY - tamNormal / 2);

        // Marcador de ângulo reto (90°) da Normal com a superfície da rampa
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-8, 0, 8, -8);
        ctx.fillStyle = "#10b981";
        ctx.beginPath();
        ctx.arc(-4, -4, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // VETOR P_y (Componente perpendicular do peso para BAIXO): exatamente oposta à Normal
        if (anguloGraus > 0) {
            ctx.strokeStyle = "#fb923c";
            ctx.lineWidth = 2;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(cmX, cmY);
            ctx.lineTo(cmX, cmY + tamNormal);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = "#fb923c";
            ctx.font = "11px system-ui, sans-serif";
            ctx.fillText(`Pᵧ = ${normal.toFixed(1)} N`, cmX + 8, cmY + tamNormal / 2);

            // VETOR P_x (Componente paralela do peso descendo a rampa)
            const tamPx = Math.max(8, px * fatorEscala);
            ctx.strokeStyle = "#f59e0b";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(cmX, cmY);
            ctx.lineTo(cmX - tamPx, cmY);
            ctx.stroke();

            // Seta de P_x
            ctx.fillStyle = "#f59e0b";
            ctx.beginPath();
            ctx.moveTo(cmX - tamPx - 6, cmY);
            ctx.lineTo(cmX - tamPx, cmY - 4);
            ctx.lineTo(cmX - tamPx, cmY + 4);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#fcd34d";
            ctx.font = "11px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(`Pₓ = ${px.toFixed(1)} N`, cmX - tamPx / 2, cmY + 14);
        }

        ctx.restore();

        // VETOR FORÇA PESO (P) REAL: Sempre na vertical global para baixo!
        // Calculamos a posição global do centro de massa do bloco:
        const globalCmX = blocoBaseX + (blocoH / 2) * Math.sin(thetaRad);
        const globalCmY = blocoBaseY - (blocoH / 2) * Math.cos(thetaRad);

        const tamPeso = Math.max(16, peso * fatorEscala);

        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(globalCmX, globalCmY);
        ctx.lineTo(globalCmX, globalCmY + tamPeso);
        ctx.stroke();

        // Ponta da seta do Peso
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.moveTo(globalCmX, globalCmY + tamPeso + 8);
        ctx.lineTo(globalCmX - 5, globalCmY + tamPeso);
        ctx.lineTo(globalCmX + 5, globalCmY + tamPeso);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#fca5a5";
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`P = ${peso.toFixed(1)} N`, globalCmX + 10, globalCmY + tamPeso / 2);
    }

    atualizarCalculos();
    desenhar();
}
