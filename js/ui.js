class UI {
    constructor() {
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('game-over-screen');
        this.scoreDisplay = document.getElementById('score-value');
        this.highScoreDisplay = document.getElementById('high-score-value');
        this.levelDisplay = document.getElementById('level-value');
        this.finalScore = document.getElementById('final-score');
        this.powerUpHud = document.getElementById('powerups-hud');
        this.activePowerUp = document.getElementById('active-powerup');
        this.bossUI = document.getElementById('boss-ui');
        this.bossBar = document.getElementById('boss-health-bar');
        this.bossHP = document.getElementById('boss-hp-percent');
        
        this.highScore = localStorage.getItem('dodgeBallHighScore') || 0;
        this.highScoreDisplay.textContent = this.highScore;
    }

    showStart() {
        this.startScreen.classList.remove('hidden');
        this.gameOverScreen.classList.add('hidden');
        this.powerUpHud.classList.add('hidden');
    }

    hideOverlays() {
        this.startScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
    }

    showGameOver(score) {
        this.gameOverScreen.classList.remove('hidden');
        this.powerUpHud.classList.add('hidden');
        this.finalScore.textContent = score;
        
        if (score > this.highScore) {
            this.highScore = score;
            localStorage.setItem('dodgeBallHighScore', score);
            this.highScoreDisplay.textContent = score;
        }
    }

    updateScore(score) {
        this.scoreDisplay.textContent = score;
    }

    updateLevel(level) {
        this.levelDisplay.textContent = level;
    }

    showPowerUp(type) {
        this.powerUpHud.classList.remove('hidden');
        this.activePowerUp.textContent = type;
    }

    hidePowerUp() {
        this.powerUpHud.classList.add('hidden');
    }

    showBoss() {
        this.bossUI.classList.remove('hidden');
    }

    hideBoss() {
        this.bossUI.classList.add('hidden');
    }

    updateBoss(current, max) {
        const percent = Math.max(0, (current / max) * 100);
        this.bossBar.style.width = `${percent}%`;
        this.bossHP.textContent = `${Math.ceil(percent)}%`;
    }
}

export default UI;
