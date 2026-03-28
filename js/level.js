export class LevelGenerator {
    constructor(game) {
        this.game = game;
        this.walls = [];
        this.supplies = [];
        this.corePos = { x: 400, y: 300 };
    }

    generate(wave) {
        this.walls = [];
        this.supplies = [];

        // 随机生成墙壁（废墟效果）
        const wallCount = 10 + wave * 2;
        for (let i = 0; i < wallCount; i++) {
            this.walls.push({
                x: Math.random() * 700 + 50,
                y: Math.random() * 500 + 50,
                w: Math.random() * 60 + 20,
                h: Math.random() * 60 + 20
            });
        }

        // 物资点
        const supplyCount = 3 + Math.floor(wave / 3);
        for (let i = 0; i < supplyCount; i++) {
            this.supplies.push({
                x: Math.random() * 600 + 100,
                y: Math.random() * 400 + 100,
                type: ['ammo', 'health', 'weapon'][Math.floor(Math.random() * 3)]
            });
        }

        // 随机核心位置
        this.corePos = {
            x: 300 + Math.random() * 200,
            y: 200 + Math.random() * 200
        };
    }

    update(dt) {
        // 检测玩家拾取物资
        const player = this.game.player;
        this.supplies = this.supplies.filter(s => {
            const dist = Math.sqrt((s.x - player.x) ** 2 + (s.y - player.y) ** 2);
            if (dist < 20) {
                if (s.type === 'health') {
                    player.health = Math.min(player.maxHealth, player.health + 30);
                } else if (s.type === 'ammo') {
                    // 弹药机制简化
                }
                return false;
            }
            return true;
        });
    }

    render(ctx) {
        // 墙壁
        ctx.fillStyle = '#444';
        this.walls.forEach(w => {
            ctx.fillRect(w.x, w.y, w.w, w.h);
        });

        // 核心
        ctx.fillStyle = '#08f';
        ctx.beginPath();
        ctx.arc(this.corePos.x, this.corePos.y, 20, 0, Math.PI * 2);
        ctx.fill();

        // 物资
        this.supplies.forEach(s => {
            if (s.type === 'health') {
                ctx.fillStyle = '#f44';
            } else if (s.type === 'ammo') {
                ctx.fillStyle = '#ff0';
            } else {
                ctx.fillStyle = '#4f4';
            }
            ctx.beginPath();
            ctx.arc(s.x, s.y, 8, 0, Math.PI * 2);
            ctx.fill();
        });
    }
}