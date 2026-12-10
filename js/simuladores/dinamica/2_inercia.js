document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("simulador-inercia-container");
    if (!container) return;

    const Engine = Matter.Engine,
          Render = Matter.Render,
          Runner = Matter.Runner,
          Bodies = Matter.Bodies,
          Composite = Matter.Composite,
          Events = Matter.Events,
          Body = Matter.Body;

    const engine = Engine.create();
    engine.world.gravity.y = 1;

    const width = container.clientWidth || 800;
    const height = 300;

    const render = Render.create({
        element: container,
        engine: engine,
        options: {
            width: width,
            height: height,
            wireframes: false,
            background: 'transparent',
            hasBounds: true // Habilita a câmera móvel
        }
    });

    // Pista (agora móvel para acompanhar a câmera)
    const floor = Bodies.rectangle(width / 2, height - 20, width * 3, 40, { 
        isStatic: true,
        friction: 0.9,
        render: { fillStyle: '#334155' }
    });

    const boxSize = 50;
    const box = Bodies.rectangle(150, height - 100, boxSize, boxSize, {
        mass: 50,
        friction: 0.9,
        frictionAir: 0.00, 
        render: { fillStyle: '#8b5a2b', strokeStyle: '#5c3a21', lineWidth: 3 }
    });

    Composite.add(engine.world, [floor, box]);

    Render.run(render);
    const runner = Runner.create();
    Runner.run(runner, engine);

    let appliedForce = 0; 
    const forcasHumanas = [0, 0.015, 0.03, 0.06]; 

    const sliderMassa = document.getElementById('slider-massa');
    const valorMassa = document.getElementById('valor-massa');
    const toggleAtrito = document.getElementById('toggle-atrito');
    const painelVelocidade = document.getElementById('painel-velocidade');
    const textoAtrito = document.getElementById('texto-atrito');

    const btnFraca = document.getElementById('btn-forca-fraca');
    const btnMedia = document.getElementById('btn-forca-media');
    const btnForte = document.getElementById('btn-forca-forte');
    const btnParar = document.getElementById('btn-parar');

    let currentScale = 1.0;
    let cameraX = 0;

    function updateMass() {
        const m = parseInt(sliderMassa.value);
        valorMassa.innerText = m + " Kg";
        
        const minMass = 50;
        const maxMass = 500;
        const targetScale = 1.0 + ((m - minMass) / (maxMass - minMass)) * 1.5;
        
        const factor = targetScale / currentScale;
        Matter.Body.scale(box, factor, factor);
        
        // Atualiza a massa física
        Matter.Body.setMass(box, m);
        
        currentScale = targetScale;
    }
    sliderMassa.addEventListener('input', updateMass);
    updateMass(); 

    function atualizarAtrito() {
        if (toggleAtrito.checked) {
            floor.friction = 0.9;
            box.friction = 0.9;
            floor.render.fillStyle = '#475569';
            if(textoAtrito) {
                textoAtrito.innerText = "Ligado";
                textoAtrito.style.color = "#10b981";
            }
            if(toggleAtrito.nextElementSibling) toggleAtrito.nextElementSibling.style.backgroundColor = "#10b981";
        } else {
            floor.friction = 0;
            box.friction = 0;
            floor.render.fillStyle = '#94a3b8'; // Gelo
            if(textoAtrito) {
                textoAtrito.innerText = "Desligado (Gelo)";
                textoAtrito.style.color = "#ef4444";
            }
            if(toggleAtrito.nextElementSibling) toggleAtrito.nextElementSibling.style.backgroundColor = "#ccc";
        }
        // HACK: Levantar a caixa 1 pixel para quebrar o contato cacheado e forçar o recálculo do atrito
        Matter.Body.setPosition(box, { x: box.position.x, y: box.position.y - 1 });
    }
    toggleAtrito.addEventListener('change', atualizarAtrito);
    atualizarAtrito();

    btnParar.addEventListener('click', () => {
        Body.setVelocity(box, { x: 0, y: 0 });
        Body.setAngularVelocity(box, 0);
        Body.setPosition(box, { x: 150, y: height - 100 });
        Body.setAngle(box, 0);
        cameraX = 0;
    });

    let forceTimeout = null;

    function setupForceButton(btn, level) {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            appliedForce = level;
            
            // Cancela qualquer empurrão anterior
            if (forceTimeout) {
                clearTimeout(forceTimeout);
            }
            
            // O boneco empurra a caixa por exatos 2 segundos
            forceTimeout = setTimeout(() => {
                appliedForce = 0;
            }, 2000);
        });
    }

    setupForceButton(btnFraca, 1);
    setupForceButton(btnMedia, 2);
    setupForceButton(btnForte, 3);

    Events.on(engine, 'beforeUpdate', () => {
        if (appliedForce > 0) {
            let forceToApply = forcasHumanas[appliedForce];
            Body.applyForce(box, box.position, { x: forceToApply, y: 0 });
        }

        // Limite de velocidade para não quebrar a engine
        const maxVel = 20;
        if (Math.abs(box.velocity.x) > maxVel) {
            Body.setVelocity(box, { x: Math.sign(box.velocity.x) * maxVel, y: box.velocity.y });
        }

        // Prevenção de creeping: zera a velocidade se estiver muito devagar e sem força sendo aplicada
        if (appliedForce === 0 && Math.abs(box.velocity.x) < 0.05) {
            Body.setVelocity(box, { x: 0, y: box.velocity.y });
        }
        
        // Sempre forçar a caixa a não capotar
        Body.setAngle(box, 0);
        Body.setAngularVelocity(box, 0);

        // Lógica da Câmera (Fundo Infinito)
        // Se a caixa passar de 70% da tela, a câmera acompanha
        if (box.position.x > cameraX + width * 0.7) {
            cameraX = box.position.x - width * 0.7;
        } 
        // Se a caixa for empurrada para trás (esquerda) e passar de 20%
        else if (box.position.x < cameraX + width * 0.2) {
            cameraX = box.position.x - width * 0.2;
            if (cameraX < 0) cameraX = 0; // Não volta além do início
        }

        // Mover o chão fisicamente para estar sempre abaixo da câmera
        Body.setPosition(floor, { x: cameraX + width / 2, y: height - 20 });

        // Atualiza a visualização da câmera no Matter.js
        render.bounds.min.x = cameraX;
        render.bounds.max.x = cameraX + width;
        render.bounds.min.y = 0;
        render.bounds.max.y = height;
    });

    // Renderização customizada (Fundo, Homem, Vetor, Massa)
    Events.on(render, 'afterRender', () => {
        const ctx = render.context;
        
        // O Matter.js reseta o contexto para coordenadas de tela antes do afterRender.
        // Precisamos aplicar a translação da câmera manualmente para desenhar no mundo.
        ctx.translate(-cameraX, 0);

        const currentSize = boxSize * currentScale;

        // Massa
        ctx.font = "bold 14px Arial";
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.fillText(sliderMassa.value + " Kg", box.position.x, box.position.y + 5);

        // Multiplicador ajustado para a escala visual ficar mais realista
        let vel = box.velocity.x * 1.5;
        painelVelocidade.innerText = `Velocidade: ${Math.abs(vel).toFixed(2)} m/s`;

        if (appliedForce > 0) {
            const homemX = box.position.x - currentSize/2 - 25;
            const homemY = box.position.y + currentSize/2 - 25; 
            
            ctx.lineWidth = 3;
            ctx.strokeStyle = "white";
            
            ctx.beginPath();
            ctx.arc(homemX - 10, homemY - 25, 8, 0, 2 * Math.PI);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(homemX - 10, homemY - 17);
            ctx.lineTo(homemX - 15, homemY + 10);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(homemX - 12, homemY - 10);
            ctx.lineTo(homemX + 10, homemY - 5); 
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(homemX - 15, homemY + 10);
            ctx.lineTo(homemX - 5, homemY + 30); 
            ctx.moveTo(homemX - 15, homemY + 10);
            ctx.lineTo(homemX - 25, homemY + 30); 
            ctx.stroke();

            const arrowLength = appliedForce * 30 + 10; 
            const arrowX = box.position.x;
            const arrowY = box.position.y - currentSize/2 - 20; 

            ctx.lineWidth = 4;
            ctx.strokeStyle = "#ef4444"; 
            ctx.fillStyle = "#ef4444";
            
            ctx.beginPath();
            ctx.moveTo(arrowX, arrowY);
            ctx.lineTo(arrowX + arrowLength, arrowY);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(arrowX + arrowLength, arrowY);
            ctx.lineTo(arrowX + arrowLength - 10, arrowY - 6);
            ctx.lineTo(arrowX + arrowLength - 10, arrowY + 6);
            ctx.closePath();
            ctx.fill();

            ctx.font = "bold 14px Arial";
            let labels = ["", "Fraca", "Média", "Forte"];
            ctx.fillText("Força " + labels[appliedForce], arrowX + arrowLength/2, arrowY - 10);
        }

        // ==========================================
        // DESENHAR O FUNDO (Atrás de tudo)
        // ==========================================
        ctx.globalCompositeOperation = 'destination-over';
        
        // Função pseudo-aleatória rápida para gerar paisagem
        function prng(seed) {
            let t = Math.sin(seed) * 10000;
            return t - Math.floor(t);
        }

        // 1. O Chão Físico e Placas de Metragem (Parallax 0 - Preso ao chão)
        ctx.fillStyle = "#94a3b8";
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";
        
        // Linhas de velocidade e marcações a cada 100m no mundo real
        const startX_floor = Math.floor(cameraX / 100) * 100;
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 3;
        for (let x = startX_floor - 200; x < cameraX + width + 200; x += 100) {
            // Placas (Com destination-over, o que desenha primeiro fica na FRENTE)
            if (x % 500 === 0 && x >= 0) {
                // 1. Texto (Frente)
                ctx.fillStyle = "#0f172a";
                ctx.fillText(x + "m", x, height - 41);
                // 2. Placa Branca (Atrás do texto)
                ctx.fillStyle = "#f8fafc";
                ctx.fillRect(x - 25, height - 55, 50, 20);
                // 3. Poste (Atrás da placa)
                ctx.fillStyle = "#64748b";
                ctx.fillRect(x - 3, height - 35, 6, 15);
            }
            // Linha de asfalto
            ctx.beginPath();
            ctx.moveTo(x, height - 20);
            ctx.lineTo(x, height);
            ctx.stroke();
        }

        // 2. Árvores (Parallax 0 - Presas ao chão, atrás da pista)
        const startX_trees = Math.floor(cameraX / 150) * 150;
        for (let x = startX_trees - 300; x < cameraX + width + 300; x += 150) {
            let rnd = prng(x);
            if (rnd > 0.4) { // 60% de chance de ter árvore
                let treeHeight = 40 + prng(x + 1) * 40;
                let treeWidth = 20 + prng(x + 2) * 20;
                let troncoW = 6 + prng(x)*4;
                
                // Folhas (Desenhadas primeiro para ficarem na frente do tronco no destination-over)
                ctx.fillStyle = (prng(x+3) > 0.5) ? "#166534" : "#14532d"; 
                ctx.beginPath();
                ctx.arc(x, height - 20 - treeHeight + 10, treeWidth, 0, Math.PI*2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(x - treeWidth/2, height - 20 - treeHeight + 20, treeWidth*0.8, 0, Math.PI*2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(x + treeWidth/2, height - 20 - treeHeight + 20, treeWidth*0.8, 0, Math.PI*2);
                ctx.fill();
                // Tronco (Desenhado por último para ficar atrás das folhas)
                ctx.fillStyle = "#78350f"; 
                ctx.fillRect(x - troncoW/2, height - 20 - treeHeight, troncoW, treeHeight);
            }
        }

        // 3. Montanhas Próximas (Parallax 0.5 - movem-se com 50% da vel da câmera)
        // Isso significa que para cada 1px que a câmera move, elas movem 0.5px no mundo para a direita
        const p1 = 0.5;
        const mount1Space = 300;
        // Precisamos calcular a posição base independente da câmera
        const camOffset1 = cameraX * p1; 
        const viewX1 = cameraX - camOffset1;
        const startX_m1 = Math.floor(viewX1 / mount1Space) * mount1Space;
        
        for (let base = startX_m1 - mount1Space*2; base < viewX1 + width + mount1Space*2; base += mount1Space) {
            let x = base + camOffset1; // Posição no mundo afetada pelo parallax
            let rnd = prng(base);
            let mWidth = 250 + rnd * 150;
            let mHeight = 100 + prng(base+1) * 100;
            
            ctx.fillStyle = "#334155"; // Cinza azulado
            ctx.beginPath();
            ctx.moveTo(x, height);
            ctx.lineTo(x + mWidth/2, height - mHeight);
            // Pico quebrado
            ctx.lineTo(x + mWidth*0.6, height - mHeight + 20);
            ctx.lineTo(x + mWidth, height);
            ctx.fill();
        }

        // 4. Montanhas Distantes (Parallax 0.85 - movem-se com 85% da vel da câmera)
        const p2 = 0.85;
        const mount2Space = 500;
        const camOffset2 = cameraX * p2; 
        const viewX2 = cameraX - camOffset2;
        const startX_m2 = Math.floor(viewX2 / mount2Space) * mount2Space;
        
        for (let base = startX_m2 - mount2Space*2; base < viewX2 + width + mount2Space*2; base += mount2Space) {
            let x = base + camOffset2;
            let mWidth = 400 + prng(base) * 300;
            let mHeight = 150 + prng(base+2) * 150;
            
            ctx.fillStyle = "#0f172a"; // Montanha bem escura (cor do fundo antigo)
            ctx.beginPath();
            ctx.moveTo(x, height);
            ctx.lineTo(x + mWidth/2, height - mHeight);
            ctx.lineTo(x + mWidth, height);
            ctx.fill();
        }

        // 5. Céu Colorido e Degradê (Fixo com a câmera - Parallax 1.0)
        let gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, "#1e3a8a"); // Azul escuro no topo
        gradient.addColorStop(1, "#bae6fd"); // Azul claro perto das montanhas
        ctx.fillStyle = gradient;
        ctx.fillRect(cameraX, 0, width, height);

        ctx.translate(cameraX, 0); // Restaurar translação da câmera
        ctx.globalCompositeOperation = 'source-over'; // Restaurar
    });

    window.addEventListener('resize', () => {
        if (container.clientWidth !== width && container.clientWidth > 0) {
            render.canvas.width = container.clientWidth;
            render.options.width = container.clientWidth;
        }
    });
});
