(() => {
    const canvas = document.getElementById('canvasVol');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const selectModo = document.getElementById('volSelectModo');
    const groupAquecimento = document.getElementById('volGroupAquecimento');
    const selectAquecimento = document.getElementById('volSelectAquecimento');
    const sliderDim = document.getElementById('volSliderDim');
    const labelDimTitulo = document.getElementById('volLabelDimTitulo');
    const labelDimValor = document.getElementById('volLabelDimValor');
    const labelV0 = document.getElementById('volLabelV0');
    const selectMat = document.getElementById('volSelectMat');
    const inputTempAlvo = document.getElementById('volInputTempAlvo');

    const displayTemp = document.getElementById('volDisplayTemp');
    const displayTempBox = document.getElementById('volDisplayTempBox');
    const displayDV = document.getElementById('volDisplayDV');
    const displayStatusExtra = document.getElementById('volDisplayStatusExtra');

    const btnTestarAnel = document.getElementById('volBtnTestarAnel');
    const btnSimular = document.getElementById('volBtnSimular');
    const btnReset = document.getElementById('volBtnReset');

    // Coeficientes alinhados com a tabela didática da página (gama = 3 * alfa)
    const materiais = {
        aluminio: { nome: 'Alumínio', alfa: 24e-6, beta: 48e-6, gama: 72e-6, corBase: '#cbd5e1', corShadow: '#475569', corLight: '#f8fafc' },
        latao:    { nome: 'Latão',    alfa: 20e-6, beta: 40e-6, gama: 60e-6, corBase: '#eab308', corShadow: '#854d0e', corLight: '#fef08a' },
        cobre:    { nome: 'Cobre',    alfa: 16e-6, beta: 32e-6, gama: 48e-6, corBase: '#c2410c', corShadow: '#7c2d12', corLight: '#fdba74' },
        ferro:    { nome: 'Ferro',    alfa: 13e-6, beta: 26e-6, gama: 39e-6, corBase: '#64748b', corShadow: '#1e293b', corLight: '#cbd5e1' },
        pirex:    { nome: 'Vidro Pirex', alfa: 4e-6, beta: 8e-6, gama: 12e-6, corBase: '#38bdf8', corShadow: '#0369a1', corLight: '#e0f2fe' }
    };

    const TEMP_INICIAL = 20.0;
    let tempAtual = TEMP_INICIAL;
    let tempAlvo = 240.0;
    let isSimulating = false;
    let tempoAnimacao = 0;

    let dim0_mm = 50; // Diâmetro D0 da esfera (mm) ou Aresta a0 do cubo (mm)

    // Estado cinemático da esfera no Anel de Gravesande:
    // yEsferaNorm: 0.0 = erguida acima do anel | 0.48 = apoiada/retida no anel | 1.0 = atravessou abaixo do anel
    let yEsferaNorm = 0.0;
    let alvoEsferaNorm = 0.0;
    let tentativaPassagem = false; // true quando o aluno pediu para descer a esfera pelo anel
    let flashImpacto = 0;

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

    function obterDados() {
        const mat = materiais[selectMat.value];
        const modo = selectModo.value; // 'anel' | 'cubo'
        const aquecerAmbos = selectAquecimento.value === 'ambos';
        const deltaT = tempAtual - TEMP_INICIAL;

        if (modo === 'anel') {
            const D0 = dim0_mm;
            const R0 = D0 / 2;
            const V0_mm3 = (4 / 3) * Math.PI * Math.pow(R0, 3);
            const dV_mm3 = V0_mm3 * mat.gama * deltaT;
            const dD_esfera = D0 * mat.alfa * deltaT;
            const D_esfera = D0 + dD_esfera;

            // Folga inicial calibrada de 0.08% do diâmetro (ex.: D0=50.000 mm -> D_anel0=50.040 mm)
            const D0_anel = D0 * 1.0008;
            const deltaT_anel = aquecerAmbos ? deltaT : 0;
            const D_anel = D0_anel * (1 + mat.alfa * deltaT_anel);
            const folga_mm = D_anel - D_esfera;
            const passaNoAnel = folga_mm > 0.0005;

            return {
                mat,
                modo,
                aquecerAmbos,
                deltaT,
                deltaT_anel,
                D0,
                D_esfera,
                dD_esfera,
                D0_anel,
                D_anel,
                folga_mm,
                passaNoAnel,
                V0_mm3,
                dV_mm3,
                V0_cm3: V0_mm3 / 1000,
                dV_cm3: dV_mm3 / 1000
            };
        } else {
            const a0 = dim0_mm;
            const V0_mm3 = Math.pow(a0, 3);
            const dV_mm3 = V0_mm3 * mat.gama * deltaT;
            const da = a0 * mat.alfa * deltaT;
            const a_atual = a0 + da;

            return {
                mat,
                modo,
                aquecerAmbos: false,
                deltaT,
                a0,
                da,
                a_atual,
                V0_mm3,
                dV_mm3,
                V0_cm3: V0_mm3 / 1000,
                dV_cm3: dV_mm3 / 1000
            };
        }
    }

    function atualizarLabelsControles() {
        const d = obterDados();
        if (d.modo === 'anel') {
            labelDimTitulo.innerText = 'Diâmetro Esfera (D₀):';
            groupAquecimento.style.display = 'flex';
            btnTestarAnel.style.display = 'inline-block';
        } else {
            labelDimTitulo.innerText = 'Aresta do Cubo (a₀):';
            groupAquecimento.style.display = 'none';
            btnTestarAnel.style.display = 'none';
        }
        labelDimValor.innerText = `${dim0_mm} mm`;
        if (labelV0) {
            labelV0.innerText = `${d.V0_cm3.toFixed(1)} cm³`;
        }
    }

    function atualizarFisica() {
        tempoAnimacao += 0.08;
        if (flashImpacto > 0) flashImpacto = Math.max(0, flashImpacto - 0.04);

        if (isSimulating) {
            const direcao = tempAlvo > tempAtual ? 1 : -1;
            const distancia = Math.abs(tempAlvo - tempAtual);
            const velocidade = distancia > 120 ? 0.45 : 0.25;
            tempAtual += direcao * velocidade;

            if ((direcao > 0 && tempAtual >= tempAlvo) || (direcao < 0 && tempAtual <= tempAlvo)) {
                tempAtual = tempAlvo;
                isSimulating = false;
                inputTempAlvo.disabled = false; // Permite testar novo alvo (ex.: resfriar de volta!)
                btnSimular.innerText = '✅ CONCLUÍDO';
                btnSimular.style.background = '#22c55e';
                btnSimular.style.color = '#fff';
            }
        }

        const d = obterDados();

        // Cinemática da esfera no Anel de Gravesande
        if (d.modo === 'anel') {
            if (tentativaPassagem) {
                alvoEsferaNorm = d.passaNoAnel ? 1.0 : 0.47;
                // Se já estava abaixo do anel (1.0) e aquecemos lá embaixo, mantém em 1.0 até erguer
                if (yEsferaNorm > 0.65 && !d.passaNoAnel) {
                    alvoEsferaNorm = 1.0;
                }
            } else {
                // Se tentar erguer estando presa abaixo do anel dilatada, trava por baixo em 0.55!
                if (yEsferaNorm > 0.55 && !d.passaNoAnel) {
                    alvoEsferaNorm = 0.56;
                } else {
                    alvoEsferaNorm = 0.0;
                }
            }

            const diff = alvoEsferaNorm - yEsferaNorm;
            if (Math.abs(diff) > 0.004) {
                const passo = Math.sign(diff) * Math.min(Math.abs(diff), 0.028);
                const antes = yEsferaNorm;
                yEsferaNorm += passo;
                // Efeito de toque metálico ao bater no anel
                if (!d.passaNoAnel && antes < 0.46 && yEsferaNorm >= 0.46 && tentativaPassagem) {
                    flashImpacto = 1.0;
                }
            } else {
                yEsferaNorm = alvoEsferaNorm;
            }

            if (btnTestarAnel) {
                btnTestarAnel.innerText = tentativaPassagem ? '⬆️ ERGUER ESFERA' : '⬇️ TESTAR NO ANEL';
                btnTestarAnel.style.background = tentativaPassagem ? '#0284c7' : '#8b5cf6';
            }
        }

        // Atualiza displays flutuantes
        const corEstado = tempAtual > 21 ? '#ef4444' : (tempAtual < 19 ? '#3b82f6' : '#22c55e');
        displayTemp.style.color = corEstado;
        displayTempBox.style.borderColor = corEstado;
        displayTemp.innerText = tempAtual.toFixed(1) + '°C';

        displayDV.innerText = `${formatarSinal(d.dV_mm3, 1)} mm³`;
        displayDV.style.color = d.mat.corLight;

        if (d.modo === 'anel') {
            if (d.passaNoAnel) {
                displayStatusExtra.innerText = `Anel: PASSA (folga +${d.folga_mm.toFixed(3)} mm)`;
                displayStatusExtra.style.color = '#4ade80';
            } else {
                displayStatusExtra.innerText = `Anel: RETIDA (excede ${Math.abs(d.folga_mm).toFixed(3)} mm)`;
                displayStatusExtra.style.color = '#f87171';
            }
        } else {
            displayStatusExtra.innerText = `V final: ${(d.V0_cm3 + d.dV_cm3).toFixed(3)} cm³`;
            displayStatusExtra.style.color = '#93c5fd';
        }
    }

    function desenharChamaOuNevoa(cx, yOrigem, largura) {
        if (!isSimulating) return;
        const aquecendo = tempAlvo > tempAtual;
        const qtd = Math.max(3, Math.floor(largura / 22));
        const xIni = cx - ((qtd - 1) * 22) / 2;

        for (let i = 0; i < qtd; i++) {
            const px = xIni + i * 22;
            ctx.save();
            ctx.translate(px, yOrigem);
            if (aquecendo) {
                const h = 11 + Math.sin(tempoAnimacao * 3.4 + i * 1.5) * 4;
                const fl = Math.cos(tempoAnimacao * 4 + i) * 2;
                ctx.beginPath();
                ctx.moveTo(-4, 0);
                ctx.quadraticCurveTo(-5, -h * 0.5, fl, -h);
                ctx.quadraticCurveTo(5, -h * 0.5, 4, 0);
                ctx.closePath();
                const g = ctx.createLinearGradient(0, 0, 0, -h);
                g.addColorStop(0, 'rgba(59, 130, 246, 0.9)');
                g.addColorStop(0.5, 'rgba(249, 115, 22, 0.85)');
                g.addColorStop(1, 'rgba(239, 68, 68, 0.05)');
                ctx.fillStyle = g;
                ctx.fill();
            } else {
                for (let p = 0; p < 2; p++) {
                    const f = (tempoAnimacao * 0.6 + p * 1.5 + i) % 2.6;
                    const pr = f / 2.6;
                    ctx.beginPath();
                    ctx.arc(Math.sin(f * 3) * 3, -pr * 14, 2 + pr * 5, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(186, 230, 253, ${(1 - pr) * 0.7})`;
                    ctx.fill();
                }
            }
            ctx.restore();
        }
    }

    function desenharBancadaAnelGravesande(d) {
        // Bancada esquerda: x = 15..465, y = 62..280
        const baseChaoY = 258;

        // Mesa / Base da haste de laboratório
        ctx.fillStyle = '#334155';
        safeRoundRect(ctx, 42, baseChaoY - 10, 115, 12, 3);
        ctx.fill();
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Coluna vertical da haste metálica
        const xColuna = 72;
        const gradHaste = ctx.createLinearGradient(xColuna - 5, 0, xColuna + 5, 0);
        gradHaste.addColorStop(0, '#475569');
        gradHaste.addColorStop(0.45, '#e2e8f0');
        gradHaste.addColorStop(1, '#334155');
        ctx.fillStyle = gradHaste;
        ctx.fillRect(xColuna - 5, 68, 10, baseChaoY - 78);

        // Braço superior (suporte da corrente da esfera)
        const cxAnel = 255;
        const yTopoSuporte = 76;
        ctx.fillStyle = '#64748b';
        ctx.fillRect(xColuna - 8, yTopoSuporte - 5, cxAnel - xColuna + 16, 8);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(xColuna - 9, yTopoSuporte - 8, 18, 14); // Mufa superior

        // Posição e geometria 3D do Anel de Gravesande
        const yAnel = 175;
        const rBasePx = 28 + ((d.D0 - 40) / 40) * 14; // 28..42 px
        const ganhoEsferaPx = rBasePx * (d.mat.alfa * d.deltaT) * 18;
        const rEsferaPx = Math.max(18, rBasePx + ganhoEsferaPx);

        const ganhoAnelPx = rBasePx * (d.mat.alfa * d.deltaT_anel) * 18;
        const rAnelInternoPx = Math.max(18, rBasePx + 1.5 + ganhoAnelPx);
        const rxAnel = rAnelInternoPx + 6;
        const ryAnel = Math.round(rxAnel * 0.34);

        // Haste horizontal que segura o anel
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(xColuna - 9, yAnel - 7, 18, 14); // Mufa do anel
        const gradBracoAnel = ctx.createLinearGradient(0, yAnel - 4, 0, yAnel + 4);
        gradBracoAnel.addColorStop(0, '#cbd5e1');
        gradBracoAnel.addColorStop(1, '#475569');
        ctx.fillStyle = gradBracoAnel;
        ctx.fillRect(xColuna + 5, yAnel - 3.5, (cxAnel - rxAnel - 4) - (xColuna + 5), 7);

        // Posição Y atual da esfera
        const yAlto = 114;
        const yRetida = yAnel - rEsferaPx * 0.36;
        const yBaixo = 224;
        let cyEsfera;
        if (yEsferaNorm <= 0.47) {
            const t = yEsferaNorm / 0.47;
            cyEsfera = yAlto + t * (yRetida - yAlto);
        } else {
            const t = (yEsferaNorm - 0.47) / 0.53;
            cyEsfera = yRetida + t * (yBaixo - yRetida);
        }

        // Cor do anel (fica incandescente se aquecerAmbos estiver ativo!)
        const corAnelBorda = (d.aquecerAmbos && d.deltaT > 20)
            ? '#fb923c'
            : (d.aquecerAmbos && d.deltaT < -10 ? '#7dd3fc' : '#eab308');
        const corAnelSombra = (d.aquecerAmbos && d.deltaT > 20) ? '#9a3412' : '#854d0e';

        // 1) METADE TRASEIRA DO ANEL (atrás da corrente e da esfera)
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cxAnel, yAnel, rxAnel, ryAnel, 0, Math.PI, Math.PI * 2);
        ctx.lineWidth = 8;
        ctx.strokeStyle = corAnelSombra;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(cxAnel, yAnel, rxAnel, ryAnel, 0, Math.PI, Math.PI * 2);
        ctx.lineWidth = 3;
        ctx.strokeStyle = corAnelBorda;
        ctx.stroke();
        ctx.restore();

        // 2) CORRENTE METÁLICA DE SUSPENSÃO DA ESFERA
        const yTopoEsfera = cyEsfera - rEsferaPx;
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(cxAnel, yTopoSuporte + 3);
        ctx.lineTo(cxAnel, yTopoEsfera + 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Gancho no topo da esfera
        ctx.beginPath();
        ctx.arc(cxAnel, yTopoEsfera + 1, 4, Math.PI, 0);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 3) ESFERA METÁLICA 3D
        ctx.save();
        const gradEsfera = ctx.createRadialGradient(
            cxAnel - rEsferaPx * 0.35,
            cyEsfera - rEsferaPx * 0.35,
            rEsferaPx * 0.1,
            cxAnel,
            cyEsfera,
            rEsferaPx
        );
        gradEsfera.addColorStop(0, '#ffffff');
        gradEsfera.addColorStop(0.35, d.mat.corLight);
        gradEsfera.addColorStop(0.75, d.mat.corBase);
        gradEsfera.addColorStop(1, d.mat.corShadow);

        ctx.beginPath();
        ctx.arc(cxAnel, cyEsfera, rEsferaPx, 0, Math.PI * 2);
        ctx.fillStyle = gradEsfera;
        ctx.fill();

        // Brilho térmico incandescente ou resfriamento criogênico na esfera
        if (Math.abs(d.deltaT) > 2) {
            const opT = Math.min(0.48, Math.abs(d.deltaT) / 750);
            ctx.beginPath();
            ctx.arc(cxAnel, cyEsfera, rEsferaPx, 0, Math.PI * 2);
            ctx.fillStyle = d.deltaT > 0
                ? `rgba(239, 68, 68, ${opT})`
                : `rgba(56, 189, 248, ${opT})`;
            ctx.fill();
        }

        // Contorno tracejado verde do volume original V0 da esfera (20°C)
        if (Math.abs(d.deltaT) > 5) {
            ctx.beginPath();
            ctx.arc(cxAnel, cyEsfera, rBasePx, 0, Math.PI * 2);
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 1.4;
            ctx.setLineDash([4, 3]);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        ctx.restore();

        // Chamas / névoa atuando diretamente na esfera (e no anel se "ambos" selecionado)
        if (isSimulating) {
            desenharChamaOuNevoa(cxAnel, cyEsfera + rEsferaPx + 12, rEsferaPx * 1.9);
            if (d.aquecerAmbos && Math.abs(cyEsfera - yAnel) > 25) {
                desenharChamaOuNevoa(cxAnel, yAnel + ryAnel + 12, rxAnel * 1.8);
            }
        }

        // 4) METADE FRONTAL DO ANEL (passa NA FRENTE da esfera para efeito 3D real!)
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cxAnel, yAnel, rxAnel, ryAnel, 0, 0, Math.PI);
        ctx.lineWidth = 8.5;
        ctx.strokeStyle = corAnelSombra;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(cxAnel, yAnel, rxAnel, ryAnel, 0, 0, Math.PI);
        ctx.lineWidth = 4;
        ctx.strokeStyle = corAnelBorda;
        ctx.stroke();

        // Flash visual de impacto se a esfera bateu e ficou retida no anel
        if (flashImpacto > 0) {
            ctx.beginPath();
            ctx.ellipse(cxAnel, yAnel, rxAnel + 3, ryAnel + 2, 0, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(248, 113, 113, ${flashImpacto})`;
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        ctx.restore();

        // Badge de status na bancada
        let msgStatus = 'Esfera suspensa acima do anel';
        let corBadge = '#94a3b8';
        if (yEsferaNorm >= 0.85) {
            msgStatus = '✅ A esfera ATRAVESSOU o Anel de Gravesande!';
            corBadge = '#4ade80';
        } else if (tentativaPassagem && !d.passaNoAnel && yEsferaNorm >= 0.44) {
            msgStatus = '🚫 RETIDA! Volume dilatado impede a passagem';
            corBadge = '#f87171';
        }

        safeRoundRect(ctx, 185, 246, 280, 24, 5);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fill();
        ctx.strokeStyle = corBadge;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = corBadge;
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(msgStatus, 325, 262);
    }

    function desenharLupaAnelDireita(d) {
        const lx = 482;
        const ly = 66;
        const lw = 308;
        const lh = 208;

        safeRoundRect(ctx, lx, ly, lw, lh, 8);
        ctx.fillStyle = '#070b14';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.stroke();

        ctx.save();
        safeRoundRect(ctx, lx, ly, lw, lh, 8);
        ctx.clip();

        // Título da lupa
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('🔍 CORTE MICROMÉTRICO: ESFERA × ANEL', lx + 10, ly + 17);

        // Desenho do corte transversal ampliado no centro da lupa
        const cx = lx + lw / 2;
        const cy = ly + 96;

        // Parede interna do anel na lupa (referência 62 px, mais dilatação do anel se houver)
        const rAnelBaseLupa = 56;
        const escMicrometro = 140; // pixels por mm de variação radial
        const rAnelLupa = Math.max(40, Math.min(78, rAnelBaseLupa + ((d.D_anel - d.D0_anel) / 2) * escMicrometro));
        const folgaBaseMm = d.D0_anel - d.D0;
        const rEsferaBaseLupa = rAnelBaseLupa - (folgaBaseMm / 2) * escMicrometro;
        const rEsferaLupa = Math.max(32, Math.min(82, rEsferaBaseLupa + (d.dD_esfera / 2) * escMicrometro));

        // Blocos laterais representando a seção transversal cortada do anel (esquerda e direita)
        const largMordente = 28;
        const altMordente = 26;
        const corMordente = (d.aquecerAmbos && d.deltaT > 20) ? '#fb923c' : '#eab308';

        // Mordente esquerdo do anel
        safeRoundRect(ctx, cx - rAnelLupa - largMordente, cy - altMordente / 2, largMordente, altMordente, 4);
        ctx.fillStyle = corMordente;
        ctx.fill();
        // Mordente direito do anel
        safeRoundRect(ctx, cx + rAnelLupa, cy - altMordente / 2, largMordente, altMordente, 4);
        ctx.fill();

        // Linhas verticais tracejadas do vão interno do anel
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.3;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(cx - rAnelLupa, ly + 28);
        ctx.lineTo(cx - rAnelLupa, ly + 150);
        ctx.moveTo(cx + rAnelLupa, ly + 28);
        ctx.lineTo(cx + rAnelLupa, ly + 150);
        ctx.stroke();
        ctx.setLineDash([]);

        // Círculo da seção equatorial da esfera
        ctx.beginPath();
        ctx.arc(cx, cy, rEsferaLupa, 0, Math.PI * 2);
        ctx.fillStyle = d.passaNoAnel ? 'rgba(148, 163, 184, 0.35)' : 'rgba(239, 68, 68, 0.38)';
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = d.passaNoAnel ? d.mat.corLight : '#f87171';
        ctx.stroke();

        // Referência verde tracejada D0 (20°C)
        ctx.beginPath();
        ctx.arc(cx, cy, rEsferaBaseLupa, 0, Math.PI * 2);
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Rótulos laterais "ANEL"
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ANEL', cx - rAnelLupa - largMordente / 2, cy + 3);
        ctx.fillText('ANEL', cx + rAnelLupa + largMordente / 2, cy + 3);

        // Telemetria numérica inferior na lupa
        const yInfo = ly + 162;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        safeRoundRect(ctx, lx + 8, yInfo - 12, lw - 16, 52, 6);
        ctx.fill();

        ctx.font = 'bold 10.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(`Ø Esfera: ${d.D_esfera.toFixed(3)} mm`, lx + 16, yInfo + 3);
        ctx.fillStyle = '#fde047';
        ctx.fillText(`Ø Anel:   ${d.D_anel.toFixed(3)} mm`, lx + 16, yInfo + 18);

        const corFolga = d.passaNoAnel ? '#4ade80' : '#f87171';
        ctx.fillStyle = corFolga;
        const txtFolga = d.passaNoAnel
            ? `Folga livre: +${d.folga_mm.toFixed(3)} mm (PASSA)`
            : `Interferência: ${d.folga_mm.toFixed(3)} mm (TRAVA)`;
        ctx.fillText(txtFolga, lx + 16, yInfo + 33);

        ctx.restore();
    }

    function projetarIso(x, y, z, origemX, origemY) {
        // Projeção isométrica limpa: x p/ baixo-direita, z p/ baixo-esquerda, y p/ cima
        const cos30 = 0.866;
        const sin30 = 0.5;
        return {
            px: origemX + (x - z) * cos30,
            py: origemY + (x + z) * sin30 - y
        };
    }

    function desenharCuboIsometrico(origemX, origemY, L, mat, deltaT, apenasWireframe) {
        const p000 = projetarIso(0, 0, 0, origemX, origemY);
        const p100 = projetarIso(L, 0, 0, origemX, origemY);
        const p001 = projetarIso(0, 0, L, origemX, origemY);
        const p101 = projetarIso(L, 0, L, origemX, origemY);

        const p010 = projetarIso(0, L, 0, origemX, origemY);
        const p110 = projetarIso(L, L, 0, origemX, origemY);
        const p011 = projetarIso(0, L, L, origemX, origemY);
        const p111 = projetarIso(L, L, L, origemX, origemY);

        if (apenasWireframe) {
            ctx.save();
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([5, 4]);

            // Face superior V0
            ctx.beginPath();
            ctx.moveTo(p010.px, p010.py);
            ctx.lineTo(p110.px, p110.py);
            ctx.lineTo(p111.px, p111.py);
            ctx.lineTo(p011.px, p011.py);
            ctx.closePath();
            ctx.stroke();

            // Arestas verticais externas e base frontal V0
            ctx.beginPath();
            ctx.moveTo(p011.px, p011.py);
            ctx.lineTo(p001.px, p001.py);
            ctx.lineTo(p101.px, p101.py);
            ctx.lineTo(p100.px, p100.py);
            ctx.lineTo(p110.px, p110.py);
            ctx.moveTo(p111.px, p111.py);
            ctx.lineTo(p101.px, p101.py);
            ctx.stroke();

            ctx.setLineDash([]);
            ctx.restore();
            return { p001, p101, p100, p110, p010 };
        }

        // Face Topo (mais iluminada)
        ctx.beginPath();
        ctx.moveTo(p010.px, p010.py);
        ctx.lineTo(p110.px, p110.py);
        ctx.lineTo(p111.px, p111.py);
        ctx.lineTo(p011.px, p011.py);
        ctx.closePath();
        ctx.fillStyle = mat.corLight;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Face Frontal Esquerda (tom médio)
        ctx.beginPath();
        ctx.moveTo(p011.px, p011.py);
        ctx.lineTo(p111.px, p111.py);
        ctx.lineTo(p101.px, p101.py);
        ctx.lineTo(p001.px, p001.py);
        ctx.closePath();
        ctx.fillStyle = mat.corBase;
        ctx.fill();
        ctx.stroke();

        // Face Frontal Direita (sombra metálica)
        ctx.beginPath();
        ctx.moveTo(p111.px, p111.py);
        ctx.lineTo(p110.px, p110.py);
        ctx.lineTo(p100.px, p100.py);
        ctx.lineTo(p101.px, p101.py);
        ctx.closePath();
        ctx.fillStyle = mat.corShadow;
        ctx.fill();
        ctx.stroke();

        // Tintura térmica sobre as 3 faces
        if (Math.abs(deltaT) > 2) {
            const op = Math.min(0.38, Math.abs(deltaT) / 850);
            const corTerm = deltaT > 0 ? `rgba(239, 68, 68, ${op})` : `rgba(56, 189, 248, ${op})`;
            ctx.beginPath();
            ctx.moveTo(p010.px, p010.py);
            ctx.lineTo(p110.px, p110.py);
            ctx.lineTo(p100.px, p100.py);
            ctx.lineTo(p101.px, p101.py);
            ctx.lineTo(p001.px, p001.py);
            ctx.lineTo(p011.px, p011.py);
            ctx.closePath();
            ctx.fillStyle = corTerm;
            ctx.fill();
        }

        return { p000, p001, p101, p100, p110, p010, p111 };
    }

    function desenharBancadaCubo3D(d) {
        const origemX = 240;
        const origemY = 178;

        // Plataforma térmica sob o cubo
        ctx.fillStyle = '#1e293b';
        safeRoundRect(ctx, 130, 242, 220, 10, 4);
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1;
        ctx.stroke();

        desenharChamaOuNevoa(240, 242, 165);

        // Escala visual da aresta (a0 = 40..80 mm -> 62..88 px)
        const LBasePx = 58 + ((d.a0 - 40) / 40) * 28;
        const ganhoPx = LBasePx * (d.mat.alfa * d.deltaT) * 16;
        const LAtualPx = Math.max(40, LBasePx + ganhoPx);

        // Desenha o cubo sólido 3D atual ancorado no vértice traseiro (0,0,0)
        const pts = desenharCuboIsometrico(origemX, origemY, LAtualPx, d.mat, d.deltaT, false);

        // Sobrepõe o wireframe tracejado verde do volume original V0 (20°C)
        desenharCuboIsometrico(origemX, origemY, LBasePx, d.mat, 0, true);

        // Rótulos dos 3 eixos (X, Y, Z)
        const arestaTxt = `${d.a_atual.toFixed(2)} mm`;
        ctx.font = 'bold 11px monospace';
        ctx.fillStyle = '#fde047';
        ctx.textAlign = 'left';
        ctx.fillText(`Y: ${arestaTxt}`, pts.p110.px + 8, (pts.p110.py + pts.p100.py) / 2);

        ctx.fillStyle = '#38bdf8';
        ctx.textAlign = 'right';
        ctx.fillText(`Z: ${arestaTxt}`, pts.p001.px - 6, pts.p001.py + 12);

        ctx.fillStyle = '#f472b6';
        ctx.textAlign = 'left';
        ctx.fillText(`X: ${arestaTxt}`, pts.p101.px + 10, pts.p101.py + 14);

        // Legenda inferior
        ctx.font = '11px sans-serif';
        ctx.fillStyle = '#22c55e';
        ctx.textAlign = 'left';
        ctx.fillText('--- Wireframe original V₀ (20°C)', 22, 272);
    }

    function desenharPainelComparativo3D(d) {
        const lx = 482;
        const ly = 66;
        const lw = 308;
        const lh = 208;

        safeRoundRect(ctx, lx, ly, lw, lh, 8);
        ctx.fillStyle = '#070b14';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.stroke();

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('📊 PROPORÇÃO 1D : 2D : 3D (α : 2α : 3α)', lx + 10, ly + 18);

        // Percentuais relativos de dilatação:
        const pct1D = d.mat.alfa * d.deltaT * 100; // %
        const pct2D = d.mat.beta * d.deltaT * 100; // %
        const pct3D = d.mat.gama * d.deltaT * 100; // %

        const itens = [
            { titulo: '1D Linear (ΔL/L₀ = α·ΔT)', pct: pct1D, cor: '#60a5fa' },
            { titulo: '2D Superficial (ΔA/A₀ = 2α·ΔT)', pct: pct2D, cor: '#f59e0b' },
            { titulo: '3D Volumétrica (ΔV/V₀ = 3α·ΔT)', pct: pct3D, cor: '#ef4444' }
        ];

        const maxEscalaPct = 3.6; // 3.6% fundo de escala (Alumínio a 500°C -> ~3.45%)
        itens.forEach((item, idx) => {
            const by = ly + 36 + idx * 44;
            ctx.fillStyle = '#cbd5e1';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(item.titulo, lx + 12, by);

            ctx.fillStyle = item.cor;
            ctx.font = 'bold 10.5px monospace';
            ctx.textAlign = 'right';
            ctx.fillText(`${formatarSinal(item.pct, 3)}%`, lx + lw - 12, by);

            // Trilho da barra
            const bx = lx + 12;
            const bw = lw - 24;
            safeRoundRect(ctx, bx, by + 6, bw, 12, 4);
            ctx.fillStyle = '#1e293b';
            ctx.fill();

            const largPreenchida = Math.min(bw, (Math.abs(item.pct) / maxEscalaPct) * bw);
            if (largPreenchida > 1) {
                safeRoundRect(ctx, bx, by + 6, Math.max(4, largPreenchida), 12, 4);
                ctx.fillStyle = d.deltaT >= 0 ? item.cor : '#38bdf8';
                ctx.fill();
            }
        });

        // Resumo numérico de volume no rodapé do painel
        const yRod = ly + 170;
        safeRoundRect(ctx, lx + 10, yRod, lw - 20, 30, 5);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fill();

        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 10.5px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
            `V₀ = ${d.V0_cm3.toFixed(2)} cm³  →  V = ${(d.V0_cm3 + d.dV_cm3).toFixed(3)} cm³`,
            lx + lw / 2,
            yRod + 19
        );
    }

    function desenhar() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const d = obterDados();
        if (d.modo === 'anel') {
            desenharBancadaAnelGravesande(d);
            desenharLupaAnelDireita(d);
        } else {
            desenharBancadaCubo3D(d);
            desenharPainelComparativo3D(d);
        }
    }

    function loop() {
        atualizarFisica();
        desenhar();
        requestAnimationFrame(loop);
    }

    selectModo.addEventListener('change', () => {
        tentativaPassagem = false;
        yEsferaNorm = 0;
        alvoEsferaNorm = 0;
        atualizarLabelsControles();
    });

    sliderDim.addEventListener('input', (e) => {
        if (isSimulating || tempAtual !== TEMP_INICIAL) return;
        dim0_mm = parseInt(e.target.value, 10);
        atualizarLabelsControles();
    });

    if (btnTestarAnel) {
        btnTestarAnel.addEventListener('click', () => {
            tentativaPassagem = !tentativaPassagem;
        });
    }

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

            sliderDim.disabled = true;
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
        tentativaPassagem = false;
        yEsferaNorm = 0;
        alvoEsferaNorm = 0;

        sliderDim.disabled = false;
        selectMat.disabled = false;
        inputTempAlvo.disabled = false;
        inputTempAlvo.value = 240;

        btnSimular.innerText = '▶️ INICIAR';
        btnSimular.style.background = '#ef4444';
        btnSimular.style.color = '#fff';
    });

    atualizarLabelsControles();
    loop();
})();
