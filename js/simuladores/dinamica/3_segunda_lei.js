document.addEventListener('DOMContentLoaded', () => {
    const Engine = Matter.Engine,
          Render = Matter.Render,
          Runner = Matter.Runner,
          Bodies = Matter.Bodies,
          Composite = Matter.Composite,
          Body = Matter.Body,
          Events = Matter.Events;

    const container = document.getElementById('canvas-container-3');
    const width = container.clientWidth;
    const height = container.clientHeight;

    const engine = Engine.create();
    engine.world.gravity.y = 0; // Espaço: Gravidade zero

    const render = Render.create({
        element: container,
        engine: engine,
        options: {
            width: width,
            height: height,
            wireframes: false,
            background: '#020617', // Espaço profundo
            hasBounds: true
        }
    });

    Render.run(render);
    const runner = Runner.create();
    Runner.run(runner, engine);

    // Variáveis
    let corridaAtiva = false;
    let cameraX = 0;

    // Elementos da UI
    const sliderF1 = document.getElementById('slider-forca1');
    const valF1 = document.getElementById('valor-forca1');
    const sliderM1 = document.getElementById('slider-massa1');
    const valM1 = document.getElementById('valor-massa1');
    const painelV1 = document.getElementById('painel-vel1');

    const sliderF2 = document.getElementById('slider-forca2');
    const valF2 = document.getElementById('valor-forca2');
    const sliderM2 = document.getElementById('slider-massa2');
    const valM2 = document.getElementById('valor-massa2');
    const painelV2 = document.getElementById('painel-vel2');

    const btnIniciar = document.getElementById('btn-iniciar-corrida');
    const btnReset = document.getElementById('btn-reset-corrida');

    // Criação das Naves (Caixas)
    const naveSize = 40;
    const nave1 = Bodies.rectangle(150, height/3, naveSize, naveSize, {
        mass: 500, frictionAir: 0, friction: 0,
        render: { fillStyle: 'transparent' }
    });
    
    const nave2 = Bodies.rectangle(150, (height/3)*2, naveSize, naveSize, {
        mass: 500, frictionAir: 0, friction: 0,
        render: { fillStyle: 'transparent' }
    });

    Composite.add(engine.world, [nave1, nave2]);

    // Atualização de UI e massas/forças
    function updateValores() {
        if(corridaAtiva) return; // Não deixa mudar durante a corrida
        
        valF1.innerText = sliderF1.value + " N";
        valM1.innerText = sliderM1.value + " Kg";
        
        valF2.innerText = sliderF2.value + " N";
        valM2.innerText = sliderM2.value + " Kg";

        // Escala visual baseada na massa (Massa mínima 50, máx 1000)
        let scale1 = 1.0 + ((sliderM1.value - 50) / 950) * 1.5;
        let scale2 = 1.0 + ((sliderM2.value - 50) / 950) * 1.5;
        
        // Reset scale and reapply
        Body.set(nave1, 'scale', {x: 1, y: 1}); // Hacky way to reset, Matter doesn't have native reset scale. 
        // Actually better to just recreate them or just rely on physics mass.
        // Let's just set physical mass and draw the labels. Visual size change is cool but tricky if resetting.
        
        Body.setMass(nave1, parseInt(sliderM1.value));
        Body.setMass(nave2, parseInt(sliderM2.value));
    }

    sliderF1.addEventListener('input', updateValores);
    sliderM1.addEventListener('input', updateValores);
    sliderF2.addEventListener('input', updateValores);
    sliderM2.addEventListener('input', updateValores);
    updateValores();

    // Estrelas processuais para fundo
    function prng(seed) {
        let t = Math.sin(seed) * 10000;
        return t - Math.floor(t);
    }

    // Loop Físico
    Events.on(engine, 'beforeUpdate', () => {
        if (corridaAtiva) {
            // Aplicar forcas contínuas
            // Escalamos a força para números simulados adequados
            let f1 = parseInt(sliderF1.value) * 0.0001; 
            let f2 = parseInt(sliderF2.value) * 0.0001;
            
            Body.applyForce(nave1, nave1.position, { x: f1, y: 0 });
            Body.applyForce(nave2, nave2.position, { x: f2, y: 0 });
        }
        
        // Travar rotação e eixo Y
        Body.setAngle(nave1, 0); Body.setAngularVelocity(nave1, 0);
        Body.setPosition(nave1, { x: nave1.position.x, y: height/3 });
        
        Body.setAngle(nave2, 0); Body.setAngularVelocity(nave2, 0);
        Body.setPosition(nave2, { x: nave2.position.x, y: (height/3)*2 });

        // Câmera segue o mais rápido
        let liderX = Math.max(nave1.position.x, nave2.position.x);
        if (liderX > cameraX + width * 0.6) {
            cameraX = liderX - width * 0.6;
        }

        render.bounds.min.x = cameraX;
        render.bounds.max.x = cameraX + width;
        render.bounds.min.y = 0;
        render.bounds.max.y = height;

        // Atualizar painéis
        painelV1.innerText = (nave1.velocity.x * 2).toFixed(1) + " m/s";
        painelV2.innerText = (nave2.velocity.x * 2).toFixed(1) + " m/s";
    });

    // Renderização do cenário (Estrelas, Linha de Partida e Naves)
    Events.on(render, 'afterRender', () => {
        const ctx = render.context;
        ctx.translate(-cameraX, 0);

        // Nomes/Massas nas Naves
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";
        
        ctx.fillStyle = "white";
        ctx.fillText(sliderM1.value + " Kg", nave1.position.x, nave1.position.y + 40);
        ctx.fillText(sliderM2.value + " Kg", nave2.position.x, nave2.position.y + 40);

        // Funcao interna para desenhar o foguete
        function drawRocket(x, y, color) {
            ctx.save();
            ctx.translate(x, y);
            
            // Foguete (Corpo principal cinza/branco)
            ctx.fillStyle = "#f1f5f9"; 
            ctx.beginPath();
            ctx.moveTo(35, 0); // Bico
            ctx.lineTo(10, -15);
            ctx.lineTo(-20, -15);
            ctx.lineTo(-20, 15);
            ctx.lineTo(10, 15);
            ctx.closePath();
            ctx.fill();

            // Pintura / Faixa com a cor do time
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(5, -15);
            ctx.lineTo(-10, -15);
            ctx.lineTo(-10, 15);
            ctx.lineTo(5, 15);
            ctx.closePath();
            ctx.fill();

            // Asas (Cor do time)
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(-5, -15);
            ctx.lineTo(-25, -30);
            ctx.lineTo(-20, -15);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(-5, 15);
            ctx.lineTo(-25, 30);
            ctx.lineTo(-20, 15);
            ctx.closePath();
            ctx.fill();

            // Turbina (Traseira)
            ctx.fillStyle = "#334155";
            ctx.fillRect(-25, -8, 5, 16);

            // Janela
            ctx.fillStyle = "#38bdf8"; // Vidro
            ctx.beginPath();
            ctx.arc(10, 0, 5, 0, Math.PI*2);
            ctx.fill();
            ctx.strokeStyle = "#0f172a";
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.restore();
        }

        // Desenhar os foguetes
        drawRocket(nave1.position.x, nave1.position.y, "#ef4444"); // Vermelho
        drawRocket(nave2.position.x, nave2.position.y, "#3b82f6"); // Azul

        // Efeitos de Fogo (Motor)
        if (corridaAtiva) {
            function drawFire(x, y, primaryColor, secondaryColor) {
                // Fogo Maior
                ctx.fillStyle = primaryColor;
                ctx.beginPath();
                ctx.moveTo(x - 25, y - 5);
                ctx.lineTo(x - 25 - 20 - Math.random() * 20, y);
                ctx.lineTo(x - 25, y + 5);
                ctx.fill();
                
                // Fogo Menor / Miolo
                ctx.fillStyle = secondaryColor;
                ctx.beginPath();
                ctx.moveTo(x - 25, y - 2);
                ctx.lineTo(x - 25 - 10 - Math.random() * 10, y);
                ctx.lineTo(x - 25, y + 2);
                ctx.fill();
            }

            drawFire(nave1.position.x, nave1.position.y, "#fb923c", "#fef08a"); // Fogo vermelho/laranja
            drawFire(nave2.position.x, nave2.position.y, "#60a5fa", "#e0f2fe"); // Fogo azul
        }

        ctx.globalCompositeOperation = 'destination-over';

        // Linha de Partida
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.moveTo(150, 0);
        ctx.lineTo(150, height);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.fillStyle = "white";
        ctx.fillText("PARTIDA", 150, 30);

        // Estrelas Fundo (Parallax)
        ctx.fillStyle = "white";
        const startX_stars = Math.floor((cameraX * 0.3) / 100) * 100;
        const viewX = cameraX * 0.3;
        for(let x = startX_stars - 200; x < viewX + width + 200; x += 100) {
            for(let y = 0; y < height; y += 80) {
                if (prng(x + y) > 0.6) {
                    let worldX = x + (cameraX * 0.7); // Parallax factor
                    let size = prng(x*y) * 3 + 1;
                    ctx.beginPath();
                    ctx.arc(worldX, y + prng(x)*40, size, 0, Math.PI*2);
                    ctx.fill();
                }
            }
        }

        ctx.translate(cameraX, 0);
        ctx.globalCompositeOperation = 'source-over';
    });

    btnIniciar.addEventListener('click', () => {
        corridaAtiva = true;
        sliderF1.disabled = true;
        sliderM1.disabled = true;
        sliderF2.disabled = true;
        sliderM2.disabled = true;
        btnIniciar.style.background = "#94a3b8";
        btnIniciar.innerText = "EM CORRIDA...";
    });

    btnReset.addEventListener('click', () => {
        corridaAtiva = false;
        
        Body.setVelocity(nave1, {x: 0, y: 0});
        Body.setPosition(nave1, {x: 150, y: height/3});
        
        Body.setVelocity(nave2, {x: 0, y: 0});
        Body.setPosition(nave2, {x: 150, y: (height/3)*2});
        
        cameraX = 0;
        
        sliderF1.disabled = false;
        sliderM1.disabled = false;
        sliderF2.disabled = false;
        sliderM2.disabled = false;
        btnIniciar.style.background = "#10b981";
        btnIniciar.innerText = "INICIAR";
    });
});
