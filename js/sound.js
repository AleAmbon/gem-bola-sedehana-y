class SoundManager {
    constructor() {
        this.sounds = {
            hit: new Audio('assets/sounds/hit.wav'),
            levelup: new Audio('assets/sounds/levelup.wav'),
            bgm: new Audio('assets/sounds/bgm.mp3')
        };
        
        this.sounds.bgm.loop = true;
        this.sounds.bgm.volume = 0.3;
    }

    play(name) {
        if (this.sounds[name]) {
            const sound = this.sounds[name].cloneNode();
            sound.play().catch(e => console.log('Audio play blocked:', e));
        }
    }

    startBGM() {
        this.sounds.bgm.play().catch(e => console.log('BGM play blocked:', e));
    }

    stopBGM() {
        this.sounds.bgm.pause();
        this.sounds.bgm.currentTime = 0;
    }
}

export default SoundManager;
