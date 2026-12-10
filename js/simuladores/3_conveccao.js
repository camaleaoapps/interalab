(() => {
    const canvas = document.getElementById('canvasConveccao');
    const ctx = canvas.getContext('2d');
    const btnVela = document.getElementById('btnVela');
    const btnReset = document.getElementById('btnReset');
    const rotationVal = document.getElementById('rotationVal');

    let velaAcesa = false;
    let tempo = 0;
    let anguloVentoinha = 0;
    let velAngular = 0;
    let intensidadeCalor = 0; 
    let atrasoCalor = 0; 

    const xCentro = 300;
    const y_top = 100;    
    const y_bottom = 330; 
    const R = 60;         

    const L_straight = y_bottom - y_top; 
    const L_arc = Math.PI * R;           
    const maxPath = (L_straight * 2) + (L_arc * 2); 

    function getPathData(lado, p) {
        let x, y, angle, temp;
        if (p < L_straight) {
            x = xCentro; y = y_bottom - p; angle = -Math.PI / 2; temp = 150;
        } else if (p < L_straight + L_arc) {
            let pct = (p - L_straight) / L_arc;
            let cx = xCentro + R * lado;
            if (lado === 1) { 
                let theta = Math.PI - pct * Math.PI;
                x = cx + R * Math.cos(theta); y = y_top - R * Math.sin(theta); angle = -Math.PI/2 + pct * Math.PI; 
            } else { 
                let theta = 0 + pct * Math.PI;
                x = cx + R * Math.cos(theta); y = y_top - R * Math.sin(theta); angle = -Math.PI/2 - pct * Math.PI; 
            }
            temp = 150 - pct * 110; 
        } else if (p < (L_straight * 2) + L_arc) {
            let prog = p - (L_straight + L_arc);
            x = xCentro + 2 * R * lado; y = y_top + prog; angle = Math.PI / 2; temp = 40;
        } else {
            let pct = (p - ((L_straight * 2) + L_arc)) / L_arc;
            let cx = xCentro + R * lado;
            if (lado === 1) { 
                let theta = 0 + pct * Math.PI;
                x = cx + R * Math.cos(theta); y = y_bottom + R * Math.sin(theta); angle = Math.PI/2 + pct * Math.PI;
            } else { 
                let theta = Math.PI - pct * Math.PI;
                x = cx + R * Math.cos(theta); y = y_bottom + R * Math.sin(theta); angle = Math.PI/2 - pct * Math.PI;
            }
            temp = 40 + pct * 110; 
        }
        return { x, y, angle, temp };
    }

    function getCorTermica(t) {
        if (t < 50) return { r: 37, g: 99, b: 235 }; 
        if (t < 100) { 
            let pct = (t - 50) / 50;
            return { r: 37 + pct*200, g: 99 - pct*31, b: 235 - pct*167 };
        }
        let pct = (t - 100) / 50;
        return { r: 237 + pct*18, g: 68 + pct*47, b: 68 - pct*68 };
    }

    class MassaAr {
        constructor(lado, offset) {
            this.lado = lado; this.p = offset;  
            this.length = 60 + Math.random() * 40; this.width = 20 + Math.random() * 10;
            this.faseOnda = Math.random() * Math.PI * 2; this.opacidade = 0;
            this.velocidade = 0.5 + Math.random() * 0.3; 
        }
        update() {
            if (atrasoCalor > 0.05) {
                this.p += this.velocidade * atrasoCalor;
                if (this.p >= maxPath) this.p -= maxPath;
                this.opacidade = Math.min(this.opacidade + 0.01, 0.6);
            } else {
                this.p += this.velocidade * 0.05; 
                if (this.p >= maxPath) this.p -= maxPath;
                this.opacidade = Math.max(this.opacidade - 0.015, 0);
            }
        }
        draw() {
            if (this.opacidade <= 0) return;
            let pd = getPathData(this.lado, this.p);
            let wobble = Math.sin(tempo * 1.5 + this.faseOnda) * 2;
            let finalX = pd.x + Math.cos(pd.angle + Math.PI/2) * wobble;
            let finalY = pd.y + Math.sin(pd.angle + Math.PI/2) * wobble;
            let cor = getCorTermica(pd.temp);

            ctx.save();
            ctx.globalAlpha = this.opacidade * intensidadeCalor;
            ctx.globalCompositeOperation = pd.temp > 100 ? 'lighter' : 'source-over';
            ctx.translate(finalX, finalY);
            ctx.rotate(pd.angle); 
            ctx.scale(this.length / 30, this.width / 30);
            
            let grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 15);
            grad.addColorStop(0, `rgba(${cor.r}, ${cor.g}, ${cor.b}, 0.8)`);
            grad.addColorStop(0.5, `rgba(${cor.r}, ${cor.g}, ${cor.b}, 0.2)`);
            grad.addColorStop(1, `rgba(${cor.r}, ${cor.g}, ${cor.b}, 0)`);
            
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    let correntes = [];
    for(let i=0; i<30; i++) {
        correntes.push(new MassaAr(-1, (i/30) * maxPath));
        correntes.push(new MassaAr(1, (i/30) * maxPath));
    }

    function desenharSetasCiclo(opacidade) {
        if (opacidade <= 0 || atrasoCalor < 0.1) return;
        ctx.save();
        ctx.globalAlpha = opacidade * 0.6 * atrasoCalor;
        ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
        let desvio = (tempo * 15) % 80; 
        [1, -1].forEach(lado => {
            for (let dist = 0; dist < maxPath; dist += 80) {
                let p = (dist + desvio) % maxPath;
                let pd = getPathData(lado, p);
                ctx.save();
                ctx.translate(pd.x, pd.y); ctx.rotate(pd.angle); 
                ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-6, -5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 5); ctx.fill();
                ctx.restore();
            }
        });
        ctx.restore();
    }

    function drawVentoinha(x, y, angulo) {
        ctx.save(); ctx.translate(x, y);
        ctx.fillStyle = "#cbd5e1"; ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(2, 0); ctx.lineTo(0, -15); ctx.fill();
        ctx.translate(0, -15); ctx.scale(1, 0.25); ctx.rotate(angulo);
        const nPas = 8; 
        for (let i = 0; i < nPas; i++) {
            ctx.save(); ctx.rotate((i * Math.PI * 2) / nPas);
            ctx.fillStyle = (i % 2 === 0) ? "#94a3b8" : "#475569";
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(15, -60); ctx.lineTo(35, -60); ctx.lineTo(0, 0); ctx.fill();
            ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 2; ctx.stroke();
            ctx.restore();
        }
        ctx.fillStyle = "#f1f5f9"; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }

    function drawCenario() {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#1e293b"; ctx.fillRect(xCentro + 60, 380, 60, 15); 
        ctx.fillStyle = "#475569"; ctx.fillRect(xCentro + 85, y_top + 30, 10, 380 - (y_top + 30)); 
        ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(xCentro + 90, y_top + 30); ctx.lineTo(xCentro, y_top + 30); ctx.lineTo(xCentro, y_top); ctx.stroke();
        ctx.fillStyle = "#f1f5f9"; ctx.fillRect(xCentro - 10, y_bottom - 10, 20, 70);
        ctx.fillStyle = "#64748b"; ctx.fillRect(xCentro - 1, y_bottom - 15, 2, 5); 

        if (velaAcesa) {
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            const flicker = Math.sin(tempo * 2.5) * 0.8; 
            ctx.shadowBlur = 15; ctx.shadowColor = "orange"; ctx.fillStyle = "rgba(255, 100, 0, 0.6)";
            ctx.beginPath(); ctx.ellipse(xCentro, (y_bottom - 10) - 20, 9 + flicker, 24, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#fff5cc"; ctx.beginPath(); ctx.ellipse(xCentro, (y_bottom - 10) - 15, 4, 12 + flicker, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }
    }

    function updatePhysics() {
        tempo += 0.02; 
        if (velaAcesa) {
            intensidadeCalor = Math.min(intensidadeCalor + 0.02, 1);
            atrasoCalor = Math.min(atrasoCalor + 0.004, 1); 
            if (atrasoCalor > 0.3) velAngular = Math.min(velAngular + 0.0008, 0.12); 
        } else {
            intensidadeCalor = Math.max(intensidadeCalor - 0.02, 0);
            atrasoCalor = Math.max(atrasoCalor - 0.003, 0); 
            if (atrasoCalor < 0.7) velAngular *= 0.985; 
        }
        anguloVentoinha += velAngular;
        correntes.forEach(c => c.update());
        rotationVal.innerText = (velAngular * 600).toFixed(1) + " RPM";
        rotationVal.style.color = velAngular > 0.05 ? "#fca5a5" : "#60a5fa";
    }

    function loopConv() {
        drawCenario();
        correntes.forEach(c => c.draw());
        desenharSetasCiclo(intensidadeCalor);
        drawVentoinha(xCentro, y_top, anguloVentoinha);
        updatePhysics();
        requestAnimationFrame(loopConv);
    }

    if (btnVela) {
        btnVela.onclick = () => { 
            velaAcesa = !velaAcesa;
            btnVela.innerText = velaAcesa ? "🛑 APAGAR VELA" : "🔥 ACENDER VELA";
            btnVela.style.background = velaAcesa ? "#475569" : "#ef4444";
        };
    }

    if (btnReset) {
        btnReset.onclick = () => {
            velaAcesa = false; velAngular = 0; intensidadeCalor = 0; atrasoCalor = 0;
            btnVela.innerText = "🔥 ACENDER VELA"; btnVela.style.background = "#ef4444";
        };
    }

    // Inicia o loop apenas se o canvas existir na página
    if (canvas) loopConv();

})(); // Fim do encapsulamento