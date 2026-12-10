// Simulador: Força Resultante (Cabo de Guerra) com Matter.js

let engine, render, runner;
let block;
let simRunning = false;
let fA = 0; // Direita
let fB = 0; // Esquerda

function initSim() {
    const canvasContainer = document.getElementById('canvasResultante').parentElement;
    
    // Remover canvas antigo (agora o Matter vai criar o dele)
    const oldCanvas = document.getElementById('canvasResultante');
    if (oldCanvas) {
        oldCanvas.remove();
    }

    // Configurar Matter.js
    const Engine = Matter.Engine,
          Render = Matter.Render,
          Runner = Matter.Runner,
          Bodies = Matter.Bodies,
          Composite = Matter.Composite,
          Events = Matter.Events;

    engine = Engine.create();
    // Zerar gravidade para simular mesa horizontal sem atrito com gravidade
    engine.world.gravity.y = 0; 
    
    render = Render.create({
        element: canvasContainer,
        engine: engine,
        options: {
            width: 500,
            height: 200,
            wireframes: false,
            background: '#0f172a'
        }
    });
    // Inserir antes dos controles
    canvasContainer.insertBefore(render.canvas, document.getElementById('text-fr'));
    render.canvas.style.borderRadius = "8px";
    render.canvas.style.border = "1px solid #334155";
    render.canvas.style.display = "block";
    render.canvas.style.margin = "0 auto";
    render.canvas.style.maxWidth = "500px";
    render.canvas.style.width = "100%";

    // Chão
    const ground = Bodies.rectangle(250, 190, 500, 20, { 
        isStatic: true, 
        render: { fillStyle: '#334155' } 
    });

    // Bloco
    block = Bodies.rectangle(250, 150, 60, 60, { 
        mass: 10,
        frictionAir: 0.05, // Um pouco de atrito do ar para parar suavemente
        render: { 
            fillStyle: '#eab308', 
            strokeStyle: '#ca8a04', 
            lineWidth: 2 
        } 
    });

    // Paredes
    const leftWall = Bodies.rectangle(0, 100, 20, 200, { isStatic: true, render: { fillStyle: '#1e293b' } });
    const rightWall = Bodies.rectangle(500, 100, 20, 200, { isStatic: true, render: { fillStyle: '#1e293b' } });

    Composite.add(engine.world, [ground, block, leftWall, rightWall]);

    // Loop de renderização personalizado para desenhar as setas por cima
    // Loop de renderização personalizado para desenhar cordas e bonecos
    Events.on(render, 'afterRender', function() {
        const ctx = render.context;
        
        // Desenha a massa
        ctx.fillStyle = "#1e293b";
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";
        ctx.fillText("10 kg", block.position.x, block.position.y + 5);

        // Corda e boneco Fa (Direita)
        if (fA > 0) {
            let ropeEndX = block.position.x + 30 + (fA * 1.5);
            // Corda
            ctx.beginPath();
            ctx.moveTo(block.position.x + 30, block.position.y);
            ctx.lineTo(ropeEndX, block.position.y);
            ctx.strokeStyle = '#a8a29e'; // cor da corda
            ctx.lineWidth = 4;
            ctx.stroke();
            
            // Boneco
            drawBoneco(ctx, ropeEndX, block.position.y, true);

            // Seta
            drawArrow(ctx, block.position.x + 40, block.position.y - 45, block.position.x + 40 + (fA * 1.2), block.position.y - 45, "#ef4444");
            ctx.fillStyle = "#ef4444";
            ctx.fillText("Fa", block.position.x + 40 + (fA * 1.2) / 2, block.position.y - 55);
        }
        
        // Corda e boneco Fb (Esquerda)
        if (fB > 0) {
            let ropeEndX = block.position.x - 30 - (fB * 1.5);
            // Corda
            ctx.beginPath();
            ctx.moveTo(block.position.x - 30, block.position.y);
            ctx.lineTo(ropeEndX, block.position.y);
            ctx.strokeStyle = '#a8a29e';
            ctx.lineWidth = 4;
            ctx.stroke();

            // Boneco
            drawBoneco(ctx, ropeEndX, block.position.y, false);

            // Seta
            drawArrow(ctx, block.position.x - 40, block.position.y - 45, block.position.x - 40 - (fB * 1.2), block.position.y - 45, "#3b82f6");
            ctx.fillStyle = "#3b82f6";
            ctx.fillText("Fb", block.position.x - 40 - (fB * 1.2) / 2, block.position.y - 55);
        }
    });

    // Loop da física que aplica a forca constantemente
    Events.on(engine, 'beforeUpdate', function() {
        if (simRunning) {
            // Força no Matter.js precisa ser bem pequena (escala real)
            const forceMagnitude = (fA - fB) * 0.0005;
            Matter.Body.applyForce(block, block.position, { x: forceMagnitude, y: 0 });
        }
    });

    Render.run(render);
    runner = Runner.create();
    Runner.run(runner, engine);
}

function updateForces() {
    fA = parseFloat(document.getElementById('range-fa').value);
    fB = parseFloat(document.getElementById('range-fb').value);
    document.getElementById('val-fa').innerText = fA;
    document.getElementById('val-fb').innerText = fB;

    let fR = fA - fB;
    const txtFR = document.getElementById('text-fr');
    if (txtFR) {
        if (fR > 0) {
            txtFR.innerHTML = `<span style="color:#ef4444">F<sub>R</sub> = ${Math.abs(fR)} N (Para a Direita)</span>`;
        } else if (fR < 0) {
            txtFR.innerHTML = `<span style="color:#3b82f6">F<sub>R</sub> = ${Math.abs(fR)} N (Para a Esquerda)</span>`;
        } else {
            txtFR.innerHTML = `<span style="color:#10b981">F<sub>R</sub> = 0 N (Nula)</span>`;
        }
    }
}

function drawArrow(ctx, fromx, fromy, tox, toy, color) {
    const headlen = 10;
    const dx = tox - fromx;
    const dy = toy - fromy;
    const angle = Math.atan2(dy, dx);
    
    ctx.beginPath();
    ctx.moveTo(fromx, fromy);
    ctx.lineTo(tox, toy);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(tox, toy);
    ctx.lineTo(tox - headlen * Math.cos(angle - Math.PI / 6), toy - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(tox - headlen * Math.cos(angle + Math.PI / 6), toy - headlen * Math.sin(angle + Math.PI / 6));
    ctx.lineTo(tox, toy);
    ctx.fillStyle = color;
    ctx.fill();
}

function startSimResultante() {
    simRunning = true;
}

function resetSimResultante() {
    simRunning = false;
    Matter.Body.setPosition(block, { x: 250, y: 150 });
    Matter.Body.setVelocity(block, { x: 0, y: 0 });
    document.getElementById('range-fa').value = 0;
    document.getElementById('range-fb').value = 0;
    updateForces();
}

// Inicializa quando carrega
window.addEventListener('load', () => {
    // Espera os CDNs carregarem
    setTimeout(initSim, 1000);
});


function drawBoneco(ctx, handX, handY, isRightSide) {
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    
    let dir = isRightSide ? 1 : -1;
    
    let shoulderX = handX + (15 * dir);
    let shoulderY = handY - 10;
    
    // Braços
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.lineTo(shoulderX, shoulderY);
    ctx.stroke();

    // Corpo
    let pelvisX = shoulderX + (10 * dir);
    let pelvisY = shoulderY + 25;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.lineTo(pelvisX, pelvisY);
    ctx.stroke();

    // Cabeça
    ctx.beginPath();
    ctx.arc(shoulderX + (2 * dir), shoulderY - 12, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#f1f5f9';
    ctx.fill();
    ctx.stroke();

    // Pernas
    // Perna da frente (apoiando para trás)
    ctx.beginPath();
    ctx.moveTo(pelvisX, pelvisY);
    ctx.lineTo(pelvisX - (20 * dir), pelvisY + 25);
    ctx.stroke();
    
    // Perna de tras (esticada)
    ctx.beginPath();
    ctx.moveTo(pelvisX, pelvisY);
    ctx.lineTo(pelvisX + (15 * dir), pelvisY + 25);
    ctx.stroke();
}
