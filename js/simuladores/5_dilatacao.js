(() => {
    const canvasExp = document.getElementById('canvasExp');
    const canvasMicro = document.getElementById('canvasMicro');
    const ctxExp = canvasExp.getContext('2d');
    const ctxMicro = canvasMicro.getContext('2d');

    const selectModo = document.getElementById('selectModo');
    const selectMat1 = document.getElementById('selectMat1');
    const selectMat2 = document.getElementById('selectMat2');
    const containerMat2 = document.getElementById('containerMat2');
    const panelDL2 = document.getElementById('panelDL2');
    
    const sliderL0 = document.getElementById('sliderL0');
    const labelL0 = document.getElementById('labelL0');
    const inputTempAlvo = document.getElementById('inputTempAlvo');
    
    const displayTemp = document.getElementById('displayTemp');
    const displayTempBox = document.getElementById('displayTempBox');
    
    const displayDL1 = document.getElementById('displayDL1');
    const displayDL2 = document.getElementById('displayDL2');
    
    const btnSimular = document.getElementById('btnSimular');
    const btnReset = document.getElementById('btnReset');

    const materiais = {
        aluminio: { nome: "Alumínio", alfa: 23e-6, corBase: "#cbd5e1", corShadow: "#64748b", corLight: "#f8fafc" },
        cobre:    { nome: "Cobre",    alfa: 17e-6, corBase: "#b45309", corShadow: "#78350f", corLight: "#f59e0b" },
        aco:      { nome: "Aço",      alfa: 11e-6, corBase: "#64748b", corShadow: "#334155", corLight: "#94a3b8" },
        invar:    { nome: "Invar",    alfa: 1.2e-6, corBase: "#94a3b8", corShadow: "#475569", corLight: "#e2e8f0" }
    };

    let modoDuplo = true;
    
    const TEMP_INICIAL = 20.0;
    let tempAtual = TEMP_INICIAL;
    let tempAlvo = 80.0;
    let isSimulating = false;
    let tempoAnimacao = 0; 
    
    let L0_mm = 1000; 
    const ESCALA_VISUAL_EXP = 15;  
    const ESCALA_VISUAL_MICRO = 100; 

    function calcularDilatacao(materialKey) {
        let mat = materiais[materialKey];
        let deltaT = tempAtual - TEMP_INICIAL;
        return L0_mm * mat.alfa * deltaT; 
    }

    function formatarSinal(valor) {
        return (valor >= 0 ? "+" : "") + valor.toFixed(3);
    }

    function atualizarFisica() {
        tempoAnimacao += 0.1;
        
        if (isSimulating) {
            let direcao = tempAlvo > tempAtual ? 1 : -1;
            
            // --- VELOCIDADE REDUZIDA AQUI ---
            // Era 0.6. Agora 0.15 torna o processo 4x mais lento e observável
            let velocidade = 0.15; 
            
            tempAtual += direcao * velocidade;
            
            if ((direcao > 0 && tempAtual >= tempAlvo) || (direcao < 0 && tempAtual <= tempAlvo)) {
                tempAtual = tempAlvo;
                isSimulating = false;
                
                btnSimular.innerText = "✅ CONCLUÍDO";
                btnSimular.style.background = "#22c55e"; 
            }
        }
        
        let corEstado = tempAtual > 21 ? "#ef4444" : (tempAtual < 19 ? "#3b82f6" : "#22c55e");
        displayTemp.style.color = corEstado;
        displayTempBox.style.borderColor = corEstado;
        
        displayTemp.innerText = tempAtual.toFixed(1) + "°C";
        
        let dL1 = calcularDilatacao(selectMat1.value);
        displayDL1.innerText = formatarSinal(dL1) + " mm";
        displayDL1.style.color = materiais[selectMat1.value].corLight;

        if (modoDuplo) {
            let dL2 = calcularDilatacao(selectMat2.value);
            displayDL2.innerText = formatarSinal(dL2) + " mm";
            displayDL2.style.color = materiais[selectMat2.value].corLight;
        }
    }

    function obterGradienteCilindro(ctx, y, h, matKey) {
        let mat = materiais[matKey];
        let grad = ctx.createLinearGradient(0, y, 0, y + h);
        grad.addColorStop(0, mat.corShadow);
        grad.addColorStop(0.3, mat.corLight);  
        grad.addColorStop(0.6, mat.corBase);
        grad.addColorStop(0.9, mat.corShadow);
        grad.addColorStop(1, "#000000");       
        return grad;
    }

    function desenharClimatizador(ctx, xEsq, yTop, w) {
        let deltaT = tempAlvo - TEMP_INICIAL;
        
        ctx.fillStyle = (isSimulating && deltaT < 0) ? "#1e3a8a" : "#334155";
        ctx.fillRect(xEsq, yTop, w, 3);
        ctx.fillStyle = (isSimulating && deltaT < 0) ? "#172554" : "#1e293b";
        ctx.fillRect(xEsq, yTop + 3, w, 2);

        if (!isSimulating) return;

        let espacamento = 30;
        let qtdChamas = Math.floor(w / espacamento);
        let xInicial = xEsq + (w - (qtdChamas * espacamento)) / 2 + (espacamento / 2);

        for (let i = 0; i < qtdChamas; i++) {
            let cx = xInicial + (i * espacamento);
            
            ctx.save();
            ctx.translate(cx, yTop + 1);

            if (deltaT > 0) { 
                let intensidade = Math.abs(tempAtual - tempAlvo) / 8 + 4;
                let hEfeito = 8 + Math.random() * intensidade;
                if (hEfeito > 18) hEfeito = 18;
                let flicker = (Math.random() - 0.5) * 3;

                ctx.beginPath();
                ctx.moveTo(-4, 0);
                ctx.quadraticCurveTo(-6, -hEfeito/2, flicker, -hEfeito);
                ctx.quadraticCurveTo(6, -hEfeito/2, 4, 0);
                
                let gradExt = ctx.createLinearGradient(0, 0, 0, -hEfeito);
                gradExt.addColorStop(0, "rgba(59, 130, 246, 0.9)"); 
                gradExt.addColorStop(0.6, "rgba(249, 115, 22, 0.8)"); 
                gradExt.addColorStop(1, "rgba(239, 68, 68, 0)");
                
                ctx.fillStyle = gradExt;
                ctx.fill();
            } else { 
                let intensidade = Math.abs(tempAtual - tempAlvo) / 10 + 5;
                let numParticulas = 3;
                
                for(let p = 0; p < numParticulas; p++) {
                    let fase = tempoAnimacao * 0.4 + (p * 2.3) + (i * 1.5);
                    let progresso = (fase % 5) / 5; 
                    
                    let yParticula = progresso * (10 + intensidade); 
                    let raio = 2 + (progresso * 6); 
                    let xOffset = Math.sin(fase * 2) * 4; 
                    let opacidade = (1 - progresso) * 0.8; 
                    
                    ctx.beginPath();
                    ctx.arc(xOffset, yParticula, raio, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(186, 230, 253, ${opacidade})`;
                    ctx.fill();
                    
                    ctx.beginPath();
                    ctx.arc(xOffset, yParticula, raio * 0.5, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(255, 255, 255, ${opacidade})`;
                    ctx.fill();
                }
            }

            ctx.restore();
        }
    }

    function desenharCanvasExperimento() {
        const w = canvasExp.width;
        const h = canvasExp.height;
        ctxExp.clearRect(0, 0, w, h);

        const margemEsq = 80;
        
        ctxExp.fillStyle = "#1e293b";
        ctxExp.fillRect(30, 10, 40, h - 20); 
        ctxExp.strokeStyle = "#475569";
        ctxExp.lineWidth = 2;
        for(let i = 10; i < h - 10; i += 12) {
            ctxExp.beginPath();
            ctxExp.moveTo(30, i);
            ctxExp.lineTo(70, i + 8);
            ctxExp.stroke();
        }

        const larguraBasePx = (L0_mm / 2000) * 600 + 100; 
        const alturaCilindro = 18; 

        let dL1 = calcularDilatacao(selectMat1.value);
        let largAtual1Px = larguraBasePx + (dL1 * ESCALA_VISUAL_EXP);
        let yBarra1 = modoDuplo ? 40 : 60; 

        ctxExp.fillStyle = obterGradienteCilindro(ctxExp, yBarra1, alturaCilindro, selectMat1.value);
        ctxExp.beginPath();
        ctxExp.roundRect(margemEsq - 10, yBarra1, largAtual1Px + 10, alturaCilindro, alturaCilindro / 2);
        ctxExp.fill();
        
        ctxExp.fillStyle = "#fff";
        ctxExp.font = "bold 11px sans-serif";
        ctxExp.fillText(materiais[selectMat1.value].nome, margemEsq + 5, yBarra1 + 13);
        
        desenharClimatizador(ctxExp, margemEsq + 10, yBarra1 + 20, larguraBasePx - 20);

        if (modoDuplo) {
            let dL2 = calcularDilatacao(selectMat2.value);
            let largAtual2Px = larguraBasePx + (dL2 * ESCALA_VISUAL_EXP);
            let yBarra2 = 90; 

            ctxExp.fillStyle = obterGradienteCilindro(ctxExp, yBarra2, alturaCilindro, selectMat2.value);
            ctxExp.beginPath();
            ctxExp.roundRect(margemEsq - 10, yBarra2, largAtual2Px + 10, alturaCilindro, alturaCilindro / 2);
            ctxExp.fill();
            
            ctxExp.fillStyle = "#fff";
            ctxExp.fillText(materiais[selectMat2.value].nome, margemEsq + 5, yBarra2 + 13);
            
            desenharClimatizador(ctxExp, margemEsq + 10, yBarra2 + 20, larguraBasePx - 20);
        }
        
        ctxExp.strokeStyle = "rgba(255, 255, 255, 0.3)";
        ctxExp.lineWidth = 1;
        ctxExp.setLineDash([4, 4]);
        ctxExp.beginPath();
        ctxExp.moveTo(margemEsq + larguraBasePx, 15);
        ctxExp.lineTo(margemEsq + larguraBasePx, h - 15);
        ctxExp.stroke();
        ctxExp.setLineDash([]);
    }

    function desenharCanvasMicro() {
        const w = canvasMicro.width;
        const h = canvasMicro.height; 
        ctxMicro.clearRect(0, 0, w, h);

        ctxMicro.strokeStyle = "rgba(51, 65, 85, 0.5)";
        ctxMicro.lineWidth = 1;
        for(let x = 0; x < w; x += 15) {
            ctxMicro.beginPath(); ctxMicro.moveTo(x, 0); ctxMicro.lineTo(x, h); ctxMicro.stroke();
        }

        const xBasePonta = 200; 

        ctxMicro.fillStyle = "rgba(255,255,255,0.05)";
        ctxMicro.fillRect(0, 0, xBasePonta, h);

        const alturaCilindro = 16;

        function desenharBarraMicro(matKey, yBar, deltaL) {
            let avancoPx = deltaL * ESCALA_VISUAL_MICRO;
            
            ctxMicro.strokeStyle = "rgba(255, 255, 255, 0.15)";
            ctxMicro.lineWidth = 2;
            ctxMicro.setLineDash([3, 3]);
            ctxMicro.beginPath();
            ctxMicro.roundRect(-20, yBar, xBasePonta + 20, alturaCilindro, alturaCilindro / 2);
            ctxMicro.stroke();
            ctxMicro.setLineDash([]);

            ctxMicro.fillStyle = obterGradienteCilindro(ctxMicro, yBar, alturaCilindro, matKey);
            ctxMicro.beginPath();
            ctxMicro.roundRect(-20, yBar, xBasePonta + 20 + avancoPx, alturaCilindro, alturaCilindro / 2);
            ctxMicro.fill();
            
            let corTexto = deltaL > 0 ? "#ef4444" : (deltaL < 0 ? "#3b82f6" : "#fbbf24");
            ctxMicro.fillStyle = corTexto;
            ctxMicro.font = "bold 11px monospace";
            ctxMicro.fillText(`${formatarSinal(deltaL)} mm`, xBasePonta + avancoPx + 5, yBar + 12);
        }

        let dL1 = calcularDilatacao(selectMat1.value);
        let yBar1 = modoDuplo ? 15 : 32; 
        desenharBarraMicro(selectMat1.value, yBar1, dL1);

        if (modoDuplo) {
            let dL2 = calcularDilatacao(selectMat2.value);
            let yBar2 = 45; 
            desenharBarraMicro(selectMat2.value, yBar2, dL2);
        }

        ctxMicro.strokeStyle = "#22c55e"; 
        ctxMicro.lineWidth = 2;
        ctxMicro.beginPath();
        ctxMicro.moveTo(xBasePonta, 0);
        ctxMicro.lineTo(xBasePonta, h);
        ctxMicro.stroke();
        
        ctxMicro.fillStyle = "#22c55e";
        ctxMicro.font = "bold 11px sans-serif";
        ctxMicro.fillText("L0", xBasePonta - 25, 12);
        
        ctxMicro.strokeStyle = "rgba(56, 189, 248, 0.5)";
        ctxMicro.lineWidth = 3;
        ctxMicro.strokeRect(0, 0, w, h);
    }

    function loopRender() {
        atualizarFisica();
        desenharCanvasExperimento();
        desenharCanvasMicro();
        requestAnimationFrame(loopRender);
    }

    selectModo.addEventListener('change', (e) => {
        modoDuplo = e.target.value === "2";
        containerMat2.style.display = modoDuplo ? "flex" : "none";
        panelDL2.style.display = modoDuplo ? "block" : "none";
    });

    sliderL0.addEventListener('input', (e) => {
        if (isSimulating || tempAtual !== TEMP_INICIAL) return; 
        L0_mm = parseInt(e.target.value);
        labelL0.innerText = L0_mm;
    });

    btnSimular.addEventListener('click', () => {
        let alvoDigitado = parseFloat(inputTempAlvo.value);
        
        if (isNaN(alvoDigitado) || alvoDigitado < -50 || alvoDigitado > 500) {
            alert("A temperatura deve estar entre -50°C e 500°C.");
            return;
        }

        if (alvoDigitado === TEMP_INICIAL) return;

        if (!isSimulating) {
            tempAlvo = alvoDigitado;
            isSimulating = true;
            
            sliderL0.disabled = true;
            selectMat1.disabled = true;
            selectMat2.disabled = true;
            inputTempAlvo.disabled = true;

            btnSimular.innerText = "⏸️ PAUSAR";
            btnSimular.style.background = "#fbbf24";
            btnSimular.style.color = "#000";
        } else {
            isSimulating = false;
            btnSimular.innerText = "▶️ RETOMAR";
            btnSimular.style.background = "#ef4444";
            btnSimular.style.color = "#fff";
        }
    });

    btnReset.addEventListener('click', () => {
        isSimulating = false;
        tempAtual = TEMP_INICIAL;
        
        sliderL0.disabled = false;
        selectMat1.disabled = false;
        selectMat2.disabled = false;
        inputTempAlvo.disabled = false;
        inputTempAlvo.value = 80;
        
        btnSimular.innerText = "▶️ INICIAR";
        btnSimular.style.background = "#ef4444";
        btnSimular.style.color = "#fff";
    });

    loopRender();

})();