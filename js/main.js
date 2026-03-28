import { Player } from './player.js';
import { WeaponSystem } from './weapon.js';
import { EnemySystem } from './enemy.js';
import { LevelGenerator } from './level.js';
import { UI } from './ui.js';
import { SaveSystem } from './save.js';

const GAME_STATES = {
    MENU: 'menu',
    GAME: 'game',
    DEAD: 'dead'
};

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.state = GAME_STATES.MENU;
        this.saveData = SaveSystem.load();

        this.setupInput();
        this.ui = new UI(this);
        this.lastTime = 0;
    }

    setupInput() {
        this.keys = {};
        this.mouse = { x: 0, y: 0, down: false };

        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            if (this.state === GAME_STATES.MENU && e.key === ' ') {
                this.startGame();
            }
            if (this.state === GAME_STATES.DEAD && e.key === ' ') {
                this.startGame();
            }
        });
        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        });
        this.canvas.addEventListener('mousedown', () => {
            this.mouse.down = true;
        });
        this.canvas.addEventListener('mouseup', () => {
            this.mouse.down = false;
        });
    }

    startGame() {
        this.state = GAME_STATES.GAME;
        this.wave = 1;
        this.baseHealth = 100 + this.saveData.upgrades.maxHealth * 10;
        this.player = new Player(400, 300, this);
        this.weapons = new WeaponSystem(this);
        this.enemies = new EnemySystem(this);
        this.level = new LevelGenerator(this);
        this.coreHealth = 100;
        this.level.generate(this.wave);
        this.enemies.spawnWave(this.wave);
    }

    gameLoop(timestamp) {
        const dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        if (this.state === GAME_STATES.GAME) {
            this.update(dt);
            this.render();
        } else if (this.state === GAME_STATES.MENU || this.state === GAME_STATES.DEAD) {
            // 只渲染UI，不渲染游戏画面
            this.ctx.fillStyle = '#1a1a1a';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.ui.render();
        }

        requestAnimationFrame((t) => this.gameLoop(t));
    }

    update(dt) {
        this.player.update(dt);
        this.weapons.update(dt);
        this.enemies.update(dt);
        this.level.update(dt);
    }

    render() {
        this.ctx.save();

        // 屏幕震动效果
        if (this.screenShake && this.screenShake > 0) {
            const shakeX = (Math.random() - 0.5) * this.screenShake * 2;
            const shakeY = (Math.random() - 0.5) * this.screenShake * 2;
            this.ctx.translate(shakeX, shakeY);
            this.screenShake *= 0.9; // 衰减
            if (this.screenShake < 0.1) this.screenShake = 0;
        }

        this.ctx.fillStyle = '#2a2a2a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.level.render(this.ctx);
        this.enemies.render(this.ctx);
        this.player.render(this.ctx);
        this.weapons.render(this.ctx);
        this.ui.render();

        this.ctx.restore();
    }

    checkCollisions() {
        // 子弹 vs 敌人 的碰撞检测在 enemy.js 的 update 中处理
        // 敌人 vs 玩家 的碰撞检测在 enemy.js 的 update 中处理
        // 敌人 vs 据点核心 的碰撞检测在 enemy.js 的 update 中处理
        // 这里只做物资拾取检测（在 level.js 中处理）
    }

    damageCore(amount) {
        this.coreHealth -= amount;
        if (this.coreHealth <= 0) {
            this.gameOver();
        }
    }

    gameOver() {
        this.state = GAME_STATES.DEAD;
        if (this.wave > this.saveData.highestWave) {
            this.saveData.highestWave = this.wave;
        }
        SaveSystem.save(this.saveData);
    }

    nextWave() {
        this.wave++;
        this.coreHealth = Math.min(100, this.coreHealth + 20);
        this.level.generate(this.wave);
        this.enemies.spawnWave(this.wave);
    }

    start() {
        this.gameLoop(0);
    }
}

const game = new Game();
game.start();