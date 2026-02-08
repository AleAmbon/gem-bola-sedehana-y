const CONFIG = {
  canvas: {
    width: 800,
    height: 600,
  },
  player: {
    size: 30,
    speed: 5,
    color: "#00f2ff",
    glow: "rgba(0, 242, 255, 0.8)",
  },
  enemy: {
    minSize: 10,
    maxSize: 25,
    baseSpeed: 2,
    speedIncrement: 0.1,
    spawnRate: 1000, // ms
    colors: ["#ff00ea", "#ff0055", "#ffaa00", "#00ffaa"],
  },
  game: {
    targetFPS: 60,
    difficultyScaling: 0.05,
  },
};

export default CONFIG;
