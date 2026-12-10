// Desenhos Interativos com p5.js (Modo Instância)

// Função auxiliar para desenhar setas
function drawVectorP5(p, base, vec, myColor) {
    p.push();
    p.stroke(myColor);
    p.strokeWeight(3);
    p.fill(myColor);
    p.translate(base.x, base.y);
    p.line(0, 0, vec.x, vec.y);
    p.rotate(vec.heading());
    let arrowSize = 7;
    p.translate(vec.mag() - arrowSize, 0);
    p.triangle(0, arrowSize / 2, 0, -arrowSize / 2, arrowSize, 0);
    p.pop();
}

// ----------------------------------------------------
// A) SOMA (Mesma Direção e Sentido)
// ----------------------------------------------------
const sketchSoma = (p) => {
    let f1, f2;
    let dragging = 0; // 1 = arrastando f1, 2 = arrastando f2

    p.setup = () => {
        let canvas = p.createCanvas(300, 150);
        canvas.parent('p5-soma');
        f1 = p.createVector(60, 0);
        f2 = p.createVector(100, 0);
    };

    p.draw = () => {
        p.background('#f8fafc');
        
        // Chão
        p.stroke('#cbd5e1');
        p.strokeWeight(3);
        p.line(0, 110, p.width, 110);
        
        // Bloco
        p.fill('#eab308'); p.stroke('#ca8a04'); p.strokeWeight(2);
        p.rect(20, 70, 40, 40, 4);

        let originX = 60;
        let originY = 90;

        // Arrasto
        if (p.mouseIsPressed) {
            let d1 = p.dist(p.mouseX, p.mouseY, originX + f1.x, originY - 20);
            let d2 = p.dist(p.mouseX, p.mouseY, originX + f2.x, originY);
            
            if (dragging === 0) {
                if (d1 < 15) dragging = 1;
                else if (d2 < 15) dragging = 2;
            }

            if (dragging === 1) f1.x = p.constrain(p.mouseX - originX, 20, 200);
            if (dragging === 2) f2.x = p.constrain(p.mouseX - originX, 20, 200);
        } else {
            dragging = 0;
        }

        // Desenhar F1
        let f1Base = p.createVector(originX, originY - 20);
        drawVectorP5(p, f1Base, f1, '#ef4444');
        p.fill('#ef4444'); p.noStroke(); p.textAlign(p.LEFT, p.BOTTOM);
        p.text("F1", originX + f1.x + 10, originY - 20);

        // Desenhar F2
        let f2Base = p.createVector(originX, originY);
        drawVectorP5(p, f2Base, f2, '#3b82f6');
        p.fill('#3b82f6'); p.noStroke(); p.textAlign(p.LEFT, p.BOTTOM);
        p.text("F2", originX + f2.x + 10, originY);

        // Resultante FR = F1 + F2
        let fr = p5.Vector.add(f1, f2);
        let frBase = p.createVector(originX, originY + 20);
        drawVectorP5(p, frBase, fr, '#10b981');
        p.fill('#10b981'); p.noStroke(); p.textAlign(p.LEFT, p.BOTTOM);
        p.text("FR", originX + fr.x + 10, originY + 20);

        // Dica
        p.fill('#64748b'); p.textAlign(p.CENTER, p.TOP);
        p.text("Arraste a ponta das setas", p.width/2, 10);
    };
};
new p5(sketchSoma);

// ----------------------------------------------------
// B) SUBTRAÇÃO (Sentidos Opostos)
// ----------------------------------------------------
const sketchSubtracao = (p) => {
    let f1, f2;
    let dragging = 0;

    p.setup = () => {
        let canvas = p.createCanvas(300, 150);
        canvas.parent('p5-subtracao');
        f1 = p.createVector(100, 0);
        f2 = p.createVector(-60, 0); // Oposto
    };

    p.draw = () => {
        p.background('#f8fafc');
        p.stroke('#cbd5e1'); p.strokeWeight(3);
        p.line(0, 110, p.width, 110);
        
        let originX = 150;
        let originY = 90;

        p.fill('#eab308'); p.stroke('#ca8a04'); p.strokeWeight(2);
        p.rect(originX - 20, 70, 40, 40, 4);

        if (p.mouseIsPressed) {
            let d1 = p.dist(p.mouseX, p.mouseY, originX + f1.x, originY - 20);
            let d2 = p.dist(p.mouseX, p.mouseY, originX + f2.x, originY);
            if (dragging === 0) {
                if (d1 < 15) dragging = 1;
                else if (d2 < 15) dragging = 2;
            }
            if (dragging === 1) f1.x = p.constrain(p.mouseX - originX, 10, 130);
            if (dragging === 2) f2.x = p.constrain(p.mouseX - originX, -130, -10);
        } else {
            dragging = 0;
        }

        let f1Base = p.createVector(originX, originY - 20);
        drawVectorP5(p, f1Base, f1, '#ef4444');
        p.fill('#ef4444'); p.noStroke(); p.textAlign(p.LEFT, p.BOTTOM);
        p.text("F1", originX + f1.x + 10, originY - 20);

        let f2Base = p.createVector(originX, originY);
        drawVectorP5(p, f2Base, f2, '#3b82f6');
        p.fill('#3b82f6'); p.noStroke(); p.textAlign(p.RIGHT, p.BOTTOM);
        p.text("F2", originX + f2.x - 10, originY);

        let fr = p5.Vector.add(f1, f2);
        let frBase = p.createVector(originX, originY + 20);
        drawVectorP5(p, frBase, fr, '#10b981');
        p.fill('#10b981'); p.noStroke(); p.textAlign(fr.x > 0 ? p.LEFT : p.RIGHT, p.BOTTOM);
        p.text("FR", originX + fr.x + (fr.x > 0 ? 10 : -10), originY + 20);
    };
};
new p5(sketchSubtracao);

// ----------------------------------------------------
// C) PERPENDICULARES
// ----------------------------------------------------
const sketchPerpendicular = (p) => {
    let f1, f2;
    let dragging = 0;

    p.setup = () => {
        let canvas = p.createCanvas(300, 200);
        canvas.parent('p5-perpendicular');
        f1 = p.createVector(90, 0);
        f2 = p.createVector(0, -90);
    };

    p.draw = () => {
        p.background('#f8fafc');
        p.stroke('#cbd5e1'); p.strokeWeight(3);
        p.line(0, 160, p.width, 160);
        
        let originX = 50;
        let originY = 140;

        p.fill('#eab308'); p.stroke('#ca8a04'); p.strokeWeight(2);
        p.rect(originX - 20, 120, 40, 40, 4);

        if (p.mouseIsPressed) {
            let d1 = p.dist(p.mouseX, p.mouseY, originX + f1.x, originY + f1.y);
            let d2 = p.dist(p.mouseX, p.mouseY, originX + f2.x, originY + f2.y);
            if (dragging === 0) {
                if (d1 < 15) dragging = 1;
                else if (d2 < 15) dragging = 2;
            }
            if (dragging === 1) f1.x = p.constrain(p.mouseX - originX, 20, 200);
            if (dragging === 2) f2.y = p.constrain(p.mouseY - originY, -130, -20);
        } else {
            dragging = 0;
        }

        // Paralelogramo guias
        p.stroke('#94a3b8'); p.strokeWeight(1); p.drawingContext.setLineDash([4, 4]);
        p.line(originX + f1.x, originY + f1.y, originX + f1.x + f2.x, originY + f1.y + f2.y);
        p.line(originX + f2.x, originY + f2.y, originX + f1.x + f2.x, originY + f1.y + f2.y);
        p.drawingContext.setLineDash([]);

        let base = p.createVector(originX, originY);
        drawVectorP5(p, base, f1, '#ef4444');
        p.fill('#ef4444'); p.noStroke(); p.textAlign(p.LEFT, p.TOP);
        p.text("F1", originX + f1.x + 5, originY + 5);

        drawVectorP5(p, base, f2, '#3b82f6');
        p.fill('#3b82f6'); p.noStroke(); p.textAlign(p.RIGHT, p.BOTTOM);
        p.text("F2", originX - 5, originY + f2.y - 5);

        let fr = p5.Vector.add(f1, f2);
        drawVectorP5(p, base, fr, '#10b981');
        p.fill('#10b981'); p.noStroke(); p.textAlign(p.LEFT, p.BOTTOM);
        p.text("FR", originX + fr.x + 5, originY + fr.y - 5);
    };
};
new p5(sketchPerpendicular);

// ----------------------------------------------------
// D) INCLINADAS
// ----------------------------------------------------
const sketchInclinada = (p) => {
    let f1, f2;
    let dragging = 0;

    p.setup = () => {
        let canvas = p.createCanvas(300, 200);
        canvas.parent('p5-inclinada');
        f1 = p.createVector(100, 0);
        f2 = p.createVector(60, -70);
    };

    p.draw = () => {
        p.background('#f8fafc');
        p.stroke('#cbd5e1'); p.strokeWeight(3);
        p.line(0, 160, p.width, 160);
        
        let originX = 50;
        let originY = 140;

        p.fill('#eab308'); p.stroke('#ca8a04'); p.strokeWeight(2);
        p.rect(originX - 20, 120, 40, 40, 4);

        if (p.mouseIsPressed) {
            let d1 = p.dist(p.mouseX, p.mouseY, originX + f1.x, originY + f1.y);
            let d2 = p.dist(p.mouseX, p.mouseY, originX + f2.x, originY + f2.y);
            if (dragging === 0) {
                if (d1 < 15) dragging = 1;
                else if (d2 < 15) dragging = 2;
            }
            if (dragging === 1) f1.x = p.constrain(p.mouseX - originX, 20, 200);
            if (dragging === 2) {
                f2.x = p.constrain(p.mouseX - originX, -100, 200);
                f2.y = p.constrain(p.mouseY - originY, -130, -20);
            }
        } else {
            dragging = 0;
        }

        // Paralelogramo guias
        p.stroke('#94a3b8'); p.strokeWeight(1); p.drawingContext.setLineDash([4, 4]);
        p.line(originX + f1.x, originY + f1.y, originX + f1.x + f2.x, originY + f1.y + f2.y);
        p.line(originX + f2.x, originY + f2.y, originX + f1.x + f2.x, originY + f1.y + f2.y);
        p.drawingContext.setLineDash([]);

        let base = p.createVector(originX, originY);
        drawVectorP5(p, base, f1, '#ef4444');
        p.fill('#ef4444'); p.noStroke(); p.textAlign(p.LEFT, p.TOP);
        p.text("F1", originX + f1.x + 5, originY + 5);

        drawVectorP5(p, base, f2, '#3b82f6');
        p.fill('#3b82f6'); p.noStroke(); p.textAlign(p.RIGHT, p.BOTTOM);
        p.text("F2", originX + f2.x - 5, originY + f2.y - 5);

        let fr = p5.Vector.add(f1, f2);
        drawVectorP5(p, base, fr, '#10b981');
        p.fill('#10b981'); p.noStroke(); p.textAlign(p.LEFT, p.BOTTOM);
        p.text("FR", originX + fr.x + 5, originY + fr.y - 5);
    };
};
new p5(sketchInclinada);


// ----------------------------------------------------
// MINI SIMULADOR Fn (Card A)
// ----------------------------------------------------
const sketchMiniFn = (p) => {
    let f1_val = 10;
    let f2_val = 15;
    let f3_val = 5;
    
    p.setup = () => {
        let canvas = p.createCanvas(300, 120);
        canvas.parent('mini-sim-fn');
        
        // Listener dos inputs
        const updateForces = () => {
            f1_val = parseFloat(document.getElementById('mini-f1').value);
            f2_val = parseFloat(document.getElementById('mini-f2').value);
            f3_val = parseFloat(document.getElementById('mini-f3').value);
            
            document.getElementById('val-mini-f1').innerText = f1_val;
            document.getElementById('val-mini-f2').innerText = f2_val;
            document.getElementById('val-mini-f3').innerText = f3_val;
            
            let fr = f1_val + f2_val + f3_val;
            document.getElementById('mini-result').innerHTML = `F<sub>R</sub> = ${fr} N`;
        };
        
        try {
            document.getElementById('mini-f1').addEventListener('input', updateForces);
            document.getElementById('mini-f2').addEventListener('input', updateForces);
            document.getElementById('mini-f3').addEventListener('input', updateForces);
        } catch (e) {
            console.error('Erro ao adicionar listeners no mini-sim-fn', e);
        }
    };

    p.draw = () => {
        p.background('#0f172a');
        
        // Chão
        p.stroke('#334155'); p.strokeWeight(3);
        p.line(0, 90, p.width, 90);
        
        // Bloco (sem border-radius para evitar problemas na v1.6 se houver)
        p.fill('#eab308'); p.stroke('#ca8a04'); p.strokeWeight(2);
        p.rect(20, 50, 40, 40);
        
        p.fill(255); p.noStroke(); p.textSize(10);
        p.text("Simulador Ativo", 10, 20);
        
        let originX = 60;
        
        // F1
        if(f1_val > 0) {
            drawVectorP5(p, p.createVector(originX, 55), p.createVector(f1_val * 1.5, 0), '#ef4444');
        }
        // F2
        if(f2_val > 0) {
            drawVectorP5(p, p.createVector(originX, 70), p.createVector(f2_val * 1.5, 0), '#3b82f6');
        }
        // F3
        if(f3_val > 0) {
            drawVectorP5(p, p.createVector(originX, 85), p.createVector(f3_val * 1.5, 0), '#f59e0b');
        }
        
        // FR (desenhado abaixo do chão)
        let fr_val = f1_val + f2_val + f3_val;
        // Desenhar sempre algo pra ver se ta vivo
        if (fr_val === 0) p.ellipse(10, 10, 5, 5);
        if(fr_val > 0) {
            drawVectorP5(p, p.createVector(originX, 105), p.createVector(fr_val * 1.5, 0), '#10b981');
        }
    };
};
new p5(sketchMiniFn);


// ----------------------------------------------------
// MINI SIMULADOR SUBTRAÇÃO (Card B)
// ----------------------------------------------------
const sketchMiniSub = (p) => {
    let f1_val = 30; // Direita
    let f2_val = 10; // Esquerda
    
    p.setup = () => {
        let canvas = p.createCanvas(300, 120);
        canvas.parent('mini-sim-sub');
        
        const updateForces = () => {
            f1_val = parseFloat(document.getElementById('mini-sub-f1').value);
            f2_val = parseFloat(document.getElementById('mini-sub-f2').value);
            
            document.getElementById('val-mini-sub-f1').innerText = f1_val;
            document.getElementById('val-mini-sub-f2').innerText = f2_val;
            
            let fr = f1_val - f2_val;
            let dir = fr > 0 ? "(Direita)" : (fr < 0 ? "(Esquerda)" : "");
            document.getElementById('mini-result-sub').innerHTML = `F<sub>R</sub> = ${Math.abs(fr)} N ${dir}`;
        };
        
        try {
            document.getElementById('mini-sub-f1').addEventListener('input', updateForces);
            document.getElementById('mini-sub-f2').addEventListener('input', updateForces);
        } catch (e) {
            console.error('Erro no mini-sim-sub', e);
        }
    };

    p.draw = () => {
        p.background('#0f172a');
        
        // Chão
        p.stroke('#334155'); p.strokeWeight(3);
        p.line(0, 90, p.width, 90);
        
        // Bloco centralizado
        let blockX = 130;
        p.fill('#eab308'); p.stroke('#ca8a04'); p.strokeWeight(2);
        p.rect(blockX, 50, 40, 40);
        
        let originF1 = blockX + 40; // Sai da direita do bloco
        let originF2 = blockX;      // Sai da esquerda do bloco
        
        // F1 (Direita)
        if(f1_val > 0) {
            drawVectorP5(p, p.createVector(originF1, 60), p.createVector(f1_val * 1.5, 0), '#ef4444');
        }
        // F2 (Esquerda)
        if(f2_val > 0) {
            drawVectorP5(p, p.createVector(originF2, 80), p.createVector(-f2_val * 1.5, 0), '#3b82f6');
        }
        
        // FR (Abaixo do chão)
        let fr_val = f1_val - f2_val;
        let originFR = blockX + 20; // Centro do bloco
        if (fr_val === 0) p.ellipse(originFR, 105, 5, 5);
        if(fr_val !== 0) {
            drawVectorP5(p, p.createVector(originFR, 105), p.createVector(fr_val * 1.5, 0), '#10b981');
        }
    };
};
new p5(sketchMiniSub);


// ----------------------------------------------------
// MINI SIMULADOR PERPENDICULAR (Card C)
// ----------------------------------------------------
const sketchMiniPerp = (p) => {
    let f1_val = 30; // Direita
    let f2_val = 40; // Baixo
    
    p.setup = () => {
        let canvas = p.createCanvas(300, 160);
        canvas.parent('mini-sim-perp');
        
        const updateForces = () => {
            f1_val = parseFloat(document.getElementById('mini-perp-f1').value);
            f2_val = parseFloat(document.getElementById('mini-perp-f2').value);
            
            document.getElementById('val-mini-perp-f1').innerText = f1_val;
            document.getElementById('val-mini-perp-f2').innerText = f2_val;
            
            let fr = Math.sqrt(f1_val*f1_val + f2_val*f2_val);
            document.getElementById('mini-result-perp').innerHTML = `F<sub>R</sub> = ${fr.toFixed(1)} N`;
        };
        
        try {
            document.getElementById('mini-perp-f1').addEventListener('input', updateForces);
            document.getElementById('mini-perp-f2').addEventListener('input', updateForces);
        } catch (e) {
            console.error('Erro no mini-sim-perp', e);
        }
    };

    p.draw = () => {
        p.background('#0f172a');
        
        // Origem fixa mais abaixo para o vetor subir
        let originX = 100;
        let originY = 120;
        
        // Bloco
        p.fill('#eab308'); p.stroke('#ca8a04'); p.strokeWeight(2);
        p.rect(originX - 20, originY - 20, 40, 40);
        
        // F1 (Direita)
        if(f1_val > 0) {
            drawVectorP5(p, p.createVector(originX, originY), p.createVector(f1_val * 1.5, 0), '#ef4444');
        }
        // F2 (Cima -> Y negativo no canvas)
        if(f2_val > 0) {
            drawVectorP5(p, p.createVector(originX, originY), p.createVector(0, -f2_val * 1.5), '#3b82f6');
        }
        
        // Linhas guias pontilhadas para formar o retangulo
        if(f1_val > 0 && f2_val > 0) {
            p.stroke('#64748b'); p.strokeWeight(1); p.drawingContext.setLineDash([4, 4]);
            p.line(originX + f1_val*1.5, originY, originX + f1_val*1.5, originY - f2_val*1.5);
            p.line(originX, originY - f2_val*1.5, originX + f1_val*1.5, originY - f2_val*1.5);
            p.drawingContext.setLineDash([]);
        }
        
        // FR (Diagonal)
        if (f1_val === 0 && f2_val === 0) p.ellipse(originX, originY, 5, 5);
        if(f1_val > 0 || f2_val > 0) {
            drawVectorP5(p, p.createVector(originX, originY), p.createVector(f1_val * 1.5, -f2_val * 1.5), '#10b981');
        }
    };
};
new p5(sketchMiniPerp);


// ----------------------------------------------------
// MINI SIMULADOR INCLINADA (Card D)
// ----------------------------------------------------
const sketchMiniInc = (p) => {
    let f1_val = 40;
    let f2_val = 30;
    let ang_val = 60;
    
    p.setup = () => {
        let canvas = p.createCanvas(300, 180);
        canvas.parent('mini-sim-inc');
        
        const updateForces = () => {
            f1_val = parseFloat(document.getElementById('mini-inc-f1').value);
            f2_val = parseFloat(document.getElementById('mini-inc-f2').value);
            ang_val = parseFloat(document.getElementById('mini-inc-ang').value);
            
            document.getElementById('val-mini-inc-f1').innerText = f1_val;
            document.getElementById('val-mini-inc-f2').innerText = f2_val;
            document.getElementById('val-mini-inc-ang').innerText = ang_val + "°";
            
            // F_R^2 = F_1^2 + F_2^2 + 2 * F_1 * F_2 * cos(ang)
            let rad = ang_val * (Math.PI / 180);
            let fr = Math.sqrt(f1_val*f1_val + f2_val*f2_val + 2 * f1_val * f2_val * Math.cos(rad));
            document.getElementById('mini-result-inc').innerHTML = `F<sub>R</sub> = ${fr.toFixed(1)} N`;
        };
        
        try {
            document.getElementById('mini-inc-f1').addEventListener('input', updateForces);
            document.getElementById('mini-inc-f2').addEventListener('input', updateForces);
            document.getElementById('mini-inc-ang').addEventListener('input', updateForces);
        } catch (e) {
            console.error('Erro no mini-sim-inc', e);
        }
    };

    p.draw = () => {
        p.background('#0f172a');
        
        // Origem fixa
        let originX = 100;
        let originY = 140; // Fica embaixo para o vetor subir
        
        // Bloco
        p.fill('#eab308'); p.stroke('#ca8a04'); p.strokeWeight(2);
        p.rect(originX - 20, originY - 20, 40, 40);
        
        let f1_vec = p.createVector(f1_val * 1.5, 0);
        
        // F2 depende do angulo. 0 graus = direita. 90 graus = cima.
        // Como o p5 tem o Y invertido, para ir para cima (matematicamente positivo), multiplicamos por -1 no eixo Y
        let rad = ang_val * (Math.PI / 180);
        let f2_x = f2_val * 1.5 * Math.cos(rad);
        let f2_y = -f2_val * 1.5 * Math.sin(rad); // Negativo para subir no canvas
        let f2_vec = p.createVector(f2_x, f2_y);
        
        // F1 (Eixo X)
        if(f1_val > 0) {
            drawVectorP5(p, p.createVector(originX, originY), f1_vec, '#ef4444');
        }
        
        // F2 (Inclinado)
        if(f2_val > 0) {
            drawVectorP5(p, p.createVector(originX, originY), f2_vec, '#3b82f6');
        }
        
        // Paralelogramo (linhas guias pontilhadas)
        if(f1_val > 0 && f2_val > 0) {
            p.stroke('#64748b'); p.strokeWeight(1); p.drawingContext.setLineDash([4, 4]);
            p.line(originX + f1_vec.x, originY + f1_vec.y, originX + f1_vec.x + f2_vec.x, originY + f1_vec.y + f2_vec.y);
            p.line(originX + f2_vec.x, originY + f2_vec.y, originX + f1_vec.x + f2_vec.x, originY + f1_vec.y + f2_vec.y);
            p.drawingContext.setLineDash([]);
        }
        
        // FR (Diagonal da soma)
        if (f1_val === 0 && f2_val === 0) p.ellipse(originX, originY, 5, 5);
        if(f1_val > 0 || f2_val > 0) {
            let fr_vec = p5.Vector.add(f1_vec, f2_vec);
            drawVectorP5(p, p.createVector(originX, originY), fr_vec, '#10b981');
        }
    };
};
new p5(sketchMiniInc);
