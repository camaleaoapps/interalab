// =====================================================
// JS SIMULADOR 1 - CALOR SENSÍVEL
// =====================================================
let intervaloAnimacao;
let tempoDecorridoSensivel = 0;
let estaPausadoSensivel = false;
const ESCALA_MAX_TEMP = 400; 
const POTENCIA_FONTE = 200; 

function atualizarInterface() {
    clearInterval(intervaloAnimacao);
    estaPausadoSensivel = false;
    tempoDecorridoSensivel = 0;
    
    document.getElementById('plate-1').classList.remove('heating');
    document.getElementById('plate-2').classList.remove('heating');
    document.getElementById('btn-pause-1').innerText = "Pausar ⏸️";
    document.getElementById('btn-pause-1').disabled = true;

    const m1 = parseFloat(document.getElementById('range-massa-1').value);
    const m2 = parseFloat(document.getElementById('range-massa-2').value);
    const tAmb = parseFloat(document.getElementById('range-temp-amb').value);
    
    document.getElementById('val-massa-1').innerText = m1;
    document.getElementById('val-massa-2').innerText = m2;
    document.getElementById('val-temp-amb').innerText = tAmb;

    document.getElementById('txt-temp-1').innerText = tAmb.toFixed(1);
    document.getElementById('txt-temp-2').innerText = tAmb.toFixed(1);
    document.getElementById('txt-calor-atual').innerText = "0";
    document.getElementById('txt-tempo-atual').innerText = "0.0";

    document.getElementById('term-1').style.height = (tAmb * 100 / ESCALA_MAX_TEMP) + '%';
    document.getElementById('term-2').style.height = (tAmb * 100 / ESCALA_MAX_TEMP) + '%';

    renderizarObjeto(1, m1);
    renderizarObjeto(2, m2);
}

function renderizarObjeto(id, massa) {
    const select = document.getElementById(`select-mat-${id}`);
    const opcao = select.options[select.selectedIndex];
    const tipo = opcao.getAttribute('data-tipo');
    const cor = opcao.getAttribute('data-color');
    const nome = opcao.text.split(' ')[0];
    const elBloco = document.getElementById(`bloco-${id}`);
    const elInterno = document.getElementById(`interno-${id}`);

    const w = (65 + ((massa - 100) * (55 / 400)));
    const h = (40 + ((massa - 100) * (20 / 400)));

    elBloco.style.width = w + 'px';
    elBloco.style.height = h + 'px';

    if (tipo === "solido") {
        elBloco.className = "material-block estado-solido";
        elBloco.style.backgroundColor = cor;
        elInterno.className = "";
        elInterno.style.backgroundColor = "transparent";
        elInterno.innerText = nome;
    } else {
        elBloco.className = "material-block estado-bequer";
        elInterno.className = "conteudo-bequer";
        elInterno.style.backgroundColor = cor;
        elInterno.innerText = nome;
    }
}

function executarSimulacao() {
    clearInterval(intervaloAnimacao);
    tempoDecorridoSensivel = 0;
    estaPausadoSensivel = false;
    
    document.getElementById('btn-pause-1').innerText = "Pausar ⏸️";
    document.getElementById('btn-pause-1').disabled = false;
    
    dispararLoopSensivel();
}

function dispararLoopSensivel() {
    const m1 = parseFloat(document.getElementById('range-massa-1').value);
    const m2 = parseFloat(document.getElementById('range-massa-2').value);
    const Q_total_alvo = parseFloat(document.getElementById('range-calor').value);
    const tAmb = parseFloat(document.getElementById('range-temp-amb').value);
    const c1 = parseFloat(document.getElementById('select-mat-1').value);
    const c2 = parseFloat(document.getElementById('select-mat-2').value);
    document.getElementById('plate-1').classList.add('heating');
    document.getElementById('plate-2').classList.add('heating');

    const frameRateMs = 25; 
    const incrementoTempoSimulado = 0.05;
    intervaloAnimacao = setInterval(() => {
        tempoDecorridoSensivel += incrementoTempoSimulado;
        let calorInjetado = POTENCIA_FONTE * tempoDecorridoSensivel;
        
        if (calorInjetado >= Q_total_alvo) {
            calorInjetado = Q_total_alvo;
            tempoDecorridoSensivel = Q_total_alvo / POTENCIA_FONTE; 
            clearInterval(intervaloAnimacao);
            document.getElementById('plate-1').classList.remove('heating');
            document.getElementById('plate-2').classList.remove('heating');
            document.getElementById('btn-pause-1').disabled = true;
        }

        let temp1 = tAmb + (calorInjetado / (m1 * c1));
        let temp2 = tAmb + (calorInjetado / (m2 * c2));

        document.getElementById('txt-tempo-atual').innerText = tempoDecorridoSensivel.toFixed(1);
        document.getElementById('txt-calor-atual').innerText = Math.round(calorInjetado);
        
        document.getElementById('txt-temp-1').innerText = temp1.toFixed(1);
        document.getElementById('txt-temp-2').innerText = temp2.toFixed(1);

        document.getElementById('term-1').style.height = Math.min(100, (temp1 * 100 / ESCALA_MAX_TEMP)) + '%';
        document.getElementById('term-2').style.height = Math.min(100, (temp2 * 100 / ESCALA_MAX_TEMP)) + '%';

    }, frameRateMs);
}

function togglePauseSensivel() {
    if (estaPausadoSensivel) {
        estaPausadoSensivel = false;
        document.getElementById('btn-pause-1').innerText = "Pausar ⏸️";
        dispararLoopSensivel();
    } else {
        estaPausadoSensivel = true;
        clearInterval(intervaloAnimacao);
        document.getElementById('btn-pause-1').innerText = "Retomar ▶️";
        document.getElementById('plate-1').classList.remove('heating');
        document.getElementById('plate-2').classList.remove('heating');
    }
}

// =====================================================
// JS SIMULADOR 2 - CALOR LATENTE REALISTA
// =====================================================
let animLat;
let tempoDecorridoLat = 0;
let estaPausadoLat = false;
const POT_LAT = 500;

function interfaceLatente() {
    clearInterval(animLat);
    estaPausadoLat = false;
    tempoDecorridoLat = 0;

    document.getElementById('plate-lat-1').classList.remove('heating');
    document.getElementById('plate-lat-2').classList.remove('heating');
    document.getElementById('bloco-lat-1').classList.remove('paused-anim');
    document.getElementById('bloco-lat-2').classList.remove('paused-anim');
    document.getElementById('btn-pause-lat').innerText = "Pausar ⏸️";
    document.getElementById('btn-pause-lat').disabled = true;

    const m1 = parseFloat(document.getElementById('range-m-lat-1').value);
    const m2 = parseFloat(document.getElementById('range-m-lat-2').value);
    
    document.getElementById('val-m-lat-1').innerText = m1;
    document.getElementById('val-m-lat-2').innerText = m2;

    document.getElementById('txt-tempo-lat').innerText = "0.0";
    document.getElementById('txt-calor-lat').innerText = "0";

    atualizaCorpoLatente(1, m1);
    atualizaCorpoLatente(2, m2);
}

function atualizaCorpoLatente(id, massa) {
    const sel = document.getElementById(`sel-mat-lat-${id}`);
    const opt = sel.options[sel.selectedIndex];
    const nome = opt.getAttribute('data-nome');
    const tempFixa = opt.getAttribute('data-temp');

    const bloco = document.getElementById(`bloco-lat-${id}`);
    bloco.classList.remove('boiling');
    bloco.style.width = (75 + ((massa - 50) * (45 / 450))) + 'px';
    bloco.style.height = (55 + ((massa - 50) * (25 / 450))) + 'px';

    document.getElementById(`txt-nome-lat-${id}`).innerText = nome;
    document.getElementById(`txt-perc-lat-${id}`).innerText = "0%";
    const liq = document.getElementById(`liquido-lat-${id}`);
    const sol = document.getElementById(`solido-lat-${id}`);
    const vapContainer = bloco.querySelector('.fumaca-vapor');

    if (tempFixa === "0") {
        liq.style.height = "0%";
        sol.style.height = "85%";
        sol.style.opacity = "1";
        if(vapContainer) vapContainer.style.bottom = "0%";
    } else {
        liq.style.height = "85%";
        sol.style.height = "0%";
        sol.style.opacity = "0";
        if(vapContainer) vapContainer.style.bottom = "85%";
    }
    
    document.getElementById(`txt-temp-lat-${id}`).innerText = parseFloat(tempFixa).toFixed(1);
    document.getElementById(`term-lat-${id}`).style.height = (parseFloat(tempFixa) * 100 / 120) + '%';
}

function simularLatente() {
    clearInterval(animLat);
    tempoDecorridoLat = 0;
    estaPausadoLat = false;

    document.getElementById('bloco-lat-1').classList.remove('paused-anim');
    document.getElementById('bloco-lat-2').classList.remove('paused-anim');
    document.getElementById('btn-pause-lat').innerText = "Pausar ⏸️";
    document.getElementById('btn-pause-lat').disabled = false;

    dispararLoopLatente();
}

function dispararLoopLatente() {
    const m1 = parseFloat(document.getElementById('range-m-lat-1').value);
    const m2 = parseFloat(document.getElementById('range-m-lat-2').value);
    const L1 = parseFloat(document.getElementById('sel-mat-lat-1').value);
    const L2 = parseFloat(document.getElementById('sel-mat-lat-2').value);

    const tempFixa1 = document.getElementById('sel-mat-lat-1').options[document.getElementById('sel-mat-lat-1').selectedIndex].getAttribute('data-temp');
    const tempFixa2 = document.getElementById('sel-mat-lat-2').options[document.getElementById('sel-mat-lat-2').selectedIndex].getAttribute('data-temp');
    const qTotal1 = m1 * L1;
    const qTotal2 = m2 * L2;
    const qMaxGlobal = Math.max(qTotal1, qTotal2);

    document.getElementById('plate-lat-1').classList.add('heating');
    document.getElementById('plate-lat-2').classList.add('heating');
    animLat = setInterval(() => {
        tempoDecorridoLat += 0.1; 
        let q = POT_LAT * tempoDecorridoLat;
        
        let p1 = Math.min(100, (q / qTotal1) * 100);
        let p2 = Math.min(100, (q / qTotal2) * 100);

        if(q >= qMaxGlobal) {
            q = qMaxGlobal; tempoDecorridoLat = qMaxGlobal / POT_LAT;
            p1 = 100; p2 = 100;
            clearInterval(animLat);
            document.getElementById('btn-pause-lat').disabled = true;
        }

        const b1 = document.getElementById('bloco-lat-1');
        const b2 = document.getElementById('bloco-lat-2');
        const l1 = document.getElementById('liquido-lat-1');
        const l2 = document.getElementById('liquido-lat-2');
        const s1 = document.getElementById('solido-lat-1');
        const s2 = document.getElementById('solido-lat-2');
        
        const v1 = b1.querySelector('.fumaca-vapor');
        const v2 = b2.querySelector('.fumaca-vapor');

        if(p1 >= 100) { document.getElementById('plate-lat-1').classList.remove('heating'); b1.classList.remove('boiling'); }
        if(p2 >= 100) { document.getElementById('plate-lat-2').classList.remove('heating'); b2.classList.remove('boiling'); }

        document.getElementById('txt-tempo-lat').innerText = tempoDecorridoLat.toFixed(1);
        document.getElementById('txt-calor-lat').innerText = Math.round(q);

        // Controle do Recipiente 1
        document.getElementById('txt-perc-lat-1').innerText = Math.round(p1) + '%';
        if (tempFixa1 === "0") {
            s1.style.height = (85 - (85 * (p1 / 100))) + '%';
            s1.style.opacity = (1 - (p1 / 100));
            l1.style.height = (85 * (p1 / 100)) + '%';
        } else {
            let hLiq = (85 - (85 * (p1 / 100)));
            l1.style.height = hLiq + '%';
            if(v1) v1.style.bottom = hLiq + '%'; 
            if (p1 < 100) b1.classList.add('boiling');
        }

        // Controle do Recipiente 2
        document.getElementById('txt-perc-lat-2').innerText = Math.round(p2) + '%';
        if (tempFixa2 === "0") {
            s2.style.height = (85 - (85 * (p2 / 100))) + '%';
            s2.style.opacity = (1 - (p2 / 100));
            l2.style.height = (85 * (p2 / 100)) + '%';
        } else {
            let hLiq = (85 - (85 * (p2 / 100)));
            l2.style.height = hLiq + '%';
            if(v2) v2.style.bottom = hLiq + '%'; 
            if (p2 < 100) b2.classList.add('boiling');
        }
        
    }, 25);
}

function togglePauseLatente() {
    if (estaPausadoLat) {
        estaPausadoLat = false;
        document.getElementById('btn-pause-lat').innerText = "Pausar ⏸️";
        document.getElementById('bloco-lat-1').classList.remove('paused-anim');
        document.getElementById('bloco-lat-2').classList.remove('paused-anim');
        dispararLoopLatente();
    } else {
        estaPausadoLat = true;
        clearInterval(animLat);
        document.getElementById('btn-pause-lat').innerText = "Retomar ▶️";
        document.getElementById('plate-lat-1').classList.remove('heating');
        document.getElementById('plate-lat-2').classList.remove('heating');
        document.getElementById('bloco-lat-1').classList.add('paused-anim');
        document.getElementById('bloco-lat-2').classList.add('paused-anim');
    }
}

// Inicializadores automáticos ao carregar a página
window.addEventListener('DOMContentLoaded', () => {
    atualizarInterface();
    interfaceLatente();
    
    // Controle do Menu Deslizante
    const openMenuBtn = document.getElementById('openMenuBtn');
    const closeMenuBtn = document.getElementById('closeMenuBtn');
    const sideMenu = document.getElementById('sideMenu');
    const menuOverlay = document.getElementById('menuOverlay');

    function toggleMenu() {
        sideMenu.classList.toggle('active');
        menuOverlay.classList.toggle('active');
    }

    if (openMenuBtn && closeMenuBtn && sideMenu && menuOverlay) {
        openMenuBtn.addEventListener('click', toggleMenu);
        closeMenuBtn.addEventListener('click', toggleMenu);
        menuOverlay.addEventListener('click', toggleMenu);
    }
});