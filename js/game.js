import CONFIG from './config.js';
import Player from './player.js';
import Enemy from './enemy.js';
import UI from './ui.js';
import Collision from './collision.js';
import SoundManager from './sound.js';
import ParticleSystem from './particles.js';
import PowerUp from './powerup.js';
import Boss from './boss.js';

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.canvas.width = CONFIG.canvas.width;
        this.canvas.height = CONFIG.canvas.height;
        
        this.player = new Player();
        this.ui = new UI();
        this.sounds = new SoundManager();
        this.particles = new ParticleSystem();
        
        this.enemies = [];
        this.powerUps = [];
        this.boss = null;
        this.score = 0;
        this.gameState = 'START'; // START, PLAYING, GAMEOVER
        this.keys = {};
        this.lastSpawnTime = 0;
        this.lastPowerUpTime = 0;
        this.speedMultiplier = 1;
        
        // Effects
        this.shakeIntensity = 0;
        this.shakeDecay = 0.9;

        this.skins = [
            { name: 'Default', color: '#00f2ff', trailLength: 10 },
            { name: 'Toxic', color: '#39ff14', trailLength: 15 },
            { name: 'Blaze', color: '#ff4500', trailLength: 8 },
            { name: 'Void', color: '#8a2be2', trailLength: 20 },
            { name: 'Gold', color: '#ffd700', trailLength: 12 }
        ];
        this.currentSkinIndex = 0;

        this.init();
    }

    init() {
        window.addEventListener('keydown', e => this.keys[e.key] = true);
        window.addEventListener('keyup', e => this.keys[e.key] = false);
        
        document.getElementById('start-btn').onclick = () => this.start();
        document.getElementById('restart-btn').onclick = () => this.start();
        document.getElementById('skin-btn').onclick = () => this.cycleSkin();
        
        this.ui.showStart();
        this.gameLoop();
    }

    cycleSkin() {
        this.currentSkinIndex = (this.currentSkinIndex + 1) % this.skins.length;
        const skin = this.skins[this.currentSkinIndex];
        this.player.setSkin(skin);
        document.getElementById('skin-name').textContent = skin.name;
        this.particles.emit(CONFIG.canvas.width/2, CONFIG.canvas.height/2, skin.color, 30);
        this.sounds.play('levelup');
    }

    start() {
        this.gameState = 'PLAYING';
        this.score = 0;
        this.enemies = [];
        this.powerUps = [];
        this.boss = null;
        this.player.reset();
        this.speedMultiplier = 1;
        this.lastSpawnTime = 0;
        this.lastPowerUpTime = Date.now();
        this.ui.hideOverlays();
        this.ui.hideBoss();
        this.ui.updateScore(0);
        this.ui.updateLevel(1);
        this.sounds.startBGM();
        
        // Initial burst
        this.particles.emit(this.player.x, this.player.y, '#fff', 20);
    }

    gameOver() {
        if (this.player.powerUps.shield) {
            this.player.powerUps.shield = false;
            this.ui.hidePowerUp();
            this.particles.emit(this.player.x, this.player.y, '#00ffaa', 30);
            this.sounds.play('levelup');
            this.shakeIntensity = 10;
            return;
        }

        if (this.player.powerUps.ghost) return;

        this.gameState = 'GAMEOVER';
        this.shakeIntensity = 20;
        this.ui.showGameOver(this.score);
        this.sounds.stopBGM();
        this.sounds.play('hit');
        this.particles.emit(this.player.x, this.player.y, this.player.color, 50);
    }

    spawnEnemy(timestamp) {
        if (timestamp - this.lastSpawnTime > CONFIG.enemy.spawnRate / this.speedMultiplier) {
            this.enemies.push(new Enemy(this.speedMultiplier));
            this.lastSpawnTime = timestamp;
            
            // Increment difficulty
            this.speedMultiplier += CONFIG.game.difficultyScaling;
        }
    }

    spawnPowerUp() {
        const now = Date.now();
        if (now - this.lastPowerUpTime > 10000) { // Every 10 seconds
            if (this.powerUps.length < 2) {
                this.powerUps.push(new PowerUp());
            }
            this.lastPowerUpTime = now;
        }
    }

    applyPowerUp(type) {
        this.sounds.play('levelup');
        this.particles.emit(this.player.x, this.player.y, '#fff', 20);
        this.ui.showPowerUp(type);

        if (type === 'SHIELD') {
            this.player.powerUps.shield = true;
        } else if (type === 'SLOW') {
            this.player.powerUps.slow = true;
            setTimeout(() => {
                this.player.powerUps.slow = false;
                this.ui.hidePowerUp();
            }, 5000);
        } else if (type === 'GHOST') {
            this.player.powerUps.ghost = true;
            setTimeout(() => {
                this.player.powerUps.ghost = false;
                this.ui.hidePowerUp();
            }, 3000);
        }
    }

    update(timestamp) {
        // Update Shake
        if (this.shakeIntensity > 0.1) {
            this.shakeIntensity *= this.shakeDecay;
        } else {
            this.shakeIntensity = 0;
        }

        if (this.gameState !== 'PLAYING') {
            this.particles.update();
            return;
        }

        this.player.update(this.keys);
        
        // Spawn Boss every level 10 (or 5 for demo)
        const currentLevel = Math.floor(this.score / 500) + 1;
        if (currentLevel % 5 === 0 && !this.boss) {
            this.boss = new Boss();
            this.ui.showBoss();
        }

        if (this.boss) {
            this.boss.update(timestamp, this.player, this.enemies);
            this.ui.updateBoss(this.boss.health, this.boss.maxHealth);
            
            if (!this.boss.active) {
                // Boss Defeated
                this.particles.emit(this.boss.x, this.boss.y, this.boss.color, 100);
                this.score += 500;
                this.ui.updateScore(this.score);
                this.boss = null;
                this.ui.hideBoss();
                this.shakeIntensity = 25;
                this.sounds.play('levelup');
            }
        } else {
            this.spawnEnemy(timestamp);
        }

        this.spawnPowerUp();
        this.particles.update();

        // Update Powerups
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const p = this.powerUps[i];
            p.update();
            if (Collision.checkCircle(this.player, p)) {
                this.applyPowerUp(p.type);
                this.powerUps.splice(i, 1);
            } else if (p.isExpired()) {
                this.powerUps.splice(i, 1);
            }
        }

        // Update Enemies
        this.enemies.forEach((enemy, index) => {
            enemy.update();
            
            if (Collision.checkCircle(this.player, enemy)) {
                this.gameOver();
                if (this.gameState === 'PLAYING') {
                    // If survived due to shield, remove enemy
                    this.enemies.splice(index, 1);
                }
            }

            if (enemy.isOffscreen()) {
                this.enemies.splice(index, 1);
                
                // Damage boss if projectiles go offscreen during boss fight
                if (this.boss) {
                    this.boss.takeDamage(2);
                    this.particles.emit(enemy.x, enemy.y, enemy.color, 10);
                }

                const oldLevel = Math.floor(this.score / 500) + 1;
                this.score += 10;
                const newLevel = Math.floor(this.score / 500) + 1;
                
                if (newLevel > oldLevel) {
                    this.sounds.play('levelup');
                    this.ui.updateLevel(newLevel);
                    this.particles.emit(this.canvas.width/2, this.canvas.height/2, '#ffaa00', 50);
                    this.shakeIntensity = 15;
                }

                this.ui.updateScore(this.score);
                // Mini hit effect at edge
                this.particles.emit(enemy.x, enemy.y, enemy.color, 5);
            }
        });
    }

    draw() {
        this.ctx.save();
        
        // Apply Shake
        if (this.shakeIntensity > 0) {
            const shakeX = (Math.random() - 0.5) * this.shakeIntensity;
            const shakeY = (Math.random() - 0.5) * this.shakeIntensity;
            this.ctx.translate(shakeX, shakeY);
        }

        // Clear background
        this.ctx.fillStyle = '#0a0b1e';
        this.ctx.fillRect(-50, -50, this.canvas.width + 100, this.canvas.height + 100);
        
        this.drawGrid();
        
        if (this.gameState === 'PLAYING' || this.gameState === 'GAMEOVER') {
            this.powerUps.forEach(p => p.draw(this.ctx));
            this.player.draw(this.ctx);
            if (this.boss) this.boss.draw(this.ctx);
            this.enemies.forEach(enemy => enemy.draw(this.ctx));
            this.particles.draw(this.ctx);
        }

        this.ctx.restore();
    }

    drawGrid() {
        const time = Date.now() / 1000;
        this.ctx.save();
        this.ctx.strokeStyle = 'rgba(0, 242, 255, 0.05)';
        this.ctx.lineWidth = 1;
        
        // Pelsing grid
        const opacity = 0.05 + Math.sin(time * 2) * 0.02;
        this.ctx.strokeStyle = `rgba(0, 242, 255, ${opacity})`;

        for(let i=0; i<this.canvas.width; i+=40) {
            this.ctx.beginPath();
            this.ctx.moveTo(i, 0);
            this.ctx.lineTo(i, this.canvas.height);
            this.ctx.stroke();
        }
        for(let i=0; i<this.canvas.height; i+=40) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i);
            this.ctx.lineTo(this.canvas.width, i);
            this.ctx.stroke();
        }
        this.ctx.restore();
    }

    gameLoop(timestamp) {
        this.update(timestamp);
        this.draw();
        requestAnimationFrame((t) => this.gameLoop(t));
    }
}

// Start Game
new Game();
