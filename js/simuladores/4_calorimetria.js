(() => {
    const canvasExp = document.getElementById('canvasExperimento');
    const canvasGraph = document.getElementById('canvasGrafico');
    if (!canvasExp || !canvasGraph) return;

    const ctxExp = canvasExp.getContext('2d');
    const ctxGraph = canvasGraph.getContext('2d');

    const btnAquecer = document.getElementById('btnAquecer');
    const btnReset = document.getElementById('btnReset');
    const sliderMassa = document.getElementById('sliderMassa');
    const sliderPotencia = document.getElementById('sliderPotencia');
    const labelMassa = document.getElementById('labelMassa');
    const labelPotencia = document.getElementById('labelPotencia');
    
    const displayEstado = document.getElementById('displayEstado');
    const displayTemp = document.getElementById('displayTemp');

    let isHeating = false;
    let tempoReal = 0; 
    let historicoGrafico = []; 
    
    let particulasVapor = [];

    let massa = 100;      
    let potencia = 2;     
    let temp = -20.0;     
    
    let fracaoDerretida = 0;
    let fracaoFervida = 0;
    let estadoFisico = 'GELO'; 

    const C_GELO = 0.5;
    const L_FUSAO = 80;
    const C_AGUA = 1.0;
    const L_EBULICAO = 540; 

    const textosPotencia = { 1: "Fraca", 2: "Média", 3: "Forte" };

    function atualizarFisica() {
        if (!isHeating || estadoFisico === 'VAPOR') return;

        tempoReal++;
        let calorAdicionado = potencia * 8; 

        if (estadoFisico === 'GELO') {
            displayEstado.innerText = "SÓLIDO (Gelo)";
            displayEstado.style.color = "#93c5fd"; 
            
            let dt = calorAdicionado / (massa * C_GELO);
            temp += dt;
            
            if (temp >= 0) {
                temp = 0;
                estadoFisico = 'FUSAO';
            }
        } 
        else if (estadoFisico === 'FUSAO') {
            displayEstado.innerText = "FUSÃO (Derretendo)";
            displayEstado.style.color = "#fcd34d"; 
            
            let calorNecessarioTotal = massa * L_FUSAO;
            fracaoDerretida += calorAdicionado / calorNecessarioTotal;
            
            if (fracaoDerretida >= 1.0) {
                fracaoDerretida = 1.0;
                estadoFisico = 'AGUA';
            }
        } 
        else if (estadoFisico === 'AGUA') {
            displayEstado.innerText = "LÍQUIDO (Água)";
            displayEstado.style.color = "#3b82f6"; 
            
            let dt = calorAdicionado / (massa * C_AGUA);
            temp += dt;
            
            if (temp >= 100) {
                temp = 100;
                estadoFisico = 'EBULICAO';
            }
        } 
        else if (estadoFisico === 'EBULICAO') {
            displayEstado.innerText = "EBULIÇÃO (Fervendo)";
            displayEstado.style.color = "#ef4444"; 
            
            let calorNecessarioTotal = massa * L_EBULICAO;
            fracaoFervida += calorAdicionado / calorNecessarioTotal;
            
            if (fracaoFervida >= 1.0) {
                fracaoFervida = 1.0;
                estadoFisico = 'VAPOR'; 
                isHeating = false;
                btnAquecer.innerText = "EXPERIMENTO CONCLUÍDO";
                btnAquecer.style.background = "#64748b";
            }
        }

        if (estadoFisico === 'VAPOR') {
            displayEstado.innerText = "VAPOR (Evaporado)";
            displayEstado.style.color = "#9ca3af";
        }

        historicoGrafico.push({ t: tempoReal, temp: temp });
        displayTemp.innerText = temp.toFixed(1);
    }

    function desenharExperimento() {
        const w = canvasExp.width;
        const h = canvasExp.height;
        ctxExp.clearRect(0, 0, w, h);

        const bequerW = 140;
        const bequerH = 180;
        const bequerX = (w - bequerW) / 2;
        const bequerY = h - bequerH - 85; 

        // ==========================================
        // Tripé e Tela de Aquecimento
        // ==========================================
        ctxExp.strokeStyle = "#9ca3af";
        ctxExp.lineWidth = 4;
        
        ctxExp.beginPath();
        ctxExp.moveTo(bequerX - 20, bequerY + bequerH + 2);
        ctxExp.lineTo(bequerX + bequerW + 20, bequerY + bequerH + 2);
        ctxExp.stroke();
        
        ctxExp.beginPath();
        ctxExp.moveTo(bequerX - 10, bequerY + bequerH + 2);
        ctxExp.lineTo(bequerX - 30, bequerY + bequerH + 65);
        ctxExp.moveTo(bequerX + bequerW + 10, bequerY + bequerH + 2);
        ctxExp.lineTo(bequerX + bequerW + 30, bequerY + bequerH + 65);
        ctxExp.stroke();

        // ==========================================
        // Bico de Bunsen (Agora menor e mais proporcional)
        // ==========================================
        const bunsenY = bequerY + bequerH + 40; // Mais próximo da base
        
        // Tubo do Bunsen (mais fino)
        ctxExp.fillStyle = "#64748b";
        ctxExp.fillRect(w / 2 - 6, bunsenY, 12, 25); 
        
        // Base do Bunsen (mais discreta)
        ctxExp.fillStyle = "#334155";
        ctxExp.fillRect(w / 2 - 20, bunsenY + 20, 40, 8);

        // ==========================================
        // FOGO ESTILO VELA/GOTA REALISTA
        // ==========================================
        if (isHeating && estadoFisico !== 'VAPOR') {
            ctxExp.save();
            ctxExp.translate(w / 2, bunsenY); 
            
            let wChama = 5 + (potencia * 1.5); // Largura dinâmica baseada na potência
            let hChama = 30 + (potencia * 5) + Math.random() * 4; // Altura com leve variação
            let flickerX = (Math.random() - 0.5) * 3; // O balanço lateral da ponta
            
            // --- Chama Externa (Aréola alaranjada) ---
            ctxExp.beginPath();
            ctxExp.moveTo(-wChama, 0);
            ctxExp.quadraticCurveTo(0, 3, wChama, 0); // Base levemente arredondada
            ctxExp.quadraticCurveTo(wChama, -hChama * 0.5, flickerX, -hChama); // Lado direito até a ponta
            ctxExp.quadraticCurveTo(-wChama, -hChama * 0.5, -wChama, 0); // Lado esquerdo descendo
            
            let gradExt = ctxExp.createLinearGradient(0, 0, 0, -hChama);
            gradExt.addColorStop(0, "rgba(59, 130, 246, 0.7)"); // Azul característico de Bunsen na base
            gradExt.addColorStop(0.3, "rgba(249, 115, 22, 0.8)"); // Laranja forte no meio
            gradExt.addColorStop(1, "rgba(239, 68, 68, 0)"); // Fogo desvanece no ar
            
            ctxExp.fillStyle = gradExt;
            ctxExp.fill();
            
            // --- Chama Interna (Núcleo mais brilhante e claro) ---
            let wInt = wChama * 0.5;
            let hInt = hChama * 0.6;
            let flickerXInt = flickerX * 0.5; // O núcleo dança um pouco menos
            
            ctxExp.beginPath();
            ctxExp.moveTo(-wInt, 0);
            ctxExp.quadraticCurveTo(0, 2, wInt, 0);
            ctxExp.quadraticCurveTo(wInt, -hInt * 0.5, flickerXInt, -hInt);
            ctxExp.quadraticCurveTo(-wInt, -hInt * 0.5, -wInt, 0);
            
            let gradInt = ctxExp.createLinearGradient(0, 0, 0, -hInt);
            gradInt.addColorStop(0, "rgba(255, 255, 255, 0.9)"); // Quase branco na origem
            gradInt.addColorStop(0.5, "rgba(250, 204, 21, 0.9)"); // Amarelo vivo
            gradInt.addColorStop(1, "rgba(249, 115, 22, 0)"); // Fundo laranja transparente
            
            ctxExp.fillStyle = gradInt;
            ctxExp.fill();
            
            ctxExp.restore();
        }

        // Fundo Translúcido do Béquer
        ctxExp.fillStyle = "rgba(255, 255, 255, 0.05)";
        ctxExp.fillRect(bequerX, bequerY, bequerW, bequerH);

        // Água Líquida
        let alturaMaxAgua = (massa / 200) * (bequerH - 40); 
        let nivelAguaH = alturaMaxAgua * fracaoDerretida;
        
        if (fracaoFervida > 0) {
            nivelAguaH = alturaMaxAgua * (1 - fracaoFervida);
        }
        let yAgua = bequerY + bequerH - nivelAguaH;

        if (nivelAguaH > 0) {
            ctxExp.fillStyle = `rgba(59, 130, 246, ${0.3 + (temp+20)/200})`; 
            ctxExp.fillRect(bequerX + 3, yAgua, bequerW - 6, nivelAguaH);
        }

        // Cubos de Gelo
        if (fracaoDerretida < 1.0 && estadoFisico !== 'VAPOR') {
            let fracaoGelo = 1 - fracaoDerretida;
            let qtdCubos = Math.max(1, Math.floor(massa / 60)); 
            let tamMaxCubo = 25 + (massa / 200) * 20; 
            let tamAtualCubo = tamMaxCubo * Math.sqrt(fracaoGelo); 

            for (let i = 0; i < qtdCubos; i++) {
                let espaco = (bequerW - 10) / qtdCubos;
                let cx = bequerX + 5 + (i * espaco) + (espaco / 2) - (tamAtualCubo / 2);
                
                let yFundo = bequerY + bequerH - 4 - tamAtualCubo;
                let yFlutuando = yAgua - (tamAtualCubo * 0.15); 
                let cy = Math.min(yFundo, yFlutuando);

                ctxExp.fillStyle = "rgba(224, 242, 254, 0.85)";
                ctxExp.strokeStyle = "rgba(186, 230, 253, 0.9)";
                ctxExp.lineWidth = 1.5;

                ctxExp.beginPath();
                ctxExp.roundRect(cx, cy, tamAtualCubo, tamAtualCubo, 5); 
                ctxExp.fill(); 
                ctxExp.stroke();
                
                ctxExp.beginPath();
                ctxExp.roundRect(cx + 4, cy + 4, tamAtualCubo - 8, tamAtualCubo - 8, 2);
                ctxExp.strokeStyle = "rgba(255, 255, 255, 0.5)";
                ctxExp.stroke();
            }
        }

        // Sistema de Partículas: Fumaça/Vapor
        if (estadoFisico === 'EBULICAO' && isHeating) {
            if (Math.random() < 0.3) {
                particulasVapor.push({
                    x: bequerX + 20 + Math.random() * (bequerW - 40),
                    y: (nivelAguaH > 0) ? yAgua - 10 : bequerY + bequerH - 10,
                    r: 10 + Math.random() * 15,
                    vx: (Math.random() - 0.5) * 1.5,
                    vy: -(1.0 + Math.random() * 1.5),
                    opacidade: 0.3 + Math.random() * 0.2
                });
            }
        }

        particulasVapor.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.r += 0.3; 
            p.opacidade -= 0.005; 
            
            if(p.opacidade > 0) {
                ctxExp.fillStyle = `rgba(255, 255, 255, ${p.opacidade})`;
                ctxExp.beginPath();
                ctxExp.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctxExp.fill();
            }
        });
        
        particulasVapor = particulasVapor.filter(p => p.opacidade > 0);

        // Bolhas de Ebulição
        if (estadoFisico === 'EBULICAO' && isHeating) {
            ctxExp.fillStyle = "rgba(255, 255, 255, 0.7)";
            for(let i=0; i < 8; i++) {
                let bx = bequerX + 15 + Math.random() * (bequerW - 30);
                let by = bequerY + bequerH - Math.random() * nivelAguaH;
                ctxExp.beginPath();
                ctxExp.arc(bx, by, 2 + Math.random() * 3, 0, Math.PI*2);
                ctxExp.fill();
            }
        }

        // Contorno do Vidro do Béquer
        ctxExp.strokeStyle = "rgba(255, 255, 255, 0.7)";
        ctxExp.lineWidth = 3;
        ctxExp.beginPath();
        ctxExp.moveTo(bequerX, bequerY);
        ctxExp.lineTo(bequerX, bequerY + bequerH);
        ctxExp.lineTo(bequerX + bequerW, bequerY + bequerH);
        ctxExp.lineTo(bequerX + bequerW, bequerY);
        ctxExp.moveTo(bequerX, bequerY);
        ctxExp.lineTo(bequerX - 10, bequerY - 10);
        ctxExp.stroke();
        
        // Marcações de volume do Béquer
        ctxExp.fillStyle = "rgba(255, 255, 255, 0.5)";
        ctxExp.font = "10px sans-serif";
        ctxExp.textAlign = "left";
        for (let i = 1; i <= 4; i++) {
            let my = bequerY + bequerH - (i * (bequerH-40)/4);
            ctxExp.fillRect(bequerX + bequerW - 15, my, 10, 2);
            ctxExp.fillText(i * 50 + "ml", bequerX + bequerW - 40, my + 4);
        }

        // Termômetro
        desenharTermometro(ctxExp, bequerX + 30, bequerY - 20, 160, temp);

        // Placa Indicadora de Pressão 1 atm
        ctxExp.save();
        ctxExp.fillStyle = "rgba(31, 41, 55, 0.6)";
        ctxExp.strokeStyle = "rgba(75, 85, 99, 0.4)";
        ctxExp.lineWidth = 1.5;
        ctxExp.beginPath();
        ctxExp.roundRect(w - 120, 15, 105, 26, 6);
        ctxExp.fill();
        ctxExp.stroke();

        ctxExp.fillStyle = "#9ca3af";
        ctxExp.font = "11px monospace";
        ctxExp.textAlign = "center";
        ctxExp.textBaseline = "middle";
        ctxExp.fillText("PRESSÃO: 1 atm", w - 120 + 52.5, 28);
        ctxExp.restore();
    }

    function desenharTermometro(ctx, x, y, h, temperatura) {
        ctx.save();
        const w = 8;
        const bulbR = 10;
        const botY = y + h;

        ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
        ctx.strokeStyle = "rgba(226, 232, 240, 0.8)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x - w/2, y, w, h, 4);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(x, botY, bulbR, 0, Math.PI * 2);
        ctx.fill();

        let pct = (temperatura - (-20)) / (120 - (-20));
        if (pct < 0) pct = 0; if (pct > 1) pct = 1;
        let altDisp = h - 15; 
        let altCol = pct * altDisp;

        ctx.fillRect(x - 2, botY - altCol, 4, altCol);
        ctx.restore();
    }

    function desenharGrafico() {
        const w = canvasGraph.width;
        const h = canvasGraph.height;
        ctxGraph.clearRect(0, 0, w, h);

        const mLeft = 50, mRight = 20, mTop = 30, mBot = 40;
        const gWidth = w - mLeft - mRight;
        const gHeight = h - mTop - mBot;

        const minTemp = -30, maxTemp = 120;
        const tempRange = maxTemp - minTemp;

        let maxX = 500; 
        if (tempoReal > maxX - 50) {
            maxX = tempoReal + 50; 
        }

        const getX = (t) => mLeft + (t / maxX) * gWidth;
        const getY = (T) => mTop + gHeight - ((T - minTemp) / tempRange) * gHeight;

        ctxGraph.strokeStyle = "#374151";
        ctxGraph.lineWidth = 1;
        ctxGraph.fillStyle = "#9ca3af";
        ctxGraph.font = "12px monospace";
        ctxGraph.textAlign = "right";
        ctxGraph.textBaseline = "middle";

        const tempsChave = [-20, 0, 50, 100];
        tempsChave.forEach(t => {
            let y = getY(t);
            if (t === 0 || t === 100) {
                ctxGraph.strokeStyle = "rgba(255, 255, 255, 0.3)";
                ctxGraph.setLineDash([5, 5]);
            } else {
                ctxGraph.strokeStyle = "#374151";
                ctxGraph.setLineDash([]);
            }
            ctxGraph.beginPath();
            ctxGraph.moveTo(mLeft, y);
            ctxGraph.lineTo(w - mRight, y);
            ctxGraph.stroke();
            ctxGraph.fillText(t + "°", mLeft - 8, y);
        });
        ctxGraph.setLineDash([]);

        ctxGraph.strokeStyle = "#f8fafc";
        ctxGraph.lineWidth = 2;
        ctxGraph.beginPath();
        ctxGraph.moveTo(mLeft, mTop - 10);
        ctxGraph.lineTo(mLeft, mTop + gHeight);
        ctxGraph.lineTo(w - mRight + 10, mTop + gHeight);
        ctxGraph.stroke();

        ctxGraph.fillText("Tempo →", w - mRight + 5, mTop + gHeight + 20);
        ctxGraph.textAlign = "center";
        ctxGraph.fillText("Temp (°C)", mLeft, mTop - 20);

        if (historicoGrafico.length > 1) {
            ctxGraph.strokeStyle = "#ef4444";
            ctxGraph.lineWidth = 3;
            ctxGraph.lineJoin = "round";
            ctxGraph.beginPath();
            ctxGraph.moveTo(getX(historicoGrafico[0].t), getY(historicoGrafico[0].temp));
            for (let i = 1; i < historicoGrafico.length; i++) {
                ctxGraph.lineTo(getX(historicoGrafico[i].t), getY(historicoGrafico[i].temp));
            }
            ctxGraph.stroke();

            let ultimo = historicoGrafico[historicoGrafico.length - 1];
            ctxGraph.fillStyle = "#fcd34d";
            ctxGraph.beginPath();
            ctxGraph.arc(getX(ultimo.t), getY(ultimo.temp), 5, 0, Math.PI*2);
            ctxGraph.fill();
        }
    }

    function loopMundo() {
        atualizarFisica();
        desenharExperimento();
        desenharGrafico();
        requestAnimationFrame(loopMundo);
    }

    sliderMassa.oninput = (e) => {
        if (isHeating || tempoReal > 0) return; 
        massa = parseInt(e.target.value);
        labelMassa.innerText = massa + "g";
        desenharExperimento(); 
    };

    sliderPotencia.oninput = (e) => {
        potencia = parseInt(e.target.value);
        labelPotencia.innerText = textosPotencia[potencia];
        if(potencia===1) labelPotencia.style.color = "#fbbf24";
        if(potencia===2) labelPotencia.style.color = "#f97316";
        if(potencia===3) labelPotencia.style.color = "#ef4444";
    };

    btnAquecer.onclick = () => {
        if (estadoFisico === 'VAPOR') return; 
        
        isHeating = !isHeating;
        sliderMassa.disabled = isHeating || tempoReal > 0;
        
        if (isHeating) {
            btnAquecer.innerText = "⏸️ PAUSAR AQUECIMENTO";
            btnAquecer.style.background = "#fbbf24"; 
            btnAquecer.style.color = "#000";
        } else {
            btnAquecer.innerText = "🔥 RETOMAR AQUECIMENTO";
            btnAquecer.style.background = "#ef4444"; 
            btnAquecer.style.color = "#fff";
        }
    };

    btnReset.onclick = () => {
        isHeating = false;
        tempoReal = 0;
        historicoGrafico = [];
        particulasVapor = []; 
        
        massa = parseInt(sliderMassa.value);
        temp = -20.0;
        fracaoDerretida = 0;
        fracaoFervida = 0;
        estadoFisico = 'GELO';
        
        sliderMassa.disabled = false;
        displayTemp.innerText = "-20.0";
        displayEstado.innerText = "SÓLIDO (Gelo)";
        displayEstado.style.color = "#93c5fd";
        
        btnAquecer.innerText = "🔥 LIGAR AQUECEDOR";
        btnAquecer.style.background = "#ef4444";
        btnAquecer.style.color = "#fff";
        
        desenharExperimento();
        desenharGrafico();
    };

    desenharExperimento();
    desenharGrafico();
    loopMundo();

})();