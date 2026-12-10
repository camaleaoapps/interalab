// js/simuladores/energia/1_tipos_energia.js
// Simulador Interativo do Módulo 1 de Energia no Estilo Editorial Técnico Chiong Lab
// Fundo claro técnico, linhas de chamada, fluxo de partículas hidrodinâmicas/elétricas,
// barra de conservação Sankey com seta de perda térmica, vista superior da turbina e gráfico em tempo real.

document.addEventListener('DOMContentLoaded', () => {
    initSimuladorChiongLab();
    initConversorUnidades();
});

function initSimuladorChiongLab() {
    const canvas = document.getElementById('canvas-energia-sim');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Constante global de histórico compartilhada por todas as abas
    const maxHistory = 360; // ~6 segundos a 60fps ou 12s escalados

    // Helper: Retângulos arredondados compatível com todos os navegadores
    function safeRoundRect(c, x, y, w, h, r = 0) {
        if (typeof c.roundRect === 'function') {
            try {
                c.roundRect(x, y, w, h, r);
                return;
            } catch (e) {}
        }
        let rad = (typeof r === 'number') ? r : (Array.isArray(r) ? (r[0] || 0) : 0);
        rad = Math.min(rad, w / 2, h / 2);
        c.moveTo(x + rad, y);
        c.arcTo(x + w, y, x + w, y + h, rad);
        c.arcTo(x + w, y + h, x, y + h, rad);
        c.arcTo(x, y + h, x, y, rad);
        c.arcTo(x, y, x + w, y, rad);
        c.closePath();
    }

    // Abas de seleção
    const deviceBtns = document.querySelectorAll('.device-select-btn');
    const ctrlHidro = document.getElementById('ctrl-group-hidro');
    const ctrlTermo = document.getElementById('ctrl-group-termo');
    const ctrlNuclear = document.getElementById('ctrl-group-nuclear');

    // Controles Hidrelétrica
    const sliderQ = document.getElementById('slider-hidro-q');
    const valQDisplay = document.getElementById('val-hidro-q');
    const sliderH = document.getElementById('slider-hidro-h');
    const valHDisplay = document.getElementById('val-hidro-h');
    const lblH = document.getElementById('lbl-hidro-h');
    const lblEta = document.getElementById('lbl-hidro-eta');
    const lblPelecHidro = document.getElementById('lbl-hidro-pelec');

    function updateHidroPowerUI() {
        const potTotal = (rho * vazaoQ * g * alturaH) / 1e6;
        const potElec = potTotal * etaHidro;
        if (lblPelecHidro) lblPelecHidro.textContent = potElec.toFixed(1);
    }

    // Controles Usina Termoelétrica
    const fuelBtns = document.querySelectorAll('.fuel-type-btn');
    const sliderPterm = document.getElementById('slider-termo-pterm');
    const valPtermDisplay = document.getElementById('val-termo-pterm');
    const lblPterm = document.getElementById('lbl-termo-pterm');
    const lblEtaTermo = document.getElementById('lbl-termo-eta');
    const lblPelecTermo = document.getElementById('lbl-termo-pelec');

    // Controles Usina Nuclear PWR
    const sliderPnuclear = document.getElementById('slider-nuclear-pterm');
    const valPnuclearDisplay = document.getElementById('val-nuclear-pterm');
    const lblPnuclear = document.getElementById('lbl-nuclear-pterm');
    const lblEtaNuclear = document.getElementById('lbl-nuclear-eta');
    const lblPelecNuclear = document.getElementById('lbl-nuclear-pelec');
    const nucModeBtns = document.querySelectorAll('.nuc-mode-btn');

    // Controles Usina Geotérmica
    const ctrlGeotermo = document.getElementById('ctrl-group-geotermo');
    const sliderPgeo = document.getElementById('slider-geotermo-pterm');
    const valPgeoDisplay = document.getElementById('val-geotermo-pterm');
    const lblPtermGeotermo = document.getElementById('lbl-geotermo-pterm');
    const lblEtaGeotermo = document.getElementById('lbl-geotermo-eta');
    const lblPelecGeotermo = document.getElementById('lbl-geotermo-pelec');
    const lblTempGeotermo = document.getElementById('lbl-geotermo-temp');
    const geoModeBtns = document.querySelectorAll('.geo-mode-btn');

    // Controles Usina Eólica
    const ctrlEolica = document.getElementById('ctrl-group-eolica');
    const sliderVentoVel = document.getElementById('slider-eolica-vel');
    const valVentoVelDisplay = document.getElementById('val-eolica-vel');
    const lblEolicaVel = document.getElementById('lbl-eolica-vel');
    const lblEolicaCp = document.getElementById('lbl-eolica-cp');
    const lblEolicaPelec = document.getElementById('lbl-eolica-pelec');
    const lblEolicaCasas = document.getElementById('lbl-eolica-casas');
    const eolicaModeBtns = document.querySelectorAll('.eolica-mode-btn');

    // Controles Usina Heliotérmica (CSP - Torre Central e Sais Fundidos)
    const ctrlHelio = document.getElementById('ctrl-group-helio');
    const sliderHelioDni = document.getElementById('slider-helio-dni');
    const valHelioDniDisplay = document.getElementById('val-helio-dni');
    const lblHelioDni = document.getElementById('lbl-helio-dni');
    const lblHelioTsais = document.getElementById('lbl-helio-tsais');
    const lblHelioPelec = document.getElementById('lbl-helio-pelec');
    const lblHelioStorage = document.getElementById('lbl-helio-storage');
    const helioModeBtns = document.querySelectorAll('.helio-mode-btn');

    // Estado geral
    let modo = 'hidreletrica'; // 'hidreletrica', 'termoeletrica', 'nuclear', 'geotermica', 'eolica' ou 'heliotermica'
    let tempo = 0;

    // Parâmetros Usina Eólica
    let ventoVel = parseFloat(sliderVentoVel ? sliderVentoVel.value : 11.0);
    const eolicaCp = 0.45;
    let eolicaRotorAngle = 0;

    function calcEolicaPower(v) {
        if (v < 3.0 || v > 21.0) return 0;
        if (v >= 12.0) return 2.5; // Potência nominal limitada por pitch
        const frac = (v - 3.0) / (12.0 - 3.0);
        return 2.5 * Math.pow(frac, 2.6);
    }

    function updateEolicaUI() {
        if (lblEolicaVel) lblEolicaVel.textContent = ventoVel.toFixed(1);
        if (lblEolicaCp) lblEolicaCp.textContent = (eolicaCp * 100).toFixed(0);
        const pElec = calcEolicaPower(ventoVel);
        if (lblEolicaPelec) lblEolicaPelec.textContent = pElec.toFixed(2);
        const numCasas = Math.round(pElec * 1330);
        if (lblEolicaCasas) lblEolicaCasas.textContent = `~${numCasas.toLocaleString('pt-BR')}`;
    }

    // Parâmetros Usina Heliotérmica
    let helioDni = parseFloat(sliderHelioDni ? sliderHelioDni.value : 950);
    let helioTurbineAngle = 0;
    const helioMaxStorageHours = 10;
    let helioStorageLevel = 0.85; // 85% de carga no tanque de sais quentes

    function calcHelioPhysics(dni) {
        let tSaisQuentes = 290;
        let pElecMW = 0;
        let storageHours = helioStorageLevel * helioMaxStorageHours;

        if (dni > 50) {
            tSaisQuentes = 290 + (565 - 290) * Math.min(1.0, dni / 750);
            pElecMW = 50.0 * Math.min(1.0, dni / 800);
        } else {
            // Modo noturno: descarrega os sais quentes do Tanque 2 a 550°C
            if (storageHours > 0.5) {
                tSaisQuentes = 550;
                pElecMW = 45.0; // Despacho constante via armazenamento
            } else {
                tSaisQuentes = 290;
                pElecMW = 0;
            }
        }
        return { tSaisQuentes, pElecMW, storageHours };
    }

    function updateHelioUI() {
        const phys = calcHelioPhysics(helioDni);
        if (lblHelioDni) lblHelioDni.textContent = helioDni.toFixed(0);
        if (lblHelioTsais) lblHelioTsais.textContent = phys.tSaisQuentes.toFixed(0);
        if (lblHelioPelec) lblHelioPelec.textContent = phys.pElecMW.toFixed(1);
        if (lblHelioStorage) {
            const pct = Math.round(helioStorageLevel * 100);
            lblHelioStorage.textContent = `${phys.storageHours.toFixed(1)} h (${pct}%)`;
        }
    }

    // Parâmetros Usina Geotérmica
    let potGeotermicaMW = parseFloat(sliderPgeo ? sliderPgeo.value : 100);
    let etaGeotermica = 0.15;
    let tempReservatorio = 240; // °C
    let tipoGeotermo = 'flash'; // 'flash', 'dry', 'binary'

    function updateGeotermoUI() {
        if (lblPtermGeotermo) lblPtermGeotermo.textContent = potGeotermicaMW.toFixed(0);
        if (lblEtaGeotermo) lblEtaGeotermo.textContent = (etaGeotermica * 100).toFixed(0);
        if (lblPelecGeotermo) lblPelecGeotermo.textContent = (potGeotermicaMW * etaGeotermica).toFixed(1);
        if (lblTempGeotermo) lblTempGeotermo.textContent = tempReservatorio.toFixed(0);
    }

    // Parâmetros Usina Nuclear PWR
    let potNuclearMW = parseFloat(sliderPnuclear ? sliderPnuclear.value : 1000);
    const etaNuclear = 0.33;
    let hastesInsercao = 0.28; // 0 = 100% retiradas (máxima fissão), 1 = 100% inseridas (SCRAM 0 MW)

    // Configurações e Parâmetros da Usina Termoelétrica
    let combustivelTermo = 'carvao'; // 'carvao', 'gas', 'biomassa'
    let potTermicaMW = parseFloat(sliderPterm ? sliderPterm.value : 100);

    const cfgCombustiveis = {
        carvao: {
            nome: 'Carvão Mineral',
            eta: 0.38,
            corChama: '#f97316',
            corPrimaria: '#b91c1c',
            sub: 'Fornalha a Carvão Pulverizado'
        },
        petroleo: {
            nome: 'Petróleo / Óleo',
            eta: 0.40,
            corChama: '#ea580c',
            corPrimaria: '#c2410c',
            sub: 'Queimador de Óleo Combustível'
        },
        gas: {
            nome: 'Gás Natural',
            eta: 0.44,
            corChama: '#06b6d4',
            corPrimaria: '#0284c7',
            sub: 'Combustor de Gás Natural'
        },
        biomassa: {
            nome: 'Biomassa (Bagaço)',
            eta: 0.32,
            corChama: '#eab308',
            corPrimaria: '#16a34a',
            sub: 'Caldeira de Bagaço de Cana'
        }
    };

    // Histórico dos últimos 12 s para a Termoelétrica
    const historyTermoP = [];
    const initTermoP = potTermicaMW * cfgCombustiveis[combustivelTermo].eta;
    for (let i = 0; i < maxHistory; i++) historyTermoP.push(initTermoP);

    // Partículas de fumaça da chaminé (pluma superior e interior em corte)
    const chimneySmokeParticles = [];
    for (let i = 0; i < 45; i++) {
        chimneySmokeParticles.push({
            x: 104 + (Math.random() - 0.5) * 20,
            y: 70 - Math.random() * 65,
            vx: -0.10 - Math.random() * 0.12, // velocidade de fumaça mais lenta e serena
            vy: -(0.18 + Math.random() * 0.22),
            r: 4 + Math.random() * 8,
            alpha: 0.2 + Math.random() * 0.45
        });
    }

    // Partículas de fumaça interna no corte da chaminé (y = 160..265)
    const chimneyInternalSmoke = [];
    for (let i = 0; i < 35; i++) {
        chimneyInternalSmoke.push({
            x: 104 + (Math.random() - 0.5) * 22,
            y: 160 + Math.random() * 105,
            vy: -(0.22 + Math.random() * 0.26), // subida suave e lenta
            r: 3 + Math.random() * 6,
            alpha: 0.3 + Math.random() * 0.4
        });
    }

    // Partículas de fumaça no duto subterrâneo (fornalha -> chaminé)
    const flueGasParticles = [];
    for (let i = 0; i < 30; i++) {
        flueGasParticles.push({
            x: 95 + Math.random() * 125,
            y: 274 + (Math.random() - 0.5) * 10,
            vx: -(0.20 + Math.random() * 0.22), // fluxo de fumaça mais lento
            r: 3 + Math.random() * 5
        });
    }

    // Partículas de combustível no tubo amarelo subterrâneo
    const fuelPipeParticles = [];
    for (let i = 0; i < 22; i++) {
        fuelPipeParticles.push({
            s: Math.random()
        });
    }

    // Bolhas de ebulição dentro da caldeira
    const boilerBubbles = [];
    for (let i = 0; i < 35; i++) {
        boilerBubbles.push({
            x: 216 + Math.random() * 92,
            y: 185 + Math.random() * 55,
            r: 1.5 + Math.random() * 2.5,
            vy: 0.16 + Math.random() * 0.26,
            wobble: Math.random() * Math.PI * 2
        });
    }

    // Partículas de vapor de alta pressão (vermelho) no duto caldeira -> turbina
    const steamFlowParticles = [];
    for (let i = 0; i < 38; i++) {
        steamFlowParticles.push({
            s: Math.random()
        });
    }

    // Partículas de água de resfriamento do rio/lago -> condensador -> retorno
    const coolingWaterParticles = [];
    for (let i = 0; i < 48; i++) {
        coolingWaterParticles.push({
            s: Math.random()
        });
    }

    // Partículas de retorno de condensado (bomba Rankine -> caldeira)
    const condensateReturnParticles = [];
    for (let i = 0; i < 24; i++) {
        condensateReturnParticles.push({
            s: Math.random()
        });
    }

    // Pulsos elétricos nos cabos de alta tensão
    const powerLinePulses = [];
    for (let i = 0; i < 16; i++) {
        powerLinePulses.push({
            s: Math.random()
        });
    }

    // ========================================================
    // PARTÍCULAS DA USINA NUCLEAR PWR
    // ========================================================
    // 1. Circuito Primário (Reator -> Gerador de Vapor -> Reator)
    const primaryLoopParticles = [];
    for (let i = 0; i < 28; i++) {
        primaryLoopParticles.push({ s: Math.random() });
    }

    // 2. Bolhas de ebulição no Gerador de Vapor
    const steamGenBubbles = [];
    for (let i = 0; i < 24; i++) {
        steamGenBubbles.push({
            x: 236 + Math.random() * 44,
            y: 160 + Math.random() * 110,
            r: 1.5 + Math.random() * 2.5,
            vy: 0.22 + Math.random() * 0.35,
            wobble: Math.random() * Math.PI * 2
        });
    }

    // 3. Vapor no duto secundário (Gerador de Vapor -> Turbina)
    const secondarySteamParticles = [];
    for (let i = 0; i < 26; i++) {
        secondarySteamParticles.push({ s: Math.random() });
    }

    // 4. Retorno de condensado (Condensador -> Bomba -> Gerador de Vapor)
    const secondaryCondensateParticles = [];
    for (let i = 0; i < 20; i++) {
        secondaryCondensateParticles.push({ s: Math.random() });
    }

    // 5. Circuito Terciário / Resfriamento: Condensador -> Torre (água quente)
    const coolingHotParticles = [];
    for (let i = 0; i < 28; i++) {
        coolingHotParticles.push({ s: Math.random() });
    }

    // 6. Gotículas do Spray na Torre de Resfriamento
    const coolingSprayDroplets = [];
    for (let i = 0; i < 40; i++) {
        coolingSprayDroplets.push({
            x: 622 + Math.random() * 150,
            y: 242 + Math.random() * 34,
            vy: 0.4 + Math.random() * 0.5,
            r: 1.2 + Math.random() * 1.5
        });
    }

    // 7. Retorno de água fria: Bacia da Torre -> Condensador
    const coolingColdParticles = [];
    for (let i = 0; i < 28; i++) {
        coolingColdParticles.push({ s: Math.random() });
    }

    // 8. Pluma de vapor d'água saindo do topo da torre de resfriamento
    const coolingTowerVaporParticles = [];
    for (let i = 0; i < 50; i++) {
        coolingTowerVaporParticles.push({
            x: 665 + Math.random() * 70,
            y: 72 - Math.random() * 65,
            vx: 0.15 + (Math.random() - 0.4) * 0.25,
            vy: -(0.25 + Math.random() * 0.35),
            r: 5 + Math.random() * 8,
            alpha: 0.2 + Math.random() * 0.45
        });
    }

    // 9. Pulsos na linha de transmissão elétrica nuclear
    const nuclearPowerPulses = [];
    for (let i = 0; i < 14; i++) {
        nuclearPowerPulses.push({ s: Math.random() });
    }

    // Parâmetros Hidrelétrica (Padrão Chiong Lab: h = 100 m, Q = 20 m³/s, eta = 90%, g = 10 N/kg)
    let vazaoQ = parseFloat(sliderQ ? sliderQ.value : 20); // 10 a 40 m³/s
    let alturaH = parseFloat(sliderH ? sliderH.value : 100); // 50 a 150 m
    const etaHidro = 0.90;
    const g = 10; // N/kg
    const rho = 1000; // kg/m³

    // Histórico dos últimos 12 s para o gráfico P(t) da Hidrelétrica
    const historyHidroP = [];
    const initP = (rho * vazaoQ * g * alturaH * etaHidro) / 1e6;
    for (let i = 0; i < maxHistory; i++) historyHidroP.push(initP);
    updateHidroPowerUI();
    updateGeotermoUI();
    updateEolicaUI();

    // Partículas da Hidrelétrica (Corte Lateral)
    const sideParticles = [];
    for (let i = 0; i < 85; i++) {
        sideParticles.push({
            s: Math.random(), // posição normalizada ao longo do trajeto [0..1]
            lane: (Math.random() - 0.5) * 0.78 // posição transversal no tubo [-0.4..0.4]
        });
    }

    // Partículas da Vista Superior da Turbina (Voluta Espiral)
    const topTurbineParticles = [];
    for (let i = 0; i < 110; i++) {
        topTurbineParticles.push({
            s: Math.random(), // progresso de 0 (entrada do conduto) a 1 (centro do rotor)
            offset: (Math.random() - 0.5) * 0.75
        });
    }

    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Alternância de abas
    deviceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            deviceBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = '#f8fafc';
                b.style.color = '#334155';
                b.style.borderColor = '#cbd5e1';
            });
            btn.classList.add('active');
            btn.style.background = '#1e3a8a';
            btn.style.color = '#ffffff';
            btn.style.borderColor = '#1e3a8a';

            modo = btn.getAttribute('data-device');
            if (ctrlHidro) ctrlHidro.style.display = (modo === 'hidreletrica') ? 'flex' : 'none';
            if (ctrlTermo) ctrlTermo.style.display = (modo === 'termoeletrica') ? 'flex' : 'none';
            if (ctrlNuclear) ctrlNuclear.style.display = (modo === 'nuclear') ? 'flex' : 'none';
            if (ctrlGeotermo) ctrlGeotermo.style.display = (modo === 'geotermica') ? 'flex' : 'none';
            if (ctrlEolica) ctrlEolica.style.display = (modo === 'eolica') ? 'flex' : 'none';
            if (ctrlHelio) ctrlHelio.style.display = (modo === 'heliotermica') ? 'flex' : 'none';

            if (canvas) {
                canvas.style.height = '380px';
                resizeCanvas();
            }
        });
    });
    // Estilizar botão ativo inicial
    const activeBtn = document.querySelector('.device-select-btn.active');
    if (activeBtn) {
        activeBtn.style.background = '#1e3a8a';
        activeBtn.style.color = '#ffffff';
        activeBtn.style.borderColor = '#1e3a8a';
    }

    if (sliderQ) {
        sliderQ.addEventListener('input', (e) => {
            vazaoQ = parseFloat(e.target.value);
            if (valQDisplay) valQDisplay.textContent = vazaoQ.toFixed(1);
            updateHidroPowerUI();
        });
    }

    if (sliderH) {
        sliderH.addEventListener('input', (e) => {
            alturaH = parseFloat(e.target.value);
            if (valHDisplay) valHDisplay.textContent = alturaH.toFixed(0);
            if (lblH) lblH.textContent = alturaH.toFixed(0);
            updateHidroPowerUI();
        });
    }

    // Controles da Usina Termoelétrica
    fuelBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            fuelBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = '#f8fafc';
                b.style.color = '#475569';
                b.style.borderColor = '#cbd5e1';
            });
            btn.classList.add('active');
            btn.style.background = '#eff6ff';
            btn.style.color = '#1d4ed8';
            btn.style.borderColor = '#93c5fd';
            combustivelTermo = btn.getAttribute('data-fuel');
            const info = cfgCombustiveis[combustivelTermo];
            if (lblEtaTermo) lblEtaTermo.textContent = (info.eta * 100).toFixed(0);
            if (lblPelecTermo) lblPelecTermo.textContent = (potTermicaMW * info.eta).toFixed(1);
        });
    });

    if (sliderPterm) {
        sliderPterm.addEventListener('input', (e) => {
            potTermicaMW = parseFloat(e.target.value);
            if (valPtermDisplay) valPtermDisplay.textContent = potTermicaMW.toFixed(0);
            if (lblPterm) lblPterm.textContent = potTermicaMW.toFixed(0);
            const info = cfgCombustiveis[combustivelTermo];
            if (lblPelecTermo) lblPelecTermo.textContent = (potTermicaMW * info.eta).toFixed(1);
        });
    }

    // Controles da Usina Nuclear
    nucModeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            nucModeBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = '#f8fafc';
                b.style.color = '#475569';
                b.style.borderColor = '#cbd5e1';
            });
            btn.classList.add('active');
            const nucType = btn.getAttribute('data-nuc');
            if (nucType === 'scram') {
                btn.style.background = '#fee2e2';
                btn.style.color = '#991b1b';
                btn.style.borderColor = '#fca5a5';
                potNuclearMW = 0;
                hastesInsercao = 1.0;
            } else if (nucType === 'nominal') {
                btn.style.background = '#eff6ff';
                btn.style.color = '#1d4ed8';
                btn.style.borderColor = '#93c5fd';
                potNuclearMW = 1000;
                hastesInsercao = 0.28;
            } else if (nucType === 'max') {
                btn.style.background = '#eff6ff';
                btn.style.color = '#1d4ed8';
                btn.style.borderColor = '#93c5fd';
                potNuclearMW = 1400;
                hastesInsercao = 0.0;
            }
            if (sliderPnuclear) sliderPnuclear.value = potNuclearMW;
            if (valPnuclearDisplay) valPnuclearDisplay.textContent = potNuclearMW.toFixed(0);
            if (lblPnuclear) lblPnuclear.textContent = potNuclearMW.toFixed(0);
            if (lblPelecNuclear) lblPelecNuclear.textContent = (potNuclearMW * etaNuclear).toFixed(1);
        });
    });

    // Controles Usina Nuclear PWR - Slider Input
    if (sliderPnuclear) {
        sliderPnuclear.addEventListener('input', (e) => {
            potNuclearMW = parseFloat(e.target.value);
            hastesInsercao = 1.0 - (potNuclearMW / 1400);
            if (valPnuclearDisplay) valPnuclearDisplay.textContent = potNuclearMW.toFixed(0);
            if (lblPnuclear) lblPnuclear.textContent = potNuclearMW.toFixed(0);
            if (lblPelecNuclear) lblPelecNuclear.textContent = (potNuclearMW * etaNuclear).toFixed(1);
        });
    }

    // Controles da Usina Geotérmica
    geoModeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            geoModeBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = '#f8fafc';
                b.style.color = '#475569';
                b.style.borderColor = '#cbd5e1';
            });
            btn.classList.add('active');
            btn.style.background = '#eff6ff';
            btn.style.color = '#1d4ed8';
            btn.style.borderColor = '#93c5fd';
            tipoGeotermo = btn.getAttribute('data-geo');
            if (tipoGeotermo === 'dry') {
                etaGeotermica = 0.20;
                tempReservatorio = 280;
            } else if (tipoGeotermo === 'binary') {
                etaGeotermica = 0.10;
                tempReservatorio = 160;
            } else {
                etaGeotermica = 0.15;
                tempReservatorio = 240;
            }
            updateGeotermoUI();
        });
    });

    if (sliderPgeo) {
        sliderPgeo.addEventListener('input', (e) => {
            potGeotermicaMW = parseFloat(e.target.value);
            if (valPgeoDisplay) valPgeoDisplay.textContent = potGeotermicaMW.toFixed(0);
            updateGeotermoUI();
        });
    }

    // Controles da Usina Eólica
    eolicaModeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            eolicaModeBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = '#f8fafc';
                b.style.color = '#475569';
                b.style.borderColor = '#cbd5e1';
            });
            btn.classList.add('active');
            btn.style.background = '#eff6ff';
            btn.style.color = '#1d4ed8';
            btn.style.borderColor = '#93c5fd';
            const v = parseFloat(btn.getAttribute('data-vel'));
            ventoVel = v;
            if (sliderVentoVel) sliderVentoVel.value = v;
            if (valVentoVelDisplay) valVentoVelDisplay.textContent = v.toFixed(1);
            updateEolicaUI();
        });
    });

    if (sliderVentoVel) {
        sliderVentoVel.addEventListener('input', (e) => {
            ventoVel = parseFloat(e.target.value);
            if (valVentoVelDisplay) valVentoVelDisplay.textContent = ventoVel.toFixed(1);
            updateEolicaUI();
        });
    }

    // Controles da Usina Heliotérmica (CSP)
    helioModeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            helioModeBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = '#f8fafc';
                b.style.color = '#475569';
                b.style.borderColor = '#cbd5e1';
            });
            btn.classList.add('active');
            btn.style.background = '#eff6ff';
            btn.style.color = '#1d4ed8';
            btn.style.borderColor = '#93c5fd';
            const dniVal = parseFloat(btn.getAttribute('data-dni'));
            helioDni = dniVal;
            if (sliderHelioDni) sliderHelioDni.value = dniVal;
            if (valHelioDniDisplay) valHelioDniDisplay.textContent = dniVal.toFixed(0);
            updateHelioUI();
        });
    });

    if (sliderHelioDni) {
        sliderHelioDni.addEventListener('input', (e) => {
            helioDni = parseFloat(e.target.value);
            if (valHelioDniDisplay) valHelioDniDisplay.textContent = helioDni.toFixed(0);
            updateHelioUI();
        });
    }


    // Helper: Linha de chamada técnica (Leader line)
    function drawLeaderLabel(x1, y1, x2, y2, text, align = 'center', subtext = null) {
        ctx.save();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.font = "13px Georgia, 'Times New Roman', serif";
        ctx.textAlign = align;
        ctx.textBaseline = 'bottom';
        ctx.fillText(text, x2, y2 - 3);

        if (subtext) {
            ctx.font = "italic 12.5px Georgia, 'Times New Roman', serif";
            ctx.fillText(subtext, x2, y2 + 13);
        }
        ctx.restore();
    }

    // Helper: Hachuras técnicas de solo/terreno
    function drawSoilHatch(points) {
        ctx.save();
        ctx.strokeStyle = '#78716c';
        ctx.lineWidth = 1;
        for (let i = 0; i < points.length - 1; i++) {
            const p1 = points[i];
            const p2 = points[i + 1];
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const len = Math.hypot(dx, dy);
            const steps = Math.floor(len / 10);
            for (let s = 0; s < steps; s++) {
                const t = s / steps;
                const hx = p1.x + dx * t;
                const hy = p1.y + dy * t;
                ctx.beginPath();
                ctx.moveTo(hx, hy);
                ctx.lineTo(hx - 5, hy + 7);
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    // ========================================================================
    // MODO 1: USINA HIDRELÉTRICA COMPLETA (ESTILO CHIONG LAB)
    // ========================================================================
    function renderHidreletrica(W, H) {
        // Escala horizontal responsiva baseada em referência de 880px
        const S = W / 880;
        ctx.save();
        ctx.scale(S, 1);
        const VW = 880;

        // Cálculos físicos em tempo real
        const potTotalMW = (rho * vazaoQ * g * alturaH) / 1e6; // Ex: 1000 * 20 * 10 * 100 / 1e6 = 20.0 MW
        const potEletricaMW = potTotalMW * etaHidro;           // Ex: 18.0 MW
        const potPerdaMW = potTotalMW - potEletricaMW;         // Ex: 2.0 MW
        const velAgua = Math.sqrt(2 * g * alturaH);            // Ex: sqrt(2000) = 44.7 m/s

        // Atualizar histórico para o gráfico dos últimos 12 s
        historyHidroP.push(potEletricaMW);
        if (historyHidroP.length > maxHistory) historyHidroP.shift();

        // Nível da água no reservatório varia suavemente com h (50 m a 150 m)
        const waterY = 82 - (alturaH - 100) * 0.42; // h=100 -> y=82
        const tailraceY = 278;

        // --------------------------------------------------------------------
        // 0. TÍTULO DO SIMULADOR
        // --------------------------------------------------------------------
        ctx.fillStyle = '#0f172a';
        ctx.font = "bold 22px system-ui, -apple-system, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Usina Hidrelétrica', 440, 26);

        // --------------------------------------------------------------------
        // 1. RESERVATÓRIO E BARRAGEM (TOPO: y = 10 a 325)
        // --------------------------------------------------------------------
        // Água do reservatório à esquerda da barragem (x = 0 a 232)
        ctx.fillStyle = '#c7dafc';
        ctx.beginPath();
        ctx.moveTo(0, waterY);
        for (let x = 0; x <= 232; x += 12) {
            ctx.lineTo(x, waterY + Math.sin(x * 0.07 + tempo * 2.5) * 1.8);
        }
        ctx.lineTo(232, 305);
        ctx.lineTo(0, 305);
        ctx.closePath();
        ctx.fill();

        // Linha de superfície da água
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= 232; x += 8) {
            const wy = waterY + Math.sin(x * 0.07 + tempo * 2.5) * 1.8;
            if (x === 0) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
        }
        ctx.stroke();

        // Rótulo "reservatório" posicionado sempre na água azul, longe do talude
        ctx.fillStyle = '#3b6fd8';
        ctx.font = "15px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'left';
        ctx.fillText('reservatório', 62, waterY + 32);

        // Colina da cidade ao fundo à direita (x = 620 a 865)
        ctx.fillStyle = '#f3f1e6';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(620, 260);
        ctx.quadraticCurveTo(695, 198, 860, 198);
        ctx.lineTo(860, 278);
        ctx.lineTo(620, 278);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Corpo de concreto da Barragem (Dam)
        ctx.fillStyle = '#d6d3cd';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(232, 42);
        ctx.lineTo(274, 42);
        ctx.lineTo(274, 65);
        ctx.lineTo(392, 305);
        ctx.lineTo(232, 305);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Galeria de inspeção interna da barragem
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(255, 272, 7, Math.PI, 0);
        ctx.lineTo(262, 282);
        ctx.lineTo(248, 282);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#334155';
        ctx.font = "13px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.fillText('barragem', 310, 262);

        // --------------------------------------------------------------------
        // 2. CONDUTO FORÇADO (PENSTOCK), COMPORTA E GRADE
        // --------------------------------------------------------------------
        // Trajeto poligonal central do conduto forçado:
        // P0(232, 182) -> P1(325, 182) -> P2(382, 268) -> P3(468, 268)
        const pipeHalfW = 11;
        ctx.fillStyle = '#dbeafe';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(232, 182 - pipeHalfW);
        ctx.lineTo(330, 182 - pipeHalfW);
        ctx.lineTo(388, 268 - pipeHalfW);
        ctx.lineTo(485, 268 - pipeHalfW);
        ctx.lineTo(485, 268 + pipeHalfW);
        ctx.lineTo(380, 268 + pipeHalfW);
        ctx.lineTo(322, 182 + pipeHalfW);
        ctx.lineTo(232, 182 + pipeHalfW);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Tubo de sucção e Canal de Fuga (Tailrace) saindo abaixo da turbina até a direita
        ctx.fillStyle = '#dbeafe';
        ctx.beginPath();
        ctx.moveTo(492, 276);
        ctx.lineTo(532, 276);
        ctx.lineTo(552, 290);
        ctx.lineTo(860, 280);
        ctx.lineTo(860, 308);
        ctx.lineTo(492, 308);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(552, 290);
        for (let x = 555; x <= 860; x += 10) {
            ctx.lineTo(x, 284 + Math.sin(x * 0.09 + tempo * 3) * 1.5);
        }
        ctx.stroke();

        ctx.fillStyle = '#3b6fd8';
        ctx.font = "13px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.fillText('canal de fuga', 765, 275);

        // Poço vertical da comporta (Intake Gate)
        const gateOpenFrac = (vazaoQ - 10) / 30; // 0 a 1
        const gateBottomY = 182 + pipeHalfW - (8 + gateOpenFrac * 13); // Sobe quando Q aumenta!

        ctx.fillStyle = '#e5e7eb';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.2;
        ctx.fillRect(246, 42, 12, 140);
        ctx.strokeRect(246, 42, 12, 140);

        // Folha metálica escura da comporta
        ctx.fillStyle = '#475569';
        ctx.fillRect(247, gateBottomY - 42, 10, 42);
        ctx.strokeRect(247, gateBottomY - 42, 10, 42);

        // Casa do guincho no topo da barragem
        ctx.fillStyle = '#d1d5db';
        ctx.fillRect(240, 26, 24, 16);
        ctx.strokeRect(240, 26, 24, 16);
        ctx.beginPath();
        ctx.arc(252, 34, 4, 0, Math.PI * 2);
        ctx.stroke();

        drawLeaderLabel(252, 26, 252, 18, 'comporta', 'center');

        // Grade de proteção inclinada (Trash Rack) na entrada do conduto
        ctx.save();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(218, 162);
        ctx.lineTo(228, 202);
        ctx.stroke();
        ctx.restore();
        drawLeaderLabel(220, 164, 198, 148, 'grade', 'right');

        // Linhas tracejadas azuis de sucção na entrada da grade
        ctx.save();
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        for (let r = -2; r <= 2; r++) {
            ctx.beginPath();
            ctx.moveTo(168, 182 + r * 9);
            ctx.lineTo(228, 182 + r * 3.5);
            ctx.stroke();
        }
        ctx.restore();

        // Rótulo do Conduto Forçado e Vazão Q (sem a barra vertical)
        ctx.save();
        ctx.fillStyle = '#1e293b';
        ctx.font = "13.5px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.fillText('conduto forçado', 356, 134);
        ctx.font = "italic 13px Georgia, 'Times New Roman', serif";
        ctx.fillText(`Q = ${vazaoQ.toFixed(1)} m³/s`, 356, 152);
        ctx.restore();

        // --------------------------------------------------------------------
        // 3. PARTÍCULAS DE ÁGUA NO CONDUTO FORÇADO E CANAL DE FUGA
        // --------------------------------------------------------------------
        const speedSide = 0.0035 * (vazaoQ / 20) * Math.sqrt(alturaH / 100);
        ctx.fillStyle = '#2563eb';
        sideParticles.forEach(p => {
            p.s = (p.s + speedSide) % 1;
            let px = 0, py = 0;
            const s = p.s;
            if (s < 0.22) {
                // Trecho horizontal 1 (225 -> 326)
                const t = s / 0.22;
                px = 225 + t * 101;
                py = 182 + p.lane * 16;
            } else if (s < 0.45) {
                // Descida inclinada no conduto (326,182 -> 384,268)
                const t = (s - 0.22) / 0.23;
                px = 326 + t * 58 + p.lane * 10;
                py = 182 + t * 86;
            } else if (s < 0.62) {
                // Entrada horizontal na turbina (384 -> 512)
                const t = (s - 0.45) / 0.17;
                px = 384 + t * 128;
                py = 268 + p.lane * 14;
            } else if (s < 0.70) {
                // Descida pelo rotor da turbina (512,268 -> 522,296)
                const t = (s - 0.62) / 0.08;
                px = 505 + t * 22 + p.lane * 18;
                py = 268 + t * 28;
            } else {
                // Canal de fuga para a direita (527 -> 858)
                const t = (s - 0.70) / 0.30;
                px = 527 + t * 330;
                py = 296 + p.lane * 16;
            }
            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fill();
        });

        // --------------------------------------------------------------------
        // 4. TERRENO / SOLO COM HACHURAS TÉCNICAS NA BASE
        // --------------------------------------------------------------------
        // Talude esquerdo do reservatório + fundação inferior
        ctx.fillStyle = '#d8cab8';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 145);
        ctx.quadraticCurveTo(125, 200, 232, 305);
        ctx.lineTo(492, 305);
        ctx.lineTo(492, 308);
        ctx.lineTo(860, 308);
        ctx.lineTo(860, 326);
        ctx.lineTo(0, 326);
        ctx.closePath();
        ctx.fill();

        // Contorno superior do solo com hachuras
        ctx.beginPath();
        ctx.moveTo(0, 145);
        ctx.quadraticCurveTo(125, 200, 232, 305);
        ctx.stroke();

        drawSoilHatch([
            { x: 0, y: 145 },
            { x: 80, y: 182 },
            { x: 160, y: 235 },
            { x: 232, y: 305 },
            { x: 490, y: 305 },
            { x: 860, y: 308 }
        ]);

        // --------------------------------------------------------------------
        // 5. CASA DE FORÇA (GERADOR, TURBINA E TRANSFORMADOR ELEVADOR)
        // --------------------------------------------------------------------
        // Fundação de concreto da casa de força ao redor da turbina
        ctx.fillStyle = '#c4c1ba';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(392, 252, 248, 53);
        ctx.strokeRect(392, 252, 248, 53);

        // Salão superior da Casa de Força
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(392, 186, 248, 68);
        ctx.strokeRect(392, 186, 248, 68);

        // Laje do teto da Casa de Força
        ctx.fillStyle = '#9ca3af';
        ctx.fillRect(386, 180, 260, 6);
        ctx.strokeRect(386, 180, 260, 6);

        // Janelas industriais à esquerda na Casa de Força
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1;
        [198, 222].forEach(wy => {
            ctx.fillRect(404, wy, 18, 16);
            ctx.strokeRect(404, wy, 18, 16);
            ctx.beginPath();
            ctx.moveTo(413, wy);
            ctx.lineTo(413, wy + 16);
            ctx.moveTo(404, wy + 8);
            ctx.lineTo(422, wy + 8);
            ctx.stroke();
        });

        // Gerador em corte (Estator de cobre + Rotor central girando)
        const genX = 512;
        const genY = 212;
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(genX - 56, genY, 112, 36);
        ctx.strokeRect(genX - 56, genY, 112, 36);

        // Bobinas de cobre do estator
        ctx.fillStyle = '#c26d2d';
        ctx.fillRect(genX - 48, genY + 5, 22, 26);
        ctx.strokeRect(genX - 48, genY + 5, 22, 26);
        ctx.fillRect(genX + 26, genY + 5, 22, 26);
        ctx.strokeRect(genX + 26, genY + 5, 22, 26);

        // Rotor central girando (listras verticais animadas)
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(genX - 24, genY + 5, 48, 26);
        ctx.strokeRect(genX - 24, genY + 5, 48, 26);
        ctx.save();
        ctx.beginPath();
        ctx.rect(genX - 24, genY + 5, 48, 26);
        ctx.clip();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        const rotorShift = (tempo * 45) % 12;
        for (let rx = genX - 30 + rotorShift; rx <= genX + 30; rx += 12) {
            ctx.beginPath();
            ctx.moveTo(rx, genY + 5);
            ctx.lineTo(rx, genY + 31);
            ctx.stroke();
        }
        ctx.restore();

        // Eixo vertical conectando Gerador à Turbina
        ctx.fillStyle = '#64748b';
        ctx.fillRect(genX - 5, genY + 36, 10, 16);
        ctx.strokeRect(genX - 5, genY + 36, 10, 16);

        // Caracol (Voluta) em corte lateral (dois círculos laterais à turbina)
        ctx.fillStyle = '#dbeafe';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(genX - 52, 268, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(genX + 52, 268, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rotor da Turbina Francis (Trapézio central com pás animadas)
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(genX - 28, 258);
        ctx.lineTo(genX + 28, 258);
        ctx.lineTo(genX + 18, 278);
        ctx.lineTo(genX - 18, 278);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Pás do rotor da turbina passando
        ctx.save();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.6;
        const bladeShift = (tempo * 40) % 10;
        for (let bx = genX - 20 + bladeShift; bx <= genX + 18; bx += 10) {
            ctx.beginPath();
            ctx.moveTo(bx, 258);
            ctx.lineTo(bx - 4, 278);
            ctx.stroke();
        }
        ctx.restore();

        // Chamadas "gerador" e "turbina" posicionadas de forma limpa sem sobrepor a torre
        ctx.save();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 0.9;
        // Linha do gerador
        ctx.beginPath();
        ctx.moveTo(genX + 56, genY + 24);
        ctx.lineTo(646, genY + 24);
        ctx.stroke();
        // Linha da turbina
        ctx.beginPath();
        ctx.moveTo(genX + 66, 265);
        ctx.lineTo(646, 265);
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.font = "13px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('gerador', 650, genY + 24);
        ctx.fillText('turbina', 650, 265);
        ctx.restore();

        // Transformador Elevador (Step-up transformer) no teto
        const trX = 574;
        const trY = 148;
        // Barramento de cobre saindo do gerador até o transformador
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(genX + 56, genY + 12);
        ctx.lineTo(605, genY + 12);
        ctx.lineTo(605, trY + 32);
        ctx.stroke();

        ctx.fillStyle = '#9ca3af';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(trX, trY, 44, 32);
        ctx.strokeRect(trX, trY, 44, 32);

        // Buchas isoladoras de cerâmica no topo do transformador
        [trX + 10, trX + 22, trX + 34].forEach(bx => {
            ctx.fillStyle = '#92400e';
            ctx.fillRect(bx - 2.5, trY - 10, 5, 10);
            ctx.strokeRect(bx - 2.5, trY - 10, 5, 10);
        });

        drawLeaderLabel(trX + 22, trY - 10, trX + 10, trY - 26, 'transformador elevador', 'center');

        // --------------------------------------------------------------------
        // 6. TORRE DE TRANSMISSÃO, CIDADE E COTA DE ALTURA h = 100 m
        // --------------------------------------------------------------------
        // Torre metálica treliçada apoiada no topo da colina (acima do rótulo "gerador")
        const twX = 706;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(twX - 4, 152);
        ctx.lineTo(twX - 11, 212);
        ctx.moveTo(twX + 4, 152);
        ctx.lineTo(twX + 11, 212);
        ctx.moveTo(twX - 12, 160);
        ctx.lineTo(twX + 12, 160);
        ctx.moveTo(twX - 14, 174);
        ctx.lineTo(twX + 14, 174);
        // Diagonais da torre
        ctx.moveTo(twX - 5, 160);
        ctx.lineTo(twX + 8, 184);
        ctx.moveTo(twX + 5, 160);
        ctx.lineTo(twX - 8, 184);
        ctx.moveTo(twX - 8, 184);
        ctx.lineTo(twX + 10, 210);
        ctx.moveTo(twX + 8, 184);
        ctx.lineTo(twX - 10, 210);
        ctx.stroke();

        // Cabos elétricos em catenária (Transformador -> Torre -> Cidade)
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.2;
        [0, 1, 2].forEach(c => {
            const bx = trX + 10 + c * 12;
            const by = trY - 10;
            const tx = twX - 10 + c * 10;
            const ty = 160 + (c === 1 ? 0 : 10);
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.quadraticCurveTo((bx + tx) / 2, by + 18, tx, ty);
            ctx.quadraticCurveTo((tx + 742) / 2, ty + 14, 742, 176 + c * 6);
            ctx.stroke();
        });

        // Cidade (Prédio amarelo + 2 casas com telhado vermelho + árvores)
        // Prédio de 4 andares
        ctx.fillStyle = '#dfd39b';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(738, 152, 34, 62);
        ctx.strokeRect(738, 152, 34, 62);
        ctx.fillStyle = '#78716c';
        ctx.fillRect(735, 148, 40, 4);
        ctx.strokeRect(735, 148, 40, 4);

        // Janelas do prédio (brilham mais forte conforme potEletricaMW cresce!)
        const glowAlpha = Math.min(1, 0.35 + (potEletricaMW / 45) * 0.65);
        ctx.fillStyle = `rgba(250, 204, 21, ${glowAlpha})`;
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 2; col++) {
                ctx.fillRect(744 + col * 13, 157 + row * 13, 8, 8);
                ctx.strokeRect(744 + col * 13, 157 + row * 13, 8, 8);
            }
        }

        // Casa 1 e Casa 2
        [
            { x: 780, y: 184, w: 28, h: 24 },
            { x: 814, y: 180, w: 28, h: 24 }
        ].forEach(h => {
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(h.x, h.y, h.w, h.h);
            ctx.strokeRect(h.x, h.y, h.w, h.h);
            // Telhado vermelho
            ctx.fillStyle = '#c84b31';
            ctx.beginPath();
            ctx.moveTo(h.x - 4, h.y);
            ctx.lineTo(h.x + h.w / 2, h.y - 12);
            ctx.lineTo(h.x + h.w + 4, h.y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Janelas iluminadas
            ctx.fillStyle = `rgba(250, 204, 21, ${glowAlpha})`;
            ctx.fillRect(h.x + 5, h.y + 6, 7, 7);
            ctx.strokeRect(h.x + 5, h.y + 6, 7, 7);
            ctx.fillRect(h.x + 16, h.y + 6, 7, 7);
            ctx.strokeRect(h.x + 16, h.y + 6, 7, 7);
        });

        // Árvores
        [846, 862].forEach((ax, idx) => {
            const ay = idx === 0 ? 186 : 182;
            ctx.strokeStyle = '#57534e';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(ax, ay + 18);
            ctx.stroke();
            ctx.fillStyle = '#9dc183';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(ax, ay - 2, 7.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        });

        ctx.fillStyle = '#1e293b';
        ctx.font = "14px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'center';
        ctx.fillText('cidade', 775, 134);

        // Linha de Cota de Altura h = 100 m
        ctx.save();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(232, waterY);
        ctx.lineTo(862, waterY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Seta vertical dupla de h
        const dimX = 858;
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(dimX, waterY + 2);
        ctx.lineTo(dimX, tailraceY - 2);
        ctx.stroke();

        // Pontas de seta superior e inferior
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(dimX, waterY);
        ctx.lineTo(dimX - 3.5, waterY + 8);
        ctx.lineTo(dimX + 3.5, waterY + 8);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(dimX, tailraceY);
        ctx.lineTo(dimX - 3.5, tailraceY - 8);
        ctx.lineTo(dimX + 3.5, tailraceY - 8);
        ctx.closePath();
        ctx.fill();

        // Texto h = 100 m posicionado sem colidir com a cidade
        ctx.font = "italic 15.5px Georgia, 'Times New Roman', serif";
        ctx.textAlign = 'right';
        ctx.fillText(`h = ${alturaH.toFixed(0)} m`, dimX - 7, Math.min(115, waterY + 32));
        ctx.restore();

        ctx.restore();
    }

    // ========================================================================
    // MODO 2: USINA TERMOELÉTRICA COMPLETA (CICLO DE RANKINE A VAPOR)
    // ========================================================================
    function renderTermoeletrica(W, H) {
        const S = W / 880;
        ctx.save();
        ctx.scale(S, 1);
        const VW = 880;

        const info = cfgCombustiveis[combustivelTermo];
        const eta = info.eta;
        const potElecMW = potTermicaMW * eta;
        const potPerdaTotalMW = potTermicaMW - potElecMW;
        const potChamineMW = potTermicaMW * 0.12; // ~12% calor perdido nos gases de combustão
        const potCondensadorMW = potPerdaTotalMW - potChamineMW; // ~50% calor rejeitado no condensador
        const velRot = 4.0 + (potTermicaMW / 100) * 3.5;

        // Atualizar histórico de potência elétrica gerada
        historyTermoP.push(potElecMW);
        if (historyTermoP.length > maxHistory) historyTermoP.shift();

        // --------------------------------------------------------------------
        // CENÁRIO COMPLETO ISOMÉTRICO (FIEL À IMAGEM DE REFERÊNCIA)
        // --------------------------------------------------------------------

        // Helper para rótulos idênticos ao diagrama (ponto, linha e texto em caixa alta)
        function drawDiagramLabel(px, py, lx, ly, text, align = 'center') {
            ctx.save();
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(lx, ly);
            ctx.stroke();

            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.font = "bold 13px system-ui, -apple-system, sans-serif";
            ctx.textAlign = align;
            ctx.textBaseline = (ly < py) ? 'bottom' : 'top';
            ctx.fillText(text, lx, ly + ((ly < py) ? -3 : 3));
            ctx.restore();
        }

        // 1. COLINAS VERDES AO FUNDO
        // Colina distante (direita)
        ctx.fillStyle = '#4d7c0f';
        ctx.beginPath();
        ctx.moveTo(560, 255);
        ctx.quadraticCurveTo(710, 160, 880, 125);
        ctx.lineTo(880, 310);
        ctx.lineTo(560, 310);
        ctx.closePath();
        ctx.fill();

        // Colina intermediária com grama mais viva
        ctx.fillStyle = '#65a30d';
        ctx.beginPath();
        ctx.moveTo(510, 255);
        ctx.quadraticCurveTo(680, 195, 880, 180);
        ctx.lineTo(880, 310);
        ctx.lineTo(510, 310);
        ctx.closePath();
        ctx.fill();

        // Gramado em declive no solo da usina
        ctx.fillStyle = '#84cc16';
        ctx.beginPath();
        ctx.moveTo(0, 255);
        ctx.lineTo(170, 255);
        ctx.quadraticCurveTo(340, 240, 560, 255);
        ctx.lineTo(690, 255);
        ctx.lineTo(690, 315);
        ctx.lineTo(0, 315);
        ctx.closePath();
        ctx.fill();

        // 2. CORTE DO SOLO SUBTERRÂNEO (Camada marrom)
        ctx.fillStyle = '#b45309';
        ctx.fillRect(0, 260, 690, 55);

        // Faixa superior de terra escura logo abaixo da grama
        ctx.fillStyle = '#78350f';
        ctx.fillRect(0, 260, 690, 6);

        // 3. RESERVATÓRIO / RIO ("ÁGUA FRIA") À DIREITA
        // Muro de contenção / talude de concreto
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(685, 250, 7, 65);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.strokeRect(685, 250, 7, 65);

        // Água do rio/lago com ondas animadas na superfície
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.moveTo(692, 252);
        for (let x = 692; x <= 880; x += 10) {
            ctx.lineTo(x, 252 + Math.sin(x * 0.08 + tempo * 3.5) * 2.2);
        }
        ctx.lineTo(880, 315);
        ctx.lineTo(692, 315);
        ctx.closePath();
        ctx.fill();

        // Ondinhas mais claras na superfície da água
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let x = 692; x <= 880; x += 8) {
            const wy = 252 + Math.sin(x * 0.08 + tempo * 3.5) * 2.2;
            if (x === 692) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
        }
        ctx.stroke();

        // 4. DUTO SUBTERRÂNEO DE COMBUSTÍVEL (CARVÃO, PETRÓLEO OU GÁS NATURAL)
        // Tubo amarelo
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillStyle = '#facc15';

        // Linha horizontal
        ctx.beginPath();
        ctx.moveTo(10, 287);
        ctx.lineTo(240, 287);
        ctx.lineTo(240, 275);
        ctx.lineTo(252, 275);
        ctx.lineTo(252, 299);
        ctx.lineTo(10, 299);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Partículas fluindo pelo duto de combustível
        fuelPipeParticles.forEach(p => {
            p.s = (p.s + 0.005 + (potTermicaMW / 250) * 0.006) % 1;
            const px = 12 + p.s * 230;
            ctx.fillStyle = '#ea580c';
            ctx.beginPath();
            ctx.arc(px, 293, 2.5, 0, Math.PI * 2);
            ctx.fill();
        });

        // Rótulo: CARVÃO, PETRÓLEO OU GÁS NATURAL
        drawDiagramLabel(130, 298, 25, 322, 'CARVÃO, PETRÓLEO OU GÁS NATURAL', 'left');

        // 5. DUTO HORIZONTAL DE FUMAÇA/EXAUSTÃO (Fornalha -> Chaminé)
        ctx.fillStyle = '#334155';
        ctx.fillRect(80, 263, 135, 20);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(80, 263, 135, 20);

        // Fumaça densa fluindo no duto subterrâneo para a esquerda
        flueGasParticles.forEach(p => {
            p.x += p.vx * (0.8 + (potTermicaMW / 100) * 0.5);
            if (p.x < 85) p.x = 210;
            ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // 6. CHAMINÉ CÔNICA COM CORTE EM PERSPECTIVA (CHAMINÉ)
        // Base de apoio de concreto
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(68, 260, 72, 8);
        ctx.strokeRect(68, 260, 72, 8);

        // Torre da chaminé (cerâmica / tijolo alaranjado claro)
        ctx.fillStyle = '#fdba74';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(86, 75);
        ctx.lineTo(122, 75);
        ctx.lineTo(134, 260);
        ctx.lineTo(74, 260);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Borda circular do topo
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.ellipse(104, 75, 18, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Furo interno da chaminé no topo
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.ellipse(104, 75, 12, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Abertura / Janela de corte no terço inferior da chaminé
        ctx.fillStyle = '#7c2d12'; // interior escuro do duto
        ctx.beginPath();
        ctx.moveTo(80, 160);
        ctx.lineTo(128, 160);
        ctx.lineTo(130, 260);
        ctx.lineTo(78, 260);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Borda branca do corte
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Fumaça subindo dentro do corte da chaminé
        chimneyInternalSmoke.forEach(p => {
            p.y += p.vy;
            if (p.y < 160) p.y = 260;
            ctx.fillStyle = `rgba(241, 245, 249, ${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // Pluma de fumaça cinza ondulando saindo do topo da chaminé
        chimneySmokeParticles.forEach(p => {
            p.y += p.vy;
            p.x += p.vx;
            p.r += 0.08;
            p.alpha -= 0.005;
            if (p.y < 10 || p.alpha <= 0) {
                p.x = 104 + (Math.random() - 0.5) * 16;
                p.y = 75;
                p.r = 4 + Math.random() * 5;
                p.alpha = 0.25 + Math.random() * 0.35;
            }
            ctx.fillStyle = `rgba(148, 163, 184, ${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // Rótulo: CHAMINÉ
        drawDiagramLabel(115, 115, 165, 80, 'CHAMINÉ', 'left');

        // 7. ESTRUTURA DO EDIFÍCIO EM CORTE AXONOMÉTRICO
        // Paredes internas de fundo
        ctx.fillStyle = '#cbd5e1';
        // Sala da Caldeira (esquerda)
        ctx.fillRect(195, 120, 145, 135);
        // Sala de Máquinas Turbina/Gerador (direita)
        ctx.fillRect(340, 175, 225, 80);
        // Porão / Subsolo do Condensador
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(320, 255, 205, 50);

        // Parede de corte de concreto (frente cortada com bordas grossas pretas)
        ctx.fillStyle = '#f1f5f9';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;

        // Fachada recortada do prédio
        ctx.beginPath();
        // Contorno externo
        ctx.moveTo(180, 105);
        ctx.lineTo(345, 95);
        ctx.lineTo(345, 160);
        ctx.lineTo(575, 160);
        ctx.lineTo(575, 260);
        ctx.lineTo(180, 260);
        ctx.closePath();
        ctx.stroke();

        // Moldura / Platibanda superior laranja do telhado (idêntica à imagem)
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.moveTo(175, 105);
        ctx.lineTo(345, 95);
        ctx.lineTo(345, 103);
        ctx.lineTo(175, 113);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(345, 160);
        ctx.lineTo(575, 160);
        ctx.lineTo(575, 168);
        ctx.lineTo(345, 168);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 8. FORNALHA E QUEIMADORES (Sob a Caldeira)
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(215, 255);
        ctx.lineTo(295, 255);
        ctx.lineTo(280, 278);
        ctx.lineTo(230, 278);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Labaredas de fogo nos queimadores
        for (let fl = 0; fl < 7; fl++) {
            const fx = 236 + fl * 6;
            const hFlame = 8 + Math.sin(tempo * 12 + fl * 2) * 5 + (potTermicaMW / 250) * 6;
            ctx.fillStyle = (combustivelTermo === 'gas') ? '#06b6d4' : ((fl % 2 === 0) ? '#f97316' : '#facc15');
            ctx.beginPath();
            ctx.moveTo(fx - 3, 276);
            ctx.lineTo(fx, 276 - hFlame);
            ctx.lineTo(fx + 3, 276);
            ctx.closePath();
            ctx.fill();
        }

        // Fumaça cinza subindo das chamas para a esquerda
        ctx.fillStyle = 'rgba(203, 213, 225, 0.7)';
        for (let s = 0; s < 4; s++) {
            const sx = 235 - s * 6 + Math.sin(tempo * 6 + s) * 2;
            const sy = 265 - s * 2;
            ctx.beginPath();
            ctx.arc(sx, sy, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        // 9. CALDEIRA (CALDEIRA)
        // Vaso de pressão com cantos arredondados
        ctx.fillStyle = '#fed7aa'; // Carcaça isolada creme/laranja claro
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        safeRoundRect(ctx, 208, 130, 94, 122, 6);
        ctx.fill();
        ctx.stroke();

        // Gradiente interno de calor: Vermelho no topo (vapor superaquecido) para azul na base (água)
        const gradBoiler = ctx.createLinearGradient(214, 136, 214, 246);
        gradBoiler.addColorStop(0, '#dc2626');   // vermelho fogo
        gradBoiler.addColorStop(0.35, '#ea580c'); // laranja
        gradBoiler.addColorStop(0.70, '#0284c7'); // transição azul
        gradBoiler.addColorStop(1, '#1d4ed8');   // azul água fria
        ctx.fillStyle = gradBoiler;
        ctx.beginPath();
        safeRoundRect(ctx, 214, 136, 82, 110, 4);
        ctx.fill();

        // Bolhas de ebulição da água subindo na caldeira
        boilerBubbles.forEach(b => {
            b.y -= b.vy * (potTermicaMW / 100);
            b.x += Math.sin(tempo * 6 + b.wobble) * 0.4;
            if (b.y < 140) {
                b.y = 240;
                b.x = 218 + Math.random() * 74;
            }
            ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // Rótulo: CALDEIRA
        drawDiagramLabel(285, 132, 285, 95, 'CALDEIRA', 'center');

        // 10. DUTO DE VAPOR SUPERAQUECIDO (Caldeira -> Turbina)
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillStyle = '#ea580c';

        // Tubulação vermelha saindo do topo-direito da caldeira e indo para a turbina
        ctx.beginPath();
        ctx.moveTo(296, 150);
        ctx.lineTo(312, 150);
        ctx.lineTo(312, 184);
        ctx.lineTo(375, 184);
        ctx.lineTo(375, 192);
        ctx.lineTo(304, 192);
        ctx.lineTo(304, 158);
        ctx.lineTo(296, 158);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Partículas de vapor de alta velocidade no duto
        steamFlowParticles.forEach(p => {
            p.s = (p.s + 0.0035 * (0.8 + (potTermicaMW / 250) * 0.4)) % 1;
            let sx, sy;
            if (p.s < 0.2) {
                const t = p.s / 0.2;
                sx = 296 + t * 16; sy = 154;
            } else if (p.s < 0.5) {
                const t = (p.s - 0.2) / 0.3;
                sx = 308; sy = 154 + t * 34;
            } else {
                const t = (p.s - 0.5) / 0.5;
                sx = 308 + t * 67; sy = 188;
            }
            ctx.fillStyle = '#fee2e2';
            ctx.beginPath();
            ctx.arc(sx, sy, 2, 0, Math.PI * 2);
            ctx.fill();
        });

        // 11. TURBINA A VAPOR (TURBINA)
        // Carcaça cônica externa (laranja)
        ctx.fillStyle = '#ea580c';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(375, 180);
        ctx.lineTo(440, 165);
        ctx.lineTo(440, 218);
        ctx.lineTo(375, 204);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Fundo interno da turbina
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath();
        ctx.moveTo(380, 183);
        ctx.lineTo(435, 170);
        ctx.lineTo(435, 213);
        ctx.lineTo(380, 201);
        ctx.closePath();
        ctx.fill();

        // Eixo central de aço
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(375, 190, 75, 5);

        // 4 Discos de expansão do rotor (diâmetros crescentes) com efeito giratório
        const diskRadii = [8, 12, 16, 21];
        const diskXs = [390, 403, 417, 432];
        for (let d = 0; d < 4; d++) {
            const rx = diskXs[d];
            const rh = diskRadii[d];

            // Disco cinza-metálico em perspectiva
            ctx.fillStyle = '#e2e8f0';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.ellipse(rx, 192.5, 3.5, rh, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Palhetas / reflexos girando no disco
            const spinA = tempo * velRot + d * 0.8;
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(rx, 192.5 - Math.sin(spinA) * rh * 0.8);
            ctx.lineTo(rx, 192.5 + Math.sin(spinA) * rh * 0.8);
            ctx.stroke();
        }

        // Duto de escape vertical descendo da turbina para o condensador
        ctx.fillStyle = '#ea580c';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(418, 218, 12, 40);
        ctx.strokeRect(418, 218, 12, 40);

        // Vapor expandido descendo para o condensador
        for (let d = 0; d < 3; d++) {
            const dy = 222 + ((tempo * 20 + d * 12) % 32);
            ctx.fillStyle = '#fca5a5';
            ctx.beginPath();
            ctx.arc(424, dy, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        // Rótulo: TURBINA
        drawDiagramLabel(415, 170, 440, 130, 'TURBINA', 'center');

        // 12. GERADOR ELÉTRICO (GERADOR)
        // Eixo de acoplamento da turbina ao gerador
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(440, 190, 20, 6);
        ctx.strokeRect(440, 190, 20, 6);

        // Carcaça do Gerador (bege/madeira clara)
        ctx.fillStyle = '#fed7aa';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.3;
        ctx.fillRect(460, 168, 70, 46);
        ctx.strokeRect(460, 168, 70, 46);

        // Interior escuro do estator
        ctx.fillStyle = '#7c2d12';
        ctx.fillRect(466, 174, 58, 34);

        // Rotor cilíndrico interno girando (preto/chumbo com faixa animada)
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(470, 178, 50, 26);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        // Brilho rotativo no rotor
        const rGlowY = 181 + ((tempo * 25) % 20);
        ctx.beginPath();
        ctx.moveTo(472, rGlowY);
        ctx.lineTo(518, rGlowY);
        ctx.stroke();

        // Terminal do gerador na parede direita
        ctx.fillStyle = '#16a34a'; // placa verde
        ctx.fillRect(530, 180, 6, 22);
        ctx.strokeRect(530, 180, 6, 22);

        // 3 Isoladores cerâmicos vermelhos
        for (let ins = 0; ins < 3; ins++) {
            const iy = 184 + ins * 6;
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(536, iy - 2, 8, 4);
            ctx.strokeRect(536, iy - 2, 8, 4);

            // Cabo saindo do isolador até a torre de transmissão
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(544, iy);
            ctx.quadraticCurveTo(570, iy + 5, 610, 165 + ins * 8);
            ctx.stroke();
        }

        // Rótulo: GERADOR
        drawDiagramLabel(495, 168, 520, 115, 'GERADOR', 'center');

        // 13. TORRE DE TRANSMISSÃO E LINHA DE ELETRICIDADE (ELETRICIDADE)
        // Torre 1 (Principal): Base de concreto
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(600, 252, 60, 6);
        ctx.strokeRect(600, 252, 60, 6);

        // Treliça metálica de aço da torre 1
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        // Pernas principais
        ctx.moveTo(608, 252); ctx.lineTo(628, 120);
        ctx.moveTo(652, 252); ctx.lineTo(632, 120);
        // Braços cruzados no topo
        ctx.moveTo(615, 140); ctx.lineTo(645, 140);
        ctx.moveTo(610, 165); ctx.lineTo(650, 165);
        ctx.stroke();

        // Travessas em X da treliça
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let ty = 165; ty < 240; ty += 22) {
            ctx.moveTo(612 + (ty - 165) * 0.1, ty);
            ctx.lineTo(648 - (ty - 165) * 0.1, ty + 22);
            ctx.moveTo(648 - (ty - 165) * 0.1, ty);
            ctx.lineTo(612 + (ty - 165) * 0.1, ty + 22);
        }
        ctx.stroke();

        // Torre 2 (Distante, no topo da colina verde à direita)
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(815, 145); ctx.lineTo(825, 78);
        ctx.moveTo(837, 145); ctx.lineTo(827, 78);
        ctx.moveTo(818, 92);  ctx.lineTo(834, 92);
        ctx.moveTo(814, 108); ctx.lineTo(838, 108);
        ctx.stroke();

        // 3 Cabos de alta tensão suspensos entre a Torre 1 e a Torre 2
        for (let c = 0; c < 3; c++) {
            const startY = 165 + c * 8;
            const endY = 92 + c * 8;
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(650, startY);
            ctx.quadraticCurveTo(735, startY + 28, 818, endY);
            ctx.stroke();

            // Cabo continuando além da torre 2
            ctx.beginPath();
            ctx.moveTo(834, endY);
            ctx.quadraticCurveTo(860, endY + 12, 880, endY + 8);
            ctx.stroke();
        }

        // Pulsos de eletricidade viajando pelos fios
        powerLinePulses.forEach(p => {
            p.s = (p.s + 0.012) % 1;
            const px = 650 + p.s * (818 - 650);
            const py = (1 - p.s) * (1 - p.s) * 165 + 2 * (1 - p.s) * p.s * 193 + p.s * p.s * 92;
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(px, py, 2.8, 0, Math.PI * 2);
            ctx.fill();
        });

        // Rótulo: ELETRICIDADE
        drawDiagramLabel(650, 165, 665, 95, 'ELETRICIDADE', 'left');

        // 14. CONDENSADOR, SERPENTINA E CIRCUITO DE RESFRIAMENTO COM O LAGO
        // A) Tanque do condensador (no porão)
        ctx.fillStyle = '#ea580c';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        safeRoundRect(ctx, 345, 258, 120, 48, 6);
        ctx.fill();
        ctx.stroke();

        // Interior do condensador com gradiente térmico (vermelho em cima onde o vapor chega, azul na base)
        const gradCond = ctx.createLinearGradient(350, 262, 350, 302);
        gradCond.addColorStop(0, '#dc2626');   // vapor quente da exaustão da turbina
        gradCond.addColorStop(0.45, '#0284c7'); // névoa e gotículas condensando
        gradCond.addColorStop(1, '#1d4ed8');   // poço de condensado líquido
        ctx.fillStyle = gradCond;
        ctx.beginPath();
        safeRoundRect(ctx, 350, 262, 110, 40, 4);
        ctx.fill();

        // B) TUBULAÇÕES SÓLIDAS EXTERNAS ENTRE O CONDENSADOR E O LAGO (x = 465 até 692)
        // 1. Duto Superior de Retorno: ÁGUA QUENTE / MORNA (vermelho) retornando ao lago
        // Contorno externo preto
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(464, 265, 228, 10);
        // Preenchimento vermelho (água aquecida após resfriar o condensador)
        const gradHotPipe = ctx.createLinearGradient(465, 270, 692, 270);
        gradHotPipe.addColorStop(0, '#f97316'); // início alaranjado
        gradHotPipe.addColorStop(1, '#ef4444'); // vermelho intenso quente
        ctx.fillStyle = gradHotPipe;
        ctx.fillRect(465, 267, 227, 6);

        // Flange / saída na parede do lago (x = 692)
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(688, 264, 5, 12);
        ctx.strokeRect(688, 264, 5, 12);

        // 2. Duto Inferior de Captação: ÁGUA FRIA (azul) captada do fundo do lago
        // Contorno externo preto
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(464, 289, 228, 10);
        // Preenchimento azul límpido
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(465, 291, 227, 6);

        // Flange / ralo de entrada na parede do lago (x = 692)
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(688, 288, 5, 12);
        ctx.strokeRect(688, 288, 5, 12);

        // C) PLUMA TÉRMICA NO LAGO (Água quente dispersando na superfície do lago)
        const lakePlume = ctx.createRadialGradient(692, 270, 2, 712, 270, 36);
        lakePlume.addColorStop(0, 'rgba(239, 68, 68, 0.85)');
        lakePlume.addColorStop(0.35, 'rgba(249, 115, 22, 0.45)');
        lakePlume.addColorStop(0.75, 'rgba(2, 132, 199, 0.15)');
        lakePlume.addColorStop(1, 'rgba(2, 132, 199, 0)');
        ctx.fillStyle = lakePlume;
        ctx.beginPath();
        ctx.arc(712, 270, 36, 0, Math.PI * 2);
        ctx.fill();

        // Ondulações térmicas tênues na água do lago próximo à descarga
        for (let rw = 0; rw < 3; rw++) {
            const rRad = 8 + ((tempo * 12 + rw * 10) % 28);
            const rAlpha = Math.max(0, 0.5 - (rRad / 28) * 0.5);
            ctx.strokeStyle = `rgba(252, 165, 165, ${rAlpha})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(694, 270, rRad, -Math.PI * 0.45, Math.PI * 0.45);
            ctx.stroke();
        }

        // D) SERPENTINA DE RESFRIAMENTO DENTRO DO CONDENSADOR (Troca de calor)
        ctx.beginPath();
        ctx.moveTo(465, 294);
        ctx.lineTo(370, 294);
        ctx.arc(370, 288, 6, Math.PI * 0.5, Math.PI * 1.5, false);
        ctx.lineTo(445, 282);
        ctx.arc(445, 276, 6, Math.PI * 0.5, -Math.PI * 0.5, true);
        ctx.lineTo(465, 270);
        // Borda preta da tubulação da serpentina
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 7.5;
        ctx.stroke();
        // Núcleo líquido da serpentina (gradiente do azul frio ao vermelho quente)
        const gradSerp = ctx.createLinearGradient(370, 294, 465, 270);
        gradSerp.addColorStop(0, '#38bdf8');   // entra frio na base
        gradSerp.addColorStop(0.4, '#0284c7');
        gradSerp.addColorStop(0.7, '#fb923c'); // esquenta no meio
        gradSerp.addColorStop(1, '#ef4444');   // sai quente no topo
        ctx.strokeStyle = gradSerp;
        ctx.lineWidth = 4.2;
        ctx.stroke();

        // E) PARTÍCULAS DE ÁGUA NO CIRCUITO DO LAGO (Seguem 100% a tubulação em velocidade suave)
        // Comprimento total da trajetória: L = 322 + 18.85 + 75 + 18.85 + 247 = 681.7 px
        coolingWaterParticles.forEach(p => {
            p.s = (p.s + 0.0016 * (0.8 + (potTermicaMW / 250) * 0.4)) % 1;
            const d = p.s * 681.7;
            let wx, wy, col;
            if (d < 322) {
                // Segmento 1: Duto inferior vindo do lago (692 -> 370 na horizontal y = 294)
                wx = 692 - d;
                wy = 294;
                col = (wx > 465) ? '#60a5fa' : '#38bdf8'; // azul água fria
            } else if (d < 340.85) {
                // Segmento 2: Curva inferior na serpentina em x=370, subindo de y=294 para y=282
                const prog = (d - 322) / 18.85;
                wx = 370 - Math.sin(prog * Math.PI) * 6;
                wy = 294 - prog * 12;
                col = '#38bdf8';
            } else if (d < 415.85) {
                // Segmento 3: Passagem central da serpentina (370 -> 445 na horizontal y = 282)
                const rem = d - 340.85;
                wx = 370 + rem;
                wy = 282;
                col = (rem < 40) ? '#38bdf8' : '#fb923c'; // aquecendo
            } else if (d < 434.7) {
                // Segmento 4: Curva superior na serpentina em x=445, subindo de y=282 para y=270
                const prog = (d - 415.85) / 18.85;
                wx = 445 + Math.sin(prog * Math.PI) * 6;
                wy = 282 - prog * 12;
                col = '#f97316';
            } else {
                // Segmento 5: Duto superior retornando ao lago (445 -> 692 na horizontal y = 270)
                const rem = d - 434.7;
                wx = 445 + rem;
                wy = 270;
                col = (wx < 465) ? '#f97316' : '#ef4444'; // vermelho água quente voltando ao lago
            }
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(wx, wy, 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

        // Rótulos informativos com setas de sentido de fluxo
        // Água Quente (Retorno)
        ctx.fillStyle = '#ef4444';
        ctx.font = "bold 11px 'Segoe UI', Georgia, serif";
        ctx.textAlign = 'center';
        ctx.fillText('ÁGUA QUENTE (RETORNO) →', 578, 260);

        // Água Fria (Captação)
        ctx.fillStyle = '#0284c7';
        ctx.fillText('← ÁGUA FRIA (CAPTAÇÃO)', 578, 313);

        // 15. CICLO FECHADO RANKINE: RETORNO DE CONDENSADO PARA A CALDEIRA
        // Tubo de retorno rigorosamente ortogonal:
        // Sai da base do condensador (360, 302) -> desce a (360, 314) -> horizontal a (325, 314)
        // -> sobe verticalmente por (325, 275 bomba) até (325, 226) -> entra horizontal na caldeira em (296, 226)
        ctx.beginPath();
        ctx.moveTo(360, 302);
        ctx.lineTo(360, 314);
        ctx.lineTo(325, 314);
        ctx.lineTo(325, 226);
        ctx.lineTo(296, 226);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 10;
        ctx.lineCap = 'butt';
        ctx.lineJoin = 'miter';
        ctx.stroke();

        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 6;
        ctx.stroke();

        // Bomba de circulação / condensado (centrada exatamente no duto vertical em x=325, y=275)
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(325, 275, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rotor da bomba girando (4 pás azuis)
        ctx.save();
        ctx.translate(325, 275);
        ctx.rotate(tempo * 6);
        for (let bp = 0; bp < 4; bp++) {
            const bAng = (bp / 4) * Math.PI * 2;
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(bAng) * 7.8, Math.sin(bAng) * 7.8);
            ctx.stroke();
        }
        ctx.restore();

        // Cubo central da bomba
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(325, 275, 3, 0, Math.PI * 2);
        ctx.fill();

        // Rótulo da Bomba
        ctx.fillStyle = '#0f172a';
        ctx.font = "bold 9.5px 'Segoe UI', sans-serif";
        ctx.textAlign = 'right';
        ctx.fillText('BOMBA', 311, 278);

        // Gotículas de condensado circulando no ciclo fechado (100% no eixo da tubulação)
        // Comprimento total: 12 + 35 + 88 + 29 = 164 px
        condensateReturnParticles.forEach(p => {
            p.s = (p.s + 0.0020 * (0.8 + (potTermicaMW / 250) * 0.4)) % 1;
            const d = p.s * 164;
            let rx, ry;
            if (d < 12) {
                // Descendo da base do condensador
                rx = 360;
                ry = 302 + d;
            } else if (d < 47) {
                // Horizontal para a esquerda até o alinhamento da bomba
                rx = 360 - (d - 12);
                ry = 314;
            } else if (d < 135) {
                // Subindo pelo duto vertical e atravessando a bomba
                rx = 325;
                ry = 314 - (d - 47);
            } else {
                // Horizontal para a esquerda adentrando o fundo da caldeira
                rx = 325 - (d - 135);
                ry = 226;
            }
            ctx.fillStyle = '#93c5fd';
            ctx.beginPath();
            ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.restore();
    }

    // ========================================================================
    // MODO 3: USINA NUCLEAR (REATOR PWR + CIRCUITO FECHADO + TORRE RESFRIAMENTO)
    // ========================================================================
    function renderUsinaNuclear(W, H) {
        const S = W / 880;
        ctx.save();
        ctx.scale(S, 1);

        const potElecMW = potNuclearMW * etaNuclear;
        const velTurb = (potNuclearMW > 0) ? (3.0 + (potNuclearMW / 1000) * 3.5) : 0;
        const cargaFrac = potNuclearMW / 1400; // 0 a 1

        // --------------------------------------------------------------------
        // HELPER PARA RÓTULOS IDÊNTICOS AO DIAGRAMA TÉCNICO
        // --------------------------------------------------------------------
        function drawNucLabel(px, py, lx, ly, text, align = 'center') {
            ctx.save();
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(lx, ly);
            ctx.stroke();

            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(px, py, 2.3, 0, Math.PI * 2);
            ctx.fill();

            ctx.font = "bold 13px system-ui, -apple-system, sans-serif";
            ctx.textAlign = align;
            ctx.textBaseline = (ly < py) ? 'bottom' : 'top';
            ctx.fillText(text, lx, ly + ((ly < py) ? -3 : 3));
            ctx.restore();
        }

        // --------------------------------------------------------------------
        // HELPERS GEOMÉTRICOS PARA AS SERPENTINAS ONDULADAS CONTÍNUAS
        // --------------------------------------------------------------------
        function getSteamGenSerpentinePos(u) {
            const r = 9;
            const pi = Math.PI;
            const arcLen = r * pi;
            const segs = [
                { type: 'line', x1: 230, y1: 175, x2: 266, y2: 175, len: 36 },
                { type: 'arc', cx: 266, cy: 184, r: 9, a1: -pi * 0.5, a2: pi * 0.5, cw: true, len: arcLen },
                { type: 'line', x1: 266, y1: 193, x2: 248, y2: 193, len: 18 },
                { type: 'arc', cx: 248, cy: 202, r: 9, a1: -pi * 0.5, a2: pi * 0.5, cw: false, len: arcLen },
                { type: 'line', x1: 248, y1: 211, x2: 266, y2: 211, len: 18 },
                { type: 'arc', cx: 266, cy: 220, r: 9, a1: -pi * 0.5, a2: pi * 0.5, cw: true, len: arcLen },
                { type: 'line', x1: 266, y1: 229, x2: 248, y2: 229, len: 18 },
                { type: 'arc', cx: 248, cy: 238, r: 9, a1: -pi * 0.5, a2: pi * 0.5, cw: false, len: arcLen },
                { type: 'line', x1: 248, y1: 247, x2: 266, y2: 247, len: 18 },
                { type: 'arc', cx: 266, cy: 256, r: 9, a1: -pi * 0.5, a2: pi * 0.5, cw: true, len: arcLen },
                { type: 'line', x1: 266, y1: 265, x2: 230, y2: 265, len: 36 }
            ];
            const totalLen = 285.35;
            let target = Math.max(0, Math.min(1, u)) * totalLen;
            for (let i = 0; i < segs.length; i++) {
                const s = segs[i];
                if (target <= s.len || i === segs.length - 1) {
                    const frac = s.len > 0 ? target / s.len : 0;
                    if (s.type === 'line') {
                        return { x: s.x1 + (s.x2 - s.x1) * frac, y: s.y1 + (s.y2 - s.y1) * frac };
                    } else {
                        const ang = s.cw ? (s.a1 + frac * pi) : (s.a1 - frac * pi);
                        return { x: s.cx + Math.cos(ang) * s.r, y: s.cy + Math.sin(ang) * s.r };
                    }
                }
                target -= s.len;
            }
            return { x: 230, y: 265 };
        }

        function getCondenserSerpentinePos(u) {
            const r = 6;
            const pi = Math.PI;
            const arcLen = r * pi;
            const segs = [
                { type: 'line', x1: 435, y1: 272, x2: 372, y2: 272, len: 63 },
                { type: 'arc', cx: 372, cy: 266, r: 6, a1: pi * 0.5, a2: -pi * 0.5, cw: true, len: arcLen },
                { type: 'line', x1: 372, y1: 260, x2: 423, y2: 260, len: 51 },
                { type: 'arc', cx: 423, cy: 254, r: 6, a1: pi * 0.5, a2: -pi * 0.5, cw: false, len: arcLen },
                { type: 'line', x1: 423, y1: 248, x2: 372, y2: 248, len: 51 },
                { type: 'arc', cx: 372, cy: 242, r: 6, a1: pi * 0.5, a2: -pi * 0.5, cw: true, len: arcLen },
                { type: 'line', x1: 372, y1: 236, x2: 435, y2: 236, len: 63 }
            ];
            const totalLen = 284.55;
            let target = Math.max(0, Math.min(1, u)) * totalLen;
            for (let i = 0; i < segs.length; i++) {
                const s = segs[i];
                if (target <= s.len || i === segs.length - 1) {
                    const frac = s.len > 0 ? target / s.len : 0;
                    if (s.type === 'line') {
                        return { x: s.x1 + (s.x2 - s.x1) * frac, y: s.y1 + (s.y2 - s.y1) * frac };
                    } else {
                        const ang = s.cw ? (s.a1 + frac * pi) : (s.a1 - frac * pi);
                        return { x: s.cx + Math.cos(ang) * s.r, y: s.cy + Math.sin(ang) * s.r };
                    }
                }
                target -= s.len;
            }
            return { x: 435, y: 236 };
        }

        // --------------------------------------------------------------------
        // 0. TÍTULO DO SIMULADOR E LEGENDA DOS 3 CIRCUITOS ISOLADOS
        // --------------------------------------------------------------------
        ctx.fillStyle = '#0f172a';
        ctx.font = "bold 22px system-ui, -apple-system, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Usina Nuclear (PWR)', 440, 25);

        // Legenda pedagógica dos 3 Circuitos Independentes de uma Usina PWR
        const circuitsLegend = [
            { col: '#ef4444', text: '1. Primário (Fechado - Reator)' },
            { col: '#38bdf8', text: '2. Secundário (Fechado - Vapor)' },
            { col: '#0284c7', text: '3. Terciário (Resfriamento)' }
        ];
        ctx.font = "bold 11px system-ui, sans-serif";
        const legStartX = 145;
        circuitsLegend.forEach((c, i) => {
            const bx = legStartX + i * 205;
            ctx.fillStyle = '#f8fafc';
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1;
            safeRoundRect(ctx, bx, 35, 195, 18, 4);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = c.col;
            ctx.beginPath();
            ctx.arc(bx + 11, 44, 4.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#1e293b';
            ctx.textAlign = 'left';
            ctx.fillText(c.text, bx + 21, 47.5);
        });

        // --------------------------------------------------------------------
        // 1. EDIFÍCIO DO REATOR / DOMO DE CONTENÇÃO (Esquerda: x = 95..315, y = 90..316)
        // --------------------------------------------------------------------
        // Sapatas pretas na base
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(115, 316, 22, 12);
        ctx.fillRect(195, 316, 22, 12);
        ctx.fillRect(278, 316, 22, 12);

        // Parede de Concreto Armado Externa (Cúpula arredondada)
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(95, 316);
        ctx.lineTo(95, 200);
        ctx.arc(205, 200, 110, Math.PI, 0, false);
        ctx.lineTo(315, 316);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Liner de Aço Interno e Revestimento
        ctx.fillStyle = '#f1f5f9';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(105, 314);
        ctx.lineTo(105, 200);
        ctx.arc(205, 200, 100, Math.PI, 0, false);
        ctx.lineTo(305, 314);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Rótulo: reator nuclear (base do domo)
        drawNucLabel(205, 316, 205, 342, 'reator nuclear', 'center');

        // --------------------------------------------------------------------
        // 2. FONTE DE ÁGUA EXTERNA & RELEVO NATURAL (x = 385..720, y = 300..365)
        // --------------------------------------------------------------------
        // Colinas verdes ao fundo
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(385, 335);
        ctx.quadraticCurveTo(450, 295, 520, 335);
        ctx.quadraticCurveTo(570, 305, 620, 335);
        ctx.quadraticCurveTo(670, 290, 720, 335);
        ctx.lineTo(720, 345);
        ctx.lineTo(385, 345);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Corpo d'água / Lago / Rio (fonte de água)
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(385, 335, 335, 28);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(385, 335, 335, 28);

        // Ondas na superfície da água
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let ox = 390; ox <= 710; ox += 14) {
            const oy = 340 + Math.sin(ox * 0.1 + tempo * 3) * 1.8;
            if (ox === 390) ctx.moveTo(ox, oy);
            else ctx.lineTo(ox, oy);
        }
        ctx.stroke();

        // Rótulo: fonte de água
        drawNucLabel(552, 345, 552, 368, 'fonte de água', 'center');

        // Tubo de Entrada de Água de Reposição (make-up water da fonte para a bacia da torre)
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(715, 348);
        ctx.lineTo(775, 348);
        ctx.lineTo(775, 292);
        ctx.stroke();

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Rótulo: entrada de água
        drawNucLabel(775, 348, 835, 348, 'entrada de água', 'left');

        // --------------------------------------------------------------------
        // 3. TORRE DE RESFRIAMENTO HIPERBÓLICA (Direita: x = 570..815, y = 55..300)
        // --------------------------------------------------------------------
        // Pluma volumosa de VAPOR D'ÁGUA saindo do topo para a atmosfera
        coolingTowerVaporParticles.forEach(p => {
            p.y += p.vy * (0.6 + cargaFrac * 0.8);
            p.x += p.vx;
            p.r += 0.08;
            p.alpha -= 0.0035;
            if (p.y < 5 || p.alpha <= 0) {
                p.x = 665 + Math.random() * 65;
                p.y = 65;
                p.r = 6 + Math.random() * 8;
                p.alpha = 0.25 + Math.random() * 0.45;
                p.vx = 0.12 + (Math.random() - 0.4) * 0.25;
            }
            if (potNuclearMW > 0) {
                ctx.fillStyle = `rgba(241, 245, 249, ${p.alpha})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        // Rótulo: vapor d'água (no topo da torre)
        drawNucLabel(705, 62, 765, 42, "vapor d'água", 'left');

        // Estrutura Hiperbólica de Concreto (Silhueta Cinza Escuro)
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        // Borda superior da torre
        ctx.moveTo(655, 68);
        ctx.lineTo(745, 68);
        // Parede direita hiperbólica (curva para dentro e abre na base)
        ctx.bezierCurveTo(720, 140, 715, 185, 785, 256);
        ctx.lineTo(785, 282);
        // Base inferior
        ctx.lineTo(615, 282);
        ctx.lineTo(615, 256);
        // Parede esquerda hiperbólica
        ctx.bezierCurveTo(685, 185, 680, 140, 655, 68);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Interior vazado da torre (corte mostrando ar quente subindo)
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(662, 70);
        ctx.lineTo(738, 70);
        ctx.bezierCurveTo(715, 140, 708, 185, 768, 256);
        ctx.lineTo(632, 256);
        ctx.bezierCurveTo(692, 185, 685, 140, 662, 70);
        ctx.closePath();
        ctx.fill();

        // Vapores / correntes térmicas de ar quente subindo no centro
        if (potNuclearMW > 0) {
            for (let v = 0; v < 3; v++) {
                const vyPos = 130 + ((tempo * 25 + v * 35) % 90);
                const vAlpha = 0.5 - (vyPos - 130) / 180;
                ctx.fillStyle = `rgba(226, 232, 240, ${vAlpha})`;
                ctx.beginPath();
                ctx.arc(695 + Math.sin(tempo * 4 + v) * 8, vyPos, 14 + v * 4, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Rótulo: ar quente (no interior da torre)
        drawNucLabel(700, 175, 760, 175, 'ar quente', 'left');

        // Bacia de Água Fria na base da torre
        ctx.fillStyle = '#0284c7';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.3;
        ctx.fillRect(605, 276, 190, 20);
        ctx.strokeRect(605, 276, 190, 20);

        // Grelhas / Pilares em V vazados na base para admissão de ar fresco
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.3;
        for (let gx = 612; gx <= 785; gx += 14) {
            ctx.beginPath();
            ctx.moveTo(gx, 256);
            ctx.lineTo(gx + 6, 276);
            ctx.lineTo(gx + 12, 256);
            ctx.stroke();
        }

        // Rótulo: bacia de água fria
        drawNucLabel(700, 296, 700, 320, 'bacia de água fria', 'center');

        // --------------------------------------------------------------------
        // 4. CIRCUITO TERCIÁRIO E PULVERIZADOR (CONDENSADOR <-> TORRE DE RESFRIAMENTO)
        // --------------------------------------------------------------------
        // Duto Superior e Pulverizador Integrados: ÁGUA QUENTE (x = 435 a 775, y = 236)
        // Mesma espessura (7.5px borda / 4.2px núcleo vermelho) em todo o percurso contínuo
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(435, 236);
        ctx.lineTo(775, 236);
        ctx.stroke();

        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4.2;
        ctx.stroke();

        // Bicos aspersores triangulares do pulverizador (suspensos diretamente sob a tubulação)
        ctx.fillStyle = '#dc2626';
        for (let bx = 625; bx <= 765; bx += 18) {
            ctx.beginPath();
            ctx.moveTo(bx - 3.5, 239.5);
            ctx.lineTo(bx + 3.5, 239.5);
            ctx.lineTo(bx, 246);
            ctx.closePath();
            ctx.fill();
        }

        // Rótulo: spray de água
        drawNucLabel(775, 236, 830, 236, 'spray de água', 'left');

        // Gotículas caindo em spray contínuo do pulverizador para a bacia
        if (potNuclearMW > 0) {
            coolingSprayDroplets.forEach(d => {
                d.y += d.vy * (0.8 + cargaFrac * 0.5);
                if (d.y > 276) {
                    d.y = 246;
                    d.x = 624 + Math.random() * 144;
                }
                ctx.fillStyle = '#38bdf8';
                ctx.beginPath();
                ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
                ctx.fill();
            });
        }

        // Rótulo: água quente →
        ctx.fillStyle = '#ef4444';
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('água quente →', 510, 226);

        // Duto Inferior: ÁGUA FRIA (x = 615 a 435, y = 272)
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(615, 272);
        ctx.lineTo(435, 272);
        ctx.stroke();

        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 4.2;
        ctx.stroke();

        // Rótulo: ← água fria
        ctx.fillStyle = '#0284c7';
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('← água fria', 510, 285);

        // Partículas fluindo no Circuito Terciário Integrado (Bacia -> Duto Frio -> Serpentina do Condensador -> Duto Quente -> Pulverizador)
        const allCoolingParticles = [...coolingColdParticles, ...coolingHotParticles];
        allCoolingParticles.forEach((p, idx) => {
            p.s = (p.s + 0.0015 * (0.5 + cargaFrac * 0.5)) % 1;
            let px, py, col;
            if (p.s < 0.224) {
                // Duto de água fria vindo da bacia da torre (615 -> 435, y = 272)
                const t = p.s / 0.224;
                px = 615 - t * 180;
                py = 272;
                col = '#38bdf8';
            } else if (p.s < 0.578) {
                // Serpentina contínua dentro do condensador (435, 272 -> 435, 236)
                const u = (p.s - 0.224) / 0.354;
                const pt = getCondenserSerpentinePos(u);
                px = pt.x;
                py = pt.y;
                col = (u < 0.35) ? '#38bdf8' : ((u < 0.7) ? '#fb923c' : '#ef4444');
            } else {
                // Duto de água quente e pulverizador até a torre (435 -> 775, y = 236)
                const t = (p.s - 0.578) / 0.422;
                px = 435 + t * 340;
                py = 236;
                col = '#ef4444';
            }
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(px, py, 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

        // --------------------------------------------------------------------
        // 5. CONDENSADOR E CIRCUITO SECUNDÁRIO DE CONDENSADO
        // --------------------------------------------------------------------
        // Carcaça metálica retangular do Condensador (x = 360..435, y = 226..282)
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.fillRect(360, 226, 75, 56);
        ctx.strokeRect(360, 226, 75, 56);

        // Poça de água condensada na base do condensador
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(361, 270, 73, 11);

        // Gotículas de condensação caindo das serpentinas para o poço de condensado
        if (potNuclearMW > 0) {
            for (let cd = 0; cd < 3; cd++) {
                const cdx = 380 + cd * 22;
                const cdy = 262 + ((tempo * 16 + cd * 8) % 10);
                ctx.fillStyle = '#93c5fd';
                ctx.beginPath();
                ctx.arc(cdx, cdy, 1.6, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Serpentina tubular contínua do Condensador (4 passes horizontais com curvas suaves)
        ctx.beginPath();
        ctx.moveTo(435, 272);
        ctx.lineTo(372, 272);
        ctx.arc(372, 266, 6, Math.PI * 0.5, -Math.PI * 0.5, false);
        ctx.lineTo(423, 260);
        ctx.arc(423, 254, 6, Math.PI * 0.5, -Math.PI * 0.5, true);
        ctx.lineTo(372, 248);
        ctx.arc(372, 242, 6, Math.PI * 0.5, -Math.PI * 0.5, false);
        ctx.lineTo(435, 236);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 6;
        ctx.stroke();

        const gradCondSerp = ctx.createLinearGradient(372, 272, 372, 236);
        gradCondSerp.addColorStop(0, '#0284c7');
        gradCondSerp.addColorStop(0.35, '#38bdf8');
        gradCondSerp.addColorStop(0.7, '#fb923c');
        gradCondSerp.addColorStop(1, '#ef4444');
        ctx.strokeStyle = gradCondSerp;
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // Rótulo: condensador
        drawNucLabel(400, 282, 400, 310, 'condensador', 'center');

        // Tubo de retorno de condensado do secundário (desce da base do condensador, passa pela bomba e sobe ao gerador de vapor)
        // Cor IDÊNTICA à do duto de vapor (#e0f2fe com borda #0f172a), unificando todo o Circuito Secundário Fechado
        ctx.beginPath();
        ctx.moveTo(372, 282);
        ctx.lineTo(372, 302);
        ctx.lineTo(256, 302);
        ctx.lineTo(256, 292);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 7.5;
        ctx.stroke();

        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 4.2;
        ctx.stroke();

        // Bomba d'Água do Secundário (x = 312, y = 302)
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(312, 302, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rotor da bomba d'água girando
        ctx.save();
        ctx.translate(312, 302);
        ctx.rotate(tempo * (potNuclearMW > 0 ? 5 : 0));
        for (let bp = 0; bp < 4; bp++) {
            const bAng = (bp / 4) * Math.PI * 2;
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(bAng) * 6.5, Math.sin(bAng) * 6.5);
            ctx.stroke();
        }
        ctx.restore();

        // Rótulo: bomba d'água
        drawNucLabel(312, 302, 312, 334, "bomba d'água", 'center');

        // Gotículas azuis no duto de retorno de condensado (fluindo do condensador para o gerador de vapor)
        secondaryCondensateParticles.forEach(p => {
            p.s = (p.s + 0.0018 * (0.5 + cargaFrac * 0.5)) % 1;
            let cx, cy;
            if (p.s < 0.137) {
                const t = p.s / 0.137;
                cx = 372;
                cy = 282 + t * 20;
            } else if (p.s < 0.932) {
                const t = (p.s - 0.137) / 0.795;
                cx = 372 - t * 116;
                cy = 302;
            } else {
                const t = (p.s - 0.932) / 0.068;
                cx = 256;
                cy = 302 - t * 10;
            }
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

        // --------------------------------------------------------------------
        // 6. TURBINA A VAPOR, GERADOR ELÉTRICO E LINHAS DE TRANSMISSÃO
        // --------------------------------------------------------------------
        // Carcaça integrada da Turbina a Vapor e Pedestal de Exaustão (formato limpo idêntico ao diagrama)
        ctx.beginPath();
        ctx.moveTo(368, 150);
        ctx.arcTo(368, 146, 372, 146, 4);
        ctx.lineTo(420, 146);
        ctx.arcTo(424, 146, 424, 150, 4);
        ctx.lineTo(424, 182);
        ctx.lineTo(408, 182);
        ctx.lineTo(408, 226);
        ctx.lineTo(384, 226);
        ctx.lineTo(384, 182);
        ctx.lineTo(368, 182);
        ctx.closePath();
        ctx.fillStyle = '#e0f2fe';
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Gotículas de vapor expandido descendo suavemente para o condensador
        if (potNuclearMW > 0) {
            for (let vd = 0; vd < 4; vd++) {
                const vdy = 184 + ((tempo * 22 + vd * 11) % 40);
                const vdx = 390 + (vd % 3) * 6;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.beginPath();
                ctx.arc(vdx, vdy, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Eixo mecânico central atravessando a turbina até o gerador
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(366, 161, 76, 6);
        ctx.strokeRect(366, 161, 76, 6);

        // Rotores de Alta e Baixa Pressão da Turbina (Duplo Fluxo Simétrico: 3 discos de cada lado)
        const turbDisks = [
            { x: 374, r: 13, rx: 4.5 },
            { x: 382, r: 10, rx: 4 },
            { x: 390, r: 7, rx: 3.5 },
            { x: 402, r: 7, rx: 3.5 },
            { x: 410, r: 10, rx: 4 },
            { x: 418, r: 13, rx: 4.5 }
        ];

        turbDisks.forEach((td, idx) => {
            const gradDisk = ctx.createLinearGradient(td.x - td.rx, 164 - td.r, td.x + td.rx, 164 + td.r);
            gradDisk.addColorStop(0, '#94a3b8');
            gradDisk.addColorStop(0.5, '#cbd5e1');
            gradDisk.addColorStop(1, '#64748b');
            ctx.fillStyle = gradDisk;
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(td.x, 164, td.rx, td.r, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Palhetas rotativas animadas
            if (potNuclearMW > 0) {
                const sAng = tempo * velTurb + idx * 0.7;
                ctx.strokeStyle = '#334155';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(td.x, 164 - Math.sin(sAng) * td.r * 0.85);
                ctx.lineTo(td.x, 164 + Math.sin(sAng) * td.r * 0.85);
                ctx.stroke();
            }
        });

        // Rótulo: turbina (posicionado em x = 416, y = 96, sem colisão com o duto de vapor em x = 396)
        drawNucLabel(416, 146, 416, 96, 'turbina', 'center');

        // Eixo mecânico conectando Turbina ao Gerador
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(422, 162, 20, 6);
        ctx.strokeRect(422, 162, 20, 6);

        // Gerador Elétrico (Carcaça cinza arredondada)
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        safeRoundRect(ctx, 442, 152, 50, 26, 6);
        ctx.fill();
        ctx.stroke();

        // Rotor interno do gerador com faixa animada
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(450, 158, 34, 14);
        if (potNuclearMW > 0) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            const gGlowY = 160 + ((tempo * 20) % 10);
            ctx.beginPath();
            ctx.moveTo(452, gGlowY);
            ctx.lineTo(482, gGlowY);
            ctx.stroke();
        }

        // Rótulo: gerador
        drawNucLabel(467, 178, 467, 204, 'gerador', 'center');

        // Linhas de Transmissão & Poste / Torre
        // Pequeno transformador na base
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(525, 180, 20, 16);
        ctx.strokeRect(525, 180, 20, 16);

        // Torre metálica de transmissão
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(528, 180); ctx.lineTo(534, 135);
        ctx.moveTo(542, 180); ctx.lineTo(536, 135);
        ctx.moveTo(524, 145); ctx.lineTo(546, 145);
        ctx.moveTo(520, 158); ctx.lineTo(550, 158);
        ctx.stroke();

        // Cabos elétricos de alta tensão estendendo-se para a direita
        for (let c = 0; c < 2; c++) {
            const cy = 145 + c * 13;
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(492, 165);
            ctx.quadraticCurveTo(510, 165, 524, cy);
            ctx.quadraticCurveTo(565, cy + 18, 605, cy + 8);
            ctx.stroke();
        }

        // Pulsos de eletricidade viajando nos cabos
        if (potNuclearMW > 0) {
            nuclearPowerPulses.forEach(p => {
                p.s = (p.s + 0.012) % 1;
                const px = 524 + p.s * (605 - 524);
                const py = (1 - p.s) * (1 - p.s) * 145 + 2 * (1 - p.s) * p.s * 163 + p.s * p.s * 153;
                ctx.fillStyle = '#facc15';
                ctx.beginPath();
                ctx.arc(px, py, 2.5, 0, Math.PI * 2);
                ctx.fill();
            });
        }

        // Rótulo: linhas de transmissão
        drawNucLabel(535, 155, 520, 126, 'linhas de transmissão', 'center');

        // --------------------------------------------------------------------
        // 7. GERADOR DE VAPOR (VASO DIREITO DENTRO DO DOMO: x = 230..284, y = 142..292)
        // --------------------------------------------------------------------
        // Vaso de pressão com cantos arredondados
        ctx.fillStyle = '#e0f2fe';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        safeRoundRect(ctx, 230, 142, 54, 150, 14);
        ctx.fill();
        ctx.stroke();

        // Serpentina em meandros contínuos do circuito primário dentro do gerador de vapor
        ctx.beginPath();
        ctx.moveTo(230, 175);
        ctx.lineTo(266, 175);
        ctx.arc(266, 184, 9, -Math.PI * 0.5, Math.PI * 0.5, false);
        ctx.lineTo(248, 193);
        ctx.arc(248, 202, 9, -Math.PI * 0.5, Math.PI * 0.5, true);
        ctx.lineTo(266, 211);
        ctx.arc(266, 220, 9, -Math.PI * 0.5, Math.PI * 0.5, false);
        ctx.lineTo(248, 229);
        ctx.arc(248, 238, 9, -Math.PI * 0.5, Math.PI * 0.5, true);
        ctx.lineTo(266, 247);
        ctx.arc(266, 256, 9, -Math.PI * 0.5, Math.PI * 0.5, false);
        ctx.lineTo(230, 265);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 6;
        ctx.stroke();

        // Núcleo com gradiente térmico da serpentina (vermelho quente em cima, azul resfriado embaixo)
        const gradSteamSerp = ctx.createLinearGradient(230, 175, 230, 265);
        gradSteamSerp.addColorStop(0, '#ef4444');
        gradSteamSerp.addColorStop(0.5, '#fb923c');
        gradSteamSerp.addColorStop(1, '#0284c7');
        ctx.strokeStyle = gradSteamSerp;
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // Bolhas de ebulição da água secundária dentro do gerador de vapor
        if (potNuclearMW > 0) {
            steamGenBubbles.forEach(b => {
                b.y -= b.vy * (0.6 + cargaFrac * 0.8);
                b.x += Math.sin(tempo * 6 + b.wobble) * 0.3;
                if (b.y < 155) {
                    b.y = 280;
                    b.x = 236 + Math.random() * 42;
                }
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
                ctx.fill();
            });
        }

        // Rótulo: gerador de vapor
        drawNucLabel(257, 292, 305, 318, 'gerador de vapor', 'left');

        // Duto de Vapor saindo do topo do gerador de vapor e indo até a turbina
        ctx.beginPath();
        ctx.moveTo(257, 142);
        ctx.lineTo(257, 118);
        ctx.lineTo(396, 118);
        ctx.lineTo(396, 146);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 7.5;
        ctx.stroke();

        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 4.2;
        ctx.stroke();

        // Partículas brancas de vapor de alta velocidade no duto
        secondarySteamParticles.forEach(p => {
            p.s = (p.s + 0.0030 * (0.5 + cargaFrac * 0.5)) % 1;
            let sx, sy;
            if (p.s < 0.15) {
                const t = p.s / 0.15;
                sx = 257; sy = 142 - t * 24;
            } else if (p.s < 0.82) {
                const t = (p.s - 0.15) / 0.67;
                sx = 257 + t * 139; sy = 118;
            } else {
                const t = (p.s - 0.82) / 0.18;
                sx = 396; sy = 118 + t * 28;
            }
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

        // Rótulo: vapor (alinhado no mesmo topo que turbina, em y = 96)
        drawNucLabel(326, 118, 326, 96, 'vapor', 'center');

        // --------------------------------------------------------------------
        // 8. VASO DE PRESSÃO DO REATOR NUCLEAR (VASO ESQUERDO: x = 125..179, y = 138..292)
        // --------------------------------------------------------------------
        // Carcaça cilíndrica de pressão com topos arredondados
        safeRoundRect(ctx, 125, 138, 54, 154, 14);
        const gradReator = ctx.createLinearGradient(152, 140, 152, 290);
        gradReator.addColorStop(0, '#dc2626');   // topo quente 325 °C
        gradReator.addColorStop(0.45, '#ef4444');
        gradReator.addColorStop(0.8, '#0284c7');  // base fria 290 °C
        gradReator.addColorStop(1, '#1d4ed8');
        ctx.fillStyle = gradReator;
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Linhas de fluxo de calor / correntes internas no vaso
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1.2;
        for (let ix = 138; ix <= 166; ix += 14) {
            ctx.beginPath();
            ctx.moveTo(ix, 280);
            ctx.lineTo(ix, 155);
            ctx.stroke();
        }

        // Núcleo do Reator (Varetas de Combustível de Urânio)
        ctx.fillStyle = '#334155';
        ctx.fillRect(138, 220, 28, 62);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(138, 220, 28, 62);

        // Barras verticais de combustível
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        for (let fx = 142; fx <= 162; fx += 5) {
            ctx.beginPath();
            ctx.moveTo(fx, 222);
            ctx.lineTo(fx, 280);
            ctx.stroke();
        }

        // Brilho de Fissão / Radiação Cherenkov azul pulsante
        if (potNuclearMW > 0) {
            const glowAlpha = 0.2 + (potNuclearMW / 1400) * 0.45 + Math.sin(tempo * 6) * 0.08;
            const cherenkov = ctx.createRadialGradient(152, 250, 4, 152, 250, 28);
            cherenkov.addColorStop(0, `rgba(56, 189, 248, ${glowAlpha})`);
            cherenkov.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx.fillStyle = cherenkov;
            ctx.beginPath();
            ctx.arc(152, 250, 28, 0, Math.PI * 2);
            ctx.fill();
        }

        // Rótulo: núcleo
        drawNucLabel(138, 250, 85, 252, 'núcleo', 'right');

        // Cabeçote Superior das Hastes de Controle
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(142, 126, 20, 12);
        ctx.strokeRect(142, 126, 20, 12);

        // 4 Hastes de Controle penetrando verticalmente no vaso
        // hastesInsercao varia de 0 (retiradas no topo) a 1 (inseridas até o fundo do núcleo)
        const rodTipY = 138 + hastesInsercao * 90;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.8;
        for (let rx = 145; rx <= 159; rx += 4.5) {
            ctx.beginPath();
            ctx.moveTo(rx, 114);
            ctx.lineTo(rx, rodTipY);
            ctx.stroke();
            // Pequeno terminal no topo
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(rx - 1.5, 112, 3, 3);
        }

        // Rótulo: hastes de controle
        drawNucLabel(142, 126, 85, 116, 'hastes de controle', 'right');

        // --------------------------------------------------------------------
        // 9. CIRCUITO PRIMÁRIO FECHADO (TUBOS QUENTE E FRIO + BOMBA PRIMÁRIA)
        // --------------------------------------------------------------------
        // Duto Superior Quente (Reator -> Gerador de Vapor em y = 175)
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(179, 175);
        ctx.lineTo(230, 175);
        ctx.stroke();

        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4.2;
        ctx.stroke();

        // Rótulo: vasos de pressão (apontando para a conexão)
        drawNucLabel(204, 175, 204, 98, 'vasos de pressão', 'center');

        // Duto Inferior Frio (Gerador de Vapor -> Reator em y = 265)
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(230, 265);
        ctx.lineTo(179, 265);
        ctx.stroke();

        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 4.2;
        ctx.stroke();

        // Bomba Primária de Refrigeração do Reator (em x = 204, y = 265)
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(204, 265, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rotor da bomba primária
        ctx.save();
        ctx.translate(204, 265);
        ctx.rotate(tempo * (potNuclearMW > 0 ? 5 : 0));
        for (let bp = 0; bp < 4; bp++) {
            const bAng = (bp / 4) * Math.PI * 2;
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(bAng) * 6, Math.sin(bAng) * 6);
            ctx.stroke();
        }
        ctx.restore();

        // Partículas fluindo no Circuito Primário (seguindo com fidelidade a serpentina ondulada)
        primaryLoopParticles.forEach(p => {
            p.s = (p.s + 0.0022 * (0.4 + cargaFrac * 0.6)) % 1;
            let px, py, col;
            if (p.s < 0.11) {
                // Ramo superior quente (179 -> 230)
                const t = p.s / 0.11;
                px = 179 + t * 51;
                py = 175;
                col = '#ef4444';
            } else if (p.s < 0.70) {
                // Descendo pela serpentina ondulada dentro do gerador de vapor
                const u = (p.s - 0.11) / 0.59;
                const pt = getSteamGenSerpentinePos(u);
                px = pt.x;
                py = pt.y;
                col = (u < 0.4) ? '#ef4444' : ((u < 0.7) ? '#fb923c' : '#0284c7');
            } else if (p.s < 0.81) {
                // Ramo inferior frio passando pela bomba (230 -> 179)
                const t = (p.s - 0.70) / 0.11;
                px = 230 - t * 51;
                py = 265;
                col = '#0284c7';
            } else {
                // Subindo através do núcleo do reator (aquecimento)
                const t = (p.s - 0.81) / 0.19;
                px = 162;
                py = 265 - t * 90;
                col = (t < 0.5) ? '#0284c7' : '#ef4444';
            }
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(px, py, 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.restore();
    }

    // ========================================================================
    // MODO 4: USINA GEOTÉRMICA (CICLO FLASH COM POÇO DE INJEÇÃO E RESERVATÓRIO)
    // ========================================================================
    function renderUsinaGeotermica(W, H) {
        const S = W / 880;
        ctx.save();
        ctx.scale(S, 1);
        const VW = 880;

        const potElecMW = potGeotermicaMW * etaGeotermica;
        const velRot = 3.5 + (potGeotermicaMW / 100) * 3.0;
        const flowRate = 0.35 + (potGeotermicaMW / 100) * 0.45;

        // --------------------------------------------------------------------
        // 0. TÍTULO DO SIMULADOR (FIEL À IMAGEM: ENERGIA GEOTÉRMICA)
        // --------------------------------------------------------------------
        ctx.fillStyle = '#0f172a';
        ctx.font = "bold 22px system-ui, -apple-system, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('ENERGIA GEOTÉRMICA', 440, 24);

        const yGround = 138;

        // --------------------------------------------------------------------
        // 1. CAMADAS GEOLÓGICAS DO SUBSOLO (y = 138 a 380)
        // --------------------------------------------------------------------

        // A. Camada 1: Solo e Rochas Superiores / Sedimentos (y = 138 a 230)
        ctx.fillStyle = '#3a291f';
        ctx.fillRect(0, yGround, VW, 230 - yGround);

        // Bandas geológicas sedimentares estratificadas
        const strata = [
            { y: 154, h: 10, col: '#453227' },
            { y: 170, h: 8, col: '#2e1f17' },
            { y: 188, h: 14, col: '#4a372c' },
            { y: 210, h: 12, col: '#2a1c15' }
        ];
        strata.forEach(st => {
            ctx.fillStyle = st.col;
            ctx.beginPath();
            ctx.moveTo(0, st.y);
            ctx.quadraticCurveTo(220, st.y - 2, 440, st.y + 1);
            ctx.quadraticCurveTo(660, st.y + 3, VW, st.y - 1);
            ctx.lineTo(VW, st.y + st.h);
            ctx.lineTo(0, st.y + st.h);
            ctx.closePath();
            ctx.fill();
        });

        // B. Camada 2: Aquífero Hidrotermal ("Água quente sob pressão", y = 230 a 298)
        // Água pressurizada em rochas porosas/fraturas profundas (sem bolhas artificiais de ar)
        const gradAquifero = ctx.createLinearGradient(0, 230, 0, 298);
        gradAquifero.addColorStop(0, '#0284c7');
        gradAquifero.addColorStop(0.5, '#0369a1');
        gradAquifero.addColorStop(1, '#075985');
        ctx.fillStyle = gradAquifero;
        ctx.fillRect(0, 230, VW, 68);

        // Matriz porosa sutil da rocha permeável saturada
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        for (let gx = 15; gx < VW; gx += 45) {
            for (let gy = 236; gy < 294; gy += 16) {
                ctx.beginPath();
                ctx.arc(gx + ((gy % 32 === 0) ? 12 : 0), gy, 1.2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Linhas de fluxo convectivo hidrotermal (do poço de injeção para o poço de produção)
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
        ctx.lineWidth = 1.3;
        for (let row = 0; row < 4; row++) {
            const py = 242 + row * 14;
            ctx.beginPath();
            ctx.moveTo(770, py);
            ctx.bezierCurveTo(580, py + Math.sin(tempo * 0.5 + row) * 4, 320, py - Math.cos(tempo * 0.5 + row) * 4, 120, py);
            ctx.stroke();
        }

        // Rótulo: Aquífero hidrotermal / Água quente
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Água quente sob pressão (~240°C)', 440, 268);

        // C. Camada 3: Rocha Quente (Hot Dry Rock, y = 298 a 342)
        const gradRocha = ctx.createLinearGradient(0, 298, 0, 342);
        gradRocha.addColorStop(0, '#601b12');
        gradRocha.addColorStop(0.5, '#782315');
        gradRocha.addColorStop(1, '#8d2919');
        ctx.fillStyle = gradRocha;
        ctx.fillRect(0, 298, VW, 44);

        // Fissuras térmicas na rocha quente
        ctx.strokeStyle = '#c2410c';
        ctx.lineWidth = 1.2;
        const cracks = [80, 190, 310, 520, 640, 780];
        cracks.forEach((cx, idx) => {
            ctx.beginPath();
            ctx.moveTo(cx, 342);
            ctx.lineTo(cx - 8, 325);
            ctx.lineTo(cx + (idx % 2 === 0 ? 10 : -6), 312);
            ctx.lineTo(cx + 2, 298);
            ctx.stroke();
        });

        // Rótulo: Rocha quente
        ctx.fillStyle = '#fdba74';
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Rocha quente', 440, 324);

        // D. Camada 4: Magma Viscoso (y = 342 a 380)
        // Aspecto de rocha fundida densa e viscosa (silicatos fundidos com crosta semi-sólida)
        const gradMagma = ctx.createLinearGradient(0, 342, 0, 380);
        gradMagma.addColorStop(0, '#581c0c');   // Crosta semi-sólida escura de transição
        gradMagma.addColorStop(0.2, '#831843'); // Massa densa viscosa
        gradMagma.addColorStop(0.5, '#991b1b'); // Magma rubro viscoso profundo
        gradMagma.addColorStop(0.8, '#c2410c'); // Incandescência viscosa
        gradMagma.addColorStop(1, '#ea580c');   // Calor geotérmico do manto
        ctx.fillStyle = gradMagma;

        // Limite superior do magma com ondulações lentas e viscosas (não líquidas)
        ctx.beginPath();
        ctx.moveTo(0, 380);
        ctx.lineTo(0, 344);
        for (let x = 0; x <= VW; x += 25) {
            const my = 344 + Math.sin(x * 0.012 + tempo * 0.18) * 1.8 + Math.cos(x * 0.024 + 1.1) * 1.0;
            ctx.lineTo(x, my);
        }
        ctx.lineTo(VW, 380);
        ctx.closePath();
        ctx.fill();

        // Placas de crosta em resfriamento flutuando lentamente sobre o magma viscoso
        const crustPlates = [
            { x1: 15, x2: 135 },
            { x1: 155, x2: 285 },
            { x1: 305, x2: 435 },
            { x1: 455, x2: 585 },
            { x1: 605, x2: 735 },
            { x1: 755, x2: 865 }
        ];
        ctx.fillStyle = '#451a03';
        crustPlates.forEach(cp => {
            const cy1 = 344 + Math.sin(cp.x1 * 0.012 + tempo * 0.18) * 1.8;
            const cy2 = 344 + Math.sin(cp.x2 * 0.012 + tempo * 0.18) * 1.8;
            ctx.beginPath();
            ctx.moveTo(cp.x1, cy1);
            ctx.lineTo(cp.x2, cy2);
            ctx.lineTo(cp.x2, cy2 + 4.5);
            ctx.lineTo(cp.x1, cy1 + 4.5);
            ctx.closePath();
            ctx.fill();
        });

        // Fissuras incandescentes entre as placas de magma viscoso
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.4;
        [145, 295, 445, 595, 745].forEach(fx => {
            const fy = 344 + Math.sin(fx * 0.012 + tempo * 0.18) * 1.8;
            ctx.beginPath();
            ctx.moveTo(fx - 4, fy + 1);
            ctx.lineTo(fx + 4, fy + 1);
            ctx.stroke();
        });

        // Rótulo: Magma
        ctx.fillStyle = '#fef3c7';
        ctx.font = "bold 16px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 4;
        ctx.fillText('Magma (Calor Geotérmico)', 440, 368);
        ctx.shadowBlur = 0;

        // Faixa de grama na superfície (y = 133 a 138)
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(0, 133, VW, 5);
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(0, 137, VW, 2);

        // --------------------------------------------------------------------
        // 2. TORRE DE ALTA TENSÃO E TRANSMISSÃO (À ESQUERDA)
        // --------------------------------------------------------------------
        const twX = 72;
        const twBaseY = 134;
        const twTopY = 48;

        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(twX - 22, twBaseY);
        ctx.lineTo(twX - 6, twTopY);
        ctx.moveTo(twX + 22, twBaseY);
        ctx.lineTo(twX + 6, twTopY);

        const twSteps = [twBaseY - 18, twBaseY - 38, twBaseY - 58, twBaseY - 74];
        twSteps.forEach((sy, i) => {
            const wHalf = 20 - i * 3.5;
            ctx.moveTo(twX - wHalf, sy);
            ctx.lineTo(twX + wHalf, sy);
            if (i > 0) {
                const prevY = twSteps[i - 1];
                const prevW = 20 - (i - 1) * 3.5;
                ctx.moveTo(twX - prevW, prevY);
                ctx.lineTo(twX + wHalf, sy);
                ctx.moveTo(twX + prevW, prevY);
                ctx.lineTo(twX - wHalf, sy);
            }
        });
        ctx.moveTo(twX - 32, twTopY + 18);
        ctx.lineTo(twX + 32, twTopY + 18);
        ctx.moveTo(twX - 26, twTopY + 36);
        ctx.lineTo(twX + 26, twTopY + 36);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        [-30, 30].forEach(ix => {
            ctx.fillRect(twX + ix - 1.5, twTopY + 18, 3, 10);
            ctx.beginPath();
            ctx.arc(twX + ix, twTopY + 28, 2.5, 0, Math.PI * 2);
            ctx.fill();
        });

        // Cabos elétricos partindo para a rede externa (duas fases para a esquerda)
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(twX - 30, twTopY + 28);
        ctx.bezierCurveTo(twX - 50, twTopY + 33, 20, twTopY + 24, 0, twTopY + 28);
        ctx.moveTo(twX - 26, twTopY + 44);
        ctx.bezierCurveTo(twX - 46, twTopY + 49, 20, twTopY + 40, 0, twTopY + 44);
        ctx.stroke();

        // --------------------------------------------------------------------
        // HELPER FUNCTIONS (Setas, Chevrons e Badges)
        // --------------------------------------------------------------------
        function drawPipeArrow(cx, cy, dir, col) {
            ctx.save();
            ctx.translate(cx, cy);
            if (dir === 'up') ctx.rotate(-Math.PI / 2);
            else if (dir === 'down') ctx.rotate(Math.PI / 2);
            else if (dir === 'left') ctx.rotate(Math.PI);

            ctx.fillStyle = col;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(4.5, 0);
            ctx.lineTo(-4.5, -4);
            ctx.lineTo(-2, 0);
            ctx.lineTo(-4.5, 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        function drawWhiteBadge(bx, by, bw, bh, text) {
            ctx.save();
            ctx.beginPath();
            safeRoundRect(ctx, bx - bw / 2, by - bh / 2, bw, bh, 6);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.strokeStyle = '#93c5fd';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.fillStyle = '#0369a1';
            ctx.font = "bold 13px system-ui, sans-serif";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, bx, by);
            ctx.restore();
        }

        // --------------------------------------------------------------------
        // 3. BASES E FUNDAÇÕES DE CONCRETO
        // --------------------------------------------------------------------
        const plinthTgX = 185;
        const plinthTgW = 235;
        ctx.fillStyle = '#334155';
        ctx.fillRect(plinthTgX, yGround - 5, plinthTgW, 5);

        const plinthTowX = 500;
        const plinthTowW = 150;
        ctx.fillStyle = '#334155';
        ctx.fillRect(plinthTowX, yGround - 5, plinthTowW, 5);

        // Coordenadas das tubulações
        const pipeWellL_X = 120; // Poço de produção
        const pipeWellR_X = 770; // Poço de injeção
        const pipeHorizY = 114;  // Altura do eixo horizontal dos tubos
        const pipeOuterW = 14;   // Largura externa do tubo metálico
        const pipeLumenW = 9;    // Largura interna do lúmen

        // Conexões com os equipamentos:
        const turbInletX = 195;  // Flange de entrada da turbina
        const genOutletX = 415;  // Flange de saída de vapor do conjunto gerador
        const towInletX  = 512;  // Flange de entrada nas torres de resfriamento
        const towOutletX = 638;  // Flange de saída de água fria das torres

        // --------------------------------------------------------------------
        // 4. TUBULAÇÃO TRECHO 1: POÇO DE PRODUÇÃO -> ENTRADA DA TURBINA
        // --------------------------------------------------------------------
        // Casca metálica externa
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = pipeOuterW;
        ctx.lineCap = 'butt';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pipeWellL_X, 265);
        ctx.lineTo(pipeWellL_X, pipeHorizY);
        ctx.lineTo(turbInletX, pipeHorizY);
        ctx.stroke();

        // Lúmen interno (Vapor quente avermelhado / âmbar)
        ctx.strokeStyle = '#fee2e2';
        ctx.lineWidth = pipeLumenW;
        ctx.beginPath();
        ctx.moveTo(pipeWellL_X, 265);
        ctx.lineTo(pipeWellL_X, pipeHorizY);
        ctx.lineTo(turbInletX, pipeHorizY);
        ctx.stroke();

        // Flange na entrada da turbina
        ctx.fillStyle = '#475569';
        ctx.fillRect(turbInletX - 5, pipeHorizY - 10, 5, 20);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(turbInletX - 5, pipeHorizY - 10, 5, 20);

        // Filtro / Tela perfurada na base do poço (y = 250 a 268)
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(pipeWellL_X - 9, 250, 18, 18);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(pipeWellL_X - 9, 250, 18, 18);
        for (let r = 0; r < 3; r++) {
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(pipeWellL_X - 7, 253 + r * 5, 14, 2);
        }

        // Setas animadas no Trecho 1 (Vapor vermelho subindo e entrando na turbina com velocidade suave)
        const numArrowsV = 5;
        for (let i = 0; i < numArrowsV; i++) {
            const frac = (i / numArrowsV + tempo * 0.15 * flowRate) % 1;
            const ay = 255 - frac * 125;
            drawPipeArrow(pipeWellL_X, ay, 'up', '#ef4444');
        }
        const numArrowsH1 = 2;
        for (let i = 0; i < numArrowsH1; i++) {
            const frac = (i / numArrowsH1 + tempo * 0.15 * flowRate) % 1;
            const ax = (pipeWellL_X + 12) + frac * (turbInletX - pipeWellL_X - 18);
            drawPipeArrow(ax, pipeHorizY, 'right', '#ef4444');
        }

        // Rótulo didático sobre o tubo de vapor de entrada
        ctx.fillStyle = '#dc2626';
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Vapor (~240°C)', (pipeWellL_X + turbInletX) / 2 - 4, pipeHorizY - 12);

        // --------------------------------------------------------------------
        // 5. CONJUNTO TURBINA A VAPOR E GERADOR ELÉTRICO
        // --------------------------------------------------------------------
        // Pés de suporte metálicos estruturais ancorados no solo
        ctx.fillStyle = '#1e293b';
        [turbInletX + 14, 288, 332, genOutletX - 12].forEach(fx => {
            ctx.fillRect(fx - 3, yGround - 8, 6, 8);
        });

        // A. TURBINA A VAPOR (Esquerda: corte cônico com palhetas de expansão)
        const turbBoxX = turbInletX;
        const turbBoxY = 90;
        const turbBoxW = 100;
        const turbBoxH = 46;

        // Carcaça externa da turbina
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        safeRoundRect(ctx, turbBoxX, turbBoxY, turbBoxW, turbBoxH, 6);
        ctx.fill();
        ctx.stroke();

        // Câmara interna de expansão de vapor (fundo escuro de alto contraste)
        const innerTx = turbBoxX + 6;
        const innerTy = turbBoxY + 6;
        const innerTw = turbBoxW - 12;
        const innerTh = turbBoxH - 12;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        safeRoundRect(ctx, innerTx, innerTy, innerTw, innerTh, 4);
        ctx.fill();

        // Câmara cônica de expansão (alargando da esquerda para a direita)
        ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
        ctx.beginPath();
        ctx.moveTo(innerTx + 4, pipeHorizY - 8);
        ctx.lineTo(innerTx + innerTw - 4, pipeHorizY - 15);
        ctx.lineTo(innerTx + innerTw - 4, pipeHorizY + 15);
        ctx.lineTo(innerTx + 4, pipeHorizY + 8);
        ctx.closePath();
        ctx.fill();

        // Palhetas curvas rotativas da turbina (estágios de expansão crescente)
        const bladesCount = 6;
        for (let b = 0; b < bladesCount; b++) {
            const bx = innerTx + 10 + b * 12.5;
            const bH = 12 + b * 3.8;
            const by = pipeHorizY - bH / 2;
            const bladeAngle = Math.sin(tempo * velRot + b * 0.9);

            ctx.fillStyle = (b % 2 === 0) ? '#cbd5e1' : '#94a3b8';
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(bx - 2, by);
            ctx.lineTo(bx + 3, by + bH / 2 + bladeAngle * 2.5);
            ctx.lineTo(bx - 2, by + bH);
            ctx.lineTo(bx - 4, by + bH / 2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        // Partículas dinâmicas de vapor expandindo pela turbina
        for (let p = 0; p < 4; p++) {
            const frac = (tempo * 0.9 * velRot + p * 0.25) % 1;
            const px = innerTx + 6 + frac * (innerTw - 12);
            const py = pipeHorizY + Math.sin(tempo * 6 + p * 2) * (5 + frac * 8);
            const pr = 1.2 + frac * 1.5;
            ctx.fillStyle = 'rgba(254, 202, 202, 0.85)';
            ctx.beginPath();
            ctx.arc(px, py, pr, 0, Math.PI * 2);
            ctx.fill();
        }

        // B. EIXO DE TRANSMISSÃO E ACOPLAMENTO MECÂNICO (Centro)
        const coupX = turbBoxX + turbBoxW;
        const coupW = 20;
        ctx.fillStyle = '#475569';
        ctx.fillRect(coupX, pipeHorizY - 3, coupW, 6);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        ctx.strokeRect(coupX, pipeHorizY - 3, coupW, 6);

        // Mancal de apoio no centro do acoplamento
        ctx.fillStyle = '#64748b';
        ctx.fillRect(coupX + 6, pipeHorizY - 1, 8, yGround - pipeHorizY - 4);
        ctx.fillStyle = '#334155';
        ctx.fillRect(coupX + 4, pipeHorizY - 4, 12, 5);

        // C. GERADOR ELÉTRICO (Direita)
        const genBoxX = coupX + coupW;
        const genBoxY = 90;
        const genBoxW = genOutletX - genBoxX;
        const genBoxH = 46;

        // Carcaça metálica cinza escuro do gerador
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        safeRoundRect(ctx, genBoxX, genBoxY, genBoxW, genBoxH, 6);
        ctx.fill();
        ctx.stroke();

        // Aletas de resfriamento do estator (ranhuras horizontais)
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.8;
        for (let r = 0; r < 5; r++) {
            const ry = genBoxY + 8 + r * 6.5;
            ctx.beginPath();
            ctx.moveTo(genBoxX + 6, ry);
            ctx.lineTo(genBoxX + genBoxW - 6, ry);
            ctx.stroke();
        }

        // Núcleo do rotor eletromagnético central (brilho eletromagnético animado)
        const coreX = genBoxX + 16;
        const coreY = pipeHorizY - 8;
        const coreW = genBoxW - 32;
        const coreH = 16;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(coreX, coreY, coreW, coreH);

        const gradRotor = ctx.createLinearGradient(coreX, 0, coreX + coreW, 0);
        gradRotor.addColorStop(0, '#f59e0b');
        gradRotor.addColorStop(0.5, '#fef08a');
        gradRotor.addColorStop(1, '#f59e0b');
        ctx.fillStyle = gradRotor;
        ctx.beginPath();
        ctx.ellipse(coreX + coreW / 2, pipeHorizY, coreW / 2 - 2, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Buchas isoladoras verticais de cerâmica no topo do gerador
        const genBushX1 = genBoxX + 22;
        const genBushX2 = genBoxX + genBoxW - 22;
        const bushTopY = genBoxY - 20;

        [genBushX1, genBushX2].forEach(bx => {
            ctx.fillStyle = '#64748b';
            ctx.fillRect(bx - 4, genBoxY - 3, 8, 4);
            for (let d = 0; d < 4; d++) {
                const dy = genBoxY - 6 - d * 3.5;
                ctx.fillStyle = (d % 2 === 0) ? '#cbd5e1' : '#94a3b8';
                ctx.fillRect(bx - 5.5, dy, 11, 2.5);
            }
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(bx - 1.5, bushTopY, 3, 5);
            ctx.beginPath();
            ctx.arc(bx, bushTopY, 3, 0, Math.PI * 2);
            ctx.fill();
        });

        // Cabos elétricos partindo das buchas do gerador para a torre de transmissão (dois fios distintos e paralelos)
        const towConX1 = twX + 30; // Isolador superior da torre (x = 102)
        const towConY1 = twTopY + 28; // y = 76
        const towConX2 = twX + 26; // Isolador inferior da torre (x = 98)
        const towConY2 = twTopY + 44; // y = 92

        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        // Fio 1: Sai da bucha direita (genBushX2) até o isolador superior da torre com caimento suave
        ctx.moveTo(genBushX2, bushTopY);
        ctx.quadraticCurveTo((genBushX2 + towConX1) / 2, bushTopY + 6, towConX1, towConY1);
        // Fio 2: Sai da bucha esquerda (genBushX1) até o isolador inferior da torre com caimento suave
        ctx.moveTo(genBushX1, bushTopY);
        ctx.quadraticCurveTo((genBushX1 + towConX2) / 2, bushTopY + 14, towConX2, towConY2);
        ctx.stroke();

        // Rótulo limpo sem setas/chevrons de sentido de energia
        ctx.fillStyle = '#0284c7';
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Linhas de transmissão', 210, 48);

        // Flange na saída do conjunto (para o condensador)
        ctx.fillStyle = '#475569';
        ctx.fillRect(genOutletX, pipeHorizY - 10, 5, 20);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(genOutletX, pipeHorizY - 10, 5, 20);

        // Badge branco nítido: "Turbina e gerador"
        drawWhiteBadge((turbBoxX + genOutletX) / 2, 162, 136, 26, 'Turbina e gerador');

        // --------------------------------------------------------------------
        // 6. TUBULAÇÃO TRECHO 2: SAÍDA DO CONJUNTO -> TORRES DE RESFRIAMENTO
        // --------------------------------------------------------------------
        // Tubo externo de exaustão de vapor
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = pipeOuterW;
        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.moveTo(genOutletX + 5, pipeHorizY);
        ctx.lineTo(towInletX, pipeHorizY);
        ctx.stroke();

        // Lúmen interno (Vapor em resfriamento: tom púrpura/lavanda)
        ctx.strokeStyle = '#fae8ff';
        ctx.lineWidth = pipeLumenW;
        ctx.beginPath();
        ctx.moveTo(genOutletX + 5, pipeHorizY);
        ctx.lineTo(towInletX, pipeHorizY);
        ctx.stroke();

        // Flange de entrada nas torres
        ctx.fillStyle = '#475569';
        ctx.fillRect(towInletX - 5, pipeHorizY - 10, 5, 20);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(towInletX - 5, pipeHorizY - 10, 5, 20);

        // Setas animadas no Trecho 2 (Vapor de exaustão em tom púrpura/violeta com velocidade suave)
        const numArrowsH2 = 2;
        for (let i = 0; i < numArrowsH2; i++) {
            const frac = (i / numArrowsH2 + tempo * 0.15 * flowRate) % 1;
            const ax = (genOutletX + 10) + frac * (towInletX - genOutletX - 20);
            drawPipeArrow(ax, pipeHorizY, 'right', '#c026d3');
        }

        // Rótulo didático sobre o tubo de exaustão
        ctx.fillStyle = '#9333ea';
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Vapor p/ resfriar', (genOutletX + towInletX) / 2, pipeHorizY - 11);

        // --------------------------------------------------------------------
        // 7. TORRES DE RESFRIAMENTO (CONDENSADORAS)
        // --------------------------------------------------------------------
        const tow1X = 540;
        const tow2X = 610;

        // Tubo de passagem pelo interior do conjunto das torres
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = pipeOuterW;
        ctx.beginPath();
        ctx.moveTo(towInletX, pipeHorizY);
        ctx.lineTo(towOutletX, pipeHorizY);
        ctx.stroke();

        // Lúmen com gradiente de condensação (Púrpura -> Azul ciano)
        const gradCond = ctx.createLinearGradient(towInletX, 0, towOutletX, 0);
        gradCond.addColorStop(0, '#fae8ff');
        gradCond.addColorStop(0.5, '#c084fc');
        gradCond.addColorStop(1, '#e0f2fe');
        ctx.strokeStyle = gradCond;
        ctx.lineWidth = pipeLumenW;
        ctx.beginPath();
        ctx.moveTo(towInletX, pipeHorizY);
        ctx.lineTo(towOutletX, pipeHorizY);
        ctx.stroke();

        // Setas de transição nas torres (de púrpura para azul)
        drawPipeArrow(560, pipeHorizY, 'right', '#a855f7');
        drawPipeArrow(590, pipeHorizY, 'right', '#38bdf8');

        // Desenho das 2 torres de resfriamento
        [tow1X, tow2X].forEach(cx => {
            const bW = 52;
            const bY = 96;
            const tH = 40;

            // Base cilíndrica/trapezoidal da torre
            ctx.fillStyle = '#94a3b8';
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1.5;
            safeRoundRect(ctx, cx - bW / 2, bY, bW, tH, 4);
            ctx.fill();
            ctx.stroke();

            // Chaminé superior
            const cW = 26;
            const cTop = 70;
            ctx.fillStyle = '#64748b';
            ctx.fillRect(cx - cW / 2, cTop, cW, bY - cTop);
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1;
            ctx.strokeRect(cx - cW / 2, cTop, cW, bY - cTop);

            // Borda do topo da chaminé
            ctx.fillStyle = '#334155';
            ctx.fillRect(cx - cW / 2 - 2, cTop, cW + 4, 3);
        });

        // Plumas de vapor de água ascendentes
        function drawVaporCloud(cx, cy, tOffset) {
            ctx.save();
            const puffTime = tempo * 1.5 + tOffset;
            const waveY = Math.sin(puffTime) * 3;
            ctx.fillStyle = '#7dd3fc';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1;

            const puffs = [
                { dx: -13, dy: waveY + 2, r: 12 },
                { dx: 0, dy: waveY - 6, r: 15 },
                { dx: 13, dy: waveY + 3, r: 11 }
            ];
            puffs.forEach(p => {
                ctx.beginPath();
                ctx.arc(cx + p.dx, cy + p.dy, p.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            });
            ctx.restore();
        }

        drawVaporCloud(tow1X, 56, 0);
        drawVaporCloud(tow2X, 54, 1.4);

        // Rótulo: "Vapor" centralizado acima das torres
        ctx.fillStyle = '#0284c7';
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Vapor', (tow1X + tow2X) / 2, 42);

        // Badge inferior: "Torres de resfriamento"
        drawWhiteBadge((tow1X + tow2X) / 2, 162, 156, 26, 'Torres de resfriamento');

        // --------------------------------------------------------------------
        // 8. TUBULAÇÃO TRECHO 3: SAÍDA DAS TORRES -> POÇO DE INJEÇÃO
        // --------------------------------------------------------------------
        // Flange na saída das torres
        ctx.fillStyle = '#475569';
        ctx.fillRect(towOutletX, pipeHorizY - 10, 5, 20);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(towOutletX, pipeHorizY - 10, 5, 20);

        // Casca metálica externa do tubo de retorno e poço de injeção
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = pipeOuterW;
        ctx.lineCap = 'butt';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(towOutletX + 5, pipeHorizY);
        ctx.lineTo(pipeWellR_X, pipeHorizY);
        ctx.lineTo(pipeWellR_X, 285);
        ctx.stroke();

        // Lúmen interno (Água líquida fria / azul celeste límpido)
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = pipeLumenW;
        ctx.beginPath();
        ctx.moveTo(towOutletX + 5, pipeHorizY);
        ctx.lineTo(pipeWellR_X, pipeHorizY);
        ctx.lineTo(pipeWellR_X, 285);
        ctx.stroke();

        // Difusor perfurado de injeção no aquífero (y = 270 a 288)
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(pipeWellR_X - 9, 270, 18, 18);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(pipeWellR_X - 9, 270, 18, 18);
        for (let r = 0; r < 3; r++) {
            ctx.fillStyle = '#0284c7';
            ctx.fillRect(pipeWellR_X - 7, 273 + r * 5, 14, 2);
        }

        // Setas animadas no Trecho 3 (Água resfriada azul avançando e descendo com velocidade suave)
        const numArrowsH3 = 2;
        for (let i = 0; i < numArrowsH3; i++) {
            const frac = (i / numArrowsH3 + tempo * 0.15 * flowRate) % 1;
            const ax = (towOutletX + 12) + frac * (pipeWellR_X - towOutletX - 22);
            drawPipeArrow(ax, pipeHorizY, 'right', '#0284c7');
        }
        for (let i = 0; i < numArrowsV; i++) {
            const frac = (i / numArrowsV + tempo * 0.15 * flowRate) % 1;
            const ay = (pipeHorizY + 12) + frac * (285 - pipeHorizY - 22);
            drawPipeArrow(pipeWellR_X, ay, 'down', '#0284c7');
        }

        // Rótulo didático sobre o tubo de água fria
        ctx.fillStyle = '#0284c7';
        ctx.font = "bold 11.5px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Água resfriada (~50°C)', (towOutletX + pipeWellR_X) / 2, pipeHorizY - 11);

        // --------------------------------------------------------------------
        // 9. RÓTULOS SUBSOLO DOS POÇOS
        // --------------------------------------------------------------------
        // Rótulo vertical esquerdo: "Vapor"
        ctx.save();
        ctx.translate(pipeWellL_X - 18, 205);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Vapor', 0, 0);
        ctx.restore();

        // Rótulo direito: "Poço de injeção"
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 13.5px system-ui, sans-serif";
        ctx.textAlign = 'right';
        ctx.fillText('Poço', pipeWellR_X - 14, 195);
        ctx.fillText('de', pipeWellR_X - 14, 210);
        ctx.fillText('injeção', pipeWellR_X - 14, 225);

        // Rótulo vertical direito: "Água de retorno"
        ctx.save();
        ctx.translate(pipeWellR_X + 22, 205);
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 14px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Água de retorno', 0, 0);
        ctx.restore();

        ctx.restore();
    }

    // ========================================================================
    // MODO 5: USINA EÓLICA (PÁS, NACELE, TORRE, TRANSFORMADOR E CONSUMIDOR)
    // ========================================================================
    function renderUsinaEolica(W, H) {
        const S = W / 880;
        ctx.save();
        ctx.scale(S, 1);
        const VW = 880;

        const pElecMW = calcEolicaPower(ventoVel);
        // Velocidade angular de rotação das pás proporcional à velocidade do vento
        const rotSpeed = (ventoVel < 3.0) ? 0.003 : (0.012 + (ventoVel / 12) * 0.045);
        eolicaRotorAngle += rotSpeed;
        const numCasas = Math.round(pElecMW * 1330);

        const yGround = 345;

        // --------------------------------------------------------------------
        // 0. CÉU, COLINAS E HORIZONTE DE FUNDO
        // --------------------------------------------------------------------
        // Céu suave e límpido
        const gradSky = ctx.createLinearGradient(0, 0, 0, yGround);
        gradSky.addColorStop(0, '#f8fafc');
        gradSky.addColorStop(0.6, '#f1f5f9');
        gradSky.addColorStop(1, '#e2e8f0');
        ctx.fillStyle = gradSky;
        ctx.fillRect(0, 0, VW, yGround);

        // Colinas verdes suaves no horizonte
        ctx.fillStyle = '#bbf7d0';
        ctx.beginPath();
        ctx.moveTo(0, yGround);
        ctx.quadraticCurveTo(200, 315, 420, yGround);
        ctx.lineTo(0, yGround);
        ctx.fill();

        ctx.fillStyle = '#86efac';
        ctx.beginPath();
        ctx.moveTo(380, yGround);
        ctx.quadraticCurveTo(550, 310, 720, yGround);
        ctx.lineTo(380, yGround);
        ctx.fill();

        // Camada do Solo (Subsolo)
        ctx.fillStyle = '#65a30d';
        ctx.fillRect(0, yGround, VW, 5); // Grama verde viva
        ctx.fillStyle = '#4d7c0f';
        ctx.fillRect(0, yGround + 4, VW, 3);

        const gradEarth = ctx.createLinearGradient(0, yGround + 7, 0, 380);
        gradEarth.addColorStop(0, '#78350f');
        gradEarth.addColorStop(1, '#451a03');
        ctx.fillStyle = gradEarth;
        ctx.fillRect(0, yGround + 7, VW, 380 - (yGround + 7));

        // --------------------------------------------------------------------
        // 1. TÍTULO: TURBINA EÓLICA (ESTILO EDITORIAL FIEL À IMAGEM)
        // --------------------------------------------------------------------
        ctx.textAlign = 'right';
        ctx.fillStyle = '#64748b';
        ctx.font = "bold 22px system-ui, sans-serif";
        ctx.fillText('TURBINA', 840, 42);

        ctx.fillStyle = '#1e3a8a';
        ctx.font = "bold 34px system-ui, sans-serif";
        ctx.fillText('EÓLICA', 840, 76);

        // Helper para linhas de chamada técnica (Callout Leader Lines)
        function drawCallout(x1, y1, x2, y2, x3, text, align = 'left') {
            ctx.save();
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.lineTo(x3, y2);
            ctx.stroke();

            // Ponto indicador
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.arc(x1, y1, 2.2, 0, Math.PI * 2);
            ctx.fill();

            // Texto da chamada
            ctx.fillStyle = '#0f172a';
            ctx.font = "bold 11px system-ui, sans-serif";
            ctx.textAlign = align;
            ctx.textBaseline = 'middle';
            const tx = (align === 'left') ? x3 + 5 : x3 - 5;
            ctx.fillText(text, tx, y2);
            ctx.restore();
        }

        // --------------------------------------------------------------------
        // 2. VENTO: SETAS E FILETES HORIZONTAIS DE AR (À ESQUERDA)
        // --------------------------------------------------------------------
        const windYLevels = [55, 95, 140, 185];
        windYLevels.forEach((wy, idx) => {
            const arrowW = 60;
            const arrowH = 14;
            const wx = 50 + Math.sin(tempo * 2 + idx) * 8;

            // Corpo da seta com gradiente ciano suave
            const gradWind = ctx.createLinearGradient(wx, 0, wx + arrowW, 0);
            gradWind.addColorStop(0, 'rgba(186, 230, 253, 0.2)');
            gradWind.addColorStop(0.7, '#38bdf8');
            gradWind.addColorStop(1, '#0284c7');
            ctx.fillStyle = gradWind;

            ctx.beginPath();
            ctx.moveTo(wx, wy - arrowH / 2);
            ctx.lineTo(wx + arrowW - 14, wy - arrowH / 2);
            ctx.lineTo(wx + arrowW - 14, wy - arrowH);
            ctx.lineTo(wx + arrowW, wy);
            ctx.lineTo(wx + arrowW - 14, wy + arrowH);
            ctx.lineTo(wx + arrowW - 14, wy + arrowH / 2);
            ctx.lineTo(wx, wy + arrowH / 2);
            ctx.closePath();
            ctx.fill();
        });

        // Rótulo VENTO centralizado
        ctx.fillStyle = '#0f172a';
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('VENTO', 75, 122);

        // Filetes de ar animados soprando em direção às pás
        if (ventoVel >= 3.0) {
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
            ctx.lineWidth = 1.2;
            for (let l = 0; l < 5; l++) {
                const lx = (tempo * ventoVel * 12 + l * 45) % 190;
                const ly = 45 + l * 34;
                ctx.beginPath();
                ctx.moveTo(lx, ly);
                ctx.lineTo(lx + 25, ly);
                ctx.stroke();
            }
        }

        // --------------------------------------------------------------------
        // 3. TORRE EÓLICA E FUNDAÇÃO (TUBULAR STEEL TOWER)
        // --------------------------------------------------------------------
        const towerTopX = 296;
        const towerTopY = 126;
        const towerBaseX = 296;
        const towerBaseY = yGround;
        const topRadius = 11;
        const baseRadius = 23;

        // Bloco de fundação em concreto no solo
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(towerBaseX - baseRadius - 8, towerBaseY - 6, (baseRadius + 8) * 2, 7);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(towerBaseX - baseRadius - 8, towerBaseY - 6, (baseRadius + 8) * 2, 7);

        // Corpo exterior cônico da torre metálica
        const gradTower = ctx.createLinearGradient(towerBaseX - baseRadius, 0, towerBaseX + baseRadius, 0);
        gradTower.addColorStop(0, '#f1f5f9');
        gradTower.addColorStop(0.3, '#ffffff');
        gradTower.addColorStop(0.7, '#e2e8f0');
        gradTower.addColorStop(1, '#94a3b8');
        ctx.fillStyle = gradTower;
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(towerTopX - topRadius, towerTopY);
        ctx.lineTo(towerBaseX - baseRadius, towerBaseY);
        ctx.lineTo(towerBaseX + baseRadius, towerBaseY);
        ctx.lineTo(towerTopX + topRadius, towerTopY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Janela de corte vertical interno na torre (Cutaway shaft)
        const cutTopW = 10;
        const cutBaseW = 18;
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(towerTopX - cutTopW / 2, towerTopY + 12);
        ctx.lineTo(towerBaseX - cutBaseW / 2, towerBaseY - 14);
        ctx.lineTo(towerBaseX + cutBaseW / 2, towerBaseY - 14);
        ctx.lineTo(towerTopX + cutTopW / 2, towerTopY + 12);
        ctx.closePath();
        ctx.fill();

        // --------------------------------------------------------------------
        // 4. CABOS DE ENERGIA INTERNOS (DESCENDO PELA TORRE)
        // --------------------------------------------------------------------
        const cableTopX = 296;
        const cableTopY = 120;
        const cableBaseY = towerBaseY - 12; // 318
        const transX = 390;
        const transY = yGround - 34; // 311
        const transW = 48;
        const transH = 28;
        const pylonBaseX = 525;
        const pylonTopY = 215;
        const houseDistrictY = 220;
        const distPoleX = 642;

        // Função auxiliar para desenhar chevrons direcionais de corrente
        function drawFlowChevron(cx, cy, dir, col, sz) {
            sz = sz || 4;
            ctx.save();
            ctx.translate(cx, cy);
            if (dir === 'down') ctx.rotate(Math.PI / 2);
            else if (dir === 'up') ctx.rotate(-Math.PI / 2);
            else if (dir === 'left') ctx.rotate(Math.PI);
            ctx.fillStyle = col || '#ffffff';
            ctx.strokeStyle = '#d97706';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(sz, 0);
            ctx.lineTo(-sz, -sz * 0.85);
            ctx.lineTo(-sz * 0.3, 0);
            ctx.lineTo(-sz, sz * 0.85);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        // Canaleta / Cabo de cobre dourado descendo pela torre e correndo até a entrada do transformador
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(310, 116);
        ctx.quadraticCurveTo(cableTopX, 116, cableTopX, towerTopY + 12);
        ctx.lineTo(cableTopX, cableBaseY);
        ctx.lineTo(transX, cableBaseY);
        ctx.stroke();

        // Núcleo brilhante do cabo
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // --------------------------------------------------------------------
        // 5. NACELE E CÂMARA DE CORTE (GEARBOX + GERADOR)
        // --------------------------------------------------------------------
        const nacX = 212;
        const nacY = 88;
        const nacW = 114;
        const nacH = 40;

        // Flange giratória de azimute (Yaw ring) no topo da torre
        ctx.fillStyle = '#64748b';
        ctx.fillRect(towerTopX - topRadius - 2, towerTopY - 4, (topRadius + 2) * 2, 5);

        // Carcaça externa da nacele
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        safeRoundRect(ctx, nacX, nacY, nacW, nacH, 7);
        ctx.fill();
        ctx.stroke();

        // Câmara interna de inspeção mecânica (fundo escuro)
        const inNacX = nacX + 16;
        const inNacY = nacY + 5;
        const inNacW = nacW - 22;
        const inNacH = nacH - 10;
        ctx.fillStyle = '#0f172a';
        safeRoundRect(ctx, inNacX, inNacY, inNacW, inNacH, 4);
        ctx.fill();

        // Eixo de baixa velocidade (Low-speed shaft) ligando o cubo à caixa de engrenagens
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(nacX - 4, 105, 26, 6);

        // A. CAIXA DE ENGRENAGENS (ROTOR MULTIPLICADOR)
        const gearX = nacX + 22;
        const gearY = 96;
        const gearW = 30;
        const gearH = 24;

        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1;
        safeRoundRect(ctx, gearX, gearY, gearW, gearH, 3);
        ctx.fill();
        ctx.stroke();

        // Engrenagem giratória visível dentro da caixa
        ctx.save();
        ctx.translate(gearX + gearW / 2, gearY + gearH / 2);
        ctx.rotate(eolicaRotorAngle);
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 0.8;
        for (let g = 0; g < 6; g++) {
            ctx.rotate(Math.PI / 3);
            ctx.fillRect(-2, -8, 4, 16);
        }
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Eixo de alta velocidade acoplando a caixa ao gerador
        ctx.fillStyle = '#64748b';
        ctx.fillRect(gearX + gearW, 106, 10, 4);

        // B. GERADOR ELÉTRICO
        const genX = gearX + gearW + 10;
        const genY = 95;
        const genW = 38;
        const genH = 26;

        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.2;
        safeRoundRect(ctx, genX, genY, genW, genH, 3);
        ctx.fill();
        ctx.stroke();

        // Ranhuras do estator do gerador
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        for (let r = 0; r < 4; r++) {
            const ry = genY + 5 + r * 5;
            ctx.beginPath();
            ctx.moveTo(genX + 4, ry);
            ctx.lineTo(genX + genW - 4, ry);
            ctx.stroke();
        }

        // Núcleo com indução eletromagnética pulsante (brilho proporcional à potência)
        if (pElecMW > 0.05) {
            const glowAlpha = 0.35 + Math.sin(tempo * 6) * 0.25;
            ctx.fillStyle = `rgba(245, 158, 11, ${glowAlpha})`;
            ctx.beginPath();
            ctx.ellipse(genX + genW / 2, genY + genH / 2, genW / 2 - 6, 4, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // --------------------------------------------------------------------
        // 6. CUBO E PÁS GIRATÓRIAS (ROTOR BLADES)
        // --------------------------------------------------------------------
        const hubX = 208;
        const hubY = 108;
        const bladeRadius = 88;
        const bladeMaxW = 7.5;

        // Função auxiliar de desenho de uma pá aerodinâmica com perfil aerofólio e sombra
        function drawAerofoilBlade(angle) {
            ctx.save();
            ctx.translate(hubX, hubY);
            ctx.rotate(angle);

            // Bordo de ataque e perfil de sucção (claro)
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(0, -3.5);
            ctx.quadraticCurveTo(bladeRadius * 0.28, -bladeMaxW, bladeRadius, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Bordo de fuga e perfil de pressão (sombra cinza suave)
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath();
            ctx.moveTo(0, 3.5);
            ctx.quadraticCurveTo(bladeRadius * 0.28, bladeMaxW * 0.75, bladeRadius, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.restore();
        }

        // Desenhar as 3 pás espaçadas em 120° (2π/3 radianos)
        drawAerofoilBlade(eolicaRotorAngle);
        drawAerofoilBlade(eolicaRotorAngle + (Math.PI * 2) / 3);
        drawAerofoilBlade(eolicaRotorAngle + (Math.PI * 4) / 3);

        // Ogiva / Nariz do Cubo do Rotor (Nose cone aerodinâmico)
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(hubX + 2, hubY - 11);
        ctx.quadraticCurveTo(hubX - 22, hubY, hubX + 2, hubY + 11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // --------------------------------------------------------------------
        // 7. OPERADOR / ENGENHEIRO TÉCNICO NO SOLO (COM TABLET E CAPACETE)
        // --------------------------------------------------------------------
        const opX = 246;
        const opY = yGround - 32;

        // Corpo / Pernas
        ctx.fillStyle = '#1e3a8a'; // Calça de trabalho azul
        ctx.fillRect(opX - 4, opY + 20, 4, 12);
        ctx.fillRect(opX + 1, opY + 20, 4, 12);

        // Colete refletivo amarelo/laranja
        ctx.fillStyle = '#facc15';
        ctx.fillRect(opX - 6, opY + 9, 13, 12);
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(opX - 4, opY + 12, 9, 3);

        // Cabeça e Capacete de Segurança
        ctx.fillStyle = '#fed7aa'; // Rosto
        ctx.beginPath();
        ctx.arc(opX, opY + 5, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#eab308'; // Capacete
        ctx.beginPath();
        ctx.arc(opX, opY + 3.5, 5.5, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(opX - 6.5, opY + 2.5, 13, 2);

        // Prancheta / Tablet de monitoramento
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(opX - 8, opY + 14, 6, 7);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(opX - 8, opY + 14, 6, 7);

        // Árvores no entorno da torre
        function drawTree(tx, ty, r, col) {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(tx - 2, ty, 4, yGround - ty);
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(tx, ty - r * 0.4, r, 0, Math.PI * 2);
            ctx.fill();
        }
        drawTree(165, yGround - 22, 14, '#15803d');
        drawTree(145, yGround - 16, 10, '#166534');

        // --------------------------------------------------------------------
        // 8. TRANSFORMADOR ELEVADOR DE TENSÃO
        // --------------------------------------------------------------------
        // Base de concreto do transformador
        ctx.fillStyle = '#64748b';
        ctx.fillRect(transX - 4, yGround - 6, transW + 8, 6);

        // Tanque metálico do transformador
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        safeRoundRect(ctx, transX, transY, transW, transH, 3);
        ctx.fill();
        ctx.stroke();

        // Aletas de resfriamento do transformador
        for (let f = 0; f < 5; f++) {
            const fx = transX + 6 + f * 8.5;
            ctx.fillStyle = '#64748b';
            ctx.fillRect(fx, transY + 2, 2.5, transH - 4);
        }

        // Buchas isoladoras no topo do transformador
        [transX + 12, transX + transW - 12].forEach(bx => {
            ctx.fillStyle = '#475569';
            ctx.fillRect(bx - 2.5, transY - 8, 5, 8);
            ctx.beginPath();
            ctx.arc(bx, transY - 8, 2, 0, Math.PI * 2);
            ctx.fill();
        });

        // Selo / Símbolo de Alta Tensão / Raio (badge de passagem do cabo)
        const badgeX = transX + transW + 18;
        const badgeY = cableBaseY;
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(badgeX, badgeY, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Raio relâmpago de energia dentro do selo
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(badgeX + 1, badgeY - 7);
        ctx.lineTo(badgeX - 4, badgeY);
        ctx.lineTo(badgeX, badgeY);
        ctx.lineTo(badgeX - 2, badgeY + 7);
        ctx.lineTo(badgeX + 4, badgeY - 1);
        ctx.lineTo(badgeX, badgeY - 1);
        ctx.closePath();
        ctx.fill();

        // Conduto de alta tensão saindo do transformador, passando pelo selo ⚡ e subindo pela torre de transmissão
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(transX + transW, cableBaseY);
        ctx.lineTo(pylonBaseX, cableBaseY);
        ctx.lineTo(pylonBaseX, pylonTopY + 35);
        ctx.lineTo(pylonBaseX + 27, pylonTopY + 35);
        ctx.stroke();

        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // --------------------------------------------------------------------
        // 9. TORRE DE TRANSMISSÃO EM TRELIÇA METÁLICA
        // --------------------------------------------------------------------
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;

        // Montantes principais da torre de transmissão
        ctx.beginPath();
        ctx.moveTo(pylonBaseX - 18, yGround);
        ctx.lineTo(pylonBaseX - 5, pylonTopY);
        ctx.lineTo(pylonBaseX + 5, pylonTopY);
        ctx.lineTo(pylonBaseX + 18, yGround);
        ctx.stroke();

        // Travessas e contraventamentos em X
        const pylonSteps = [yGround - 24, yGround - 50, yGround - 76, yGround - 98];
        pylonSteps.forEach((sy, idx) => {
            const wHalf = 16 - idx * 3.2;
            ctx.beginPath();
            ctx.moveTo(pylonBaseX - wHalf, sy);
            ctx.lineTo(pylonBaseX + wHalf, sy);
            if (idx > 0) {
                const prevY = pylonSteps[idx - 1];
                const prevW = 16 - (idx - 1) * 3.2;
                ctx.moveTo(pylonBaseX - prevW, prevY);
                ctx.lineTo(pylonBaseX + wHalf, sy);
                ctx.moveTo(pylonBaseX + prevW, prevY);
                ctx.lineTo(pylonBaseX - wHalf, sy);
            }
            ctx.stroke();
        });

        // Cruzetas superiores e isoladores
        ctx.beginPath();
        ctx.moveTo(pylonBaseX - 25, pylonTopY + 16);
        ctx.lineTo(pylonBaseX + 25, pylonTopY + 16);
        ctx.moveTo(pylonBaseX - 27, pylonTopY + 35);
        ctx.lineTo(pylonBaseX + 27, pylonTopY + 35);
        ctx.stroke();

        // Isoladores de suspensão na ponta das cruzetas
        const wireTowerX = pylonBaseX + 27;
        const wireTowerY = pylonTopY + 43;
        ctx.fillStyle = '#64748b';
        ctx.fillRect(wireTowerX - 1.5, pylonTopY + 35, 3, 7);
        ctx.beginPath();
        ctx.arc(wireTowerX, wireTowerY, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // --------------------------------------------------------------------
        // 10. POSTE DE DISTRIBUIÇÃO E CONEXÕES ELÉTRICAS DIRETAS ÀS RESIDÊNCIAS
        // --------------------------------------------------------------------
        // A. Poste de distribuição residencial
        ctx.fillStyle = '#78350f';
        ctx.fillRect(distPoleX - 2, 185, 4, yGround - 185);

        // Cruzeta do poste
        ctx.fillStyle = '#92400e';
        ctx.fillRect(distPoleX - 10, 190, 20, 3.5);

        // Isoladores do poste
        const wirePoleX = distPoleX - 8;
        const wirePoleY = 190;
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(wirePoleX - 1, 187, 2.5, 3);
        ctx.fillRect(distPoleX + 6.5, 187, 2.5, 3);

        // Transformador de distribuição de poste (Can-type)
        ctx.fillStyle = '#64748b';
        ctx.fillRect(distPoleX + 2, 196, 7, 12);
        ctx.beginPath();
        ctx.arc(distPoleX + 5.5, 196, 3.5, Math.PI, 0);
        ctx.fill();

        // B. Linha de transmissão aérea (Torre -> Poste com curvatura de catenária)
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(wireTowerX, wireTowerY);
        ctx.quadraticCurveTo((wireTowerX + wirePoleX) / 2, wireTowerY + 8, wirePoleX, wirePoleY);
        ctx.stroke();

        // Linha secundária de transmissão
        ctx.beginPath();
        ctx.moveTo(wireTowerX, wireTowerY + 3);
        ctx.quadraticCurveTo((wireTowerX + wirePoleX) / 2, wireTowerY + 11, wirePoleX + 15, wirePoleY);
        ctx.stroke();

        // C. Ramais de ligação aérea conectando DIRETAMENTE às Residências
        const h1X = 665;
        const h1Y = 192;
        const h2X = 708;
        const h2Y = 175;
        const h3X = 746;
        const h3Y = 188;

        // Fios aéreos de baixa tensão chegando e conectando nas residências
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;

        // 1. Ramal Poste -> Casa 1 (mastro de entrada no telhado)
        ctx.beginPath();
        ctx.moveTo(distPoleX + 8, 198);
        ctx.quadraticCurveTo((distPoleX + h1X) / 2, 196, h1X + 4, h1Y - 10);
        ctx.stroke();

        // Mastro e eletroduto de entrada da Casa 1
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(h1X + 4, h1Y - 10);
        ctx.lineTo(h1X + 4, h1Y);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(h1X + 4, h1Y - 10, 2, 0, Math.PI * 2);
        ctx.fill();

        // 2. Ramal Casa 1 -> Prédio Central (Casa 2)
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(h1X + 4, h1Y - 8);
        ctx.quadraticCurveTo((h1X + h2X) / 2, 180, h2X + 3, h2Y + 4);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(h2X + 3, h2Y + 4, 2, 0, Math.PI * 2);
        ctx.fill();

        // 3. Ramal Prédio Central -> Casa 3 (mastro no telhado)
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(h2X + 3, h2Y + 4);
        ctx.quadraticCurveTo((h2X + h3X) / 2, 184, h3X + 4, h3Y - 10);
        ctx.stroke();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(h3X + 4, h3Y - 10);
        ctx.lineTo(h3X + 4, h3Y);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(h3X + 4, h3Y - 10, 2, 0, Math.PI * 2);
        ctx.fill();

        // Silhueta urbana dos edifícios no horizonte (Skyline da Cidade)
        ctx.fillStyle = '#bfdbfe';
        const bldgs = [
            { x: 670, y: 145, w: 22, h: 75 },
            { x: 694, y: 130, w: 26, h: 90 },
            { x: 722, y: 155, w: 24, h: 65 },
            { x: 748, y: 140, w: 30, h: 80 },
            { x: 780, y: 160, w: 28, h: 60 },
            { x: 810, y: 148, w: 22, h: 72 }
        ];
        bldgs.forEach(bd => {
            ctx.fillRect(bd.x, bd.y, bd.w, bd.h);
        });

        // Residências no primeiro plano do consumidor
        // Casa 1 (Esquerda)
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(h1X, h1Y, 32, 28);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(h1X, h1Y, 32, 28);
        // Telhado triangular
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(h1X - 3, h1Y);
        ctx.lineTo(h1X + 16, h1Y - 14);
        ctx.lineTo(h1X + 35, h1Y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Casa 2 (Prédio residencial central)
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(h2X, h2Y, 28, 45);
        ctx.strokeRect(h2X, h2Y, 28, 45);

        // Casa 3 (Direita)
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(h3X, h3Y, 36, 32);
        ctx.strokeRect(h3X, h3Y, 36, 32);
        // Telhado
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(h3X - 3, h3Y);
        ctx.lineTo(h3X + 18, h3Y - 14);
        ctx.lineTo(h3X + 39, h3Y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Janelas iluminadas com eletricidade limpa
        const isLit = (pElecMW > 0.05);
        const winColor = isLit ? '#fef08a' : '#64748b';
        ctx.fillStyle = winColor;

        // Janelas Casa 1
        ctx.fillRect(h1X + 5, h1Y + 6, 7, 7);
        ctx.fillRect(h1X + 18, h1Y + 6, 7, 7);
        // Janelas Casa 2 (Prédio)
        for (let r = 0; r < 3; r++) {
            ctx.fillRect(h2X + 5, h2Y + 6 + r * 12, 6, 7);
            ctx.fillRect(h2X + 16, h2Y + 6 + r * 12, 6, 7);
        }
        // Janelas Casa 3
        ctx.fillRect(h3X + 6, h3Y + 6, 8, 8);
        ctx.fillRect(h3X + 22, h3Y + 6, 8, 8);

        // Caixas de medidor elétrico residenciais
        [ { x: h1X + 2, y: h1Y + 16 }, { x: h2X + 2, y: h2Y + 32 }, { x: h3X + 2, y: h3Y + 18 } ].forEach(m => {
            ctx.fillStyle = isLit ? '#22c55e' : '#64748b';
            ctx.fillRect(m.x, m.y, 3, 4);
        });

        // Brilho / Centelhas de energia limpa (Sparkles)
        if (isLit) {
            function drawSparkle(sx, sy, size) {
                ctx.fillStyle = '#38bdf8';
                ctx.beginPath();
                ctx.moveTo(sx, sy - size);
                ctx.lineTo(sx + size * 0.3, sy - size * 0.3);
                ctx.lineTo(sx + size, sy);
                ctx.lineTo(sx + size * 0.3, sy + size * 0.3);
                ctx.lineTo(sx, sy + size);
                ctx.lineTo(sx - size * 0.3, sy + size * 0.3);
                ctx.lineTo(sx - size, sy);
                ctx.lineTo(sx - size * 0.3, sy - size * 0.3);
                ctx.closePath();
                ctx.fill();
            }
            drawSparkle(652, 175, 4.5);
            drawSparkle(660, 162, 3);
            drawSparkle(790, 172, 4);
        }

        // Base da plataforma dos consumidores
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(635, houseDistrictY);
        ctx.lineTo(820, houseDistrictY);
        ctx.stroke();

        // Árvores no entorno rural
        drawTree(595, yGround - 18, 12, '#16a34a');
        drawTree(618, yGround - 22, 15, '#15803d');

        // --------------------------------------------------------------------
        // FLUXO DE CORRENTE ANIMADA EM TODA A REDE (DA TURBINA AO CONSUMIDOR)
        // --------------------------------------------------------------------
        if (pElecMW > 0.05) {
            const flowSpeed = (ventoVel < 3.0) ? 0 : (0.35 + (ventoVel / 11) * 0.45);
            const flowCycle = (tempo * flowSpeed) % 1;

            // 1. Descida pela torre eólica
            const numVert1 = 4;
            for (let i = 0; i < numVert1; i++) {
                const frac = (i / numVert1 + flowCycle) % 1;
                const cy = (towerTopY + 22) + frac * (cableBaseY - towerTopY - 34);
                drawFlowChevron(cableTopX, cy, 'down', '#ffffff', 4);
            }

            // 2. Base da torre até a entrada do transformador
            const numHoriz1 = 3;
            for (let i = 0; i < numHoriz1; i++) {
                const frac = (i / numHoriz1 + flowCycle) % 1;
                const cx = (cableTopX + 8) + frac * (transX - cableTopX - 14);
                drawFlowChevron(cx, cableBaseY, 'right', '#ffffff', 4);
            }

            // 3. No transformador: indução e passagem de corrente
            const indPulse = 0.4 + Math.sin(tempo * 8) * 0.35;
            ctx.fillStyle = `rgba(245, 158, 11, ${indPulse})`;
            safeRoundRect(ctx, transX + 4, transY + 3, transW - 8, transH - 6, 2);
            ctx.fill();
            const transFrac = (flowCycle * 1.5) % 1;
            drawFlowChevron(transX + 8 + transFrac * (transW - 16), cableBaseY, 'right', '#ffffff', 3.5);

            // 4. Transformador -> Selo ⚡ -> Torre de transmissão
            const numHoriz2 = 3;
            for (let i = 0; i < numHoriz2; i++) {
                const frac = (i / numHoriz2 + flowCycle) % 1;
                const cx = (transX + transW + 4) + frac * (pylonBaseX - (transX + transW + 8));
                drawFlowChevron(cx, cableBaseY, 'right', '#ffffff', 4);
            }

            // 5. Subida pela torre de transmissão
            const numVertPylon = 2;
            for (let i = 0; i < numVertPylon; i++) {
                const frac = (i / numVertPylon + flowCycle) % 1;
                const cy = (cableBaseY - 4) - frac * (cableBaseY - (pylonTopY + 45));
                drawFlowChevron(pylonBaseX, cy, 'up', '#ffffff', 3.5);
            }

            // 6. Linha aérea Torre -> Poste de distribuição
            const numAirDots = 3;
            for (let i = 0; i < numAirDots; i++) {
                const frac = (i / numAirDots + flowCycle) % 1;
                const t = frac;
                const px = (1 - t) * (1 - t) * wireTowerX + 2 * (1 - t) * t * ((wireTowerX + wirePoleX) / 2) + t * t * wirePoleX;
                const py = (1 - t) * (1 - t) * wireTowerY + 2 * (1 - t) * t * (wireTowerY + 8) + t * t * wirePoleY;
                ctx.save();
                ctx.fillStyle = '#fef08a';
                ctx.shadowColor = '#f59e0b';
                ctx.shadowBlur = 5;
                ctx.beginPath();
                ctx.arc(px, py, 2.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // 7. Ramais aéreos entrando nas residências
            function drawCablePulse(x1, y1, x2, y2, phaseShift) {
                const frac = (flowCycle * 1.6 + phaseShift) % 1;
                const px = x1 + frac * (x2 - x1);
                const py = y1 + frac * (y2 - y1);
                ctx.save();
                ctx.fillStyle = '#fef08a';
                ctx.shadowColor = '#f59e0b';
                ctx.shadowBlur = 4;
                ctx.beginPath();
                ctx.arc(px, py, 2.2, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
            drawCablePulse(distPoleX + 8, 198, h1X + 4, h1Y - 10, 0);
            drawCablePulse(h1X + 4, h1Y - 8, h2X + 3, h2Y + 4, 0.33);
            drawCablePulse(h2X + 3, h2Y + 4, h3X + 4, h3Y - 10, 0.66);
        }

        // --------------------------------------------------------------------
        // 11. LINHAS DE CHAMADA E RÓTULOS (EXATAMENTE COMO NA IMAGEM DE REFERÊNCIA)
        // --------------------------------------------------------------------
        // 1. PÁS GIRATÓRIAS
        drawCallout(214, 55, 240, 44, 300, 'PÁS GIRATÓRIAS', 'left');

        // 2. ROTOR
        drawCallout(250, 96, 268, 72, 318, 'ROTOR', 'left');

        // 3. GERADOR
        drawCallout(304, 96, 320, 60, 368, 'GERADOR', 'left');

        // 4. NACELE
        drawCallout(326, 124, 345, 142, 385, 'NACELE', 'left');

        // 5. CABOS DE ENERGIA
        drawCallout(296, 168, 330, 168, 380, 'CABOS DE ENERGIA', 'left');

        // 6. TORRE
        drawCallout(304, 220, 330, 220, 365, 'TORRE', 'left');

        // 7. TRANSFORMADOR
        drawCallout(transX + transW / 2, transY, transX + transW / 2, 285, 380, 'TRANSFORMADOR', 'right');

        // 8. TORRE DE TRANSMISSÃO
        drawCallout(pylonBaseX, yGround - 4, pylonBaseX, 364, 460, 'TORRE DE TRANSMISSÃO', 'right');

        // 9. CONSUMIDOR
        ctx.fillStyle = '#1e3a8a';
        ctx.font = "bold 13.5px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('CONSUMIDOR', 726, 145);

        // Badge branco nítido com resumo da geração (posicionado perfeitamente abaixo da base residencial)
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#93c5fd';
        ctx.lineWidth = 1.3;
        ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
        ctx.shadowBlur = 4;
        safeRoundRect(ctx, 650, 238, 168, 24, 5);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#0284c7';
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${pElecMW.toFixed(2)} MW • ~${numCasas.toLocaleString('pt-BR')} casas`, 734, 250);
        ctx.restore();

        ctx.restore();
    }

    // ========================================================================
    // MODO 6: USINA HELIOTÉRMICA (CSP - TORRE CENTRAL E SAIS FUNDIDOS)
    // ========================================================================
    function renderUsinaHeliotermica(W, H) {
        const S = W / 880;
        ctx.save();
        ctx.scale(S, 1);
        const VW = 880;

        const phys = calcHelioPhysics(helioDni);
        const isDay = (helioDni > 50);
        const pElec = phys.pElecMW;
        const tSais = phys.tSaisQuentes;
        const rotSpeed = (pElec < 1.0) ? 0.003 : (0.02 + (pElec / 50.0) * 0.075);
        helioTurbineAngle += rotSpeed;

        const yGround = 340;

        // Função auxiliar: Crachás / Badges numéricos circulares (1 a 8)
        function drawNumBadge(num, cx, cy) {
            ctx.save();
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 11px system-ui, sans-serif";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(num.toString(), cx, cy);
            ctx.restore();
        }

        // Função auxiliar: Chevrons animados ao longo dos feixes de luz
        function drawBeamChevron(x0, y0, x1, y1, prog, col, sz) {
            const cx = x0 + prog * (x1 - x0);
            const cy = y0 + prog * (y1 - y0);
            const ang = Math.atan2(y1 - y0, x1 - x0);
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(ang);
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.moveTo(sz, 0);
            ctx.lineTo(-sz * 0.7, -sz * 0.6);
            ctx.lineTo(-sz * 0.3, 0);
            ctx.lineTo(-sz * 0.7, sz * 0.6);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        // Função auxiliar: Brilho cintilante/especular no espelho refletor
        function drawMirrorGlint(mx, my, intensity) {
            ctx.save();
            ctx.translate(mx, my);
            const rad = 11 * intensity;
            const flare = ctx.createRadialGradient(0, 0, 1, 0, 0, rad);
            flare.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
            flare.addColorStop(0.35, 'rgba(254, 240, 138, 0.8)');
            flare.addColorStop(1, 'rgba(245, 158, 11, 0)');
            ctx.fillStyle = flare;
            ctx.beginPath();
            ctx.arc(0, 0, rad, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            const arm = 6.5 * intensity;
            ctx.moveTo(-arm, 0); ctx.lineTo(arm, 0);
            ctx.moveTo(0, -arm); ctx.lineTo(0, arm);
            ctx.stroke();
            ctx.restore();
        }

        // --------------------------------------------------------------------
        // 0. CÉU E HORIZONTE DO DESERTO
        // --------------------------------------------------------------------
        if (isDay) {
            const gradSky = ctx.createLinearGradient(0, 0, 0, yGround);
            gradSky.addColorStop(0, '#fef9c3'); // Brilho dourado/solar no zênite
            gradSky.addColorStop(0.25, '#eff6ff');
            gradSky.addColorStop(0.8, '#f8fafc');
            gradSky.addColorStop(1, '#e2e8f0');
            ctx.fillStyle = gradSky;
            ctx.fillRect(0, 0, VW, yGround);
        } else {
            // Modo noturno: céu escuro de lua com estrelas
            const gradNight = ctx.createLinearGradient(0, 0, 0, yGround);
            gradNight.addColorStop(0, '#020617');
            gradNight.addColorStop(0.6, '#0f172a');
            gradNight.addColorStop(1, '#1e293b');
            ctx.fillStyle = gradNight;
            ctx.fillRect(0, 0, VW, yGround);

            // Estrelas cintilantes
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            const stars = [
                {x: 60, y: 35}, {x: 130, y: 70}, {x: 210, y: 40}, {x: 290, y: 85},
                {x: 380, y: 30}, {x: 430, y: 65}, {x: 610, y: 45}, {x: 680, y: 25}
            ];
            stars.forEach(st => {
                ctx.beginPath();
                ctx.arc(st.x, st.y, 1.2, 0, Math.PI * 2);
                ctx.fill();
            });

            // Lua crescente
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(100, 50, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#020617';
            ctx.beginPath();
            ctx.arc(106, 48, 13, 0, Math.PI * 2);
            ctx.fill();
        }

        // Solo / Planície árida de instalação solar
        ctx.fillStyle = isDay ? '#f8fafc' : '#1e293b';
        ctx.fillRect(0, yGround, VW, 40);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, yGround);
        ctx.lineTo(VW, yGround);
        ctx.stroke();

        // Camada geológica subterrânea (faixa fina na base para manter rótulos legíveis)
        ctx.fillStyle = '#475569';
        ctx.fillRect(0, yGround + 34, VW, 6);

        // --------------------------------------------------------------------
        // 1. LUZ SOLAR INCIDENTE (FEIXES SOLARES DO CÉU ATÉ OS HELIOSTATOS)
        // --------------------------------------------------------------------
        // Coordenadas exatas de 2 espelhos-alvo no campo de 4 colunas (c=0..3)
        // r=3, c=1 -> (102.5, 320) | r=1, c=3 -> (211.9, 270)
        const targetM1 = { x: 103, y: 320 };
        const targetM2 = { x: 212, y: 270 };

        if (isDay) {
            const sunAlpha = Math.min(0.42, 0.16 + (helioDni / 1000) * 0.26);

            // Feixe incidente 1: do céu diretamente para o helióstato 1 (r=3, c=1)
            const incGrad1 = ctx.createLinearGradient(52, 0, targetM1.x, targetM1.y);
            incGrad1.addColorStop(0, `rgba(254, 240, 138, ${sunAlpha * 1.05})`);
            incGrad1.addColorStop(0.5, `rgba(251, 191, 36, ${sunAlpha})`);
            incGrad1.addColorStop(1, `rgba(254, 240, 138, ${sunAlpha * 1.2})`);
            ctx.fillStyle = incGrad1;

            ctx.beginPath();
            ctx.moveTo(38, 0);
            ctx.lineTo(66, 0);
            ctx.lineTo(targetM1.x + 10, targetM1.y);
            ctx.lineTo(targetM1.x - 10, targetM1.y);
            ctx.closePath();
            ctx.fill();

            // Feixe incidente 2: do céu diretamente para o helióstato 2 (r=1, c=3)
            const incGrad2 = ctx.createLinearGradient(169, 0, targetM2.x, targetM2.y);
            incGrad2.addColorStop(0, `rgba(254, 240, 138, ${sunAlpha * 1.05})`);
            incGrad2.addColorStop(0.5, `rgba(251, 191, 36, ${sunAlpha})`);
            incGrad2.addColorStop(1, `rgba(254, 240, 138, ${sunAlpha * 1.2})`);
            ctx.fillStyle = incGrad2;

            ctx.beginPath();
            ctx.moveTo(155, 0);
            ctx.lineTo(183, 0);
            ctx.lineTo(targetM2.x + 8, targetM2.y);
            ctx.lineTo(targetM2.x - 8, targetM2.y);
            ctx.closePath();
            ctx.fill();

            // Chevrons animados indicando o fluxo descendente da luz solar (▼)
            for (let i = 0; i < 3; i++) {
                const prog = (i / 3 + tempo * 0.35) % 1;
                drawBeamChevron(52, 0, targetM1.x, targetM1.y, prog, 'rgba(255, 255, 255, 0.75)', 5.5);
                drawBeamChevron(169, 0, targetM2.x, targetM2.y, prog, 'rgba(255, 255, 255, 0.75)', 5.5);
            }

            // Rótulo elegante "Luz solar"
            ctx.fillStyle = '#d97706';
            ctx.font = "bold 15px Georgia, serif";
            ctx.textAlign = 'center';
            ctx.fillText('Luz solar', 122, 75);
        }

        // --------------------------------------------------------------------
        // 2. CAMPO DE HELIÓSTATOS (ESPELHOS EM PERSPECTIVA ISOMÉTRICA)
        // --------------------------------------------------------------------
        const rows = 4;
        const totalColsRef = 7; // Grade original de 7 fileiras
        const visibleCols = 4;  // Removidas as 3 fileiras mais próximas dos tanques 1 e 2
        const hStartX = 32;
        const hEndX = 390;
        const hTopY = 248;
        const hBottomY = 326;

        // Desenho dos pedestais e espelhos refletores
        for (let r = 0; r < rows; r++) {
            const rowFrac = r / (rows - 1);
            const ry = hTopY + rowFrac * (hBottomY - hTopY);
            const rScale = 0.65 + rowFrac * 0.45;
            const mw = 16 * rScale;
            const mh = 11 * rScale;

            for (let c = 0; c < visibleCols; c++) {
                const colFrac = c / (totalColsRef - 1);
                const hx = (hStartX + rowFrac * 15) + colFrac * ((hEndX - hStartX) - rowFrac * 25);
                const tilt = 0.35 + (c * 0.02);

                // Pedestal metálico no solo
                ctx.fillStyle = '#64748b';
                ctx.fillRect(hx - 1, ry, 2, 7 * rScale);

                // Face do espelho refletor (azul/cinza espelhado)
                ctx.save();
                ctx.translate(hx, ry - mh / 2);
                ctx.rotate(-tilt);

                // Borda metálica da moldura
                ctx.fillStyle = '#cbd5e1';
                ctx.strokeStyle = '#334155';
                ctx.lineWidth = 0.8;
                ctx.fillRect(-mw / 2, -mh / 2, mw, mh);
                ctx.strokeRect(-mw / 2, -mh / 2, mw, mh);

                // Superfície de vidro refletivo com brilho de luz
                ctx.fillStyle = isDay ? '#e0f2fe' : '#334155';
                ctx.fillRect(-mw / 2 + 1, -mh / 2 + 1, mw - 2, mh - 2);

                if (isDay) {
                    ctx.fillStyle = 'rgba(254, 240, 138, 0.65)';
                    ctx.beginPath();
                    ctx.moveTo(-mw / 2 + 2, mh / 2 - 2);
                    ctx.lineTo(mw / 2 - 2, -mh / 2 + 2);
                    ctx.lineTo(mw / 2 - 2, mh / 2 - 2);
                    ctx.closePath();
                    ctx.fill();
                }

                ctx.restore();
            }
        }

        // Rótulo e linha de chamada do campo de helióstatos
        ctx.strokeStyle = isDay ? '#475569' : '#94a3b8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(158, 331);
        ctx.lineTo(148, 342);
        ctx.stroke();

        ctx.fillStyle = isDay ? '#0f172a' : '#e2e8f0';
        ctx.font = "11px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.fillText('A luz solar é refletida nos heliostatos', 40, 353);
        ctx.fillText('e direcionada ao receptor', 40, 366);

        // --------------------------------------------------------------------
        // 3. FEIXES CONVERGENTES REFLETIDOS PARA O RECEPTOR NO TOPO DA TORRE
        // --------------------------------------------------------------------
        const towerX = 495;
        const receiverTopY = 40;
        const receiverH = 45;
        const receiverMidY = receiverTopY + receiverH / 2;
        const recTargetX = towerX - 11; // Face esquerda receptora

        if (isDay) {
            const beamAlpha = Math.min(0.65, 0.26 + (helioDni / 1000) * 0.36);

            // Feixe Refletido 1: do helióstato 1 até o receptor
            const refGrad1 = ctx.createLinearGradient(targetM1.x, targetM1.y, recTargetX, receiverMidY);
            refGrad1.addColorStop(0, `rgba(254, 240, 138, ${beamAlpha * 0.85})`);
            refGrad1.addColorStop(0.6, `rgba(253, 224, 71, ${beamAlpha})`);
            refGrad1.addColorStop(1, `rgba(255, 255, 255, ${Math.min(0.9, beamAlpha * 1.25)})`);
            ctx.fillStyle = refGrad1;

            ctx.beginPath();
            ctx.moveTo(targetM1.x - 10, targetM1.y);
            ctx.lineTo(targetM1.x + 10, targetM1.y);
            ctx.lineTo(recTargetX, receiverMidY + 12);
            ctx.lineTo(recTargetX, receiverMidY - 12);
            ctx.closePath();
            ctx.fill();

            // Feixe Refletido 2: do helióstato 2 até o receptor
            const refGrad2 = ctx.createLinearGradient(targetM2.x, targetM2.y, recTargetX, receiverMidY);
            refGrad2.addColorStop(0, `rgba(254, 240, 138, ${beamAlpha * 0.85})`);
            refGrad2.addColorStop(0.6, `rgba(253, 224, 71, ${beamAlpha})`);
            refGrad2.addColorStop(1, `rgba(255, 255, 255, ${Math.min(0.9, beamAlpha * 1.25)})`);
            ctx.fillStyle = refGrad2;

            ctx.beginPath();
            ctx.moveTo(targetM2.x - 8, targetM2.y);
            ctx.lineTo(targetM2.x + 8, targetM2.y);
            ctx.lineTo(recTargetX, receiverMidY + 8);
            ctx.lineTo(recTargetX, receiverMidY - 8);
            ctx.closePath();
            ctx.fill();

            // Chevrons animados indicando o feixe convergindo no receptor (▲)
            for (let i = 0; i < 3; i++) {
                const prog = (i / 3 + tempo * 0.45) % 1;
                drawBeamChevron(targetM1.x, targetM1.y, recTargetX, receiverMidY, prog, 'rgba(255, 255, 255, 0.85)', 5.5);
                drawBeamChevron(targetM2.x, targetM2.y, recTargetX, receiverMidY, prog, 'rgba(255, 255, 255, 0.85)', 5.5);
            }

            // Detalhes de reflexão especular (brilho cintilante) nos dois espelhos atingidos
            const glintIntensity = 0.5 + (helioDni / 1000) * 0.5;
            drawMirrorGlint(targetM1.x, targetM1.y, glintIntensity);
            drawMirrorGlint(targetM2.x, targetM2.y, glintIntensity);
        }

        // --------------------------------------------------------------------
        // 4. TORRE CENTRAL E EDIFÍCIO ANEXO DA BASE
        // --------------------------------------------------------------------
        // Edifício cilíndrico anexo na base da torre
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        safeRoundRect(ctx, towerX - 10, 232, 58, yGround - 232, 8);
        ctx.fill();
        ctx.stroke();

        // Linhas de perspectiva cilíndrica da base
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.ellipse(towerX + 19, 232, 29, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Corpo cilíndrico principal da torre de concreto
        const towerTopW = 18;
        const towerBaseW = 28;
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(towerX - towerBaseW / 2, yGround);
        ctx.lineTo(towerX - towerTopW / 2, receiverTopY + receiverH);
        ctx.lineTo(towerX + towerTopW / 2, receiverTopY + receiverH);
        ctx.lineTo(towerX + towerBaseW / 2, yGround);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Sombreamento cilíndrico na face direita da torre
        ctx.fillStyle = 'rgba(71, 85, 105, 0.25)';
        ctx.beginPath();
        ctx.moveTo(towerX, yGround);
        ctx.lineTo(towerX, receiverTopY + receiverH);
        ctx.lineTo(towerX + towerTopW / 2, receiverTopY + receiverH);
        ctx.lineTo(towerX + towerBaseW / 2, yGround);
        ctx.closePath();
        ctx.fill();

        // --------------------------------------------------------------------
        // 5. RECEPTOR SOLAR NO TOPO DA TORRE (POINT 3)
        // --------------------------------------------------------------------
        const recW = 22;
        const recH = receiverH;
        const recX = towerX - recW / 2;
        const recY = receiverTopY;

        // Cilindro do receptor
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        safeRoundRect(ctx, recX, recY, recW, recH, 3);
        ctx.fill();
        ctx.stroke();

        // Serpentina interna de tubos de sais no receptor
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let s = 0; s < 4; s++) {
            const sy = recY + 8 + s * 8;
            if (s % 2 === 0) {
                ctx.moveTo(recX + 4, sy);
                ctx.lineTo(recX + recW - 4, sy);
            } else {
                ctx.moveTo(recX + recW - 4, sy);
                ctx.lineTo(recX + 4, sy);
            }
        }
        ctx.stroke();

        // Brilho térmico incandescente do receptor quando concentrando sol
        if (isDay) {
            const glowR = 18 + (helioDni / 1000) * 16 + Math.sin(tempo * 6) * 3;
            const glowGrad = ctx.createRadialGradient(recX + 4, receiverMidY, 2, recX + 4, receiverMidY, glowR);
            glowGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
            glowGrad.addColorStop(0.35, 'rgba(254, 240, 138, 0.8)');
            glowGrad.addColorStop(0.7, 'rgba(245, 158, 11, 0.45)');
            glowGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
            ctx.fillStyle = glowGrad;
            ctx.beginPath();
            ctx.arc(recX + 4, receiverMidY, glowR, 0, Math.PI * 2);
            ctx.fill();
        }

        // --------------------------------------------------------------------
        // 6. CIRCUITOS DE SAIS FUNDIDOS (SUBIDA DE SAIS FRIOS E DESCIDA DE QUENTES)
        // --------------------------------------------------------------------
        const pipeColdX = towerX - 4;
        const pipeHotX = towerX + 5;
        const tank1X = 432;
        const tank1Y = 250;
        const tank2X = 428;
        const tank2Y = 296;
        const tankW = 34;
        const tankH = 38;

        // Tubo de subida (Sais Frios ~290°C - do Tanque 1 para o topo)
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(tank1X + tankW / 2, tank1Y);
        ctx.lineTo(pipeColdX, tank1Y);
        ctx.lineTo(pipeColdX, recY + 12);
        ctx.stroke();

        // Tubo de descida (Sais Quentes ~565°C - do receptor para o Tanque 2)
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(recX + recW - 4, recY + recH - 8);
        ctx.lineTo(pipeHotX, recY + recH - 8);
        ctx.lineTo(pipeHotX, tank2Y + 15);
        ctx.lineTo(tank2X + tankW, tank2Y + 15);
        ctx.stroke();

        // Animação de fluxo de sais nas tubulações
        if (pElec > 0.05 || isDay) {
            const flowSpeed = tempo * 2.2;
            // Sais frios subindo (▲)
            for (let i = 0; i < 4; i++) {
                const frac = (i / 4 + flowSpeed * 0.25) % 1;
                const py = (yGround - 110) - frac * (yGround - 110 - (recY + 18));
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(pipeColdX, py, 1.8, 0, Math.PI * 2);
                ctx.fill();
            }

            // Sais quentes descendo (▼)
            for (let i = 0; i < 4; i++) {
                const frac = (i / 4 + flowSpeed * 0.25) % 1;
                const py = (recY + 30) + frac * (tank2Y + 10 - (recY + 30));
                ctx.fillStyle = '#fef08a';
                ctx.beginPath();
                ctx.arc(pipeHotX, py, 2.2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // --------------------------------------------------------------------
        // 7. TANQUES DE ARMAZENAMENTO TÉRMICO (SAIS FRIOS E SAIS QUENTES)
        // --------------------------------------------------------------------
        // Função auxiliar de tanque cilíndrico
        function drawStorageTank(tx, ty, tw, th, title, saltColor, isHot) {
            // Corpo do tanque cilíndrico
            ctx.fillStyle = '#94a3b8';
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            safeRoundRect(ctx, tx, ty, tw, th, 4);
            ctx.fill();
            ctx.stroke();

            // Topo cilíndrico
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath();
            ctx.ellipse(tx + tw / 2, ty, tw / 2, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Janela de corte mostrando o sal fundido líquido dentro
            const inW = tw - 10;
            const inH = th - 12;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(tx + 5, ty + 6, inW, inH);

            // Nível de sais fundidos
            const saltH = inH * (isHot ? helioStorageLevel : (1 - helioStorageLevel * 0.7));
            ctx.fillStyle = saltColor;
            ctx.fillRect(tx + 5, ty + 6 + (inH - saltH), inW, saltH);

            // Shimmer / Textura térmica nos sais
            if (isHot) {
                const pulse = 0.6 + Math.sin(tempo * 6) * 0.3;
                ctx.fillStyle = `rgba(254, 240, 138, ${pulse})`;
                ctx.fillRect(tx + 7, ty + 8 + (inH - saltH), inW - 4, 2.5);
            }
        }

        // Tanque 1 (Sais frios - Point 1)
        drawStorageTank(tank1X, tank1Y, tankW, tankH, 'Tanque 1', '#0284c7', false);

        // Tanque 2 (Sais quentes - Point 4)
        drawStorageTank(tank2X, tank2Y, tankW, tankH + 4, 'Tanque 2', '#ea580c', true);

        // --------------------------------------------------------------------
        // 8. TROCADOR DE CALOR / GERADOR DE VAPOR (POINT 5) E CIRCUITOS
        // --------------------------------------------------------------------
        const hxX = 562;
        const hxY = 268;
        const hxW = 44;
        const hxH = 56;

        const turbX = 638;
        const turbY = 226;
        const turbW = 84;
        const turbH = 48;
        const axisY = turbY + turbH / 2; // 250

        // Duto de retorno de sais resfriados (do trocador de calor de volta ao Tanque 1 - sais frios)
        const saltRetY = tank1Y + 29; // 279 (alinhado com a saída superior da serpentina)
        ctx.save();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2.8;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.moveTo(hxX, saltRetY);
        ctx.lineTo(tank1X + tankW, saltRetY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Animação dos sais resfriados voltando ao Tanque 1 (◄)
        if (pElec > 0.05) {
            for (let i = 0; i < 3; i++) {
                const frac = (i / 3 + tempo * 0.5) % 1;
                const px = hxX - frac * (hxX - (tank1X + tankW));
                ctx.fillStyle = '#fed7aa';
                ctx.beginPath();
                ctx.arc(px, saltRetY, 2.1, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Duto de sais quentes saindo do Tanque 2 para o trocador de calor (5)
        const saltHotY = tank2Y + 19; // 315 (alinhado com a entrada inferior da serpentina)
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tank2X + tankW, saltHotY);
        ctx.lineTo(hxX, saltHotY);
        ctx.stroke();

        // Animação dos sais quentes indo ao trocador de calor (►)
        if (pElec > 0.05) {
            for (let i = 0; i < 3; i++) {
                const frac = (i / 3 + tempo * 0.55) % 1;
                const px = (tank2X + tankW) + frac * (hxX - (tank2X + tankW));
                ctx.fillStyle = '#fef08a';
                ctx.beginPath();
                ctx.arc(px, saltHotY, 2.2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Suportes estruturais da turbina e do gerador (atrás das tubulações)
        ctx.fillStyle = '#64748b';
        ctx.fillRect(turbX + 10, turbY + turbH, 6, yGround - (turbY + turbH));
        ctx.fillRect(758, turbY + turbH - 1, 6, yGround - (turbY + turbH - 1));
        ctx.fillRect(798, turbY + turbH - 1, 6, yGround - (turbY + turbH - 1));

        // DUTO DE RETORNO DE ÁGUA CONDENSADA (sai por baixo da turbina e retorna ao trocador de calor)
        // Desenhado ANTES do cano de vapor quente para passar visualmente por trás dele
        const condOutX = turbX + turbW - 18; // 704
        const condRetY = 314;
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 8;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(condOutX, turbY + turbH);
        ctx.lineTo(condOutX, condRetY);
        ctx.lineTo(hxX + hxW, condRetY);
        ctx.stroke();

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(condOutX, turbY + turbH);
        ctx.lineTo(condOutX, condRetY);
        ctx.lineTo(hxX + hxW, condRetY);
        ctx.stroke();

        // Chevrons animados de água condensada retornando para ser reaquecida (▼ e ◄)
        if (pElec > 0.05) {
            for (let i = 0; i < 3; i++) {
                const prog = (i / 3 + tempo * 0.45) % 1;
                if (prog < 0.3) {
                    const pDown = prog / 0.3;
                    drawBeamChevron(condOutX, turbY + turbH + 2, condOutX, condRetY, pDown, '#e0f2fe', 3.4);
                } else {
                    const pLeft = (prog - 0.3) / 0.7;
                    drawBeamChevron(condOutX, condRetY, hxX + hxW + 2, condRetY, pLeft, '#e0f2fe', 3.4);
                }
            }
        }

        // Carcaça do Trocador de Calor / Gerador de Vapor (Point 5)
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        safeRoundRect(ctx, hxX, hxY, hxW, hxH, 5);
        ctx.fill();
        ctx.stroke();

        // Janela interna em corte do trocador de calor (água sendo aquecida em vapor)
        const hxInX = hxX + 5;
        const hxInY = hxY + 5;
        const hxInW = hxW - 10;
        const hxInH = hxH - 10;
        const hxWaterGrad = ctx.createLinearGradient(0, hxInY, 0, hxInY + hxInH);
        hxWaterGrad.addColorStop(0, '#e0f2fe');
        hxWaterGrad.addColorStop(0.45, '#7dd3fc');
        hxWaterGrad.addColorStop(1, '#0284c7');
        ctx.fillStyle = hxWaterGrad;
        ctx.fillRect(hxInX, hxInY, hxInW, hxInH);

        // Serpentina tubular contínua (4 passos horizontais com curvas em U suaves)
        // Entra quente em baixo (saltHotY = 315) e sai resfriada em cima (saltRetY = 279)
        const coilR = 6; // 3 curvas em U * 12px = 36px (315 -> 303 -> 291 -> 279)
        const coilLeft = hxInX + 9;             // 576 (curva esquerda alcança 570)
        const coilRight = hxInX + hxInW - 10;   // 591 (curva direita alcança 597)
        const cY0 = saltHotY;                   // 315
        const cY1 = saltHotY - 2 * coilR;       // 303
        const cY2 = saltHotY - 4 * coilR;       // 291
        const cY3 = saltHotY - 6 * coilR;       // 279 (= saltRetY)

        function traceSerpentinaPath() {
            ctx.beginPath();
            ctx.moveTo(hxX, cY0);
            ctx.lineTo(coilRight, cY0);
            ctx.arc(coilRight, cY0 - coilR, coilR, Math.PI / 2, -Math.PI / 2, true);
            ctx.lineTo(coilLeft, cY1);
            ctx.arc(coilLeft, cY1 - coilR, coilR, Math.PI / 2, -Math.PI / 2, false);
            ctx.lineTo(coilRight, cY2);
            ctx.arc(coilRight, cY2 - coilR, coilR, Math.PI / 2, -Math.PI / 2, true);
            ctx.lineTo(hxX, cY3);
        }

        // Borda metálica externa da serpentina (dá volume tubular 3D)
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 4.6;
        traceSerpentinaPath();
        ctx.stroke();

        // Núcleo interno da serpentina com gradiente térmico (vermelho quente -> laranja resfriando)
        const coilGrad = ctx.createLinearGradient(0, cY0, 0, cY3);
        coilGrad.addColorStop(0, '#ef4444');
        coilGrad.addColorStop(0.55, '#f97316');
        coilGrad.addColorStop(1, '#fb923c');
        ctx.strokeStyle = coilGrad;
        ctx.lineWidth = 2.6;
        traceSerpentinaPath();
        ctx.stroke();
        ctx.restore();

        // Partículas brilhantes do fluido quente circulando por dentro da serpentina
        if (pElec > 0.05) {
            const segs = [
                { type: 'line', x0: hxX, y0: cY0, x1: coilRight, y1: cY0, len: coilRight - hxX },
                { type: 'arc', cx: coilRight, cy: cY0 - coilR, r: coilR, a0: Math.PI / 2, a1: -Math.PI / 2, len: Math.PI * coilR },
                { type: 'line', x0: coilRight, y0: cY1, x1: coilLeft, y1: cY1, len: coilRight - coilLeft },
                { type: 'arc', cx: coilLeft, cy: cY1 - coilR, r: coilR, a0: Math.PI / 2, a1: 1.5 * Math.PI, len: Math.PI * coilR },
                { type: 'line', x0: coilLeft, y0: cY2, x1: coilRight, y1: cY2, len: coilRight - coilLeft },
                { type: 'arc', cx: coilRight, cy: cY2 - coilR, r: coilR, a0: Math.PI / 2, a1: -Math.PI / 2, len: Math.PI * coilR },
                { type: 'line', x0: coilRight, y0: cY3, x1: hxX, y1: cY3, len: coilRight - hxX }
            ];
            const totalLen = segs.reduce((acc, s) => acc + s.len, 0);
            for (let k = 0; k < 4; k++) {
                let d = ((k / 4 + tempo * 0.35) % 1) * totalLen;
                let px = hxX, py = cY0;
                for (let s of segs) {
                    if (d <= s.len) {
                        const f = d / s.len;
                        if (s.type === 'line') {
                            px = s.x0 + f * (s.x1 - s.x0);
                            py = s.y0 + f * (s.y1 - s.y0);
                        } else {
                            const ang = s.a0 + f * (s.a1 - s.a0);
                            px = s.cx + Math.cos(ang) * s.r;
                            py = s.cy + Math.sin(ang) * s.r;
                        }
                        break;
                    }
                    d -= s.len;
                }
                ctx.fillStyle = '#fef08a';
                ctx.beginPath();
                ctx.arc(px, py, 1.4, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Pequenas bolhas de vaporização subindo na água ao redor da serpentina
        if (pElec > 0.05) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            for (let b = 0; b < 5; b++) {
                const frac = (b / 5 + tempo * 0.75) % 1;
                const bx = hxInX + 5 + ((b * 7) % (hxInW - 10));
                const by = (hxInY + hxInH - 5) - frac * (hxInH - 10);
                ctx.beginPath();
                ctx.arc(bx, by, 1.3 + frac * 0.7, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // --------------------------------------------------------------------
        // 9. VAPOR D'ÁGUA, TURBINA A VAPOR (EM CORTE) E GERADOR (POINTS 6 E 7)
        // --------------------------------------------------------------------
        // Cano de vapor quente saindo do topo do trocador (5) para a entrada esquerda da turbina
        const steamUpX = hxX + hxW / 2; // 583
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 9.5;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(steamUpX, hxY);
        ctx.lineTo(steamUpX, axisY);
        ctx.lineTo(turbX, axisY);
        ctx.stroke();

        ctx.strokeStyle = '#f0f9ff';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(steamUpX, hxY);
        ctx.lineTo(steamUpX, axisY);
        ctx.lineTo(turbX, axisY);
        ctx.stroke();

        // Chevrons/puffs de vapor superaquecido correndo pelo cano para dentro da turbina (▲ ►)
        if (pElec > 0.05) {
            for (let v = 0; v < 3; v++) {
                const prog = (v / 3 + tempo * 0.75) % 1;
                if (prog < 0.3) {
                    const pUp = prog / 0.3;
                    drawBeamChevron(steamUpX, hxY - 2, steamUpX, axisY, pUp, '#0284c7', 3.6);
                } else {
                    const pRight = (prog - 0.3) / 0.7;
                    drawBeamChevron(steamUpX, axisY, turbX - 2, axisY, pRight, '#0284c7', 3.6);
                }
            }
        }

        // A. TURBINA A VAPOR EM CORTE TRANSPARENTE (O VAPOR PASSA POR DENTRO E GIRA AS PALHETAS)
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        safeRoundRect(ctx, turbX, turbY, turbW, turbH, 6);
        ctx.fill();
        ctx.stroke();

        // Câmara interna escura em corte
        const tInX = turbX + 5;
        const tInY = turbY + 5;
        const tInW = turbW - 10;
        const tInH = turbH - 10;
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        safeRoundRect(ctx, tInX, tInY, tInW, tInH, 3);
        ctx.fill();

        // Cone de expansão do vapor atravessando o interior da turbina
        const steamConeGrad = ctx.createLinearGradient(tInX, 0, tInX + tInW, 0);
        steamConeGrad.addColorStop(0, pElec > 0.05 ? 'rgba(224, 242, 254, 0.55)' : 'rgba(148, 163, 184, 0.15)');
        steamConeGrad.addColorStop(1, pElec > 0.05 ? 'rgba(56, 189, 248, 0.25)' : 'rgba(148, 163, 184, 0.08)');
        ctx.fillStyle = steamConeGrad;
        ctx.beginPath();
        ctx.moveTo(tInX + 2, axisY - 7);
        ctx.lineTo(tInX + tInW - 2, axisY - 16);
        ctx.lineTo(tInX + tInW - 2, axisY + 16);
        ctx.lineTo(tInX + 2, axisY + 7);
        ctx.closePath();
        ctx.fill();

        // Eixo central rotativo atravessando a turbina
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(tInX + 4, axisY - 2.5, tInW - 4, 5);

        // Estágios de palhetas giratórias dentro da turbina (crescem com a expansão do vapor)
        const stageCount = 5;
        for (let b = 0; b < stageCount; b++) {
            const bx = tInX + 11 + b * 13;
            const bH = 13 + b * 4.2;
            const by = axisY - bH / 2;
            const osc = Math.sin(helioTurbineAngle * 2.4 + b * 1.0);

            ctx.fillStyle = (b % 2 === 0) ? '#e2e8f0' : '#94a3b8';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(bx - 2, by);
            ctx.lineTo(bx + 3.5, by + bH / 2 + osc * 3);
            ctx.lineTo(bx - 2, by + bH);
            ctx.lineTo(bx - 4, by + bH / 2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        // Fluxo animado de partículas de vapor atravessando a turbina e impulsionando as pás
        if (pElec > 0.05) {
            for (let p = 0; p < 6; p++) {
                const frac = (p / 6 + tempo * 0.9) % 1;
                const px = tInX + 4 + frac * (tInW - 8);
                const spread = 5 + frac * 9;
                const py = axisY + Math.sin(tempo * 7 + p * 1.9) * spread;
                ctx.fillStyle = frac < 0.65 ? 'rgba(240, 249, 255, 0.9)' : 'rgba(125, 211, 252, 0.85)';
                ctx.beginPath();
                ctx.arc(px, py, 1.8 + frac * 1.1, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // B. EIXO MECÂNICO ACOPLANDO TURBINA AO GERADOR
        const shaftX = turbX + turbW; // 722
        const shaftW = 28;
        const shaftY = axisY - 3.5;
        const shaftH = 7;

        // Mancal central de apoio do eixo
        ctx.fillStyle = '#64748b';
        ctx.fillRect(shaftX + 11, axisY, 6, yGround - axisY);
        ctx.fillStyle = '#334155';
        ctx.fillRect(shaftX + 8, axisY - 5, 12, 10);

        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.fillRect(shaftX, shaftY, shaftW, shaftH);
        ctx.strokeRect(shaftX, shaftY, shaftW, shaftH);

        // Marcações animadas no eixo para mostrar visualmente a rotação transmitida ao gerador
        if (pElec > 0.05) {
            const stripeOff = (helioTurbineAngle * 2.5) % 6;
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1.2;
            [shaftX + 4, shaftX + 22].forEach(sx => {
                ctx.beginPath();
                ctx.moveTo(sx, shaftY + (stripeOff % shaftH));
                ctx.lineTo(sx + 3, shaftY + ((stripeOff + 2) % shaftH));
                ctx.stroke();
            });
        }

        // C. GERADOR ELÉTRICO (POINT 7)
        const genX = shaftX + shaftW; // 750
        const genY = turbY + 1;       // 227
        const genW = 62;
        const genH = turbH - 2;       // 46

        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        safeRoundRect(ctx, genX, genY, genW, genH, 5);
        ctx.fill();
        ctx.stroke();

        // Aletas de resfriamento do estator do gerador
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        for (let r = 0; r < 5; r++) {
            const ry = genY + 8 + r * 7.5;
            ctx.beginPath();
            ctx.moveTo(genX + 5, ry);
            ctx.lineTo(genX + genW - 5, ry);
            ctx.stroke();
        }

        // Janela central do rotor eletromagnético
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(genX + 12, axisY - 8, genW - 24, 16);

        // Brilho de indução eletromagnética dinâmica no gerador
        if (pElec > 0.05) {
            const glow = 0.55 + Math.sin(tempo * 8) * 0.3;
            ctx.fillStyle = `rgba(245, 158, 11, ${glow})`;
            ctx.beginPath();
            ctx.ellipse(genX + genW / 2, axisY, (genW - 28) / 2, 5.5, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // --------------------------------------------------------------------
        // 10. TRANSFORMADOR ELEVADOR E REDE DE TRANSMISSÃO (POINT 8)
        // --------------------------------------------------------------------
        const transX = 728;
        const transY = 132;
        const transW = 44;
        const transH = 34;

        // Três cabos elétricos conectando o gerador ao transformador
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.2;
        [ -7, 0, 7 ].forEach((off, idx) => {
            const startX = genX + genW / 2 + off;
            const startY = genY;
            const ctrlX = startX + 8;
            const ctrlY = (startY + transY + transH) / 2;
            const endX = transX + transW / 2 + off * 1.5;
            const endY = transY + transH;

            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
            ctx.stroke();

            // Pulsos de corrente elétrica seguindo exatamente a curva Bézier até o transformador
            if (pElec > 0.05) {
                const t = (tempo * 1.6 + idx * 0.33) % 1;
                const mt = 1 - t;
                const px = mt * mt * startX + 2 * mt * t * ctrlX + t * t * endX;
                const py = mt * mt * startY + 2 * mt * t * ctrlY + t * t * endY;
                ctx.fillStyle = '#fef08a';
                ctx.beginPath();
                ctx.arc(px, py, 2.2, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        // Tanque e aletas do transformador
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        safeRoundRect(ctx, transX, transY, transW, transH, 3);
        ctx.fill();
        ctx.stroke();

        for (let f = 0; f < 5; f++) {
            ctx.fillStyle = '#64748b';
            ctx.fillRect(transX + 5 + f * 7.5, transY + 3, 2.5, transH - 6);
        }

        // Buchas no topo do transformador
        [ transX + 10, transX + 22, transX + 34 ].forEach(bx => {
            ctx.fillStyle = '#475569';
            ctx.fillRect(bx - 1.5, transY - 6, 3, 6);
        });

        // Seta curva de energia subindo do transformador para a torre de transmissão
        if (pElec > 0.05) {
            ctx.fillStyle = '#0284c7';
            ctx.beginPath();
            ctx.moveTo(transX + 6, transY - 8);
            ctx.quadraticCurveTo(transX - 10, 74, 774, 54);
            ctx.lineTo(776, 45);
            ctx.lineTo(792, 57);
            ctx.lineTo(778, 70);
            ctx.lineTo(780, 61);
            ctx.quadraticCurveTo(transX + 2, 83, transX + 16, transY - 6);
            ctx.closePath();
            ctx.fill();
        }

        // Torre de transmissão de alta tensão em treliça metálica (com X-bracing, cruzetas triangulares e isoladores)
        const pylonX = 828;
        const pylonTopY = 10;
        const pylonBaseY = 124;

        // Níveis verticais da estrutura (y e meia-largura da torre)
        const pylonLevels = [
            { y: 28, hw: 6.5 },
            { y: 52, hw: 9.5 },
            { y: 76, hw: 13 },
            { y: 100, hw: 17 },
            { y: pylonBaseY, hw: 22 }
        ];

        ctx.save();
        ctx.strokeStyle = isDay ? '#475569' : '#94a3b8';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Montantes externos (pernas laterais + pico piramidal)
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(pylonX - 22, pylonBaseY);
        ctx.lineTo(pylonX - 6.5, 28);
        ctx.lineTo(pylonX, pylonTopY);
        ctx.lineTo(pylonX + 6.5, 28);
        ctx.lineTo(pylonX + 22, pylonBaseY);
        ctx.stroke();

        // Treliça interna em X + travessas horizontais em todos os vãos
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        // Pico até primeiro nível
        ctx.moveTo(pylonX - 6.5, 28);
        ctx.lineTo(pylonX + 6.5, 28);
        for (let i = 0; i < pylonLevels.length - 1; i++) {
            const topL = pylonLevels[i];
            const botL = pylonLevels[i + 1];
            // Travessa horizontal inferior
            ctx.moveTo(pylonX - botL.hw, botL.y);
            ctx.lineTo(pylonX + botL.hw, botL.y);
            // Diagonais cruzadas em X
            ctx.moveTo(pylonX - topL.hw, topL.y);
            ctx.lineTo(pylonX + botL.hw, botL.y);
            ctx.moveTo(pylonX + topL.hw, topL.y);
            ctx.lineTo(pylonX - botL.hw, botL.y);
        }
        ctx.stroke();

        // Duas cruzetas treliçadas triangulares (superior e inferior)
        const crossArms = [
            { y: 34, topY: 22, span: 30 },
            { y: 58, topY: 45, span: 36 }
        ];
        crossArms.forEach(arm => {
            // Barra principal horizontal e tirantes inclinados formando a cruzeta triangular
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(pylonX - arm.span, arm.y);
            ctx.lineTo(pylonX + arm.span, arm.y);
            ctx.stroke();

            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(pylonX - 7, arm.topY);
            ctx.lineTo(pylonX - arm.span, arm.y);
            ctx.moveTo(pylonX + 7, arm.topY);
            ctx.lineTo(pylonX + arm.span, arm.y);
            // Mãos-francesas internas na cruzeta
            ctx.moveTo(pylonX - arm.span * 0.55, arm.y);
            ctx.lineTo(pylonX - 8, arm.topY + 4);
            ctx.moveTo(pylonX + arm.span * 0.55, arm.y);
            ctx.lineTo(pylonX + 8, arm.topY + 4);
            ctx.stroke();

            // Cadeias de isoladores de porcelana penduradas nas pontas da cruzeta
            [-arm.span, arm.span].forEach(dx => {
                const ix = pylonX + dx;
                ctx.strokeStyle = '#334155';
                ctx.lineWidth = 1.3;
                ctx.beginPath();
                ctx.moveTo(ix, arm.y);
                ctx.lineTo(ix, arm.y + 8);
                ctx.stroke();

                // Discos isoladores cerâmicos
                ctx.fillStyle = '#0284c7';
                for (let d = 0; d < 3; d++) {
                    ctx.fillRect(ix - 2.2, arm.y + 2 + d * 2.2, 4.4, 1.3);
                }
            });
            ctx.strokeStyle = isDay ? '#475569' : '#94a3b8';
        });

        // Sapatas de fundação nos pés da torre
        ctx.fillStyle = '#64748b';
        ctx.fillRect(pylonX - 25, pylonBaseY, 6, 3);
        ctx.fillRect(pylonX + 19, pylonBaseY, 6, 3);

        // Cabos de transmissão de alta tensão em catenária suave (saindo dos isoladores)
        ctx.strokeStyle = isDay ? '#1e293b' : '#cbd5e1';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        // Cabo para-raios no topo
        ctx.moveTo(pylonX, pylonTopY);
        ctx.quadraticCurveTo(pylonX + 26, pylonTopY + 5, 880, pylonTopY + 3);
        // Fase superior (direita e esquerda)
        ctx.moveTo(pylonX + 30, 34 + 8);
        ctx.quadraticCurveTo(pylonX + 42, 47, 880, 44);
        ctx.moveTo(pylonX - 30, 34 + 8);
        ctx.quadraticCurveTo(pylonX - 46, 46, 766, 38);
        // Fase inferior (direita e esquerda)
        ctx.moveTo(pylonX + 36, 58 + 8);
        ctx.quadraticCurveTo(pylonX + 45, 71, 880, 68);
        ctx.moveTo(pylonX - 36, 58 + 8);
        ctx.quadraticCurveTo(pylonX - 48, 70, 768, 63);
        ctx.stroke();
        ctx.restore();

        // --------------------------------------------------------------------
        // 11. CRONOGRAMA NUMÉRICO (BADGES 1 A 8) E RÓTULOS DIDÁTICOS
        // --------------------------------------------------------------------
        const txtCol = isDay ? '#0f172a' : '#e2e8f0';

        // (1) Tanque 1 sais frios
        drawNumBadge(1, tank1X - 8, tank1Y + 12);
        ctx.fillStyle = txtCol;
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'right';
        ctx.fillText('Tanque 1', tank1X - 18, tank1Y + 8);
        ctx.font = "10.5px system-ui, sans-serif";
        ctx.fillText('sais frios (~290°C)', tank1X - 18, tank1Y + 22);

        // (2) Solução salina é bombeada para o receptor
        drawNumBadge(2, towerX - 18, 140);
        ctx.fillStyle = txtCol;
        ctx.font = "10.5px system-ui, sans-serif";
        ctx.textAlign = 'right';
        ctx.fillText('A solução', towerX - 30, 134);
        ctx.fillText('salina é', towerX - 30, 146);
        ctx.fillText('bombeada', towerX - 30, 158);
        ctx.fillText('p/ o receptor', towerX - 30, 170);

        // (3) Receptor com concentração de raios solares
        drawNumBadge(3, towerX + 18, recY + 12);
        ctx.fillStyle = txtCol;
        ctx.font = "10px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.fillText('No "receptor" são concentrados', towerX + 30, recY + 6);
        ctx.fillText('os raios solares; eles aquecem e', towerX + 30, recY + 18);
        ctx.fillText('fundem os sais, que vão ser', towerX + 30, recY + 30);
        ctx.fillText('armazenados no tanque 2', towerX + 30, recY + 42);

        // (4) Tanque 2 sais quentes
        drawNumBadge(4, tank2X - 8, tank2Y + 14);
        ctx.fillStyle = txtCol;
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'right';
        ctx.fillText('Tanque 2', tank2X - 18, tank2Y + 12);
        ctx.font = "10.5px system-ui, sans-serif";
        ctx.fillText('sais quentes (~565°C)', tank2X - 18, tank2Y + 26);

        // (5) Trocador de calor / gerador de vapor
        drawNumBadge(5, hxX - 10, 330);
        ctx.fillStyle = txtCol;
        ctx.font = "10.5px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.fillText('Trocador de calor: os sais', hxX - 6, yGround + 13);
        ctx.fillText('aquecem e vaporizam a água', hxX - 6, yGround + 26);

        // (6) Vapor de água
        drawNumBadge(6, steamUpX - 22, axisY - 16);
        ctx.fillStyle = txtCol;
        ctx.font = "bold 10px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.fillText('Vapor de água', steamUpX - 10, axisY - 13);

        // Rótulo de retorno da água condensada
        ctx.fillStyle = isDay ? '#0369a1' : '#7dd3fc';
        ctx.font = "600 9.5px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Água condensada (retorno)', (hxX + hxW + condOutX) / 2 + 4, condRetY + 14);

        // Turbina
        ctx.fillStyle = txtCol;
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Turbina', turbX + turbW / 2, turbY - 8);

        // (7) Gerador
        drawNumBadge(7, genX + 10, genY - 12);
        ctx.fillStyle = txtCol;
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.fillText('Gerador', genX + 23, genY - 8);

        // (8) Transformador (posicionado limpo à direita do transformador, sem tocar a torre)
        drawNumBadge(8, transX - 12, transY + 14);
        ctx.fillStyle = txtCol;
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'left';
        ctx.fillText('Transformador', transX + transW + 8, transY + 20);

        // Badge branco nítido com resumo da geração heliotérmica (sem sobrepor cabos ou badges)
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.3;
        ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        safeRoundRect(ctx, 530, 102, 176, 24, 5);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#d97706';
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const numCasas = Math.round(pElec * 1500);
        ctx.fillText(`${pElec.toFixed(1)} MW • ${tSais.toFixed(0)}°C • ~${numCasas.toLocaleString('pt-BR')} casas`, 618, 114);
        ctx.restore();

        ctx.restore();
    }

    function loop() {
        const rect = canvas.getBoundingClientRect();
        const W = rect.width;
        const H = rect.height;

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);

        tempo += 0.025;

        if (modo === 'hidreletrica') {
            renderHidreletrica(W, H);
        } else if (modo === 'termoeletrica') {
            renderTermoeletrica(W, H);
        } else if (modo === 'nuclear') {
            renderUsinaNuclear(W, H);
        } else if (modo === 'geotermica') {
            renderUsinaGeotermica(W, H);
        } else if (modo === 'eolica') {
            renderUsinaEolica(W, H);
        } else if (modo === 'heliotermica') {
            renderUsinaHeliotermica(W, H);
        }

        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
}

// ============================================================
// CONVERSOR DE UNIDADES DE ENERGIA
// ============================================================
function initConversorUnidades() {
    const inputJ = document.getElementById('calc-joules');
    const inputCal = document.getElementById('calc-calorias');
    const inputKcal = document.getElementById('calc-kcal');
    const inputKwh = document.getElementById('calc-kwh');
    const inputEv = document.getElementById('calc-ev');
    const boxCuriosidade = document.getElementById('calc-curiosidade');

    if (!inputJ || !inputCal || !inputKwh) return;

    const J_POR_CAL = 4.184;
    const J_POR_KCAL = 4184;
    const J_POR_KWH = 3.6e6;
    const J_POR_EV = 1.602176634e-19;

    let atualizando = false;

    function formatDecimalInput(num, maxDecimals) {
        if (!isFinite(num) || num <= 0) return "0";
        const fixed = num.toFixed(maxDecimals);
        return fixed.replace(/\.?0+$/, '');
    }

    function formatarTextoPt(num, maxDecimals = 6) {
        if (!isFinite(num) || num <= 0) return "0";
        return num.toLocaleString('pt-BR', { maximumFractionDigits: maxDecimals });
    }

    function formatPotencia10(num) {
        if (!isFinite(num) || num <= 0) return "0";
        const exp = Math.floor(Math.log10(num));
        const mantissa = (num / Math.pow(10, exp)).toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        const superscripts = {
            '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³',
            '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹'
        };
        const expStr = String(exp).split('').map(c => superscripts[c] || c).join('');
        return `${mantissa} × 10${expStr}`;
    }

    function atualizarPorJoules(joules, campoAtivo = null) {
        if (atualizando || isNaN(joules)) return;
        if (joules < 0) joules = 0;
        atualizando = true;

        if (campoAtivo !== inputJ && inputJ) {
            inputJ.value = formatDecimalInput(joules, 4);
        }
        if (campoAtivo !== inputCal && inputCal) {
            inputCal.value = formatDecimalInput(joules / J_POR_CAL, 4);
        }
        if (campoAtivo !== inputKcal && inputKcal) {
            inputKcal.value = formatDecimalInput(joules / J_POR_KCAL, 6);
        }
        if (campoAtivo !== inputKwh && inputKwh) {
            inputKwh.value = formatDecimalInput(joules / J_POR_KWH, 8);
        }
        if (campoAtivo !== inputEv && inputEv) {
            inputEv.value = formatPotencia10(joules / J_POR_EV);
        }

        if (boxCuriosidade) {
            if (joules === 0) {
                boxCuriosidade.innerHTML = `<strong>Valor Mínimo (0 J):</strong> Ausência de energia transferida ou armazenada no referencial adotado.`;
            } else if (joules === 100) {
                boxCuriosidade.innerHTML = `<strong>Exemplo Didático:</strong> <strong>100 J</strong> de energia elétrica alimentam uma lâmpada LED moderna de 10 W por 10 segundos. Numa lâmpada incandescente, cerca de 90 J viram calor no ambiente e só 10 J viram luz!`;
            } else if (joules >= 3.6e6 && joules <= 3.7e6) {
                boxCuriosidade.innerHTML = `<strong>1 kWh (3,6 MJ):</strong> Energia consumida por um chuveiro elétrico de 3.600 W ligado por exatamente 1 hora de banho quente.`;
            } else if (joules >= 8e6 && joules <= 9e6) {
                boxCuriosidade.innerHTML = `<strong>~2.000 kcal:</strong> Valor energético médio diário necessário para manter o metabolismo e as atividades biológicas de um adulto.`;
            } else {
                boxCuriosidade.innerHTML = `<strong>Equivalência Física:</strong> ${formatarTextoPt(joules, 4)} J = ${formatarTextoPt(joules / J_POR_CAL, 4)} cal = ${formatarTextoPt(joules / J_POR_KCAL, 6)} kcal = ${formatarTextoPt(joules / J_POR_KWH, 8)} kWh.`;
            }
        }

        atualizando = false;
    }

    function bindInput(inputEl, fatorParaJoules) {
        if (!inputEl) return;
        inputEl.addEventListener('input', (e) => {
            if (atualizando) return;
            let val = parseFloat(e.target.value);
            if (isNaN(val)) return;
            if (val < 0) {
                val = 0;
                e.target.value = "0";
            }
            atualizarPorJoules(val * fatorParaJoules, inputEl);
        });
    }

    bindInput(inputJ, 1);
    bindInput(inputCal, J_POR_CAL);
    bindInput(inputKcal, J_POR_KCAL);
    bindInput(inputKwh, J_POR_KWH);

    atualizarPorJoules(100);
}
