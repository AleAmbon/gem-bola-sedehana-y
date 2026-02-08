import CONFIG from './config.js';

class Enemy {
    constructor(speedMultiplier = 1) {
        this.size = Math.random() * (CONFIG.enemy.maxSize - CONFIG.enemy.minSize) + CONFIG.enemy.minSize;
        this.color = CONFIG.enemy.colors[Math.floor(Math.random() * CONFIG.enemy.colors.length)];
        this.speed = (CONFIG.enemy.baseSpeed + Math.random() * 2) * speedMultiplier;
        
        // Spawn from edges
        const side = Math.floor(Math.random() * 4);
        if (side === 0) { // Top
            this.x = Math.random() * CONFIG.canvas.width;
            this.y = -this.size;
            this.angle = Math.random() * Math.PI + 0; // Downward-ish
        } else if (side === 1) { // Bottom
            this.x = Math.random() * CONFIG.canvas.width;
            this.y = CONFIG.canvas.height + this.size;
            this.angle = Math.random() * Math.PI + Math.PI; // Upward-ish
        } else if (side === 2) { // Left
            this.x = -this.size;
            this.y = Math.random() * CONFIG.canvas.height;
            this.angle = Math.random() * Math.PI - Math.PI / 2; // Rightward-ish
        } else { // Right
            this.x = CONFIG.canvas.width + this.size;
            this.y = Math.random() * CONFIG.canvas.height;
            this.angle = Math.random() * Math.PI + Math.PI / 2; // Leftward-ish
        }

        this.vx = Math.cos(this.angle) * this.speed;
        this.vy = Math.sin(this.angle) * this.speed;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
    }

    draw(ctx) {
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(0.2, this.color);
        gradient.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Aura
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 1.2, 0, Math.PI * 2);
        ctx.strokeStyle = this.color;
        ctx.globalAlpha = 0.2;
        ctx.lineWidth = 1;
        ctx.stroke();
        
        ctx.restore();
    }

    isOffscreen() {
        return (
            this.x < -this.size * 2 ||
            this.x > CONFIG.canvas.width + this.size * 2 ||
            this.y < -this.size * 2 ||
            this.y > CONFIG.canvas.height + this.size * 2
        );
    }
}

export default Enemy;
