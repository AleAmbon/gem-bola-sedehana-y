import CONFIG from './config.js';
import Enemy from './enemy.js';

class Boss {
    constructor() {
        this.size = 60;
        this.x = CONFIG.canvas.width / 2;
        this.y = -100; // Start offscreen
        this.targetY = 150;
        this.health = 100;
        this.maxHealth = 100;
        this.color = '#ff0055';
        this.phase = 0;
        this.lastAttackTime = 0;
        this.attackInterval = 2000;
        this.angle = 0;
        this.active = true;
        this.hitTimer = 0;
    }

    update(timestamp, player, enemies) {
        // Entrance animation
        if (this.y < this.targetY) {
            this.y += 2;
        }

        // Hover movement
        this.x = CONFIG.canvas.width / 2 + Math.sin(timestamp / 1000) * 200;
        this.y = this.targetY + Math.cos(timestamp / 500) * 30;

        // Hit effect decay
        if (this.hitTimer > 0) this.hitTimer--;

        // Attack Logic
        if (timestamp - this.lastAttackTime > this.attackInterval) {
            this.attack(player, enemies);
            this.lastAttackTime = timestamp;
            // Phase adjustment
            if (this.health < 50) this.attackInterval = 1000;
        }
    }

    attack(player, enemies) {
        const attackType = Math.floor(Math.random() * 3);
        
        if (attackType === 0) {
            // Radial Blast
            for (let i = 0; i < 12; i++) {
                const angle = (Math.PI * 2 / 12) * i;
                const e = new Enemy(1.5);
                e.x = this.x;
                e.y = this.y;
                e.vx = Math.cos(angle) * 4;
                e.vy = Math.sin(angle) * 4;
                enemies.push(e);
            }
        } else if (attackType === 1) {
            // Aimed Burst
            for (let i = -1; i <= 1; i++) {
                const angle = Math.atan2(player.y - this.y, player.x - this.x) + (i * 0.2);
                const e = new Enemy(2);
                e.x = this.x;
                e.y = this.y;
                e.vx = Math.cos(angle) * 6;
                e.vy = Math.sin(angle) * 6;
                enemies.push(e);
            }
        } else {
            // Chaos Wave
            this.angle += 0.5;
            for (let i = 0; i < 4; i++) {
                const angle = this.angle + (Math.PI / 2 * i);
                const e = new Enemy(1.2);
                e.x = this.x;
                e.y = this.y;
                e.vx = Math.cos(angle) * 3;
                e.vy = Math.sin(angle) * 3;
                enemies.push(e);
            }
        }
    }

    draw(ctx) {
        ctx.save();
        
        // Glow
        ctx.shadowBlur = 30 + (this.hitTimer * 2);
        ctx.shadowColor = this.hitTimer > 0 ? '#fff' : this.color;

        // Core
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(0.3, this.color);
        gradient.addColorStop(1, '#660022');

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Rotating Rings
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.5;
        for (let i = 1; i <= 3; i++) {
            const rot = (Date.now() / 1000) * i * (i % 2 === 0 ? 1 : -1);
            ctx.beginPath();
            ctx.ellipse(this.x, this.y, this.size + 15 * i, (this.size + 15 * i) / 3, rot, 0, Math.PI * 2);
            ctx.strokeStyle = this.color;
            ctx.stroke();
        }

        ctx.restore();
    }

    takeDamage(amount) {
        this.health -= amount;
        this.hitTimer = 5;
        if (this.health <= 0) {
            this.active = false;
        }
    }
}

export default Boss;
