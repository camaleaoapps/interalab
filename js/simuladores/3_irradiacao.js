(() => {
    const canvas = document.getElementById('canvasIrradiacao');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const btnLigar = document.getElementById('btnLigarIrradiacao');
    const btnReset = document.getElementById('btnResetIrradiacao');
    const displayPreto = document.getElementById('tempPreto');
    const displayPrata = document.getElementById('tempPrata');

    let lampadaLigada = false;
    let tempo = 0;
    
    // Configuração de Temperaturas (Valores Reais)
    const tempAmbiente = 25.0; // Temperatura de referência do laboratório
    let tempPreto = tempAmbiente;
    let tempPrata = tempAmbiente;
    
    let ondas = [];

    // Coordenadas da Bancada de Laboratório
    const centroX = canvas.width / 2;
    const centroY = 275;           // Altura do Bulbo da Lâmpada (Baixa)
    const tableY = 320;            // Altura da "Mesa" onde as latas apoiam

    // Configurações das latas de refrigerante
    const lataW = 60;
    const lataH = 120;
    const lataEsqX = 130;
    const lataDirX = 470;
    const lataYTop = tableY - lataH;

    // Classe para gerar ondas de irradiação em todas as direções
    class OndaIrradiacao {
        constructor(angulo) {
            this.x = centroX;
            this.y = centroY;
            
            let velocidade = 1.0 + Math.random() * 0.5; 
            
            this.vx = Math.cos(angulo) * velocidade;
            this.vy = Math.sin(angulo) * velocidade;
            
            this.refletida = false;
            this.fase = Math.random() * Math.PI * 2;
            this.ativa = true;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            let bateuLataEsquerda = (this.x > lataEsqX - lataW/2 && this.x < lataEsqX + lataW/2 && this.y > lataYTop && this.y < tableY);
            let bateuLataDireita = (this.x > lataDirX - lataW/2 && this.x < lataDirX + lataW/2 && this.y > lataYTop && this.y < tableY);

            if (bateuLataEsquerda) {
                this.ativa = false; 
            }

            if (bateuLataDireita && !this.refletida) {
                this.vx = -this.vx; 
                this.refletida = true;
            }

            // Bloqueio da mesa: a radiação não atravessa a bancada
            if (this.y >= tableY) {
                this.ativa = false;
            }
            
            if (this.x < -50 || this.x > canvas.width + 50 || this.y < -50) {
                this.ativa = false;
            }
        }

        draw() {
            if (!this.ativa) return;
            
            ctx.save();
            ctx.translate(this.x, this.y);
            
            let anguloMovimento = Math.atan2(this.vy, this.vx);
            ctx.rotate(anguloMovimento);
            
            ctx.beginPath();
            ctx.lineWidth = 2;
            
            ctx.strokeStyle = this.refletida ? "rgba(148, 163, 184, 0.3)" : "rgba(239, 68, 68, 0.8)";
            
            for (let i = 0; i < 15; i++) {
                let segX = -i * 1.2; 
                // Sincronia corrigida (+) para a onda caminhar para frente
                let segY = Math.sin((segX * 0.5) + (tempo * 0.3) + this.fase) * 3.5;
                
                if (i === 0) ctx.moveTo(segX, segY);
                else ctx.lineTo(segX, segY);
            }
            ctx.stroke();
            ctx.restore();
        }
    }

    function desenharLata(x, yTop, w, h, ePreta, temp) {
        ctx.save();
        let gradCor = ctx.createLinearGradient(x - w/2, 0, x + w/2, 0);
        if (ePreta) {
            gradCor.addColorStop(0, '#1a202c');
            gradCor.addColorStop(0.3, '#2d3748');
            gradCor.addColorStop(0.7, '#11141a');
            gradCor.addColorStop(1, '#000000');
        } else {
            gradCor.addColorStop(0, '#cbd5e1');
            gradCor.addColorStop(0.3, '#f8fafc');
            gradCor.addColorStop(0.6, '#94a3b8');
            gradCor.addColorStop(1, '#475569');
        }
        
        ctx.fillStyle = gradCor;
        ctx.fillRect(x - w/2, yTop, w, h);

        let intensidadeCalor = (temp - 25) / 50; 
        if (intensidadeCalor > 0) {
            ctx.fillStyle = `rgba(239, 68, 68, ${intensidadeCalor * 0.35})`;
            ctx.fillRect(x - w/2, yTop, w, h);
        }

        ctx.fillStyle = ePreta ? '#4a5568' : '#e2e8f0';
        ctx.strokeStyle = ePreta ? '#1a202c' : '#94a3b8';
        ctx.lineWidth = 1.5;
        
        ctx.beginPath();
        ctx.ellipse(x, yTop, w/2, 6, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(x, yTop + h, w/2, 6, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();
    }

    function desenharTermometro(x, yLataTop, temp) {
        ctx.save();
        const termW = 8;
        const termH = 130;
        const topY = yLataTop - 80; 
        const botY = topY + termH;
        const bulbR = 9;

        ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
        ctx.strokeStyle = "rgba(226, 232, 240, 0.6)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x - termW/2, topY, termW, termH, 4);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(x, botY - 12, bulbR, 0, Math.PI * 2);
        ctx.fill();

        let minT = 25;
        let maxT = 80; 
        let pct = (temp - minT) / (maxT - minT);
        if (pct < 0) pct = 0; if (pct > 1) pct = 1;
        
        let alturaDisponivel = termH - 30; 
        let alturaColuna = pct * alturaDisponivel;

        ctx.fillStyle = "#ef4444";
        ctx.fillRect(x - 1.5, (botY - 12) - alturaColuna, 3, alturaColuna);

        ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
        ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
            let tracoY = (botY - 20) - (i / 5) * alturaDisponivel;
            ctx.beginPath();
            ctx.moveTo(x + termW/2, tracoY);
            ctx.lineTo(x + termW/2 + 4, tracoY);
            ctx.stroke();
        }
        ctx.restore();
    }

    function desenharLampada() {
        ctx.save();
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.ellipse(centroX, tableY, 35, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#475569";
        if (centroY + 20 < tableY) {
            ctx.fillRect(centroX - 4, centroY + 20, 8, tableY - (centroY + 20));
        }

        ctx.fillStyle = "#334155";
        ctx.fillRect(centroX - 12, centroY + 15, 24, 15);

        if (lampadaLigada) {
            let pulso = Math.sin(tempo * 0.1) * 8;
            let aura = ctx.createRadialGradient(centroX, centroY, 15, centroX, centroY, 130 + pulso);
            aura.addColorStop(0, 'rgba(239, 68, 68, 0.45)');
            aura.addColorStop(0.5, 'rgba(249, 115, 22, 0.15)');
            aura.addColorStop(1, 'rgba(239, 68, 68, 0)');
            
            ctx.fillStyle = aura;
            ctx.beginPath();
            ctx.arc(centroX, centroY, 130 + pulso, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ffedd5"; 
            ctx.shadowBlur = 30;
            ctx.shadowColor = "#ef4444";
        } else {
            ctx.fillStyle = "#64748b"; 
            ctx.shadowBlur = 0;
        }

        ctx.beginPath();
        ctx.arc(centroX, centroY, 20, 0, Math.PI * 2);
        ctx.fill();

        if (lampadaLigada) {
            ctx.strokeStyle = "#f97316";
            ctx.lineWidth = 2.5;
            ctx.shadowBlur = 5;
            ctx.shadowColor = "yellow";
            ctx.beginPath();
            ctx.moveTo(centroX - 6, centroY + 5);
            ctx.lineTo(centroX - 3, centroY - 5);
            ctx.lineTo(centroX + 3, centroY - 5);
            ctx.lineTo(centroX + 6, centroY + 5);
            ctx.stroke();
        }
        ctx.restore();
    }

    // Adiciona o painel digital de Temperatura Ambiente no topo
    function desenharPlacaAmbiente() {
        ctx.save();
        // Caixa do visor
        ctx.fillStyle = "rgba(31, 41, 55, 0.6)";
        ctx.strokeStyle = "rgba(75, 85, 99, 0.4)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(canvas.width / 2 - 90, 15, 180, 26, 6);
        ctx.fill();
        ctx.stroke();

        // Texto do visor
        ctx.fillStyle = "#9ca3af";
        ctx.font = "11px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`TEMP. AMBIENTE: ${tempAmbiente.toFixed(1)}°C`, canvas.width / 2, 32);
        ctx.restore();
    }

    function gerenciarFisica() {
        tempo++;

        if (lampadaLigada) {
            if (tempo % 2 === 0) {
                for (let i = 0; i < 3; i++) {
                    let anguloAleatorio = Math.random() * Math.PI * 2;
                    ondas.push(new OndaIrradiacao(anguloAleatorio));
                }
            }

            // AQUECIMENTO
            let maxPreto = 68.0;
            tempPreto += (maxPreto - tempPreto) * 0.0008; 
            
            let maxPrata = 33.0;
            tempPrata += (maxPrata - tempPrata) * 0.0002; 

        } else {
            // RESFRIAMENTO COERENTE (Lei de Kirchhoff)
            tempPreto += (tempAmbiente - tempPreto) * 0.0006; 
            tempPrata += (tempAmbiente - tempPrata) * 0.00005; 
        }

        ondas.forEach(o => o.update());
        ondas = ondas.filter(o => o.ativa);

        displayPreto.innerText = tempPreto.toFixed(1);
        displayPrata.innerText = tempPrata.toFixed(1);
    }

    function loopMundo() {
        ctx.fillStyle = '#0b0f19';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Linha da bancada
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, tableY);
        ctx.lineTo(canvas.width, tableY);
        ctx.stroke();

        desenharLata(lataEsqX, lataYTop, lataW, lataH, true, tempPreto);
        desenharLata(lataDirX, lataYTop, lataW, lataH, false, tempPrata);
        
        desenharTermometro(lataEsqX, lataYTop, tempPreto);
        desenharTermometro(lataDirX, lataYTop, tempPrata);

        ondas.forEach(o => o.draw());
        desenharLampada();
        desenharPlacaAmbiente(); // Exibe o indicador no topo

        gerenciarFisica();
        requestAnimationFrame(loopMundo);
    }

    if (btnLigar) {
        btnLigar.onclick = () => {
            lampadaLigada = !lampadaLigada;
            btnLigar.innerText = lampadaLigada ? "🛑 DESLIGAR LÂMPADA" : "💡 LIGAR LÂMPADA";
            btnLigar.style.background = lampadaLigada ? "#475569" : "#ef4444";
        };
    }

    if (btnReset) {
        btnReset.onclick = () => {
            lampadaLigada = false;
            tempPreto = tempAmbiente;
            tempPrata = tempAmbiente;
            ondas = [];
            btnLigar.innerText = "💡 LIGAR LÂMPADA";
            btnLigar.style.background = "#ef4444";
        };
    }

    loopMundo();

})();