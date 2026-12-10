// ==========================================
// 1. CLASSE PARTICLE (Fábrica de Moléculas para os Simuladores)
// ==========================================
class Particle {
    constructor(canvas) {
        this.canvas = canvas;
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.radius = 4;
    }

    updateAndDraw(ctx, temp, baseColor) {
        const speedMult = (temp / 25) + 0.1;
        this.x += this.vx * speedMult;
        this.y += this.vy * speedMult;

        // Rebate nas bordas
        if (this.x < 0 || this.x > this.canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > this.canvas.height) this.vy *= -1;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = baseColor;
        ctx.fill();
    }
}

/* Nota: Todo o código antigo de "Verificação de Login" e "Logout" foi apagado daqui.
  A segurança da plataforma agora é controlada de forma profissional pelo 
  Cadeado do Firebase diretamente no final de cada página HTML!
*/