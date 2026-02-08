import CONFIG from './config.js';

class PowerUp {
    constructor() {
        this.size = 15;
        this.x = Math.random() * (CONFIG.canvas.width - this.size * 4) + this.size * 2;
        this.y = Math.random() * (CONFIG.canvas.height - this.size * 4) + this.size * 2;
        
        const types = ['SHIELD', 'SLOW', 'GHOST'];
        this.type = types[Math.floor(Math.random() * types.length)];
        
        this.colors = {
            'SHIELD': '#00ffaa',
            'SLOW': '#ffaa00',
            'GHOST': '#ffffff'
        };
        this.color = this.colors[this.type];
        this.life = 5000; // Time it stays on field
        this.startTime = Date.now();
        this.pulsate = 0;
    }

    update() {
        this.pulsate = Math.sin(Date.now() / 200) * 5;
    }

    draw(ctx) {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        
        // Outer ring
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size + this.pulsate, 0, Math.PI * 2);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner Icon (Simplified)
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        
        ctx.restore();
    }

    isExpired() {
        return Date.now() - this.startTime > this.life;
    }
}

export default PowerUp;
