// js/simuladores/energia/1_trabalho.js
// Simulador Interativo do Módulo 1 de Energia: Trabalho de uma Força Constante
// Baseado no Tópicos de Física Vol. 1 (2012) - Gualter, Newton e Helou

document.addEventListener('DOMContentLoaded', () => {
    initSimuladorTrabalho();
});

function initSimuladorTrabalho() {
    const canvasSim = document.getElementById('canvas-trab-sim');
    const canvasGraf = document.getElementById('canvas-trab-grafico');
    if (!canvasSim || !canvasGraf) return;

    const ctxSim = canvasSim.getContext('2d');
    const ctxGraf = canvasGraf.getContext('2d');

    // Elementos de controle
    const sliderForca = document.getElementById('slider-trab-forca');
    const valForcaDisplay = document.getElementById('val-trab-forca');
    const sliderAngulo = document.getElementById('slider-trab-angulo');
    const valAnguloDisplay = document.getElementById('val-trab-angulo');
    const sliderDist = document.getElementById('slider-trab-dist');
    const valDistDisplay = document.getElementById('val-trab-dist');
    const btnPlay = document.getElementById('btn-trab-play');
    const btnReset = document.getElementById('btn-trab-reset');
    const presetBtns = document.querySelectorAll('.trab-preset-btn');

    // HUD displays
    const displayCos = document.getElementById('hud-trab-cos');
    const displayFx = document.getElementById('hud-trab-fx');
    const displayTrabalho = document.getElementById('hud-trab-total');
    const displayTipo = document.getElementById('hud-trab-tipo');
    const obsDidatica = document.getElementById('trab-obs-didatica');

    // Variáveis de estado
    let forca = parseFloat(sliderForca ? sliderForca.value : 50); // N
    let anguloGraus = parseFloat(sliderAngulo ? sliderAngulo.value : 30); // graus
    let distTotal = parseFloat(sliderDist ? sliderDist.value : 10); // metros

    // Estado da animação
    let distAnimada = 0; // deslocamento percorrido na animação (0 a distTotal)
    let animando = false;
    let animId = null;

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

    // Listeners dos controles
    if (sliderForca) {
        sliderForca.addEventListener('input', (e) => {
            forca = parseFloat(e.target.value);
            if (valForcaDisplay) valForcaDisplay.innerText = `${forca.toFixed(0)} N`;
            atualizarCalculos();
            desenhar();
        });
    }

    if (sliderAngulo) {
        sliderAngulo.addEventListener('input', (e) => {
            anguloGraus = parseFloat(e.target.value);
            if (valAnguloDisplay) valAnguloDisplay.innerText = `${anguloGraus.toFixed(0)}°`;
            atualizarCalculos();
            desenhar();
        });
    }

    if (sliderDist) {
        sliderDist.addEventListener('input', (e) => {
            distTotal = parseFloat(e.target.value);
            if (valDistDisplay) valDistDisplay.innerText = `${distTotal.toFixed(1)} m`;
            if (!animando) distAnimada = distTotal;
            atualizarCalculos();
            desenhar();
        });
    }

    if (btnPlay) {
        btnPlay.addEventListener('click', () => {
            if (animando) return;
            distAnimada = 0;
            animando = true;
            btnPlay.disabled = true;
            btnPlay.style.opacity = '0.6';
            animarDeslocamento();
        });
    }

    if (btnReset) {
        btnReset.addEventListener('click', () => {
            animando = false;
            cancelAnimationFrame(animId);
            distAnimada = 0;
            if (btnPlay) {
                btnPlay.disabled = false;
                btnPlay.style.opacity = '1';
            }
            atualizarCalculos();
            desenhar();
        });
    }

    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            presetBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const targetAng = parseFloat(btn.getAttribute('data-angulo'));
            anguloGraus = targetAng;
            if (sliderAngulo) sliderAngulo.value = targetAng;
            if (valAnguloDisplay) valAnguloDisplay.innerText = `${targetAng.toFixed(0)}°`;
            atualizarCalculos();
            desenhar();
        });
    });

    function animarDeslocamento() {
        const passo = distTotal * 0.015;
        distAnimada += passo;
        if (distAnimada >= distTotal) {
            distAnimada = distTotal;
            animando = false;
            if (btnPlay) {
                btnPlay.disabled = false;
                btnPlay.style.opacity = '1';
            }
        }
        atualizarCalculos();
        desenhar();
        if (animando) {
            animId = requestAnimationFrame(animarDeslocamento);
        }
    }

    // Cálculos físicos conforme Tópicos de Física Vol. 1
    function calcularTrabalho() {
        const rad = (anguloGraus * Math.PI) / 180;
        const cosTheta = Math.cos(rad);
        const sinTheta = Math.sin(rad);

        const Fx = forca * cosTheta; // Projeção na direção do deslocamento
        const Fy = forca * sinTheta; // Projeção perpendicular

        // Distância usada no cálculo atual (se animando, usa a distância percorrida até o momento)
        const dAtual = animando ? distAnimada : distTotal;
        const trabalho = Fx * dAtual; // tau = F * d * cos(theta) em Joules

        let tipo = "motor";
        if (Math.abs(cosTheta) < 0.001) {
            tipo = "nulo";
        } else if (cosTheta < 0) {
            tipo = "resistente";
        } else {
            tipo = "motor";
        }

        return {
            rad,
            cosTheta,
            sinTheta,
            Fx,
            Fy,
            dAtual,
            trabalho,
            tipo
        };
    }

    function atualizarCalculos() {
        const calc = calcularTrabalho();

        if (displayCos) displayCos.innerText = calc.cosTheta.toFixed(3);
        if (displayFx) displayFx.innerText = `${calc.Fx >= 0 ? '+' : ''}${calc.Fx.toFixed(1)} N`;
        if (displayTrabalho) displayTrabalho.innerText = `${calc.trabalho >= 0 ? '+' : ''}${calc.trabalho.toFixed(1)} J`;

        if (displayTipo) {
            if (calc.tipo === 'motor') {
                displayTipo.innerHTML = `<span style="color: #10b981; font-weight: bold;">🟢 Trabalho Motor (τ > 0)</span>`;
            } else if (calc.tipo === 'nulo') {
                displayTipo.innerHTML = `<span style="color: #94a3b8; font-weight: bold;">⚪ Trabalho Nulo (τ = 0)</span>`;
            } else {
                displayTipo.innerHTML = `<span style="color: #ef4444; font-weight: bold;">🔴 Trabalho Resistente (τ < 0)</span>`;
            }
        }

        if (obsDidatica) {
            if (calc.tipo === 'motor') {
                obsDidatica.innerHTML = `💡 <strong>Trabalho Motor (Ângulo ${anguloGraus.toFixed(0)}° < 90°):</strong> A componente da força na direção do movimento é positiva (<strong>Fx = +${calc.Fx.toFixed(1)} N</strong>). A força <strong>favorece o movimento e fornece +${calc.trabalho.toFixed(1)} Joules de energia mecânica</strong> ao bloco!`;
            } else if (calc.tipo === 'nulo') {
                obsDidatica.innerHTML = `⚠️ <strong>Trabalho Rigorosamente Nulo (Ângulo 90°):</strong> Como a força é perpendicular ao deslocamento, <strong>cos(90°) = 0</strong>. A força não fornece nem retira energia na direção horizontal: <strong>τ = 0 Joules</strong>! Exemplo idêntico à força Normal, ao Peso e à força centrípeta.`;
            } else {
                obsDidatica.innerHTML = `🛑 <strong>Trabalho Resistente (Ângulo ${anguloGraus.toFixed(0)}° > 90°):</strong> A componente da força atua contra o deslocamento (<strong>Fx = ${calc.Fx.toFixed(1)} N</strong>). A força <strong>retira ${Math.abs(calc.trabalho).toFixed(1)} Joules de energia mecânica</strong> do sistema (como a força de atrito ou freios).`;
            }
        }
    }

    function desenhar() {
        const calc = calcularTrabalho();
        desenharSimulador(calc);
        desenharGrafico(calc);
    }

    // ==========================================
    // 1. DESENHO DO SIMULADOR (Bloco, Cabo e Força)
    // ==========================================
    function desenharSimulador(calc) {
        const rect = canvasSim.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        ctxSim.clearRect(0, 0, width, height);

        // Fundo do laboratório
        ctxSim.fillStyle = "#0f172a";
        ctxSim.fillRect(0, 0, width, height);

        const soloY = height - 55;

        // Pista / Chão
        ctxSim.fillStyle = "#1e293b";
        ctxSim.fillRect(0, soloY, width, 55);

        // Linha superior do solo
        ctxSim.strokeStyle = "#475569";
        ctxSim.lineWidth = 2.5;
        ctxSim.beginPath();
        ctxSim.moveTo(0, soloY);
        ctxSim.lineTo(width, soloY);
        ctxSim.stroke();

        // Marcas de distância na régua métrica do solo
        ctxSim.fillStyle = "#64748b";
        ctxSim.font = "bold 10px system-ui, sans-serif";
        ctxSim.textAlign = "center";
        const xOrigemPista = 80;
        const xFimPista = width - 80;
        const larguraUtil = xFimPista - xOrigemPista;

        for (let m = 0; m <= 20; m += 2) {
            const rx = xOrigemPista + (m / 20) * larguraUtil;
            ctxSim.beginPath();
            ctxSim.moveTo(rx, soloY);
            ctxSim.lineTo(rx, soloY + 8);
            ctxSim.stroke();
            if (m % 4 === 0) {
                ctxSim.fillText(`${m}m`, rx, soloY + 22);
            }
        }

        // Posição física do bloco no canvas
        const dVisual = animando ? distAnimada : distTotal;
        const bX = xOrigemPista + (dVisual / 20) * larguraUtil;
        const bW = 60;
        const bH = 50;
        const bY = soloY - bH;
        const cmX = bX;
        const cmY = bY + bH / 2;

        // Rastro de deslocamento no solo (Vetor d)
        if (dVisual > 0.1) {
            ctxSim.strokeStyle = "#facc15";
            ctxSim.lineWidth = 3;
            ctxSim.beginPath();
            ctxSim.moveTo(xOrigemPista, soloY + 2);
            ctxSim.lineTo(bX, soloY + 2);
            ctxSim.stroke();

            // Marcador do início (x = 0)
            ctxSim.fillStyle = "#facc15";
            ctxSim.beginPath();
            ctxSim.arc(xOrigemPista, soloY + 2, 4, 0, Math.PI * 2);
            ctxSim.fill();

            // Vetor Deslocamento d no chão
            desenharSeta(ctxSim, xOrigemPista, soloY - 8, bX, soloY - 8, "#facc15", 2);
            ctxSim.font = "bold 11px system-ui, sans-serif";
            ctxSim.textAlign = "center";
            ctxSim.fillText(`d = ${dVisual.toFixed(1)} m`, (xOrigemPista + bX) / 2, soloY - 14);
        }

        // Desenho do Bloco
        ctxSim.fillStyle = "#3b82f6";
        ctxSim.strokeStyle = "#93c5fd";
        ctxSim.lineWidth = 2;
        ctxSim.beginPath();
        ctxSim.roundRect(bX - bW / 2, bY, bW, bH, 5);
        ctxSim.fill();
        ctxSim.stroke();

        ctxSim.fillStyle = "#ffffff";
        ctxSim.font = "bold 11px system-ui, sans-serif";
        ctxSim.textAlign = "center";
        ctxSim.fillText("Bloco", cmX, cmY + 4);

        // Centro de aplicação da força (ponto de fixação da corda)
        const ptoTracaoX = cmX;
        const ptoTracaoY = cmY;

        // Comprimento visual do vetor força F
        const tamVetF = Math.min(100, Math.max(30, forca * 0.95));
        const fxPonta = ptoTracaoX + tamVetF * Math.cos(calc.rad);
        const fyPonta = ptoTracaoY - tamVetF * Math.sin(calc.rad); // canvas y cresce para baixo

        // Linha tracejada horizontal de referência para o ângulo theta
        ctxSim.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctxSim.lineWidth = 1.5;
        ctxSim.setLineDash([3, 3]);
        ctxSim.beginPath();
        ctxSim.moveTo(ptoTracaoX, ptoTracaoY);
        ctxSim.lineTo(ptoTracaoX + 80, ptoTracaoY);
        ctxSim.stroke();
        ctxSim.setLineDash([]);

        // Arco do ângulo theta
        if (anguloGraus > 2) {
            ctxSim.strokeStyle = "#facc15";
            ctxSim.lineWidth = 2;
            ctxSim.beginPath();
            ctxSim.arc(ptoTracaoX, ptoTracaoY, 32, 0, -calc.rad, true);
            ctxSim.stroke();

            // Rótulo de theta
            const angMeio = -calc.rad / 2;
            const txRot = ptoTracaoX + 46 * Math.cos(angMeio);
            const tyRot = ptoTracaoY + 46 * Math.sin(angMeio);
            ctxSim.fillStyle = "#facc15";
            ctxSim.font = "bold 11px system-ui, sans-serif";
            ctxSim.textAlign = "center";
            ctxSim.fillText(`θ = ${anguloGraus.toFixed(0)}°`, txRot, tyRot);
        }

        // Componente Horizontal Fx (Força que realiza o trabalho!)
        if (Math.abs(calc.Fx) > 2) {
            const tamFx = tamVetF * Math.cos(calc.rad);
            const corFx = calc.tipo === 'motor' ? '#10b981' : (calc.tipo === 'resistente' ? '#ef4444' : '#94a3b8');
            desenharSeta(ctxSim, ptoTracaoX, soloY - 4, ptoTracaoX + tamFx, soloY - 4, corFx, 3);
            ctxSim.fillStyle = corFx;
            ctxSim.font = "bold 11px system-ui, sans-serif";
            ctxSim.textAlign = calc.Fx >= 0 ? "left" : "right";
            ctxSim.fillText(`Fx = ${calc.Fx.toFixed(1)} N`, ptoTracaoX + tamFx + (calc.Fx >= 0 ? 6 : -6), soloY + 12);
        }

        // Vetor Força Aplicada F (Azul vivo)
        if (forca > 0) {
            desenharSeta(ctxSim, ptoTracaoX, ptoTracaoY, fxPonta, fyPonta, "#38bdf8", 3.5);
            ctxSim.fillStyle = "#38bdf8";
            ctxSim.font = "bold 12px system-ui, sans-serif";
            ctxSim.textAlign = "left";
            ctxSim.fillText(`F = ${forca.toFixed(0)} N`, fxPonta + 6, fyPonta - 4);
        }

        // Painel Telemetria Superior
        ctxSim.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctxSim.strokeStyle = "#334155";
        ctxSim.lineWidth = 1;
        ctxSim.beginPath();
        ctxSim.roundRect(14, 14, 230, 46, 6);
        ctxSim.fill();
        ctxSim.stroke();

        ctxSim.fillStyle = "#38bdf8";
        ctxSim.font = "bold 12px system-ui, sans-serif";
        ctxSim.textAlign = "left";
        ctxSim.fillText(`Cálculo de Trabalho: τ = F · d · cos θ`, 24, 30);

        const corTrabTxt = calc.tipo === 'motor' ? '#10b981' : (calc.tipo === 'resistente' ? '#ef4444' : '#94a3b8');
        ctxSim.fillStyle = corTrabTxt;
        ctxSim.font = "bold 11px system-ui, sans-serif";
        ctxSim.fillText(`τ = ${calc.trabalho.toFixed(1)} J  (${calc.tipo.toUpperCase()})`, 24, 46);
    }

    // ==========================================
    // 2. DESENHO DO GRÁFICO (Fx x d e Área = Trabalho)
    // ==========================================
    function desenharGrafico(calc) {
        const rect = canvasGraf.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        ctxGraf.clearRect(0, 0, width, height);

        // Fundo do gráfico
        ctxGraf.fillStyle = "#0f172a";
        ctxGraf.fillRect(0, 0, width, height);

        const padLeft = 50;
        const padRight = 30;
        const padTop = 25;
        const padBottom = 30;

        const eixoXInicio = padLeft;
        const eixoXFim = width - padRight;
        const eixoYZero = height / 2; // zero no meio para permitir forças positivas e negativas!
        const eixoYTopo = padTop;
        const eixoYFundo = height - padBottom;

        const maxD = 20; // 20 metros
        const maxF = 100; // 100 N

        // Grade sutil
        ctxGraf.strokeStyle = "#1e293b";
        ctxGraf.lineWidth = 1;
        for (let m = 4; m <= maxD; m += 4) {
            const gx = eixoXInicio + (m / maxD) * (eixoXFim - eixoXInicio);
            ctxGraf.beginPath();
            ctxGraf.moveTo(gx, eixoYTopo);
            ctxGraf.lineTo(gx, eixoYFundo);
            ctxGraf.stroke();
        }
        for (let fn = -80; fn <= 80; fn += 40) {
            if (fn === 0) continue;
            const gy = eixoYZero - (fn / maxF) * (eixoYZero - eixoYTopo);
            ctxGraf.beginPath();
            ctxGraf.moveTo(eixoXInicio, gy);
            ctxGraf.lineTo(eixoXFim, gy);
            ctxGraf.stroke();
        }

        // Eixo Horizontal (d em metros)
        ctxGraf.strokeStyle = "#94a3b8";
        ctxGraf.lineWidth = 1.5;
        ctxGraf.beginPath();
        ctxGraf.moveTo(eixoXInicio, eixoYZero);
        ctxGraf.lineTo(eixoXFim + 10, eixoYZero);
        ctxGraf.stroke();

        ctxGraf.fillStyle = "#cbd5e1";
        ctxGraf.font = "bold 11px system-ui, sans-serif";
        ctxGraf.textAlign = "right";
        ctxGraf.fillText("d (m)", eixoXFim + 24, eixoYZero + 4);

        // Eixo Vertical (Fx em Newtons)
        ctxGraf.beginPath();
        ctxGraf.moveTo(eixoXInicio, eixoYFundo);
        ctxGraf.lineTo(eixoXInicio, eixoYTopo - 10);
        ctxGraf.stroke();

        ctxGraf.textAlign = "left";
        ctxGraf.fillText("Fx (N)", eixoXInicio - 18, eixoYTopo - 12);

        // Rótulos nos eixos
        ctxGraf.font = "10px system-ui, sans-serif";
        ctxGraf.fillStyle = "#64748b";
        ctxGraf.fillText("+100 N", eixoXInicio - 42, eixoYTopo + 4);
        ctxGraf.fillText("0", eixoXInicio - 15, eixoYZero + 4);
        ctxGraf.fillText("-100 N", eixoXInicio - 42, eixoYFundo);

        // Coordenadas da Força Fx e Deslocamento atual
        const dAtual = animando ? distAnimada : distTotal;
        const xDist = eixoXInicio + (dAtual / maxD) * (eixoXFim - eixoXInicio);
        const yForca = eixoYZero - (calc.Fx / maxF) * (eixoYZero - eixoYTopo);

        // ÁREA HACHURADA (Numericamente igual ao Trabalho!)
        if (dAtual > 0.05 && Math.abs(calc.Fx) > 0.5) {
            const corArea = calc.tipo === 'motor' ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)';
            const corBorda = calc.tipo === 'motor' ? '#10b981' : '#ef4444';

            ctxGraf.fillStyle = corArea;
            ctxGraf.fillRect(eixoXInicio, Math.min(eixoYZero, yForca), xDist - eixoXInicio, Math.abs(yForca - eixoYZero));

            // Reta da Força constante
            ctxGraf.strokeStyle = corBorda;
            ctxGraf.lineWidth = 3;
            ctxGraf.beginPath();
            ctxGraf.moveTo(eixoXInicio, yForca);
            ctxGraf.lineTo(xDist, yForca);
            ctxGraf.stroke();

            // Linha vertical de fechamento no ponto d
            ctxGraf.strokeStyle = corBorda;
            ctxGraf.lineWidth = 1.5;
            ctxGraf.setLineDash([3, 3]);
            ctxGraf.beginPath();
            ctxGraf.moveTo(xDist, yForca);
            ctxGraf.lineTo(xDist, eixoYZero);
            ctxGraf.stroke();
            ctxGraf.setLineDash([]);

            // Texto "Área = Trabalho" dentro da área
            const areaCentroX = (eixoXInicio + xDist) / 2;
            const areaCentroY = (eixoYZero + yForca) / 2;
            ctxGraf.fillStyle = "#ffffff";
            ctxGraf.font = "bold 12px system-ui, sans-serif";
            ctxGraf.textAlign = "center";
            ctxGraf.textBaseline = "middle";
            ctxGraf.fillText(`Área ≗ τ = ${calc.trabalho.toFixed(1)} J`, areaCentroX, areaCentroY);
        } else if (Math.abs(calc.Fx) <= 0.5) {
            // Trabalho nulo (linha sobre o eixo zero)
            ctxGraf.strokeStyle = "#94a3b8";
            ctxGraf.lineWidth = 2.5;
            ctxGraf.setLineDash([4, 4]);
            ctxGraf.beginPath();
            ctxGraf.moveTo(eixoXInicio, eixoYZero);
            ctxGraf.lineTo(xDist, eixoYZero);
            ctxGraf.stroke();
            ctxGraf.setLineDash([]);

            ctxGraf.fillStyle = "#94a3b8";
            ctxGraf.font = "bold 11px system-ui, sans-serif";
            ctxGraf.textAlign = "center";
            ctxGraf.fillText("Área = 0  (Trabalho Nulo)", (eixoXInicio + xDist) / 2, eixoYZero - 14);
        }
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
    desenhar();
}
