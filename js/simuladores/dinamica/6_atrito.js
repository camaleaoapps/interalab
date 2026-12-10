// js/simuladores/dinamica/6_atrito.js
// Simulador Interativo do Módulo 6: Forças de Atrito (Estático e Cinético)
// Baseado no Tópicos de Física Vol. 1 (2012) - Gualter, Newton e Helou
// Cenário com Fundo Infinito em Parallax (Semelhante ao Módulo da Inércia)

document.addEventListener('DOMContentLoaded', () => {
    initSimuladorAtrito();
});

function initSimuladorAtrito() {
    const canvasSim = document.getElementById('canvas-atrito-sim');
    const canvasGraf = document.getElementById('canvas-atrito-grafico');
    if (!canvasSim || !canvasGraf) return;

    const ctxSim = canvasSim.getContext('2d');
    const ctxGraf = canvasGraf.getContext('2d');

    // Controles
    const sliderForca = document.getElementById('slider-forca-atrito');
    const valForcaDisplay = document.getElementById('val-forca-atrito');
    const sliderMassa = document.getElementById('slider-massa-atrito');
    const valMassaDisplay = document.getElementById('val-massa-atrito');
    const btnResetPosicao = document.getElementById('btn-reset-posicao');
    const matBtns = document.querySelectorAll('.mat-btn');

    // HUD displays
    const displayNormal = document.getElementById('hud-atrito-normal');
    const displayFatMax = document.getElementById('hud-atrito-fat-max');
    const displayFatCin = document.getElementById('hud-atrito-fat-cin');
    const displayFatAtual = document.getElementById('hud-atrito-fat-atual');
    const displayEstado = document.getElementById('hud-atrito-estado');
    const obsDidatica = document.getElementById('atrito-obs-didatica');

    // Superfícies e coeficientes (Tópicos de Física)
    const materiais = {
        madeira_concreto: {
            nome: "🪵 Madeira sobre Concreto",
            miE: 0.50,
            miC: 0.40,
            corChao: "#475569",
            corBloco: "#d97706"
        },
        borracha_asfalto: {
            nome: "🚗 Borracha sobre Asfalto",
            miE: 0.80,
            miC: 0.60,
            corChao: "#1e293b",
            corBloco: "#0284c7"
        },
        aco_gelo: {
            nome: "⛸️ Aço sobre Gelo",
            miE: 0.10,
            miC: 0.05,
            corChao: "#0284c7",
            corBloco: "#94a3b8"
        }
    };

    let materialAtual = 'madeira_concreto';
    let forcaAplicada = parseFloat(sliderForca ? sliderForca.value : 0);
    let massaBloco = parseFloat(sliderMassa ? sliderMassa.value : 10);
    const g = 10; // m/s² padrão didático do Tópicos de Física

    // Estado do Mundo Infinito e Física Contínua
    const pixelsPorMetro = 40; // 40px no mundo virtual = 1 metro real
    let worldX = 0;           // posição acumulada em pixels no mundo
    let blocoVel = 0;          // velocidade física em m/s
    let nuvensOffset = 0;      // deriva lenta de vento para nuvens
    let dustParticles = [];    // partículas de poeira/gelo quando o bloco desliza
    let lastTime = 0;

    function resizeCanvases() {
        const dpr = window.devicePixelRatio || 1;
        const rectSim = canvasSim.getBoundingClientRect();
        canvasSim.width = rectSim.width * dpr;
        canvasSim.height = rectSim.height * dpr;
        ctxSim.setTransform(dpr, 0, 0, dpr, 0, 0);

        const rectGraf = canvasGraf.getBoundingClientRect();
        canvasGraf.width = rectGraf.width * dpr;
        canvasGraf.height = rectGraf.height * dpr;
        ctxGraf.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvases();
    window.addEventListener('resize', () => {
        resizeCanvases();
        desenhar();
    });

    if (sliderForca) {
        sliderForca.addEventListener('input', (e) => {
            forcaAplicada = parseFloat(e.target.value);
            if (valForcaDisplay) valForcaDisplay.innerText = `${forcaAplicada.toFixed(1)} N`;
            atualizarCalculos();
        });
    }

    if (sliderMassa) {
        sliderMassa.addEventListener('input', (e) => {
            massaBloco = parseFloat(e.target.value);
            if (valMassaDisplay) valMassaDisplay.innerText = `${massaBloco.toFixed(0)} kg`;
            atualizarCalculos();
        });
    }

    if (btnResetPosicao) {
        btnResetPosicao.addEventListener('click', () => {
            worldX = 0;
            blocoVel = 0;
            dustParticles = [];
            atualizarCalculos();
        });
    }

    matBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            matBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            materialAtual = btn.getAttribute('data-mat');
            atualizarCalculos();
        });
    });

    // Função pseudo-aleatória determinística para cenário procedural infinito (como no Módulo 2)
    function prng(seed) {
        const t = Math.sin(seed * 91.3458) * 47453.5453;
        return t - Math.floor(t);
    }

    // Cálculos dinâmicos da Física de Atrito (Tópicos de Física)
    function calcularFisica() {
        const mat = materiais[materialAtual];
        const normal = massaBloco * g;
        const fatDestaque = mat.miE * normal; // Força de atrito estático máximo
        const fatCinetico = mat.miC * normal; // Força de atrito cinético

        let fatAtual = 0;
        let estado = "repouso"; // repouso, iminencia, movimento
        let aceleracao = 0;

        if (blocoVel > 0.001) {
            // Se o corpo já está escorregando, o atrito é CINÉTICO!
            fatAtual = fatCinetico;
            aceleracao = (forcaAplicada - fatCinetico) / massaBloco;
            estado = "movimento";
        } else {
            // O corpo está parado: atrito ESTÁTICO
            if (forcaAplicada === 0) {
                fatAtual = 0;
                estado = "repouso";
                aceleracao = 0;
            } else if (forcaAplicada < fatDestaque - 0.2) {
                // Fat equilibra exatamente a força F aplicada!
                fatAtual = forcaAplicada;
                estado = "repouso";
                aceleracao = 0;
            } else if (Math.abs(forcaAplicada - fatDestaque) <= 0.2) {
                // Iminência de movimento (Ponto de Destaque)
                fatAtual = fatDestaque;
                estado = "iminencia";
                aceleracao = 0;
            } else {
                // Força superou o destaque: rompe o repouso e inicia o escorregamento!
                fatAtual = fatCinetico;
                aceleracao = (forcaAplicada - fatCinetico) / massaBloco;
                estado = "movimento";
            }
        }

        return {
            normal,
            fatDestaque,
            fatCinetico,
            fatAtual,
            estado,
            aceleracao,
            mat
        };
    }

    function atualizarCalculos() {
        const calc = calcularFisica();

        if (displayNormal) displayNormal.innerText = `${calc.normal.toFixed(1)} N`;
        if (displayFatMax) displayFatMax.innerText = `${calc.fatDestaque.toFixed(1)} N`;
        if (displayFatCin) displayFatCin.innerText = `${calc.fatCinetico.toFixed(1)} N`;
        if (displayFatAtual) displayFatAtual.innerText = `${calc.fatAtual.toFixed(1)} N`;

        if (displayEstado) {
            if (calc.estado === 'repouso') {
                displayEstado.innerHTML = `<span style="color: #10b981;">🟢 Em Repouso (Atrito Estático: F_at = F)</span>`;
            } else if (calc.estado === 'iminencia') {
                displayEstado.innerHTML = `<span style="color: #facc15;">🟡 Iminência de Movimento (Ponto de Destacamento!)</span>`;
            } else {
                if (Math.abs(calc.aceleracao) < 0.05) {
                    displayEstado.innerHTML = `<span style="color: #38bdf8;">⚡ MRU: Velocidade Constante (F_at = F_aplicada)</span>`;
                } else if (calc.aceleracao > 0) {
                    displayEstado.innerHTML = `<span style="color: #38bdf8;">🚀 Em Escorregamento Acelerado (a = +${calc.aceleracao.toFixed(2)} m/s²)</span>`;
                } else {
                    displayEstado.innerHTML = `<span style="color: #f97316;">🛑 Desacelerando por Atrito (a = ${calc.aceleracao.toFixed(2)} m/s²)</span>`;
                }
            }
        }

        if (obsDidatica) {
            const distM = (worldX / pixelsPorMetro).toFixed(1);
            if (calc.estado === 'repouso') {
                obsDidatica.innerHTML = `💡 <strong>Atrito Estático em Ação:</strong> A força aplicada é de <strong>${forcaAplicada.toFixed(1)} N</strong> (menor que o destaque de ${calc.fatDestaque.toFixed(1)} N). Por isso, a mesa responde com <strong>exatamente ${calc.fatAtual.toFixed(1)} N</strong> de atrito no sentido oposto, mantendo o bloco imóvel no marco de <strong>${distM} m</strong>!`;
            } else if (calc.estado === 'iminencia') {
                obsDidatica.innerHTML = `⚠️ <strong>Ponto de Destacamento:</strong> Você atingiu a força máxima de atrito estático: <strong>Fat_d = µe · N = ${calc.fatDestaque.toFixed(1)} N</strong>. Qualquer força mínima adicional romperá a adesão molecular das asperezas!`;
            } else {
                if (Math.abs(calc.aceleracao) < 0.05) {
                    obsDidatica.innerHTML = `🌟 <strong>1ª Lei de Newton (Inércia em MRU):</strong> A força aplicada (${forcaAplicada.toFixed(1)} N) equilibra exatamente o atrito cinético (${calc.fatCinetico.toFixed(1)} N). A força resultante é nula, logo o bloco desliza indefinidamente em <strong>Movimento Retilíneo Uniforme</strong> pela pista infinita!`;
                } else if (calc.aceleracao > 0) {
                    obsDidatica.innerHTML = `🎉 <strong>Atrito Cinético (Escorregamento):</strong> O bloco superou o destaque e está acelerando! Observe que o atrito <strong>caiu para o patamar cinético constante: Fat_c = µc · N = ${calc.fatCinetico.toFixed(1)} N</strong>. O cenário infinito desliza em parallax contínuo!`;
                } else {
                    obsDidatica.innerHTML = `🛑 <strong>Frenagem pelo Atrito Cinético:</strong> A força aplicada (${forcaAplicada.toFixed(1)} N) é menor que o atrito cinético (${calc.fatCinetico.toFixed(1)} N). A resultante é contra o movimento ($a < 0$), desacelerando o bloco suavemente até o repouso.`;
                }
            }
        }
    }

    // Loop de Animação e Atualização Física
    function loop(timestamp) {
        if (!lastTime) lastTime = timestamp;
        const dt = Math.min((timestamp - lastTime) / 1000, 0.05); // cap a 50ms para evitar saltos bruscos
        lastTime = timestamp;

        const calc = calcularFisica();

        // Integração de movimento contínuo
        if (calc.estado === 'movimento') {
            blocoVel += calc.aceleracao * dt;
            if (blocoVel <= 0) {
                blocoVel = 0;
            } else {
                worldX += blocoVel * pixelsPorMetro * dt;
            }
        } else {
            blocoVel = 0;
        }

        nuvensOffset += 6 * dt; // nuvens derivam no horizonte

        desenhar();
        requestAnimationFrame(loop);
    }

    function desenhar() {
        const calc = calcularFisica();
        desenharSimulador(calc);
        desenharGrafico(calc);
    }

    // ==========================================
    // 1. DESENHO DO SIMULADOR (Fundo Infinito)
    // ==========================================
    function desenharSimulador(calc) {
        const rect = canvasSim.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        ctxSim.clearRect(0, 0, width, height);

        const mesaY = height - 65; // Altura do solo / mesa
        const screenAnchorX = Math.round(width * 0.28); // Ponto de observação confortável do bloco
        const cameraX = worldX - screenAnchorX; // Posição da câmera que segue o mundo

        // ----------------------------------------------------
        // CAMADA 1: Céu com Degradê Atmosférico e Nuvens
        // ----------------------------------------------------
        const gradCeu = ctxSim.createLinearGradient(0, 0, 0, mesaY);
        if (materialAtual === 'aco_gelo') {
            gradCeu.addColorStop(0, "#082f49"); // azul ártico profundo
            gradCeu.addColorStop(0.65, "#38bdf8");
            gradCeu.addColorStop(1, "#e0f2fe"); // horizonte nevado claro
        } else if (materialAtual === 'borracha_asfalto') {
            gradCeu.addColorStop(0, "#0f172a"); // entardecer
            gradCeu.addColorStop(0.55, "#1e3a8a");
            gradCeu.addColorStop(0.85, "#b45309");
            gradCeu.addColorStop(1, "#fef08a"); // horizonte dourado
        } else {
            gradCeu.addColorStop(0, "#1e3a8a"); // azul celeste
            gradCeu.addColorStop(0.60, "#38bdf8");
            gradCeu.addColorStop(1, "#bae6fd"); // horizonte claro
        }
        ctxSim.fillStyle = gradCeu;
        ctxSim.fillRect(0, 0, width, mesaY);

        // Nuvens procedurais flutuantes com Parallax lento
        const pNuvens = 0.04;
        const camNuvens = cameraX * pNuvens - nuvensOffset;
        const nuvemCiclo = 800;
        const nuvensDef = [
            { base: 60, y: 30, w: 75, h: 20 },
            { base: 260, y: 50, w: 105, h: 26 },
            { base: 480, y: 25, w: 85, h: 22 },
            { base: 690, y: 55, w: 115, h: 28 }
        ];

        ctxSim.fillStyle = "rgba(255, 255, 255, 0.40)";
        nuvensDef.forEach(nv => {
            const nx = ((nv.base - camNuvens) % nuvemCiclo + nuvemCiclo) % nuvemCiclo - 120;
            ctxSim.beginPath();
            ctxSim.arc(nx, nv.y, nv.h, 0, Math.PI * 2);
            ctxSim.arc(nx + nv.w * 0.35, nv.y - nv.h * 0.35, nv.h * 1.15, 0, Math.PI * 2);
            ctxSim.arc(nx + nv.w * 0.70, nv.y, nv.h * 0.85, 0, Math.PI * 2);
            ctxSim.fill();
        });

        // ----------------------------------------------------
        // CAMADA 2: Montanhas Distantes (Parallax 0.15)
        // ----------------------------------------------------
        const pDist = 0.15;
        const camDist = cameraX * pDist;
        const mDistStep = 240;
        const startMDist = Math.floor((camDist - 300) / mDistStep) * mDistStep;

        ctxSim.fillStyle = materialAtual === 'aco_gelo' ? "#64748b" : (materialAtual === 'borracha_asfalto' ? "#1e293b" : "#334155");

        for (let base = startMDist; base < camDist + width + 300; base += mDistStep) {
            const x = base - camDist;
            const rnd = prng(base);
            const mW = 220 + rnd * 130;
            const mH = 70 + prng(base + 7) * 45;

            ctxSim.beginPath();
            ctxSim.moveTo(x - mW / 2, mesaY);
            ctxSim.lineTo(x, mesaY - mH);
            ctxSim.lineTo(x + mW * 0.18, mesaY - mH + 14);
            ctxSim.lineTo(x + mW / 2, mesaY);
            ctxSim.closePath();
            ctxSim.fill();

            // Picos nevados no caso do gelo
            if (materialAtual === 'aco_gelo') {
                ctxSim.fillStyle = "#f8fafc";
                ctxSim.beginPath();
                ctxSim.moveTo(x - mW * 0.15, mesaY - mH + 20);
                ctxSim.lineTo(x, mesaY - mH);
                ctxSim.lineTo(x + mW * 0.15, mesaY - mH + 18);
                ctxSim.closePath();
                ctxSim.fill();
                ctxSim.fillStyle = "#64748b";
            }
        }

        // ----------------------------------------------------
        // CAMADA 3: Colinas Médias (Parallax 0.40)
        // ----------------------------------------------------
        const pMed = 0.40;
        const camMed = cameraX * pMed;
        const mMedStep = 180;
        const startMMed = Math.floor((camMed - 250) / mMedStep) * mMedStep;

        ctxSim.fillStyle = materialAtual === 'aco_gelo' ? "#94a3b8" : (materialAtual === 'borracha_asfalto' ? "#334155" : "#475569");

        for (let base = startMMed; base < camMed + width + 250; base += mMedStep) {
            const x = base - camMed;
            const rnd = prng(base + 33);
            const cW = 170 + rnd * 100;
            const cH = 38 + prng(base + 44) * 32;

            ctxSim.beginPath();
            ctxSim.moveTo(x - cW / 2, mesaY);
            ctxSim.quadraticCurveTo(x, mesaY - cH * 1.3, x + cW / 2, mesaY);
            ctxSim.closePath();
            ctxSim.fill();
        }

        // ----------------------------------------------------
        // CAMADA 4: Árvores / Vegetação (Parallax 1.0 - Presas ao Chão)
        // ----------------------------------------------------
        const treeStep = 120;
        const startTree = Math.floor((cameraX - 160) / treeStep) * treeStep;

        for (let xWorld = startTree; xWorld < cameraX + width + 160; xWorld += treeStep) {
            const screenXTree = xWorld - cameraX;
            const rnd = prng(xWorld + 99);
            if (rnd > 0.35) { // 65% chance de vegetação
                const tHeight = 32 + prng(xWorld + 5) * 26;
                const tWidth = 15 + prng(xWorld + 8) * 12;
                const trunkW = 5 + prng(xWorld + 2) * 3;

                if (materialAtual === 'aco_gelo') {
                    // Pinheiro polar de inverno
                    ctxSim.fillStyle = "#0e7490";
                    ctxSim.beginPath();
                    ctxSim.moveTo(screenXTree, mesaY - tHeight);
                    ctxSim.lineTo(screenXTree - tWidth, mesaY);
                    ctxSim.lineTo(screenXTree + tWidth, mesaY);
                    ctxSim.closePath();
                    ctxSim.fill();

                    // Neve cobrindo os galhos
                    ctxSim.fillStyle = "#f8fafc";
                    ctxSim.beginPath();
                    ctxSim.moveTo(screenXTree, mesaY - tHeight);
                    ctxSim.lineTo(screenXTree - tWidth * 0.5, mesaY - tHeight * 0.45);
                    ctxSim.lineTo(screenXTree + tWidth * 0.5, mesaY - tHeight * 0.45);
                    ctxSim.closePath();
                    ctxSim.fill();
                } else {
                    // Tronco de madeira
                    ctxSim.fillStyle = "#78350f";
                    ctxSim.fillRect(screenXTree - trunkW / 2, mesaY - tHeight * 0.45, trunkW, tHeight * 0.45);

                    // Copas frondosas
                    ctxSim.fillStyle = prng(xWorld + 12) > 0.5 ? "#166534" : "#15803d";
                    ctxSim.beginPath();
                    ctxSim.arc(screenXTree, mesaY - tHeight * 0.65, tWidth, 0, Math.PI * 2);
                    ctxSim.arc(screenXTree - tWidth * 0.45, mesaY - tHeight * 0.5, tWidth * 0.75, 0, Math.PI * 2);
                    ctxSim.arc(screenXTree + tWidth * 0.45, mesaY - tHeight * 0.5, tWidth * 0.75, 0, Math.PI * 2);
                    ctxSim.fill();
                }
            }
        }

        // ----------------------------------------------------
        // CAMADA 5: Pista de Apoio & Placas de Metragem (Parallax 1.0)
        // ----------------------------------------------------
        // Corpo do solo
        ctxSim.fillStyle = calc.mat.corChao;
        ctxSim.fillRect(0, mesaY, width, height - mesaY);

        // Faixa de contato áspera
        ctxSim.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctxSim.lineWidth = 2.5;
        ctxSim.beginPath();
        ctxSim.moveTo(0, mesaY);
        ctxSim.lineTo(width, mesaY);
        ctxSim.stroke();

        // Texturas e linhas específicas de cada material
        if (materialAtual === 'borracha_asfalto') {
            // Faixas tracejadas amarelas de rodovia
            ctxSim.strokeStyle = "#facc15";
            ctxSim.lineWidth = 3;
            ctxSim.setLineDash([22, 18]);
            ctxSim.lineDashOffset = -cameraX;
            ctxSim.beginPath();
            ctxSim.moveTo(0, mesaY + 30);
            ctxSim.lineTo(width, mesaY + 30);
            ctxSim.stroke();
            ctxSim.setLineDash([]);
        } else if (materialAtual === 'madeira_concreto') {
            // Juntas de dilatação no concreto
            ctxSim.strokeStyle = "rgba(0, 0, 0, 0.35)";
            ctxSim.lineWidth = 2;
            const jointStep = 60;
            const startJoint = Math.floor((cameraX - 50) / jointStep) * jointStep;
            for (let jw = startJoint; jw < cameraX + width + 50; jw += jointStep) {
                const jx = jw - cameraX;
                ctxSim.beginPath();
                ctxSim.moveTo(jx, mesaY);
                ctxSim.lineTo(jx - 10, height);
                ctxSim.stroke();
            }
        } else if (materialAtual === 'aco_gelo') {
            // Reflexos e faixas cintilantes no gelo
            ctxSim.strokeStyle = "rgba(255, 255, 255, 0.45)";
            ctxSim.lineWidth = 1.5;
            const iceStep = 75;
            const startIce = Math.floor((cameraX - 50) / iceStep) * iceStep;
            for (let iw = startIce; iw < cameraX + width + 50; iw += iceStep) {
                const ix = iw - cameraX;
                ctxSim.beginPath();
                ctxSim.moveTo(ix, mesaY + 12);
                ctxSim.lineTo(ix + 35, mesaY + 12);
                ctxSim.stroke();
            }
        }

        // Placas de Metragem a cada 10 metros (400px de mundo) - como na Inércia!
        const stepMetragem = 10 * pixelsPorMetro; // 400px
        const startSign = Math.floor((cameraX - 180) / stepMetragem) * stepMetragem;

        for (let sWorld = startSign; sWorld < cameraX + width + 180; sWorld += stepMetragem) {
            const sx = sWorld - cameraX;
            const metros = Math.round(sWorld / pixelsPorMetro);
            if (metros >= 0) {
                // Poste fixo
                ctxSim.fillStyle = "#64748b";
                ctxSim.fillRect(sx - 3, mesaY - 26, 6, 26);

                // Plaquinha branca com borda
                const pW = 46;
                const pH = 20;
                ctxSim.fillStyle = "#f8fafc";
                ctxSim.strokeStyle = "#334155";
                ctxSim.lineWidth = 1.5;
                ctxSim.beginPath();
                ctxSim.roundRect(sx - pW / 2, mesaY - 44, pW, pH, 4);
                ctxSim.fill();
                ctxSim.stroke();

                // Rótulo da distância
                ctxSim.fillStyle = "#0f172a";
                ctxSim.font = "bold 10px system-ui, sans-serif";
                ctxSim.textAlign = "center";
                ctxSim.textBaseline = "middle";
                ctxSim.fillText(`${metros} m`, sx, mesaY - 34);
            }
        }

        // Marcas métricas na borda do asfalto a cada 2 metros
        const tickStep = 2 * pixelsPorMetro;
        const startTick = Math.floor((cameraX - 40) / tickStep) * tickStep;
        ctxSim.strokeStyle = "rgba(255, 255, 255, 0.4)";
        ctxSim.lineWidth = 1.5;
        for (let tw = startTick; tw < cameraX + width + 40; tw += tickStep) {
            const tx = tw - cameraX;
            ctxSim.beginPath();
            ctxSim.moveTo(tx, mesaY);
            ctxSim.lineTo(tx, mesaY + 6);
            ctxSim.stroke();
        }

        // ----------------------------------------------------
        // CAMADA 6: Partículas de Poeira / Cristais ao Deslizar
        // ----------------------------------------------------
        const bW = 82;
        const bH = 60;
        const bX = screenAnchorX;
        const bY = mesaY - bH;
        const cmX = bX + bW / 2;
        const cmY = bY + bH / 2;

        if (blocoVel > 0.4) {
            const numP = Math.random() < 0.7 ? 1 : 2;
            for (let i = 0; i < numP; i++) {
                dustParticles.push({
                    x: bX + Math.random() * 8,
                    y: mesaY - 2 - Math.random() * 5,
                    vx: -(blocoVel * 0.9 + Math.random() * 2),
                    vy: -Math.random() * 1.5,
                    r: 2 + Math.random() * 3,
                    alpha: 0.65,
                    decay: 0.02 + Math.random() * 0.03
                });
            }
        }

        let corPart = "rgba(148, 163, 184, ";
        if (materialAtual === 'aco_gelo') corPart = "rgba(224, 242, 254, ";
        else if (materialAtual === 'borracha_asfalto') corPart = "rgba(71, 85, 105, ";

        for (let i = dustParticles.length - 1; i >= 0; i--) {
            const p = dustParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;
            p.r += 0.06;

            if (p.alpha <= 0) {
                dustParticles.splice(i, 1);
                continue;
            }

            ctxSim.fillStyle = corPart + p.alpha + ")";
            ctxSim.beginPath();
            ctxSim.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctxSim.fill();
        }

        // ----------------------------------------------------
        // CAMADA 7: O Bloco & Vetores de Força
        // ----------------------------------------------------
        // Sombra de contato do bloco
        ctxSim.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctxSim.beginPath();
        ctxSim.ellipse(cmX, mesaY + 2, bW * 0.48, 4, 0, 0, Math.PI * 2);
        ctxSim.fill();

        // Corpo do Bloco
        ctxSim.fillStyle = calc.mat.corBloco;
        ctxSim.strokeStyle = "#f8fafc";
        ctxSim.lineWidth = 2.5;
        ctxSim.beginPath();
        ctxSim.roundRect(bX, bY, bW, bH, 6);
        ctxSim.fill();
        ctxSim.stroke();

        // Brilho na borda superior do bloco
        ctxSim.fillStyle = "rgba(255, 255, 255, 0.22)";
        ctxSim.beginPath();
        ctxSim.roundRect(bX + 3, bY + 3, bW - 6, 8, 3);
        ctxSim.fill();

        // Rótulo da Massa
        ctxSim.fillStyle = "#ffffff";
        ctxSim.font = "bold 13px system-ui, sans-serif";
        ctxSim.textAlign = "center";
        ctxSim.textBaseline = "middle";
        ctxSim.fillText(`${massaBloco} kg`, cmX, cmY);

        // VETOR PESO (P) vertical para baixo
        const tamVetVertical = 44;
        desenharSeta(ctxSim, cmX, cmY, cmX, cmY + tamVetVertical, "#ef4444", 2.5);
        ctxSim.fillStyle = "#fca5a5";
        ctxSim.font = "bold 11px system-ui, sans-serif";
        ctxSim.textAlign = "left";
        ctxSim.fillText(`P = ${calc.normal.toFixed(0)} N`, cmX + 8, cmY + tamVetVertical - 4);

        // VETOR NORMAL (N) vertical para cima
        desenharSeta(ctxSim, cmX, cmY, cmX, cmY - tamVetVertical, "#10b981", 2.5);
        ctxSim.fillStyle = "#6ee7b7";
        ctxSim.fillText(`N = ${calc.normal.toFixed(0)} N`, cmX + 8, cmY - tamVetVertical + 10);

        // VETOR FORÇA APLICADA (F) para a Direita
        if (forcaAplicada > 0) {
            const escalaF = Math.min(130, Math.max(18, forcaAplicada * 0.95));
            desenharSeta(ctxSim, bX + bW, cmY, bX + bW + escalaF, cmY, "#38bdf8", 3.5);
            ctxSim.fillStyle = "#38bdf8";
            ctxSim.font = "bold 12px system-ui, sans-serif";
            ctxSim.textAlign = "left";
            ctxSim.fillText(`F = ${forcaAplicada.toFixed(1)} N`, bX + bW + escalaF + 6, cmY + 4);
        }

        // VETOR FORÇA DE ATRITO (Fat) na base para a Esquerda
        if (calc.fatAtual > 0) {
            const escalaFat = Math.min(110, Math.max(16, calc.fatAtual * 0.95));
            const fatY = mesaY - 2;
            desenharSeta(ctxSim, bX, fatY, bX - escalaFat, fatY, "#f59e0b", 3.5);
            ctxSim.fillStyle = "#fcd34d";
            ctxSim.font = "bold 12px system-ui, sans-serif";
            ctxSim.textAlign = "right";
            const labelTipo = calc.estado === 'movimento' ? 'Fat (cin)' : 'Fat (est)';
            ctxSim.fillText(`${labelTipo} = ${calc.fatAtual.toFixed(1)} N`, bX - escalaFat - 6, fatY - 6);
        }

        // ----------------------------------------------------
        // CAMADA 8: HUDs de Telemetria no Canvas
        // ----------------------------------------------------
        // Cartão Superior Esquerdo (Material Selecionado)
        ctxSim.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctxSim.strokeStyle = "#334155";
        ctxSim.lineWidth = 1;
        ctxSim.beginPath();
        ctxSim.roundRect(14, 14, 215, 46, 6);
        ctxSim.fill();
        ctxSim.stroke();

        ctxSim.fillStyle = "#38bdf8";
        ctxSim.font = "bold 12px system-ui, sans-serif";
        ctxSim.textAlign = "left";
        ctxSim.fillText(calc.mat.nome, 24, 30);

        ctxSim.fillStyle = "#94a3b8";
        ctxSim.font = "11px system-ui, sans-serif";
        ctxSim.fillText(`µe = ${calc.mat.miE.toFixed(2)}  |  µc = ${calc.mat.miC.toFixed(2)}`, 24, 46);

        // Cartão Superior Direito (Distância & Velocidade)
        const distMetros = (worldX / pixelsPorMetro).toFixed(1);
        const velDisplay = blocoVel.toFixed(1);
        ctxSim.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctxSim.strokeStyle = "#334155";
        ctxSim.lineWidth = 1;
        ctxSim.beginPath();
        ctxSim.roundRect(width - 170, 14, 156, 46, 6);
        ctxSim.fill();
        ctxSim.stroke();

        ctxSim.fillStyle = "#38bdf8";
        ctxSim.font = "bold 11px system-ui, sans-serif";
        ctxSim.textAlign = "left";
        ctxSim.fillText(`📏 Distância: ${distMetros} m`, width - 160, 30);

        ctxSim.fillStyle = blocoVel > 0 ? "#10b981" : "#94a3b8";
        ctxSim.font = "bold 11px system-ui, sans-serif";
        ctxSim.fillText(`⚡ Velocidade: ${velDisplay} m/s`, width - 160, 46);
    }

    // ==========================================
    // 2. DESENHO DO GRÁFICO (Fat x F)
    // ==========================================
    function desenharGrafico(calc) {
        const rect = canvasGraf.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        ctxGraf.clearRect(0, 0, width, height);

        // Fundo do gráfico
        ctxGraf.fillStyle = "#0f172a";
        ctxGraf.fillRect(0, 0, width, height);

        // Margens dos eixos
        const padLeft = 45;
        const padBottom = 35;
        const padTop = 30;
        const padRight = 30;

        const eixoXInicio = padLeft;
        const eixoXFim = width - padRight;
        const eixoYInicio = height - padBottom;
        const eixoYFim = padTop;

        const maxGraficoF = 120;  // N
        const maxGraficoFat = 100; // N

        // Grade sutil
        ctxGraf.strokeStyle = "#1e293b";
        ctxGraf.lineWidth = 1;
        for (let f = 20; f <= maxGraficoF; f += 20) {
            const gx = eixoXInicio + (f / maxGraficoF) * (eixoXFim - eixoXInicio);
            ctxGraf.beginPath();
            ctxGraf.moveTo(gx, eixoYFim);
            ctxGraf.lineTo(gx, eixoYInicio);
            ctxGraf.stroke();
        }
        for (let fat = 20; fat <= maxGraficoFat; fat += 20) {
            const gy = eixoYInicio - (fat / maxGraficoFat) * (eixoYInicio - eixoYFim);
            ctxGraf.beginPath();
            ctxGraf.moveTo(eixoXInicio, gy);
            ctxGraf.lineTo(eixoXFim, gy);
            ctxGraf.stroke();
        }

        // Eixo X (Força Aplicada F)
        ctxGraf.strokeStyle = "#94a3b8";
        ctxGraf.lineWidth = 1.5;
        ctxGraf.beginPath();
        ctxGraf.moveTo(eixoXInicio, eixoYInicio);
        ctxGraf.lineTo(eixoXFim + 10, eixoYInicio);
        ctxGraf.stroke();

        ctxGraf.fillStyle = "#cbd5e1";
        ctxGraf.font = "bold 11px system-ui, sans-serif";
        ctxGraf.textAlign = "right";
        ctxGraf.fillText("F (N)", eixoXFim + 25, eixoYInicio + 4);

        // Eixo Y (Força de Atrito Fat)
        ctxGraf.beginPath();
        ctxGraf.moveTo(eixoXInicio, eixoYInicio);
        ctxGraf.lineTo(eixoXInicio, eixoYFim - 10);
        ctxGraf.stroke();

        ctxGraf.textAlign = "left";
        ctxGraf.fillText("Fat (N)", eixoXInicio - 15, eixoYFim - 15);

        // Coordenadas calculadas para a curva teórica do livro
        const xZero = eixoXInicio;
        const yZero = eixoYInicio;

        // Ponto de destaque (Fd, Fd)
        const xDestaque = eixoXInicio + (calc.fatDestaque / maxGraficoF) * (eixoXFim - eixoXInicio);
        const yDestaque = eixoYInicio - (calc.fatDestaque / maxGraficoFat) * (eixoYInicio - eixoYFim);

        // Ponto cinético no início do movimento (Fd, Fc)
        const yCinetico = eixoYInicio - (calc.fatCinetico / maxGraficoFat) * (eixoYInicio - eixoYFim);

        // Fim da reta cinética (Fmax, Fc)
        const xFim = eixoXFim;

        // 1. Trecho Estático (Reta a 45°: Fat = F)
        ctxGraf.strokeStyle = "#10b981";
        ctxGraf.lineWidth = 3;
        ctxGraf.beginPath();
        ctxGraf.moveTo(xZero, yZero);
        ctxGraf.lineTo(xDestaque, yDestaque);
        ctxGraf.stroke();

        // 2. Queda de destacamento para atrito cinético
        ctxGraf.strokeStyle = "#f59e0b";
        ctxGraf.lineWidth = 2.5;
        ctxGraf.setLineDash([3, 3]);
        ctxGraf.beginPath();
        ctxGraf.moveTo(xDestaque, yDestaque);
        ctxGraf.lineTo(xDestaque, yCinetico);
        ctxGraf.stroke();
        ctxGraf.setLineDash([]);

        // 3. Trecho Cinético (Reta horizontal constante)
        ctxGraf.strokeStyle = "#38bdf8";
        ctxGraf.lineWidth = 3;
        ctxGraf.beginPath();
        ctxGraf.moveTo(xDestaque, yCinetico);
        ctxGraf.lineTo(xFim, yCinetico);
        ctxGraf.stroke();

        // Rótulos nos pontos notáveis
        ctxGraf.fillStyle = "#10b981";
        ctxGraf.font = "bold 11px system-ui, sans-serif";
        ctxGraf.textAlign = "right";
        ctxGraf.fillText(`Fat(d) = ${calc.fatDestaque.toFixed(0)} N`, xDestaque - 5, yDestaque - 6);

        ctxGraf.fillStyle = "#38bdf8";
        ctxGraf.textAlign = "left";
        ctxGraf.fillText(`Fat(c) = ${calc.fatCinetico.toFixed(0)} N`, xFim - 80, yCinetico - 8);

        // PONTO ATUAL INTERATIVO NO GRÁFICO (Rastreador)
        let pontoX = xZero;
        let pontoY = yZero;

        if (calc.estado === 'repouso' || calc.estado === 'iminencia') {
            pontoX = eixoXInicio + (forcaAplicada / maxGraficoF) * (eixoXFim - eixoXInicio);
            pontoY = eixoYInicio - (calc.fatAtual / maxGraficoFat) * (eixoYInicio - eixoYFim);
        } else {
            // Em movimento
            pontoX = eixoXInicio + (forcaAplicada / maxGraficoF) * (eixoXFim - eixoXInicio);
            pontoY = yCinetico;
        }

        // Desenhar ponto atual piscante / brilhante
        ctxGraf.fillStyle = "#facc15";
        ctxGraf.shadowColor = "#facc15";
        ctxGraf.shadowBlur = 8;
        ctxGraf.beginPath();
        ctxGraf.arc(pontoX, pontoY, 6, 0, Math.PI * 2);
        ctxGraf.fill();
        ctxGraf.shadowBlur = 0; // reset

        // Linhas guias do ponto atual para os eixos
        ctxGraf.strokeStyle = "rgba(250, 204, 21, 0.5)";
        ctxGraf.lineWidth = 1;
        ctxGraf.setLineDash([2, 2]);

        ctxGraf.beginPath();
        ctxGraf.moveTo(pontoX, pontoY);
        ctxGraf.lineTo(pontoX, eixoYInicio);
        ctxGraf.stroke();

        ctxGraf.beginPath();
        ctxGraf.moveTo(pontoX, pontoY);
        ctxGraf.lineTo(eixoXInicio, pontoY);
        ctxGraf.stroke();
        ctxGraf.setLineDash([]);
    }

    function desenharSeta(ctx, fromX, fromY, toX, toY, cor, espessura) {
        const headlen = 8;
        const dx = toX - fromX;
        const dy = toY - fromY;
        const angle = Math.atan2(dy, dx);

        ctx.strokeStyle = cor;
        ctx.fillStyle = cor;
        ctx.lineWidth = espessura;

        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        ctx.lineTo(toX, toY);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(toX, toY);
        ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
    }

    atualizarCalculos();
    requestAnimationFrame(loop);
}
