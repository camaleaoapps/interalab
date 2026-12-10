const canvas = document.getElementById('canvasConducao');
const ctx = canvas.getContext('2d');
const tempDisplay = document.getElementById('tempFinal');
const tempContainer = document.getElementById('tempContainer');
const thermometerBox = document.getElementById('thermometer');
const materialSelect = document.getElementById('materialSelect');
const btnAquecer = document.getElementById('btnAquecer');

const N_PONTOS = 50; 
let temperaturas = Array(N_PONTOS).fill(25.0);
let aquecendo = false;

let tempoAnimacaoChama = 0;

// VALORES AJUSTADOS: A madeira agora tem difusividade térmica suficiente
// para que o aluno consiga ver o calor avançar lentamente pelo cabo.
const propriedades = {
    aluminio: { k: 237, c: 900,  rho: 270, h: 25 }, 
    ferro:    { k: 80,  c: 450,  rho: 780, h: 25 }, 
    madeira:  { k: 5,   c: 1200, rho: 100, h: 5 }  
};

const coresMaterial = {
    aluminio: '#e2e8f0', 
    ferro:    '#475569', 
    madeira: '#8b4513'  
};

const areaTransversal = 0.0001; 
const perimetro = 0.04;         
const dx = 0.005;               
const dt = 0.01;                

function getThermalColor(t) {
    let r = 0, g = 0, b = 0;
    if (t < 50) { b = 255; r = (t - 25) * 10; }
    else if (t < 150) { r = 255; b = 255 - (t - 50) * 2.5; }
    else if (t < 250) { r = 255; g = (t - 150) * 2.5; }
    else { r = 255; g = 255; b = Math.min(255, (t - 250) * 5); }
    
    return `rgb(${Math.floor(Math.min(255, Math.max(0, r)))}, 
                ${Math.floor(Math.min(255, Math.max(0, g)))}, 
                ${Math.floor(Math.min(255, Math.max(0, b)))})`;
}

function updatePhysics() {
    const mat = propriedades[materialSelect.value];
    const T_amb = 25.0;
    const T_chama = 250.0; 
    const massa = mat.rho * areaTransversal * dx;
    const passosPorFrame = 30; 

    for (let passo = 0; passo < passosPorFrame; passo++) {
        let proximasTemps = [...temperaturas];

        if (aquecendo) {
            proximasTemps[0] += (T_chama - temperaturas[0]) * 0.001; 
        } else {
            proximasTemps[0] += (T_amb - temperaturas[0]) * 0.002; 
        }

        for (let i = 1; i < N_PONTOS; i++) {
            let T = temperaturas[i];
            let T_esq = temperaturas[i - 1];
            let T_dir = (i === N_PONTOS - 1) ? T : temperaturas[i + 1];

            let Q_in  = (mat.k * areaTransversal * (T_esq - T) / dx) * dt;
            let Q_out = (mat.k * areaTransversal * (T - T_dir) / dx) * dt;
            let Q_cond = Q_in - Q_out;

            let Q_diss = mat.h * (perimetro * dx) * (T - T_amb) * dt;

            let deltaT = (Q_cond - Q_diss) / (massa * mat.c);
            
            proximasTemps[i] += deltaT; 
            
            if (proximasTemps[i] < T_amb) proximasTemps[i] = T_amb;
        }
        temperaturas = proximasTemps;
    }
    
    let indexLeitura = Math.floor(N_PONTOS * 0.70);
    let tempCabo = temperaturas[indexLeitura];
    tempDisplay.innerText = tempCabo.toFixed(1);
    
    let cor = getThermalColor(tempCabo);
    thermometerBox.style.borderColor = cor;
    tempContainer.style.color = cor;
}

function desenharMascaraColher() {
    ctx.beginPath();
    ctx.moveTo(180, 105);
    ctx.lineTo(530, 105);
    ctx.quadraticCurveTo(550, 105, 550, 125); 
    ctx.quadraticCurveTo(550, 145, 530, 145);
    ctx.lineTo(180, 145);
    ctx.bezierCurveTo(130, 200, 30, 180, 30, 125); 
    ctx.bezierCurveTo(30, 70, 130, 50, 180, 105);
    ctx.closePath();
}

function drawFlameShape(x, y, w, h, flicker) {
    ctx.beginPath();
    ctx.moveTo(x, y); 
    
    ctx.bezierCurveTo(
        x - w / 2, y - h * 0.2, 
        x - w / 4 + flicker, y - h * 0.8, 
        x, y - h 
    );
    
    ctx.bezierCurveTo(
        x + w / 4 + flicker, y - h * 0.8, 
        x + w / 2, y - h * 0.2, 
        x, y 
    );
    ctx.fill();
}

function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    desenharMascaraColher();
    ctx.clip(); 

    const startX = 30;
    const barWidth = 520;
    const step = barWidth / N_PONTOS;

    temperaturas.forEach((t, i) => {
        let x = startX + (i * step);
        ctx.fillStyle = getThermalColor(t);
        ctx.fillRect(x, 40, step + 1, 180); 
        
        if (i % 2 === 0) { 
            let agitacao = Math.max(0, (t - 25) / 20);
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.8, t/200)})`;
            ctx.beginPath();
            ctx.arc(
                x + step/2 + (Math.random()-0.5) * agitacao, 
                125 + (Math.random()-0.5) * (agitacao + 25), 
                2, 0, Math.PI*2 
            );
            ctx.fill();
        }
    });
    ctx.restore();

    desenharMascaraColher();
    ctx.strokeStyle = coresMaterial[materialSelect.value];
    ctx.lineWidth = 6; 
    ctx.stroke();

    let indexLeitura = Math.floor(N_PONTOS * 0.70);
    let xSensor = startX + (indexLeitura * step);
    
    ctx.beginPath();
    ctx.moveTo(xSensor, 105);
    ctx.lineTo(xSensor, 145);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.setLineDash([4, 4]); 
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]); 
    
    ctx.beginPath();
    ctx.arc(xSensor, 125, 4, 0, Math.PI*2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.fill();
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 1;
    ctx.stroke();

    if (aquecendo) {
        tempoAnimacaoChama += 0.1; 

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        const xChama = 45; 
        const yChama = 175; 

        const waveX = Math.sin(tempoAnimacaoChama * 1.5) * 3; 
        const waveY = Math.cos(tempoAnimacaoChama * 2.5) * 5; 
        const flickerIntensity = Math.sin(tempoAnimacaoChama * 10) * 0.1; 

        const baseWidth = 35;
        const baseHeight = 70 + waveY; 

        ctx.shadowBlur = 40;
        ctx.shadowColor = "rgba(255, 100, 0, 0.7)"; 
        ctx.fillStyle = "rgba(255, 50, 0, 0.1)"; 
        drawFlameShape(xChama, yChama, baseWidth + 10, baseHeight + 10, waveX);

        ctx.shadowBlur = 15;
        ctx.shadowColor = "rgba(255, 200, 0, 0.9)"; 
        ctx.fillStyle = `rgba(255, 180, 50, ${0.8 + flickerIntensity})`; 
        drawFlameShape(xChama, yChama, baseWidth, baseHeight, waveX);

        ctx.shadowBlur = 5;
        ctx.shadowColor = "#fff"; 
        ctx.fillStyle = "#ffffcc"; 
        drawFlameShape(xChama, yChama - 5, baseWidth * 0.6, baseHeight * 0.5, waveX * 0.5);

        ctx.globalCompositeOperation = 'source-over'; 
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(50, 50, 255, 0.5)"; 
        ctx.beginPath();
        ctx.ellipse(xChama, yChama - 3, 8, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

function loop() {
    updatePhysics();
    draw();
    requestAnimationFrame(loop);
}

materialSelect.addEventListener('change', draw);

btnAquecer.addEventListener('mousedown', () => aquecendo = true);
btnAquecer.addEventListener('mouseup', () => aquecendo = false);
btnAquecer.addEventListener('mouseleave', () => aquecendo = false);
btnAquecer.addEventListener('touchstart', (e) => { e.preventDefault(); aquecendo = true; });
btnAquecer.addEventListener('touchend', () => aquecendo = false);

function resetSim() { temperaturas.fill(25.0); }

loop();