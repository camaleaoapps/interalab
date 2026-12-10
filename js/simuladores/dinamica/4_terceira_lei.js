// js/simuladores/dinamica/4_terceira_lei.js
// Simulador Multi-Cenário da Terceira Lei de Newton (Ação e Reação)
// Ajustado para Câmera Lenta didática e física suave

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('canvas-container-4');
    if (!container) return;

    // Criar o elemento Canvas dinamicamente
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    let width = container.clientWidth || 800;
    let height = container.clientHeight || 380;
    canvas.width = width;
    canvas.height = height;

    // Elementos da UI
    const tabBtns = document.querySelectorAll('.scenario-tab-btn');
    const sliderForca = document.getElementById('slider-forca');
    const valorForca = document.getElementById('valor-slider-forca');
    const labelSliderForca = document.getElementById('label-slider-forca');
    const btnAcao = document.getElementById('btn-acao-principal');
    const btnReset = document.getElementById('btn-reset-cenario');

    // Cartão Didático
    const didacticTitle = document.getElementById('didactic-title');
    const didacticDesc = document.getElementById('didactic-desc');
    const didacticAcao = document.getElementById('didactic-acao');
    const didacticReacao = document.getElementById('didactic-reacao');
    const didacticAceleracao = document.getElementById('didactic-aceleracao');
    const didacticAceleracaoTitle = document.getElementById('didactic-aceleracao-title');

    let activeScenario = 'foguete'; // 'foguete', 'barco', 'canhao'
    let animFrameId = null;

    // ==========================================
    // DADOS DIDÁTICOS DOS CENÁRIOS
    // ==========================================
    const cenariosInfo = {
        foguete: {
            titulo: '🚀 Cenário 1: Propulsão de Foguete e a Inércia no Vácuo',
            desc: 'Observe as duas etapas fundamentais da física: a aceleração por Ação e Reação e o movimento posterior por Inércia.',
            acao: 'O motor queima combustível e expele os gases em altíssima velocidade para baixo (↓).',
            reacao: 'Os gases empurram a câmara do motor e o foguete para cima com força de mesma intensidade (↑).',
            aceleracaoTitle: 'Por que acelerações e velocidades diferentes?',
            aceleracao: 'Pela <strong>2ª Lei de Newton (a = F / m)</strong>: a força nos gases e no foguete é rigorosamente a mesma! Porém:<br><br>• <strong>Gases expelidos (massa minúscula):</strong> sofrem aceleração gigantesca, sendo ejetados a milhares de km/h para baixo.<br>• <strong>Foguete (massa enorme):</strong> sofre uma aceleração bem menor e gradual para cima (e quanto maior a força no slider, maior a aceleração).<br>• <strong>No vácuo (Inércia - 1ª Lei):</strong> ao esgotar o combustível, a força cessa (F = 0) e o foguete viaja eternamente em velocidade constante.',
            labelBtn: '🚀 Lançar Foguete',
            labelSlider: 'Força de Empuxo dos Motores (N):',
            minForca: 200,
            maxForca: 1500,
            valPadrao: 600
        },
        barco: {
            titulo: '🚣 Cenário 2: Barco a Remo na Água e a Câmera Seguidora',
            desc: 'Para um barco se mover para frente na água, o remador precisa realizar uma força contra o meio em que está navegando. A câmera acompanha o movimento do barco pela lagoa!',
            acao: 'As pás dos remos empurram a água para trás (←).',
            reacao: 'A água, resistindo ao movimento das pás, empurra os remos e o barco para a frente (→).',
            aceleracaoTitle: 'Por que acelerações e velocidades diferentes?',
            aceleracao: 'Pela <strong>2ª Lei de Newton (a = F / m)</strong>: a força aplicada na água e no barco tem exatamente a mesma intensidade! Porém:<br><br>• <strong>Água (massa pequena):</strong> a porção de água atingida pelo remo sofre aceleração instantânea enorme, sendo jogada velozmente para trás.<br>• <strong>Barco + Remador (massa de ~100 kg):</strong> sob a mesma força, o conjunto sofre uma aceleração bem menor, ganhando velocidade de forma gradual a cada remada.<br>• <strong>Ao Parar de Remar (Inércia - 1ª Lei):</strong> a força motora cessa, mas o barco não para na hora! Ele continua deslizando para frente, perdendo velocidade aos poucos pelo atrito com a água.',
            labelBtn: '🚣 Começar a Remar',
            labelSlider: 'Força da Remada (N):',
            minForca: 100,
            maxForca: 800,
            valPadrao: 400
        },
        canhao: {
            titulo: '💣 Cenário 3: Disparo de Canhão e a Força de Recuo',
            desc: 'Quando a pólvora queima dentro do tubo, os gases em expansão empurram tudo o que encontram pela frente e por trás.',
            acao: 'A explosão empurra a bala de canhão com enorme força para a frente (→).',
            reacao: 'A bala empurra o canhão com exatamente a mesma força para trás (←), causando o "tranco" (recuo).',
            aceleracaoTitle: 'Por que acelerações e velocidades diferentes?',
            aceleracao: 'Pela <strong>2ª Lei de Newton (a = F / m)</strong>: a força na bala e no canhão é rigorosamente a mesma! Porém:<br><br>• <strong>Bala (massa de 5 kg):</strong> por ter massa pequena, atinge aceleração altíssima e dispara em altíssima velocidade para a frente.<br>• <strong>Canhão (massa de 500 kg):</strong> por ter massa 100 vezes maior, sofre aceleração muito pequena, apenas rolando um pouco para trás sobre as rodas.',
            labelBtn: '💣 Disparar Canhão',
            labelSlider: 'Potência da Carga de Pólvora (N):',
            minForca: 300,
            maxForca: 2000,
            valPadrao: 900
        }
    };

    // ==========================================
    // SISTEMA DE PARTÍCULAS EM CÂMERA LENTA
    // ==========================================
    let particles = [];

    function addParticle(x, y, vx, vy, color, size, life) {
        particles.push({ x, y, vx, vy, color, size, life, maxLife: life });
    }

    function updateAndDrawParticles() {
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life--;

            const alpha = Math.max(0, p.life / p.maxLife);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (1 + (1 - alpha) * 0.5), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            if (p.life <= 0) {
                particles.splice(i, 1);
            }
        }
    }

    // ==========================================
    // CENÁRIO 1: FOGUETE ESPACIAL (Câmera Seguidora, Queima de Combustível e Inércia até 100.000m)
    // ==========================================
    const MAX_ALTITUDE = 100000; // 100 mil metros (100 km - Linha de Kármán)

    const rocket = {
        x: width / 2,
        y: height - 100, // posição na tela
        altitude: 0,     // altitude simulada (metros)
        vy: 0,           // velocidade vertical simulada
        status: 'ready', // 'ready', 'burning', 'cruising', 'limit_reached'
        fuel: 100,       // porcentagem de combustível (100% -> 0%)
        cameraY: 0
    };

    function resetRocket() {
        rocket.x = width / 2;
        rocket.y = height - 100;
        rocket.altitude = 0;
        rocket.vy = 0;
        rocket.status = 'ready';
        rocket.fuel = 100;
        rocket.cameraY = 0;
        particles = [];
        if (activeScenario === 'foguete') {
            btnAcao.disabled = false;
            btnAcao.style.opacity = '1';
            btnAcao.style.background = '#10b981';
            btnAcao.style.boxShadow = '0 4px 10px rgba(16, 185, 129, 0.3)';
            btnAcao.innerText = cenariosInfo.foguete.labelBtn;
        }
    }

    function updateRocket() {
        if (rocket.status === 'burning') {
            const forca = parseInt(sliderForca.value);

            // Consumo de combustível em câmera lenta (dura cerca de 5 segundos)
            rocket.fuel -= 0.35;

            // Aceleração puramente proporcional à força aplicada (a = F / m)
            // Em 200N -> slowMoAcc = 0.009 | Em 1500N -> slowMoAcc = 0.0675 (7.5x maior!)
            const slowMoAcc = (forca / 1000) * 0.045;
            rocket.vy += slowMoAcc;

            // Avançar altitude calibrada proporcionalmente à velocidade
            rocket.altitude += rocket.vy * 55;

            // Partículas de exaustão: intensidade, tamanho e velocidade proporcionais à força
            const particleChance = 0.32 - (forca / 1500) * 0.28;
            if (Math.random() > particleChance) {
                const flameSpeed = 1.0 + (forca / 1500) * 4.0;
                const flameSpread = 8 + (forca / 1500) * 16;
                addParticle(
                    rocket.x + (Math.random() - 0.5) * flameSpread,
                    rocket.y + 36,
                    (Math.random() - 0.5) * (1.0 + (forca / 1500) * 2.0),
                    flameSpeed + Math.random() * 2.0,
                    Math.random() > 0.4 ? '#f97316' : '#facc15',
                    4 + (forca / 1500) * 6 + Math.random() * 4,
                    35 + Math.floor((forca / 1500) * 25)
                );
            }
            if (Math.random() > 0.25) {
                addParticle(
                    rocket.x + (Math.random() - 0.5) * (12 + (forca / 1500) * 22),
                    rocket.y + 45,
                    (Math.random() - 0.5) * 2.0,
                    1.0 + Math.random() * 1.5,
                    'rgba(203, 213, 225, 0.5)',
                    6 + (forca / 1500) * 8 + Math.random() * 6,
                    55
                );
            }

            // O combustível esgotou!
            if (rocket.fuel <= 0) {
                rocket.fuel = 0;
                rocket.status = 'cruising'; // Transição para velocidade constante (1ª Lei)!
                btnAcao.innerText = '⚡ Inércia: v = const';
            }
        } else if (rocket.status === 'cruising') {
            // VELOCIDADE RIGOROSAMENTE CONSTANTE (1ª Lei de Newton / Inércia no Vácuo)
            // Sem aceleração! O foguete sobe em velocidade uniforme até o limite de 100.000 m
            rocket.altitude += rocket.vy * 55;

            // Atingiu o limite de 100 mil metros (100 km - Linha de Kármán)
            if (rocket.altitude >= MAX_ALTITUDE) {
                rocket.altitude = MAX_ALTITUDE;
                rocket.status = 'limit_reached';
                btnAcao.innerText = '🔄 Novo Lançamento';
                btnAcao.disabled = false;
                btnAcao.style.opacity = '1';
            }
        }

        // Câmera acompanha o foguete enquanto voa, proporcionalmente à velocidade real!
        if (rocket.status === 'burning' || rocket.status === 'cruising' || rocket.status === 'limit_reached') {
            const targetScreenY = height * 0.55;
            if (rocket.y > targetScreenY) {
                const liftoffSpeed = Math.max(0.4, rocket.vy * 0.35);
                rocket.y -= liftoffSpeed;
            } else {
                rocket.y = targetScreenY;
            }
            rocket.cameraY = rocket.altitude;
        }
    }

    function drawRocketScene() {
        // Transição de Céu / Atmosfera / Espaço conforme a altitude sobe
        // 0 a 800m: Azul claro da atmosfera
        // 800 a 2500m: Azul escuro estratosférico
        // > 2500m: Espaço profundo negro com estrelas
        const altRatio = Math.min(1, rocket.altitude / 3000);

        const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
        if (altRatio < 0.35) {
            skyGrad.addColorStop(0, '#0284c7');
            skyGrad.addColorStop(0.6, '#38bdf8');
            skyGrad.addColorStop(1, '#bae6fd');
        } else if (altRatio < 0.7) {
            skyGrad.addColorStop(0, '#020617');
            skyGrad.addColorStop(0.4, '#0f172a');
            skyGrad.addColorStop(1, '#0284c7');
        } else {
            skyGrad.addColorStop(0, '#020617');
            skyGrad.addColorStop(0.6, '#0b0f19');
            skyGrad.addColorStop(1, '#0f172a');
        }
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, height);

        // Estrelas cintilantes ao fundo (descem em parallax conforme o foguete sobe)
        if (altRatio > 0.2) {
            ctx.save();
            ctx.globalAlpha = Math.min(1, (altRatio - 0.2) / 0.5);
            ctx.fillStyle = '#ffffff';
            for (let i = 0; i < 55; i++) {
                let sx = (i * 97) % width;
                let sy = ((i * 59) + (rocket.cameraY * 0.12)) % height;
                if (sy < 0) sy += height;
                ctx.fillRect(sx, sy, (i % 3 === 0) ? 2 : 1.2, (i % 3 === 0) ? 2 : 1.2);
            }
            ctx.restore();
        }

        // Nuvens baixas passando para baixo (altitudes entre 300m e 1500m)
        drawClouds(rocket.cameraY);

        // Base de Lançamento e Solo (desce na tela conforme a câmera sobe)
        const groundY = (height - 30) + (rocket.cameraY * 0.35);
        if (groundY < height + 250) {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, groundY, width, height + 100);

            // Grama e solo
            ctx.fillStyle = '#16a34a';
            ctx.fillRect(0, groundY, width, 8);

            // Plataforma
            ctx.fillStyle = '#475569';
            ctx.fillRect(width / 2 - 80, groundY - 12, 160, 14);

            // Torre de lançamento
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 3;
            ctx.beginPath();
            const tx = width / 2 - 70;
            ctx.moveTo(tx, groundY - 12);
            ctx.lineTo(tx, groundY - 210);
            ctx.lineTo(tx + 25, groundY - 210);
            ctx.moveTo(tx, groundY - 140);
            ctx.lineTo(tx + 35, groundY - 140);
            ctx.moveTo(tx, groundY - 70);
            ctx.lineTo(tx + 35, groundY - 70);
            ctx.stroke();
        }

        // Partículas de fumaça e fogo
        updateAndDrawParticles();

        // Desenhar Foguete
        ctx.save();
        ctx.translate(rocket.x, rocket.y);

        // Corpo cilíndrico
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(0, -50); // Bico
        ctx.lineTo(16, -20);
        ctx.lineTo(16, 30);
        ctx.lineTo(-16, 30);
        ctx.lineTo(-16, -20);
        ctx.closePath();
        ctx.fill();

        // Bico vermelho aerodinâmico
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(0, -50);
        ctx.lineTo(12, -26);
        ctx.lineTo(-12, -26);
        ctx.closePath();
        ctx.fill();

        // Janela da cabine
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.arc(0, -10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Faixa azul
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(-16, 8, 32, 6);

        // Aletas / Asas estabilizadoras
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(-16, 12);
        ctx.lineTo(-30, 36);
        ctx.lineTo(-16, 34);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(16, 12);
        ctx.lineTo(30, 36);
        ctx.lineTo(16, 34);
        ctx.closePath();
        ctx.fill();

        // Bocal da turbina
        ctx.fillStyle = '#334155';
        ctx.fillRect(-10, 30, 20, 8);

        ctx.restore();

        // VETORES DIDÁTICOS DE AÇÃO E REAÇÃO (Apenas enquanto o motor queima)
        if (rocket.status === 'burning') {
            const forcaN = parseInt(sliderForca.value);
            // Comprimento da seta proporcional à força (200N -> 35px | 1500N -> 105px)
            const arrowLen = 30 + (forcaN / 1500) * 75;

            // VETOR REAÇÃO: No Foguete (Aponta para CIMA ↑ Azul)
            drawVector(
                rocket.x,
                rocket.y - 65,
                0,
                -arrowLen,
                '#38bdf8',
                `F_reação = ${forcaN} N (Gases empurram o Foguete ↑)`
            );

            // VETOR AÇÃO: Nos Gases (Aponta para BAIXO ↓ Vermelho)
            drawVector(
                rocket.x,
                rocket.y + 45,
                0,
                arrowLen,
                '#ef4444',
                `F_ação = ${forcaN} N (Motor empurra os Gases ↓)`
            );
        } else if (rocket.status === 'cruising' || rocket.status === 'limit_reached') {
            // Em velocidade constante por Inércia, destacar que Força = 0
            drawZeroForceBadge(rocket.x, rocket.y - 70);
        }

        // Se o limite de 100.000m (Linha de Kármán) foi alcançado, desenhar o card explicativo
        if (rocket.status === 'limit_reached') {
            drawLimitReachedCard();
        }

        // Painel Superior de Telemetria (Combustível, Altitude, Velocidade)
        drawRocketHUD();

        drawSlowMoBadge();
    }

    // Card Explicativo de Limite da Simulação (100.000m - Linha de Kármán)
    function drawLimitReachedCard() {
        ctx.save();
        const cardW = Math.min(540, width - 40);
        const cardH = 155;
        const cardX = (width - cardW) / 2;
        const cardY = height * 0.22;

        // Fundo com borda brilhante
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(cardX, cardY, cardW, cardH);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.strokeRect(cardX, cardY, cardW, cardH);

        // Título
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🛰️ LIMITE DA SIMULAÇÃO: 100.000 m (100 km)', width / 2, cardY + 28);

        // Subtítulo
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('🌍 Linha de Kármán: O foguete alcançou a fronteira oficial do espaço sideral!', width / 2, cardY + 52);

        // Texto explicativo de física
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '12px sans-serif';
        const speedKmh = (rocket.vy * 120).toFixed(0);
        ctx.fillText(`• Força do Motor: 0 N (Combustível Esgotado)  |  Velocidade: ${speedKmh} km/h [CONSTANTE]`, width / 2, cardY + 78);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px sans-serif';
        ctx.fillText('Pela 1ª Lei de Newton (Inércia), sem atrito nem resistência do ar no vácuo espacial,', width / 2, cardY + 102);
        ctx.fillText('o foguete continuará viajando eternamente a esta mesma velocidade pelo cosmos!', width / 2, cardY + 118);

        // Instrução para reiniciar
        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('Clique em "Novo Lançamento" ou "Reiniciar" para testar outra força.', width / 2, cardY + 140);

        ctx.restore();
    }

    // Desenhar nuvens que passam para baixo
    function drawClouds(cameraY) {
        ctx.save();
        for (let i = 0; i < 4; i++) {
            let cloudAltitude = 400 + i * 400; // altitude onde a nuvem está
            // Posição na tela baseada na altitude da nuvem e camera
            let cloudY = (height * 0.5) + (cloudAltitude - cameraY) * 0.45;
            if (cloudY > -60 && cloudY < height + 60) {
                let cloudX = 80 + i * 190;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
                ctx.beginPath();
                ctx.arc(cloudX, cloudY, 28, 0, Math.PI * 2);
                ctx.arc(cloudX + 22, cloudY - 8, 22, 0, Math.PI * 2);
                ctx.arc(cloudX + 44, cloudY, 26, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();
    }

    // Badge de Força Resultante Nula na Inércia
    function drawZeroForceBadge(x, y) {
        ctx.save();
        ctx.font = 'bold 12px sans-serif';
        const label = '⚡ Força do Motor = 0 N  ➔  Velocidade Constante (1ª Lei: Inércia!)';
        const tw = ctx.measureText(label).width;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(x - tw / 2 - 10, y - 14, tw + 20, 26);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x - tw / 2 - 10, y - 14, tw + 20, 26);

        ctx.fillStyle = '#10b981';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y + 4);
        ctx.restore();
    }

    // HUD Superior de Telemetria do Foguete
    function drawRocketHUD() {
        ctx.save();
        // Fundo do HUD
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.fillRect(15, 10, 340, 88);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(15, 10, 340, 88);

        // Barra de Combustível
        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`Combustível: ${rocket.fuel.toFixed(0)}%`, 25, 26);

        // Desenhar Barra de Combustível
        ctx.fillStyle = '#334155';
        ctx.fillRect(135, 16, 120, 11);
        const fuelColor = rocket.fuel > 25 ? '#10b981' : '#ef4444';
        ctx.fillStyle = fuelColor;
        ctx.fillRect(135, 16, 120 * (rocket.fuel / 100), 11);

        // Altitude com indicação do limite de 100.000m
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`Altitude:`, 25, 46);
        ctx.fillStyle = rocket.status === 'limit_reached' ? '#38bdf8' : '#f8fafc';
        ctx.font = 'bold 12px sans-serif';
        const altText = rocket.status === 'limit_reached' 
            ? `100.000 m (LIMITE ATINGIDO - 100 km)` 
            : `${rocket.altitude.toFixed(0)} m / 100.000 m`;
        ctx.fillText(altText, 85, 46);

        // Velocidade e Estado
        const speedKmh = (rocket.vy * 120).toFixed(0);
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(`Velocidade:`, 25, 66);

        if (rocket.status === 'burning') {
            ctx.fillStyle = '#38bdf8';
            ctx.fillText(`${speedKmh} km/h (Acelerando...)`, 95, 66);
        } else if (rocket.status === 'cruising') {
            ctx.fillStyle = '#10b981';
            ctx.fillText(`${speedKmh} km/h [CONSTANTE]`, 95, 66);
        } else if (rocket.status === 'limit_reached') {
            ctx.fillStyle = '#facc15';
            ctx.fillText(`${speedKmh} km/h [CONSTANTE NO VÁCUO]`, 95, 66);
        } else {
            ctx.fillStyle = '#94a3b8';
            ctx.fillText(`0 km/h (Em Repouso)`, 95, 66);
        }

        // Barra de Progresso de Altitude até 100.000m
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(25, 78, 310, 6);
        ctx.fillStyle = rocket.status === 'limit_reached' ? '#10b981' : '#38bdf8';
        ctx.fillRect(25, 78, 310 * Math.min(1, rocket.altitude / MAX_ALTITUDE), 6);

        ctx.restore();
    }

    // ==========================================
    // CENÁRIO 2: BARCO A REMO (Remada Contínua e Câmera Seguidora)
    // ==========================================
    const boat = {
        x: 120,           // Posição na tela (inicia próximo ao píer)
        y: height - 120,  // Altura na água
        vx: 0,            // Velocidade em px/frame
        rowProgress: 0,   // Ciclo da remada (0 a 1)
        isRowing: false,  // Estado ativo de remada
        waveTime: 0,      // Tempo para oscilação das ondas
        distance: 0,      // Distância percorrida em metros
        cameraX: 0,       // Deslocamento da câmera no mundo
        cameraVx: 0,      // Velocidade de deslocamento da câmera
        isCameraTracking: false // Flag de câmera acompanhando
    };

    function resetBoat() {
        boat.x = 120;
        boat.y = height - 120;
        boat.vx = 0;
        boat.rowProgress = 0;
        boat.isRowing = false;
        boat.distance = 0;
        boat.cameraX = 0;
        boat.cameraVx = 0;
        boat.isCameraTracking = false;
        particles = [];
        if (activeScenario === 'barco') {
            btnAcao.disabled = false;
            btnAcao.style.opacity = '1';
            btnAcao.style.background = '#10b981';
            btnAcao.style.boxShadow = '0 4px 10px rgba(16, 185, 129, 0.3)';
            btnAcao.innerText = cenariosInfo.barco.labelBtn;
        }
    }

    function updateBoat() {
        boat.waveTime += 0.025; // Animação sutil das ondas

        const forca = parseInt(sliderForca.value);

        if (boat.isRowing) {
            // Ciclo de remada suave e cadenciado (câmera lenta didática)
            boat.rowProgress += 0.016; // ~60 quadros por ciclo (~1 segundo por remada)

            // Loop contínuo: quando completa um ciclo de remada, inicia o próximo sem parar!
            if (boat.rowProgress >= 1) {
                boat.rowProgress = 0;
            }

            // FASE DE PROPULSÃO (Drive): as pás dos remos empurram a água para trás
            // Ocorre entre 0.20 e 0.70 do ciclo da remada
            if (boat.rowProgress >= 0.20 && boat.rowProgress <= 0.70) {
                // Perfil de força senoidal: zero no início, máximo no centro da puxada, zero no final
                const driveFactor = Math.sin(((boat.rowProgress - 0.20) / 0.50) * Math.PI);

                // Aceleração proporcional à força configurada no slider (a = F / m)
                // O barco ganha velocidade gradualmente com cada remada!
                const strokeAcc = (forca / 800) * 0.042 * driveFactor;
                boat.vx += strokeAcc;

                // Respingos de água lançados para trás (←) pela pá do remo
                const splashChance = 0.45 - (forca / 800) * 0.25;
                if (Math.random() > splashChance) {
                    const splashSpeed = 1.0 + (forca / 800) * 2.5;
                    addParticle(
                        boat.x - 28 - Math.random() * 8,
                        boat.y + 16 + Math.random() * 6,
                        -splashSpeed - Math.random() * 1.5,
                        (Math.random() - 0.5) * 1.6,
                        '#e0f2fe',
                        3 + (forca / 800) * 3 + Math.random() * 2,
                        28
                    );
                }
            } else {
                // FASE DE RECUPERAÇÃO (Recovery): remos retornam pelo ar à frente
                boat.vx *= 0.996; // Leve desaceleração hidrodinâmica durante o retorno
            }

            // Limite de velocidade de cruzeiro proporcional à força do remador
            const maxSpeed = 1.2 + (forca / 800) * 3.2; // Entre ~4.3 km/h e ~15.8 km/h
            if (boat.vx > maxSpeed) {
                boat.vx = maxSpeed;
            }

        } else {
            // QUANDO O USUÁRIO CLICA EM 'PARAR DE REMAR':
            // Remos retornam suavemente para a posição neutra de repouso
            if (boat.rowProgress > 0) {
                boat.rowProgress += 0.02;
                if (boat.rowProgress >= 1) boat.rowProgress = 0;
            }

            // O BARCO CONTINUA DESLIZANDO PELA INÉRCIA (1ª Lei de Newton)
            // A resistência/atrito da água dissipa gradualmente a velocidade (desaceleração suave)
            boat.vx *= 0.991;

            if (boat.vx < 0.015) {
                boat.vx = 0;
                if (activeScenario === 'barco') {
                    btnAcao.innerText = cenariosInfo.barco.labelBtn; // '🚣 Começar a Remar'
                    btnAcao.style.background = '#10b981';
                    btnAcao.style.boxShadow = '0 4px 10px rgba(16, 185, 129, 0.3)';
                }
            }
        }

        // CÂMERA ACOMPANHANDO O BARCO:
        // Posição de enquadramento ideal: 35% da largura da tela (deixa visão panorâmica à frente)
        const targetScreenX = width * 0.35;

        if (boat.x < targetScreenX) {
            // Barco parte da margem/píer até atingir a posição de enquadramento da câmera
            boat.x += boat.vx;
            boat.isCameraTracking = false;
            boat.cameraVx = 0;
        } else {
            // A câmera passa a acompanhar o barco continuamente!
            boat.x = targetScreenX;
            boat.isCameraTracking = true;
            boat.cameraVx = boat.vx;
            boat.cameraX += boat.vx;
        }

        // Atualizar distância percorrida em metros
        boat.distance += boat.vx * 0.28;

        // Se a câmera estiver acompanhando o barco, partículas na água recuam relativamente
        if (boat.isCameraTracking && boat.cameraVx > 0) {
            for (let i = 0; i < particles.length; i++) {
                particles[i].x -= boat.cameraVx;
            }
        }
    }

    // Desenhar nuvens com parallax no lago
    function drawBoatClouds(cameraX) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.50)';
        for (let i = 0; i < 5; i++) {
            const cloudSpacing = 280;
            let cloudBaseX = (i * cloudSpacing - cameraX * 0.05) % (width + 300);
            if (cloudBaseX < -150) cloudBaseX += width + 300;
            const cloudY = 35 + (i % 3) * 22;
            ctx.beginPath();
            ctx.arc(cloudBaseX, cloudY, 24, 0, Math.PI * 2);
            ctx.arc(cloudBaseX + 20, cloudY - 8, 20, 0, Math.PI * 2);
            ctx.arc(cloudBaseX + 40, cloudY, 22, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    // Desenhar camadas de montanhas e margem oposta com efeito Parallax
    function drawBoatMountainsAndShore(cameraX) {
        ctx.save();

        // 1. Montanhas Distantes (Camada 1 - Parallax 0.08)
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(0, height * 0.55);
        for (let x = 0; x <= width + 50; x += 35) {
            const worldX = x + cameraX * 0.08;
            const my = height * 0.35 + Math.sin(worldX * 0.003) * 45 + Math.sin(worldX * 0.007) * 20;
            ctx.lineTo(x, my);
        }
        ctx.lineTo(width, height * 0.55);
        ctx.closePath();
        ctx.fill();

        // 2. Colinas Médias (Camada 2 - Parallax 0.18)
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(0, height * 0.55);
        for (let x = 0; x <= width + 40; x += 25) {
            const worldX = x + cameraX * 0.18;
            const my = height * 0.42 + Math.sin(worldX * 0.005 + 1.2) * 30 + Math.sin(worldX * 0.012) * 15;
            ctx.lineTo(x, my);
        }
        ctx.lineTo(width, height * 0.55);
        ctx.closePath();
        ctx.fill();

        // 3. Margem Oposta Verdejante com Bosque (Camada 3 - Parallax 0.38)
        ctx.fillStyle = '#166534';
        ctx.beginPath();
        ctx.moveTo(0, height * 0.55);
        for (let x = 0; x <= width + 30; x += 20) {
            const worldX = x + cameraX * 0.38;
            const my = height * 0.50 + Math.sin(worldX * 0.008 + 2.0) * 8;
            ctx.lineTo(x, my);
        }
        ctx.lineTo(width, height * 0.55);
        ctx.closePath();
        ctx.fill();

        // Árvores / Pinheiros na margem oposta
        ctx.fillStyle = '#14532d';
        for (let x = -20; x <= width + 40; x += 38) {
            const worldX = x + cameraX * 0.38;
            const treeH = 14 + Math.abs(Math.sin(worldX * 0.04)) * 10;
            const treeY = height * 0.505 + Math.sin(worldX * 0.008 + 2.0) * 8;
            ctx.beginPath();
            ctx.arc(x, treeY - treeH * 0.6, treeH * 0.55, 0, Math.PI * 2);
            ctx.fill();
        }

        // Faixa de areia / margem da água
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(0, height * 0.52 - 1, width, 3);

        ctx.restore();
    }

    // Desenhar Trapiche de Largada e Boias Náuticas de Balizamento da Raia
    function drawBoatPierAndBuoys(cameraX) {
        // 1. Trapiche / Píer de Madeira na Largada (0 m)
        const pierX = 30 - cameraX;
        if (pierX > -180 && pierX < width + 50) {
            ctx.save();
            // Pilares de sustentação na água
            ctx.fillStyle = '#451a03';
            ctx.fillRect(pierX + 15, height * 0.56 + 14, 12, height * 0.25);
            ctx.fillRect(pierX + 65, height * 0.56 + 14, 12, height * 0.25);

            // Tabuado do deque
            ctx.fillStyle = '#78350f';
            ctx.fillRect(pierX, height * 0.56, 95, 14);
            ctx.strokeStyle = '#451a03';
            ctx.lineWidth = 2;
            ctx.strokeRect(pierX, height * 0.56, 95, 14);

            // Amarrador náutico (bollard)
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(pierX + 80, height * 0.56 - 8, 8, 8);

            // Plaquinha indicativa no deque
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(pierX + 18, height * 0.56 - 32, 60, 22);
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(pierX + 18, height * 0.56 - 32, 60, 22);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 9px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('LARGADA', pierX + 48, height * 0.56 - 20);
            ctx.fillStyle = '#facc15';
            ctx.font = 'bold 10px sans-serif';
            ctx.fillText('0 m', pierX + 48, height * 0.56 - 10);

            ctx.restore();
        }

        // 2. Boias Náuticas de Balizamento da Raia com Metragens
        // Mostra boias a cada 25m, 50m, 100m, 150m, 200m, 250m, 300m, etc.
        const buoyDistances = [25, 50, 75, 100, 150, 200, 250, 300, 350, 400, 500, 600, 750, 1000];
        const targetScreenX = width * 0.35;

        for (const distM of buoyDistances) {
            const buoyScreenX = targetScreenX + (distM / 0.28) - cameraX;
            if (buoyScreenX > -50 && buoyScreenX < width + 60) {
                ctx.save();
                const buoyBob = Math.sin(boat.waveTime * 3 + distM) * 2.5;
                const buoyY = height * 0.66 + buoyBob;

                // Cabo de ancoragem submarino
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(buoyScreenX, buoyY);
                ctx.lineTo(buoyScreenX, height * 0.85);
                ctx.stroke();

                // Corpo da boia
                ctx.fillStyle = distM % 100 === 0 ? '#ef4444' : '#f97316';
                ctx.beginPath();
                ctx.arc(buoyScreenX, buoyY, 10, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.stroke();

                // Faixa reflexiva central
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(buoyScreenX - 9, buoyY - 3, 18, 5);

                // Haste com bandeirola náutica
                ctx.strokeStyle = '#334155';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(buoyScreenX, buoyY - 10);
                ctx.lineTo(buoyScreenX, buoyY - 30);
                ctx.stroke();

                // Bandeirola náutica
                ctx.fillStyle = distM % 100 === 0 ? '#ef4444' : '#0284c7';
                ctx.beginPath();
                ctx.moveTo(buoyScreenX, buoyY - 30);
                ctx.lineTo(buoyScreenX + 34, buoyY - 22);
                ctx.lineTo(buoyScreenX, buoyY - 14);
                ctx.closePath();
                ctx.fill();

                // Metragem impressa na bandeirola
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 9px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(`${distM}m`, buoyScreenX + 17, buoyY - 19);

                ctx.restore();
            }
        }
    }

    function drawBoatScene() {
        // Céu ensolarado
        const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.55);
        skyGrad.addColorStop(0, '#7dd3fc');
        skyGrad.addColorStop(1, '#bae6fd');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, height * 0.55);

        // Sol brilhante (deriva sutilmente com a câmera)
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        let sunX = (width - 80 - boat.cameraX * 0.015) % (width + 100);
        if (sunX < -50) sunX += width + 100;
        ctx.arc(sunX, 50, 24, 0, Math.PI * 2);
        ctx.fill();

        // Nuvens com parallax suave
        drawBoatClouds(boat.cameraX);

        // Montanhas ao fundo e bosque da margem oposta em parallax
        drawBoatMountainsAndShore(boat.cameraX);

        // Água da lagoa
        const waterGrad = ctx.createLinearGradient(0, height * 0.52, 0, height);
        waterGrad.addColorStop(0, '#0284c7');
        waterGrad.addColorStop(1, '#0369a1');
        ctx.fillStyle = waterGrad;
        ctx.fillRect(0, height * 0.52, width, height * 0.48);

        // Ondulações na água animadas com a correnteza e a velocidade da câmera
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.30)';
        ctx.lineWidth = 1.8;
        for (let row = 0; row < 4; row++) {
            ctx.beginPath();
            const yBase = height * 0.60 + row * 26;
            const waveSpeed = 0.6 + row * 0.25;
            const waveOffset = (boat.cameraX * waveSpeed) % 40;
            for (let x = -40; x <= width + 40; x += 30) {
                const drawX = x - waveOffset;
                const waveY = Math.sin((drawX + boat.cameraX) * 0.025 + boat.waveTime + row) * 4;
                if (x === -40) ctx.moveTo(drawX, yBase + waveY);
                else ctx.lineTo(drawX, yBase + waveY);
            }
            ctx.stroke();
        }

        // Desenhar Píer de Largada e Boias Náuticas de Distância
        drawBoatPierAndBuoys(boat.cameraX);

        // Marola / Esteira de água atrás da popa do barco quando em movimento
        if (boat.vx > 0.05) {
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
            ctx.lineWidth = 1.5;
            for (let w = 1; w <= 3; w++) {
                const wakeDist = w * 20;
                const wakeX = boat.x - 50 - wakeDist;
                const wakeSpread = w * 10;
                ctx.beginPath();
                ctx.moveTo(wakeX, boat.y + 10 - wakeSpread);
                ctx.quadraticCurveTo(boat.x - 46, boat.y + 10, wakeX, boat.y + 10 + wakeSpread);
                ctx.stroke();
            }
            ctx.restore();
        }

        // Partículas de água
        updateAndDrawParticles();

        // Flutuação sutil do barco com as ondas
        const bobbing = Math.sin(boat.waveTime * 2.5) * 2.5;

        ctx.save();
        ctx.translate(boat.x, boat.y + bobbing);

        // Casco do Barco (Madeira elegante)
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.moveTo(-50, 0);
        ctx.lineTo(-40, 18);
        ctx.lineTo(40, 18);
        ctx.lineTo(60, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Borda / Friso do barco
        ctx.fillStyle = '#b45309';
        ctx.fillRect(-50, -2, 110, 4);

        // Banco central do remador
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-15, 6, 22, 6);

        // CÁLCULO BIOMECÂNICO DO REMADOR E DO REMO
        let torsoAngle = 0;
        let oarAngle = -0.2;

        if (boat.isRowing) {
            if (boat.rowProgress < 0.20) {
                torsoAngle = 0.25;
                oarAngle = 0.45;
            } else if (boat.rowProgress <= 0.70) {
                const t = (boat.rowProgress - 0.20) / 0.50;
                torsoAngle = 0.25 - t * 0.65;
                oarAngle = 0.45 - t * 0.95;
            } else {
                const t = (boat.rowProgress - 0.70) / 0.30;
                torsoAngle = -0.40 + t * 0.65;
                oarAngle = -0.50 + t * 0.95;
            }
        }

        // Remador (Tronco e Cabeça articulados)
        ctx.save();
        ctx.translate(-5, 4);
        ctx.rotate(torsoAngle);

        // Tronco
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -24);
        ctx.stroke();

        // Cabeça
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, -32, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Braços puxando o punho do remo
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(10, -10);
        ctx.stroke();

        ctx.restore();

        // Remo e Pá articulados na forqueta do barco
        ctx.save();
        ctx.translate(6, 2);
        ctx.rotate(oarAngle);

        // Haste do remo
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-14, -12);
        ctx.lineTo(0, 38);
        ctx.stroke();

        // Pá do remo
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-5, 26, 10, 16, 3);
        else ctx.rect(-5, 26, 10, 16);
        ctx.fill();
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();

        ctx.restore(); // Fecha o translate do barco

        // VETORES DIDÁTICOS DE AÇÃO E REAÇÃO (Aparecem nítidos durante a fase de puxada)
        if (boat.isRowing && boat.rowProgress >= 0.20 && boat.rowProgress <= 0.70) {
            const forcaN = parseInt(sliderForca.value);
            const arrowLen = 35 + (forcaN / 800) * 75;

            // VETOR AÇÃO: Remos empurram a Água para TRÁS (← Vermelho)
            drawVector(
                boat.x - 26,
                boat.y + 26,
                -arrowLen,
                0,
                '#ef4444',
                `F_ação = ${forcaN} N (Remo empurra a Água ←)`
            );

            // VETOR REAÇÃO: Água empurra o Barco para FRENTE (→ Azul)
            drawVector(
                boat.x + 50,
                boat.y - 15,
                arrowLen,
                0,
                '#38bdf8',
                `F_reação = ${forcaN} N (Água empurra o Barco →)`
            );
        } else if (!boat.isRowing && boat.vx > 0.08) {
            // DESLIZANDO POR INÉRCIA: Mostrar badge explicativo sobre o barco!
            drawBoatInertiaBadge(boat.x, boat.y - 68);
        }

        // Painel Superior de Telemetria do Barco
        drawBoatHUD();

        drawSlowMoBadge();
    }

    // Badge explicativo de Inércia sobre o barco
    function drawBoatInertiaBadge(x, y) {
        ctx.save();
        ctx.font = 'bold 12px sans-serif';
        const label = '⚡ Deslizando por Inércia (1ª Lei de Newton) | Atrito com a água desacelerando...';
        const tw = ctx.measureText(label).width;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(x - tw / 2 - 10, y - 14, tw + 20, 26);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x - tw / 2 - 10, y - 14, tw + 20, 26);

        ctx.fillStyle = '#facc15';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y + 4);
        ctx.restore();
    }

    // Painel Superior de Telemetria do Barco com Câmera Seguidora e Distância
    function drawBoatHUD() {
        ctx.save();
        const forcaN = sliderForca.value;
        const speedKmh = (boat.vx * 3.6).toFixed(1);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
        ctx.fillRect(15, 12, 340, 84);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(15, 12, 340, 84);

        // Estado de Navegação
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('Estado:', 25, 28);

        if (boat.isRowing) {
            ctx.fillStyle = '#10b981';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('🟢 Remando (Câmera Acompanhando)', 78, 28);
        } else if (boat.vx > 0.08) {
            ctx.fillStyle = '#facc15';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('🟡 Deslizando por Inércia (Atrito atua)', 78, 28);
        } else {
            ctx.fillStyle = '#cbd5e1';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('⚪ Em Repouso', 78, 28);
        }

        // Velocidade Atual
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('Velocidade:', 25, 48);
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(`${speedKmh} km/h`, 95, 48);

        // Distância Percorrida
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('Distância:', 185, 48);
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(`${boat.distance.toFixed(0)} m`, 250, 48);

        // Força da Remada
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('Força / Remada:', 25, 68);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(`${forcaN} N`, 120, 68);

        // Indicador de Câmera Seguidora
        ctx.fillStyle = boat.isCameraTracking ? '#38bdf8' : '#64748b';
        ctx.font = '10px sans-serif';
        ctx.fillText(boat.isCameraTracking ? '🎥 Câmera Seguidora Ativa' : '🎥 Câmera Fixa (Partida)', 185, 68);

        ctx.restore();
    }

    // ==========================================
    // CENÁRIO 3: DISPARO DE CANHÃO (Câmera Lenta Analítica)
    // ==========================================
    const cannon = {
        x: 180,
        y: height - 60,
        vx: 0,
        ball: {
            x: 180,
            y: height - 72,
            vx: 0,
            active: false
        },
        hasFired: false
    };

    function resetCannon() {
        cannon.x = 180;
        cannon.vx = 0;
        cannon.ball.x = 180;
        cannon.ball.y = height - 72;
        cannon.ball.vx = 0;
        cannon.ball.active = false;
        cannon.hasFired = false;
        particles = [];
        if (activeScenario === 'canhao') {
            btnAcao.disabled = false;
            btnAcao.style.opacity = '1';
            btnAcao.style.background = '#10b981';
            btnAcao.style.boxShadow = '0 4px 10px rgba(16, 185, 129, 0.3)';
            btnAcao.innerText = cenariosInfo.canhao.labelBtn;
        }
    }

    function updateCannon() {
        // Canhão recua para a esquerda com desaceleração gradual
        cannon.x += cannon.vx;
        cannon.vx *= 0.94;
        if (Math.abs(cannon.vx) < 0.02) cannon.vx = 0;

        // Bala voa para a direita em velocidade visível e mensurável (câmera lenta)
        if (cannon.ball.active) {
            cannon.ball.x += cannon.ball.vx;

            // Rastro suave de fumaça
            if (Math.random() > 0.4) {
                addParticle(
                    cannon.ball.x,
                    cannon.ball.y,
                    (Math.random() - 0.5) * 1,
                    (Math.random() - 0.5) * 1,
                    '#cbd5e1',
                    3.5,
                    25
                );
            }

            // Desativar bala quando sai da tela
            if (cannon.ball.x > width + 40) {
                cannon.ball.active = false;
            }
        }
    }

    function drawCannonScene() {
        // Fundo Campo aberto
        const skyGrad = ctx.createLinearGradient(0, 0, 0, height - 50);
        skyGrad.addColorStop(0, '#38bdf8');
        skyGrad.addColorStop(1, '#e0f2fe');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, height - 50);

        // Chão de grama
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(0, height - 50, width, 50);
        ctx.fillStyle = '#15803d';
        ctx.fillRect(0, height - 50, width, 6);

        // Partículas (fumaça da explosão)
        updateAndDrawParticles();

        // Desenhar Canhão
        ctx.save();
        ctx.translate(cannon.x, cannon.y);

        // Tubo do Canhão
        ctx.save();
        ctx.rotate(-0.12);
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(-35, -12);
        ctx.lineTo(45, -8);
        ctx.lineTo(45, 8);
        ctx.lineTo(-35, 12);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();

        // Base de madeira
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-28, -5, 55, 12);

        // Rodas com aros
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.arc(-15, 6, 16, 0, Math.PI * 2);
        ctx.arc(15, 6, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.restore();

        // Bala de Canhão
        if (cannon.ball.active) {
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(cannon.ball.x, cannon.ball.y, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.beginPath();
            ctx.arc(cannon.ball.x - 3, cannon.ball.y - 3, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        // VETORES DE AÇÃO E REAÇÃO (Completamente nítidos)
        if (cannon.hasFired) {
            const forcaN = sliderForca.value;

            // VETOR AÇÃO: Na Bala (Aponta para FRENTE → Vermelho)
            if (cannon.ball.active && cannon.ball.x < width - 40) {
                drawVector(
                    cannon.ball.x,
                    cannon.ball.y - 25,
                    70,
                    0,
                    '#ef4444',
                    `F_ação = ${forcaN} N (Empurra a Bala →)`
                );
            }

            // VETOR REAÇÃO: No Canhão (Aponta para TRÁS ← Azul)
            drawVector(
                cannon.x - 10,
                cannon.y - 45,
                -70,
                0,
                '#38bdf8',
                `F_reação = ${forcaN} N (Recuo do Canhão ←)`
            );

            // Quadro analítico comparativo da 2ª Lei
            ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.fillRect(15, 15, 390, 52);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1;
            ctx.strokeRect(15, 15, 390, 52);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(`• Bala (m = 5 Kg):  Aceleração = ${(forcaN / 5).toFixed(0)} m/s² (Muito Alta!)`, 25, 34);
            ctx.fillText(`• Canhão (m = 500 Kg):  Aceleração = ${(forcaN / 500).toFixed(1)} m/s² (Pequena!)`, 25, 54);
        }

        drawSlowMoBadge();
    }

    // ==========================================
    // BADGE DE CÂMERA LENTA
    // ==========================================
    function drawSlowMoBadge() {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.fillRect(width - 150, 12, 138, 24);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1;
        ctx.strokeRect(width - 150, 12, 138, 24);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⏱️ Modo Câmera Lenta', width - 81, 28);
        ctx.restore();
    }

    // ==========================================
    // UTILITÁRIO: DESENHAR VETORES E SETAS
    // ==========================================
    function drawVector(x, y, dx, dy, color, label) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';

        // Linha principal do vetor
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + dx, y + dy);
        ctx.stroke();

        // Cabeça da seta
        const angle = Math.atan2(dy, dx);
        const headLen = 12;
        ctx.beginPath();
        ctx.moveTo(x + dx, y + dy);
        ctx.lineTo(
            x + dx - headLen * Math.cos(angle - Math.PI / 6),
            y + dy - headLen * Math.sin(angle - Math.PI / 6)
        );
        ctx.lineTo(
            x + dx - headLen * Math.cos(angle + Math.PI / 6),
            y + dy - headLen * Math.sin(angle + Math.PI / 6)
        );
        ctx.closePath();
        ctx.fill();

        // Rótulo de texto com fundo para legibilidade
        ctx.font = 'bold 12px sans-serif';
        const textWidth = ctx.measureText(label).width;
        let textX = x + dx / 2;
        let textY = y + dy / 2 - 12;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.fillRect(textX - textWidth / 2 - 6, textY - 14, textWidth + 12, 18);

        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.fillText(label, textX, textY);

        ctx.restore();
    }

    // ==========================================
    // LOOP PRINCIPAL DE ANIMAÇÃO
    // ==========================================
    function loop() {
        ctx.clearRect(0, 0, width, height);

        if (activeScenario === 'foguete') {
            updateRocket();
            drawRocketScene();
        } else if (activeScenario === 'barco') {
            updateBoat();
            drawBoatScene();
        } else if (activeScenario === 'canhao') {
            updateCannon();
            drawCannonScene();
        }

        animFrameId = requestAnimationFrame(loop);
    }

    // ==========================================
    // CONTROLES E EVENTOS DA UI
    // ==========================================
    function switchScenario(scenarioKey) {
        activeScenario = scenarioKey;
        const info = cenariosInfo[scenarioKey];

        // 1. Resetar estados de todos os cenários
        resetRocket();
        resetBoat();
        resetCannon();

        // 2. Atualizar classes das abas
        tabBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.scenario === scenarioKey);
        });

        // 3. Atualizar textos e sliders
        labelSliderForca.innerText = info.labelSlider;
        sliderForca.min = info.minForca;
        sliderForca.max = info.maxForca;
        sliderForca.value = info.valPadrao;
        valorForca.innerText = info.valPadrao + ' N';

        // 4. Configurar botão de ação para o cenário ativo
        btnAcao.disabled = false;
        btnAcao.style.opacity = '1';
        btnAcao.style.background = '#10b981';
        btnAcao.style.boxShadow = '0 4px 10px rgba(16, 185, 129, 0.3)';
        btnAcao.innerText = info.labelBtn;

        // 5. Atualizar Cartão Didático
        didacticTitle.innerText = info.titulo;
        didacticDesc.innerText = info.desc;
        didacticAcao.innerText = info.acao;
        didacticReacao.innerText = info.reacao;
        if (didacticAceleracaoTitle && info.aceleracaoTitle) {
            didacticAceleracaoTitle.innerText = info.aceleracaoTitle;
        }
        didacticAceleracao.innerHTML = info.aceleracao;
    }

    // Alternar abas
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            switchScenario(btn.dataset.scenario);
        });
    });

    // Slider de Força
    sliderForca.addEventListener('input', () => {
        valorForca.innerText = sliderForca.value + ' N';
    });

    // Botão de Ação Principal
    btnAcao.addEventListener('click', () => {
        const forca = parseInt(sliderForca.value);

        if (activeScenario === 'foguete') {
            if (rocket.status === 'ready') {
                rocket.status = 'burning';
                btnAcao.innerText = '🚀 Subindo com Motores Ligados...';
            } else if (rocket.status === 'limit_reached') {
                resetRocket();
            }
        } else if (activeScenario === 'barco') {
            if (!boat.isRowing) {
                // Iniciar remada contínua
                boat.isRowing = true;
                btnAcao.innerText = '⏹️ Parar de Remar';
                btnAcao.style.background = '#ef4444';
                btnAcao.style.boxShadow = '0 4px 10px rgba(239, 68, 68, 0.4)';
            } else {
                // Parar de remar (o barco continuará deslizando por inércia)
                boat.isRowing = false;
                btnAcao.innerText = boat.vx > 0.05 ? '🚣 Continuar Remando' : '🚣 Começar a Remar';
                btnAcao.style.background = '#10b981';
                btnAcao.style.boxShadow = '0 4px 10px rgba(16, 185, 129, 0.3)';
            }
        } else if (activeScenario === 'canhao') {
            if (!cannon.hasFired) {
                cannon.hasFired = true;
                cannon.ball.active = true;
                cannon.ball.x = cannon.x + 35;
                cannon.ball.y = cannon.y - 12;
                // Velocidade da bala em câmera lenta (fácil de acompanhar)
                cannon.ball.vx = 3.5 + (forca * 0.004); 
                // Recuo do canhão suave
                cannon.vx = -(forca * 0.0018); 

                btnAcao.innerText = '💣 Disparado (Recuo Completo)';
                btnAcao.style.background = '#64748b';
                btnAcao.style.boxShadow = 'none';
                btnAcao.disabled = true;

                // Fumaça volumosa da explosão
                for (let i = 0; i < 22; i++) {
                    addParticle(
                        cannon.x + 40,
                        cannon.y - 12,
                        0.8 + Math.random() * 2,
                        (Math.random() - 0.5) * 1.5,
                        Math.random() > 0.4 ? '#f97316' : '#cbd5e1',
                        7 + Math.random() * 8,
                        45
                    );
                }
            }
        }
    });

    // Botão Reiniciar
    btnReset.addEventListener('click', () => {
        if (activeScenario === 'foguete') resetRocket();
        else if (activeScenario === 'barco') resetBoat();
        else if (activeScenario === 'canhao') resetCannon();
    });

    // Responsividade
    window.addEventListener('resize', () => {
        width = container.clientWidth;
        height = container.clientHeight || 380;
        canvas.width = width;
        canvas.height = height;
    });

    // Inicializar no cenário Foguete
    switchScenario('foguete');
    loop();
});
