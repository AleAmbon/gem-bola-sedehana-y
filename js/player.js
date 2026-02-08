import CONFIG from './config.js';

class Player {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = CONFIG.canvas.width / 2;
        this.y = CONFIG.canvas.height / 2;
        this.size = CONFIG.player.size;
        this.speed = CONFIG.player.speed;
        this.color = this.skinColor || CONFIG.player.color;
        this.dx = 0;
        this.dy = 0;
        
        // Power-up states
        this.powerUps = {
            shield: false,
            ghost: false,
            slow: false
        };
        
        this.trail = [];
        this.maxTrail = 10;
    }

    setSkin(skin) {
        this.skinName = skin.name;
        this.skinColor = skin.color;
        this.color = skin.color;
        this.maxTrail = skin.trailLength || 10;
    }

    update(keys) {
        // Save position for trail
        this.trail.unshift({x: this.x, y: this.y});
        if (this.trail.length > this.maxTrail) this.trail.pop();
        this.dx = 0;
        this.dy = 0;

        if (keys['ArrowUp'] || keys['w']) this.dy = -this.speed;
        if (keys['ArrowDown'] || keys['s']) this.dy = this.speed;
        if (keys['ArrowLeft'] || keys['a']) this.dx = -this.speed;
        if (keys['ArrowRight'] || keys['d']) this.dx = this.speed;

        // Diagonal speed correction
        if (this.dx !== 0 && this.dy !== 0) {
            const factor = this.powerUps.slow ? 0.35 : 0.7071;
            this.dx *= factor;
            this.dy *= factor;
        } else if (this.powerUps.slow) {
            this.dx *= 0.5;
            this.dy *= 0.5;
        }

        this.x += this.dx;
        this.y += this.dy;

        // Boundaries
        this.x = Math.max(this.size, Math.min(CONFIG.canvas.width - this.size, this.x));
        this.y = Math.max(this.size, Math.min(CONFIG.canvas.height - this.size, this.y));
    }

    draw(ctx) {
        ctx.save();
        
        // Draw Trail
        this.trail.forEach((pos, i) => {
            const ratio = (this.maxTrail - i) / this.maxTrail;
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, this.size * ratio, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = ratio * 0.3;
            ctx.fill();
        });

        // Ghosting effect
        if (this.powerUps.ghost) {
            ctx.globalAlpha = 0.5;
            ctx.shadowBlur = 25;
            ctx.shadowColor = '#fff';
        } else {
            ctx.shadowBlur = 15;
            ctx.shadowColor = CONFIG.player.glow;
        }
        
        // Draw Shield
        if (this.powerUps.shield) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size + 10, 0, Math.PI * 2);
            ctx.strokeStyle = '#00ffaa';
            ctx.lineWidth = 3;
            ctx.stroke();
            
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size + 10, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 255, 170, 0.1)';
            ctx.fill();
        }

        // Draw Player Body (Gradient)
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(0.4, this.color);
        gradient.addColorStop(1, '#005f66');

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Dynamic Eye/Core
        ctx.beginPath();
        ctx.arc(this.x + this.dx * 2, this.y + this.dy * 2, this.size * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#0a0b1e';
        ctx.fill();
        
        ctx.restore();
    }
}

export default Player;
