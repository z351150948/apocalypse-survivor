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
        // 绘制地面网格（末日风格）
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        for (let x = 0; x < 800; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, 600);
            ctx.stroke();
        }
        for (let y = 0; y < 600; y += 40) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(800, y);
            ctx.stroke();
        }

        // 绘制墙壁（废墟）
        this.walls.forEach(w => {
            // 墙壁主体
            ctx.fillStyle = '#4a4a4a';
            ctx.fillRect(w.x, w.y, w.w, w.h);

            // 墙壁高光
            ctx.fillStyle = '#5a5a5a';
            ctx.fillRect(w.x, w.y, w.w, 4);
            ctx.fillRect(w.x, w.y, 4, w.h);

            // 墙壁阴影
            ctx.fillStyle = '#3a3a3a';
            ctx.fillRect(w.x, w.y + w.h - 4, w.w, 4);
            ctx.fillRect(w.x + w.w - 4, w.y, 4, w.h);
        });

        // 绘制核心（避难所入口）
        ctx.fillStyle = '#06f';
        ctx.beginPath();
        ctx.arc(this.corePos.x, this.corePos.y, 25, 0, Math.PI * 2);
        ctx.fill();

        // 核心光晕
        const gradient = ctx.createRadialGradient(
            this.corePos.x, this.corePos.y, 5,
            this.corePos.x, this.corePos.y, 40
        );
        gradient.addColorStop(0, 'rgba(0, 100, 255, 0.5)');
        gradient.addColorStop(1, 'rgba(0, 100, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.corePos.x, this.corePos.y, 40, 0, Math.PI * 2);
        ctx.fill();

        // 核心文字
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText('CORE', this.corePos.x, this.corePos.y + 4);

        // 物资（带图标）
        this.supplies.forEach(s => {
            if (s.type === 'health') {
                // 医疗包
                ctx.fillStyle = '#f44';
                ctx.fillRect(s.x - 6, s.y - 8, 12, 16);
                ctx.fillStyle = '#fff';
                ctx.fillRect(s.x - 1, s.y - 6, 2, 12);
                ctx.fillRect(s.x - 6, s.y - 1, 12, 2);
            } else if (s.type === 'ammo') {
                // 弹药箱
                ctx.fillStyle = '#ff0';
                ctx.fillRect(s.x - 8, s.y - 5, 16, 10);
                ctx.fillStyle = '#aa0';
                ctx.fillRect(s.x - 6, s.y - 3, 4, 6);
                ctx.fillRect(s.x + 2, s.y - 3, 4, 6);
            } else {
                // 武器
                ctx.fillStyle = '#4f4';
                ctx.fillRect(s.x - 10, s.y - 3, 20, 6);
                ctx.fillStyle = '#2a2';
                ctx.fillRect(s.x + 5, s.y - 5, 5, 10);
            }
        });
    }
}