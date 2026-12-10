(() => {
    const canvas = document.getElementById('canvasSup');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const selectModo = document.getElementById('supSelectModo');
    const sliderL0 = document.getElementById('supSliderL0');
    const labelL0 = document.getElementById('supLabelL0');
    const labelA0 = document.getElementById('supLabelA0');
    const selectMat = document.getElementById('supSelectMat');
    const inputTempAlvo = document.getElementById('supInputTempAlvo');

    const displayTemp = document.getElementById('supDisplayTemp');
    const displayTempBox = document.getElementById('supDisplayTempBox');
    const displayDA = document.getElementById('supDisplayDA');
    const panelFuro = document.getElementById('supPanelFuro');
    const displayDFuro = document.getElementById('supDisplayDFuro');

    const btnSimular = document.getElementById('supBtnSimular');
    const btnReset = document.getElementById('supBtnReset');

    // Coeficientes alinhados com a tabela didática da página (beta = 2 * alfa)
    const materiais = {
        aluminio: { nome: 'Alumínio', alfa: 24e-6, beta: 48e-6, corBase: '#cbd5e1', corShadow: '#64748b', corLight: '#f8fafc' },
        latao:    { nome: 'Latão',    alfa: 20e-6, beta: 40e-6, corBase: '#eab308', corShadow: '#a16207', corLight: '#fef08a' },
        cobre:    { nome: 'Cobre',    alfa: 16e-6, beta: 32e-6, corBase: '#c2410c', corShadow: '#7c2d12', corLight: '#fb923c' },
        ferro:    { nome: 'Ferro',    alfa: 13e-6, beta: 26e-6, corBase: '#64748b', corShadow: '#334155', corLight: '#94a3b8' },
        pirex:    { nome: 'Vidro Pirex', alfa: 4e-6, beta: 8e-6, corBase: '#38bdf8', corShadow: '#0369a1', corLight: '#bae6fd' }
    };

    const TEMP_INICIAL = 20.0;
    let tempAtual = TEMP_INICIAL;
    let tempAlvo = 220.0;
    let isSimulating = false;
    let tempoAnimacao = 0;

    let L0_mm = 300; // placa quadrada L0 x L0 em mm

    function safeRoundRect(c, x, y, w, h, r) {
        const radius = Math.max(0, Math.min(r, Math.min(w, h) / 2));
        c.beginPath();
        c.moveTo(x + radius, y);
        c.lineTo(x + w - radius, y);
        c.quadraticCurveTo(x + w, y, x + w, y + radius);
        c.lineTo(x + w, y + h - radius);
        c.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
        c.lineTo(x + radius, y + h);
        c.quadraticCurveTo(x, y + h, x, y + h - radius);
        c.lineTo(x, y + radius);
        c.quadraticCurveTo(x, y, x + radius, y);
        c.closePath();
    }

    function formatarSinal(valor, casas = 2) {
        return (valor >= 0 ? '+' : '') + valor.toFixed(casas);
    }

    function obterDadosFisicos() {
        const mat = materiais[selectMat.value];
        const comFuro = selectModo.value === 'furo';
        const deltaT = tempAtual - TEMP_INICIAL;

        const A0_total = L0_mm * L0_mm; // mm²
        const D0_furo = L0_mm * 0.36;   // diâmetro do furo = 36% do lado
        const R0_furo = D0_furo / 2;
        const A0_furo = Math.PI * R0_furo * R0_furo;

        const dA_total = A0_total * mat.beta * deltaT;
        const dL = L0_mm * mat.alfa * deltaT;
        const dD_furo = D0_furo * mat.alfa * deltaT;
        const dA_furo = A0_furo * mat.beta * deltaT;

        // Área efetiva de metal (se tiver furo, A0_metal = A0_total - A0_furo)
        const A0_chapa = comFuro ? (A0_total - A0_furo) : A0_total;
        const dA_chapa = A0_chapa * mat.beta * deltaT;

        return {
            mat,
            comFuro,
            deltaT,
            A0_total,
            A0_chapa,
            dA_total,
            dA_chapa,
            dL,
            D0_furo,
            dD_furo,
            A0_furo,
            dA_furo
        };
    }

    function atualizarFisica() {
        tempoAnimacao += 0.08;

        if (isSimulating) {
            const direcao = tempAlvo > tempAtual ? 1 : -1;
            const distancia = Math.abs(tempAlvo - tempAtual);
            const velocidade = distancia > 120 ? 0.45 : 0.25;
            tempAtual += direcao * velocidade;

            if ((direcao > 0 && tempAtual >= tempAlvo) || (direcao < 0 && tempAtual <= tempAlvo)) {
                tempAtual = tempAlvo;
                isSimulating = false;
                inputTempAlvo.disabled = false;
                btnSimular.innerText = '✅ CONCLUÍDO';
                btnSimular.style.background = '#22c55e';
                btnSimular.style.color = '#fff';
            }
        }

        const corEstado = tempAtual > 21 ? '#ef4444' : (tempAtual < 19 ? '#3b82f6' : '#22c55e');
        displayTemp.style.color = corEstado;
        displayTempBox.style.borderColor = corEstado;
        displayTemp.innerText = tempAtual.toFixed(1) + '°C';

        const d = obterDadosFisicos();
        displayDA.innerText = `${formatarSinal(d.dA_total, 1)} mm²`;
        displayDA.style.color = d.mat.corLight;

        if (d.comFuro) {
            panelFuro.style.display = 'block';
            displayDFuro.innerText = `${formatarSinal(d.dD_furo, 3)} mm`;
            displayDFuro.style.color = d.deltaT > 0.5 ? '#fde047' : (d.deltaT < -0.5 ? '#93c5fd' : '#cbd5e1');
        } else {
            panelFuro.style.display = 'none';
        }
    }

    function desenharClimatizadorBase(xCentro, yBase, largura) {
        const deltaTAlvo = tempAlvo - TEMP_INICIAL;
        const xEsq = xCentro - largura / 2;

        ctx.fillStyle = (isSimulating && deltaTAlvo < 0) ? '#1e3a8a' : '#334155';
        ctx.fillRect(xEsq, yBase, largura, 5);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(xEsq + 10, yBase + 5, largura - 20, 4);

        if (!isSimulating) return;

        const espacamento = 26;
        const qtd = Math.floor(largura / espacamento);
        const xIni = xEsq + (largura - qtd * espacamento) / 2 + espacamento / 2;

        for (let i = 0; i < qtd; i++) {
            const cx = xIni + i * espacamento;
            ctx.save();
            ctx.translate(cx, yBase);

            if (deltaTAlvo > 0) {
                const hChama = 10 + Math.sin(tempoAnimacao * 3 + i * 1.7) * 4;
                const flicker = Math.cos(tempoAnimacao * 4 + i) * 2;
                ctx.beginPath();
                ctx.moveTo(-4, 0);
                ctx.quadraticCurveTo(-5, -hChama * 0.5, flicker, -hChama);
                ctx.quadraticCurveTo(5, -hChama * 0.5, 4, 0);
                ctx.closePath();

                const grad = ctx.createLinearGradient(0, 0, 0, -hChama);
                grad.addColorStop(0, 'rgba(59, 130, 246, 0.9)');
                grad.addColorStop(0.55, 'rgba(249, 115, 22, 0.85)');
                grad.addColorStop(1, 'rgba(239, 68, 68, 0.05)');
                ctx.fillStyle = grad;
                ctx.fill();
            } else {
                for (let p = 0; p < 2; p++) {
                    const fase = (tempoAnimacao * 0.6 + p * 1.8 + i * 0.9) % 3;
                    const prog = fase / 3;
                    const py = -prog * 14;
                    const raio = 2 + prog * 5;
                    const op = (1 - prog) * 0.7;
                    ctx.beginPath();
                    ctx.arc(Math.sin(fase * 2) * 3, py, raio, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(186, 230, 253, ${op})`;
                    ctx.fill();
                }
            }
            ctx.restore();
        }
    }

    function desenharBancadaEsquerda(d) {
        // Área da bancada: x = 10..465, y = 62..262
        const cx = 235;
        const cy = 158;

        // Grade sutil de fundo da bancada
        ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
        ctx.lineWidth = 1;
        for (let gx = 20; gx <= 460; gx += 20) {
            ctx.beginPath();
            ctx.moveTo(gx, 65);
            ctx.lineTo(gx, 255);
            ctx.stroke();
        }
        for (let gy = 65; gy <= 255; gy += 20) {
            ctx.beginPath();
            ctx.moveTo(20, gy);
            ctx.lineTo(460, gy);
            ctx.stroke();
        }

        // Tamanho base visual proporcional a L0 (200..500 mm -> 105..145 px)
        const ladoBasePx = 100 + ((L0_mm - 200) / 300) * 44;
        // Exagero visual controlado para percepção didática na bancada
        const fatorLinearReal = d.mat.alfa * d.deltaT; // ex.: 24e-6 * 480 = 0.0115
        const ganhoVisualPx = ladoBasePx * fatorLinearReal * 13;
        const ladoAtualPx = Math.max(60, ladoBasePx + ganhoVisualPx);

        // Climatizador sob a chapa
        desenharClimatizadorBase(cx, cy + ladoBasePx / 2 + 22, ladoBasePx + 24);

        // Gradiente metálico da chapa
        const xChapa = cx - ladoAtualPx / 2;
        const yChapa = cy - ladoAtualPx / 2;

        const gradMetal = ctx.createLinearGradient(xChapa, yChapa, xChapa + ladoAtualPx, yChapa + ladoAtualPx);
        gradMetal.addColorStop(0, d.mat.corLight);
        gradMetal.addColorStop(0.45, d.mat.corBase);
        gradMetal.addColorStop(1, d.mat.corShadow);

        ctx.save();
        // Desenha chapa (com furo usando evenodd se ativado!)
        ctx.beginPath();
        ctx.rect(xChapa, yChapa, ladoAtualPx, ladoAtualPx);

        const raioFuroBasePx = ladoBasePx * 0.18;
        const raioFuroAtualPx = Math.max(10, raioFuroBasePx + ganhoVisualPx * 0.18);

        if (d.comFuro) {
            ctx.arc(cx, cy, raioFuroAtualPx, 0, Math.PI * 2, true);
        }

        ctx.fillStyle = gradMetal;
        ctx.fill('evenodd');

        // Brilho térmico sutil (vermelho/laranja ao aquecer, azulado ao resfriar)
        if (Math.abs(d.deltaT) > 2) {
            const opTermica = Math.min(0.38, Math.abs(d.deltaT) / 900);
            ctx.fillStyle = d.deltaT > 0
                ? `rgba(239, 68, 68, ${opTermica})`
                : `rgba(59, 130, 246, ${opTermica})`;
            ctx.fill('evenodd');
        }

        ctx.lineWidth = 1.8;
        ctx.strokeStyle = d.mat.corLight;
        ctx.strokeRect(xChapa, yChapa, ladoAtualPx, ladoAtualPx);
        if (d.comFuro) {
            ctx.beginPath();
            ctx.arc(cx, cy, raioFuroAtualPx, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();

        // Contorno tracejado verde da dimensão original A0 (20°C)
        ctx.save();
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(cx - ladoBasePx / 2, cy - ladoBasePx / 2, ladoBasePx, ladoBasePx);

        if (d.comFuro) {
            ctx.beginPath();
            ctx.arc(cx, cy, raioFuroBasePx, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();

        // Setas indicativas no furo quando aquecido/resfriado
        if (d.comFuro && Math.abs(d.deltaT) > 5) {
            const corSeta = d.deltaT > 0 ? '#fde047' : '#93c5fd';
            ctx.save();
            ctx.strokeStyle = corSeta;
            ctx.fillStyle = corSeta;
            ctx.lineWidth = 1.5;
            const angulos = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
            angulos.forEach((ang) => {
                const rIni = d.deltaT > 0 ? raioFuroBasePx * 0.45 : raioFuroBasePx * 0.95;
                const rFim = d.deltaT > 0 ? raioFuroAtualPx - 2 : raioFuroBasePx * 0.45;
                const x1 = cx + Math.cos(ang) * rIni;
                const y1 = cy + Math.sin(ang) * rIni;
                const x2 = cx + Math.cos(ang) * rFim;
                const y2 = cy + Math.sin(ang) * rFim;

                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();

                const dirAng = d.deltaT > 0 ? ang : ang + Math.PI;
                const px = d.deltaT > 0 ? x2 : x1;
                const py = d.deltaT > 0 ? y2 : y1;
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(px - Math.cos(dirAng - 0.5) * 5, py - Math.sin(dirAng - 0.5) * 5);
                ctx.lineTo(px - Math.cos(dirAng + 0.5) * 5, py - Math.sin(dirAng + 0.5) * 5);
                ctx.closePath();
                ctx.fill();
            });
            ctx.restore();
        }

        // Rótulos de cota (Largura X e Altura Y)
        const ladoFinalMm = (L0_mm + d.dL).toFixed(2);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`X: ${ladoFinalMm} mm`, cx, yChapa - 8);

        ctx.save();
        ctx.translate(xChapa - 12, cy);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(`Y: ${ladoFinalMm} mm`, 0, 0);
        ctx.restore();

        // Legenda inferior da bancada
        ctx.textAlign = 'left';
        ctx.font = '11px sans-serif';
        ctx.fillStyle = '#22c55e';
        ctx.fillText('--- Contorno original A₀ (20°C)', 22, 256);

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.fillText(`${d.mat.nome} (β = ${(d.mat.beta * 1e6).toFixed(0)}×10⁻⁶ °C⁻¹)`, 458, 256);
    }

    function desenharLupaDireita(d) {
        // Painel da lupa: x = 482..790, y = 66..258
        const lx = 482;
        const ly = 66;
        const lw = 308;
        const lh = 192;

        safeRoundRect(ctx, lx, ly, lw, lh, 8);
        ctx.fillStyle = '#070b14';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.stroke();

        ctx.save();
        safeRoundRect(ctx, lx, ly, lw, lh, 8);
        ctx.clip();

        // Grade milimetrada óptica da lupa
        ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
        ctx.lineWidth = 1;
        for (let x = lx; x <= lx + lw; x += 16) {
            ctx.beginPath();
            ctx.moveTo(x, ly);
            ctx.lineTo(x, ly + lh);
            ctx.stroke();
        }
        for (let y = ly; y <= ly + lh; y += 16) {
            ctx.beginPath();
            ctx.moveTo(lx, y);
            ctx.lineTo(lx + lw, y);
            ctx.stroke();
        }

        if (!d.comFuro) {
            // MODO 1: LUPA DO CANTO SUPERIOR DIREITO DA CHAPA (expansão simultânea ΔX e ΔY)
            const refX = lx + 165; // borda direita original X0
            const refY = ly + 108; // borda superior original Y0
            const avancoPx = Math.max(-55, Math.min(85, d.dL * 24));

            const curX = refX + avancoPx;
            const curY = refY - avancoPx;

            // Destaque colorido da faixa ΔA (acréscimo ou redução superficial em 2D)
            if (Math.abs(avancoPx) > 0.4) {
                ctx.fillStyle = d.deltaT > 0 ? 'rgba(239, 68, 68, 0.32)' : 'rgba(59, 130, 246, 0.28)';
                if (d.deltaT > 0) {
                    // Chapa expandida completa no canto
                    ctx.fillRect(lx, curY, curX - lx, ly + lh - curY);
                    // Sobrepõe parte original A0 com metal sólido
                    ctx.fillStyle = d.mat.corBase;
                    ctx.fillRect(lx, refY, refX - lx, ly + lh - refY);
                } else {
                    // Parte retraída: mostra A0 fantasma azul e metal menor
                    ctx.fillRect(lx, refY, refX - lx, ly + lh - refY);
                    ctx.fillStyle = d.mat.corBase;
                    ctx.fillRect(lx, curY, curX - lx, ly + lh - curY);
                }
            } else {
                ctx.fillStyle = d.mat.corBase;
                ctx.fillRect(lx, refY, refX - lx, ly + lh - refY);
            }

            // Contorno metálico atual
            ctx.strokeStyle = d.mat.corLight;
            ctx.lineWidth = 2;
            ctx.strokeRect(lx - 5, curY, curX - lx + 5, ly + lh - curY + 5);

            // Linhas verdes tracejadas de referência L0 (X0 e Y0)
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 1.8;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(refX, ly + 24);
            ctx.lineTo(refX, ly + lh);
            ctx.moveTo(lx, refY);
            ctx.lineTo(lx + lw, refY);
            ctx.stroke();
            ctx.setLineDash([]);

            // Textos explicativos na lupa
            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('🔍 LUPA 2D: CANTO DA CHAPA (ΔX e ΔY)', lx + 10, ly + 17);

            ctx.fillStyle = '#22c55e';
            ctx.font = 'bold 10px monospace';
            ctx.fillText('Borda A₀ (20°C)', lx + 10, refY - 5);

            const corVar = d.deltaT > 0 ? '#fca5a5' : (d.deltaT < 0 ? '#93c5fd' : '#cbd5e1');
            ctx.fillStyle = corVar;
            ctx.font = 'bold 11px monospace';
            ctx.fillText(`ΔL = ${formatarSinal(d.dL, 3)} mm`, lx + 12, ly + lh - 26);
            ctx.fillText(`Área Final: ${((d.A0_total + d.dA_total) / 100).toFixed(2)} cm²`, lx + 12, ly + lh - 10);
        } else {
            // MODO 2: LUPA DO FURO CENTRAL (mostra o furo expandindo como se fosse preenchido!)
            const fcx = lx + lw / 2;
            const fcy = ly + 104;
            const rBaseLupa = 44;
            const deltaRaioPx = Math.max(-22, Math.min(30, (d.dD_furo / 2) * 85));
            const rAtualLupa = rBaseLupa + deltaRaioPx;

            // Preenche o metal ao redor do furo na lupa
            ctx.save();
            ctx.beginPath();
            ctx.rect(lx, ly + 24, lw, lh - 24);
            ctx.arc(fcx, fcy, rAtualLupa, 0, Math.PI * 2, true);
            ctx.fillStyle = d.mat.corBase;
            ctx.fill('evenodd');

            if (Math.abs(d.deltaT) > 2) {
                const opT = Math.min(0.3, Math.abs(d.deltaT) / 900);
                ctx.fillStyle = d.deltaT > 0 ? `rgba(239, 68, 68, ${opT})` : `rgba(59, 130, 246, ${opT})`;
                ctx.fill('evenodd');
            }
            ctx.restore();

            // Borda atual do furo
            ctx.beginPath();
            ctx.arc(fcx, fcy, rAtualLupa, 0, Math.PI * 2);
            ctx.lineWidth = 2.2;
            ctx.strokeStyle = d.deltaT > 0 ? '#fde047' : (d.deltaT < 0 ? '#93c5fd' : d.mat.corLight);
            ctx.stroke();

            // Círculo tracejado verde do furo original a 20°C
            ctx.save();
            ctx.beginPath();
            ctx.arc(fcx, fcy, rBaseLupa, 0, Math.PI * 2);
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 1.8;
            ctx.setLineDash([4, 4]);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            // Linha de cota do diâmetro interno Ø
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(fcx - rAtualLupa, fcy);
            ctx.lineTo(fcx + rAtualLupa, fcy);
            ctx.stroke();

            ctx.fillStyle = '#070b14';
            safeRoundRect(ctx, fcx - 46, fcy - 10, 92, 20, 4);
            ctx.fill();

            ctx.fillStyle = '#fde047';
            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`Ø ${(d.D0_furo + d.dD_furo).toFixed(3)} mm`, fcx, fcy + 4);

            // Título da lupa
            ctx.fillStyle = '#070b14';
            ctx.fillRect(lx, ly, lw, 24);
            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('🔍 LUPA DO FURO CENTRAL (ZOOM)', lx + 10, ly + 16);

            // Rodapé informativo do furo
            safeRoundRect(ctx, lx + 8, ly + lh - 26, lw - 16, 20, 4);
            ctx.fillStyle = 'rgba(7, 11, 20, 0.88)';
            ctx.fill();

            ctx.font = 'bold 10.5px monospace';
            ctx.textAlign = 'center';
            if (d.deltaT > 0.5) {
                ctx.fillStyle = '#fde047';
                ctx.fillText(`Aquecido: Furo AUMENTOU ${formatarSinal(d.dA_furo, 1)} mm²`, fcx, ly + lh - 12);
            } else if (d.deltaT < -0.5) {
                ctx.fillStyle = '#93c5fd';
                ctx.fillText(`Resfriado: Furo CONTRAIU ${formatarSinal(d.dA_furo, 1)} mm²`, fcx, ly + lh - 12);
            } else {
                ctx.fillStyle = '#22c55e';
                ctx.fillText(`Ø₀ Furo = ${d.D0_furo.toFixed(1)} mm (A₀ furo = ${(d.A0_furo / 100).toFixed(1)} cm²)`, fcx, ly + lh - 12);
            }
        }

        ctx.restore();
    }

    function desenhar() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const d = obterDadosFisicos();
        desenharBancadaEsquerda(d);
        desenharLupaDireita(d);
    }

    function loop() {
        atualizarFisica();
        desenhar();
        requestAnimationFrame(loop);
    }

    function atualizarLabelsIniciais() {
        labelL0.innerText = `${L0_mm} × ${L0_mm}`;
        if (labelA0) {
            labelA0.innerText = ((L0_mm * L0_mm) / 100).toFixed(0);
        }
    }

    sliderL0.addEventListener('input', (e) => {
        if (isSimulating || tempAtual !== TEMP_INICIAL) return;
        L0_mm = parseInt(e.target.value, 10);
        atualizarLabelsIniciais();
    });

    btnSimular.addEventListener('click', () => {
        const alvoDigitado = parseFloat(inputTempAlvo.value);
        if (isNaN(alvoDigitado) || alvoDigitado < -50 || alvoDigitado > 500) {
            alert('A temperatura alvo deve estar entre -50°C e 500°C.');
            return;
        }
        if (Math.abs(alvoDigitado - tempAtual) < 0.05) return;

        if (!isSimulating) {
            tempAlvo = alvoDigitado;
            isSimulating = true;

            sliderL0.disabled = true;
            selectMat.disabled = true;
            inputTempAlvo.disabled = true;

            btnSimular.innerText = '⏸️ PAUSAR';
            btnSimular.style.background = '#fbbf24';
            btnSimular.style.color = '#000';
        } else {
            isSimulating = false;
            inputTempAlvo.disabled = false;
            btnSimular.innerText = '▶️ RETOMAR';
            btnSimular.style.background = '#ef4444';
            btnSimular.style.color = '#fff';
        }
    });

    btnReset.addEventListener('click', () => {
        isSimulating = false;
        tempAtual = TEMP_INICIAL;

        sliderL0.disabled = false;
        selectMat.disabled = false;
        inputTempAlvo.disabled = false;
        inputTempAlvo.value = 220;

        btnSimular.innerText = '▶️ INICIAR';
        btnSimular.style.background = '#ef4444';
        btnSimular.style.color = '#fff';
    });

    atualizarLabelsIniciais();
    loop();
})();
