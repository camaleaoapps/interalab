(() => {
    let currentK = 300;

    function coolDown() { 
        if(currentK > 0) currentK -= 10; 
        const display = document.getElementById('currentK');
        if(display) display.innerText = currentK; 
    }

    function resetCool() { 
        currentK = 300; 
        const display = document.getElementById('currentK');
        if(display) display.innerText = currentK; 
    }

    const canvasZero = document.getElementById('canvasZero');
    // PROTEÇÃO: Se não existir nesta página, não faz nada
    if(!canvasZero) return; 
    
    const ctxZ = canvasZero.getContext('2d');
    
    function drawZeroSim() {
        // CORREÇÃO DE CSS: Ajusta a resolução interna para casar com o tamanho visual da página
        if (canvasZero.clientWidth > 0 && canvasZero.width !== canvasZero.clientWidth) {
            canvasZero.width = canvasZero.clientWidth;
            canvasZero.height = canvasZero.clientHeight || 200;
        }

        ctxZ.clearRect(0, 0, canvasZero.width, canvasZero.height); 
        ctxZ.fillStyle = "#06b6d4"; // Ciano
        
        // Centraliza as partículas na tela dinamicamente
        let startX = (canvasZero.width / 2) - ((15 * 22) / 2);
        let startY = canvasZero.height / 2;
        
        for(let i=0; i<15; i++) {
            let offset = (Math.random() - 0.5) * (currentK / 15);
            ctxZ.beginPath(); 
            ctxZ.arc(startX + i * 22, startY + offset, 8, 0, Math.PI * 2); 
            ctxZ.fill();
        }
        requestAnimationFrame(drawZeroSim);
    }

    // Expõe para os botões do HTML
    window.coolDown = coolDown;
    window.resetCool = resetCool;

    // CORREÇÃO: Dá o "arranque" automático da animação!
    drawZeroSim();
})();