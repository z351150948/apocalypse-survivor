const ENEMY_TYPES = {
    zombie: {
        name: '丧尸',
        health: 50,
        speed: 40,
        damage: 10,
        color: '#5a5',
        size: 14,
        attackCooldown: 1
    },
    dog: {
        name: '变异犬',
        health: 30,
        speed: 120,
        damage: 15,
        color: '#a55',
        size: 10,
        attackCooldown: 0.5
    },
    robot: {
        name: '机器人',
        health: 80,
        speed: 30,
        damage: 20,
        color: '#55a',
        size: 16,
        attackCooldown: 2,
        ranged: true
    }
};

const ELITE_TYPES = {
    tyrant: {
        name: '暴君',
        health: 300,
        speed: 35,
        damage: 40,
        color: '#a00',
        size: 24
    },
    flyer: {
        name: '飞行器',
        health: 150,
        speed: 80,
        damage: 25,
        color: '#0a0',
        size: 18
    }
};

export class EnemySystem {
    constructor(game) {
        this.game = game;
        this.enemies = [];
        this.spawnTimer = 0;
    }

    spawnWave(wave) {
        const count = 3 + wave * 2;
        for (let i = 0; i < count; i++) {
            const types = wave < 6 ? Object.keys(ENEMY_TYPES) : [...Object.keys(ENEMY_TYPES), ...Object.keys(ELITE_TYPES)];
            const type = types[Math.floor(Math.random() * types.length)];
            this.spawn(type);
        }

        // BOSS 每5波
        if (wave % 5 === 0) {
            this.spawnBoss(wave);
        }
    }

    spawn(type) {
        const enemyData = ENEMY_TYPES[type] || ELITE_TYPES[type];
        // 从边缘生成
        const side = Math.floor(Math.random() * 4);
        let x, y;
        if (side === 0) { x = Math.random() * 800; y = -20; }
        else if (side === 1) { x = 820; y = Math.random() * 600; }
        else if (side === 2) { x = Math.random() * 800; y = 620; }
        else { x = -20; y = Math.random() * 600; }

        this.enemies.push({
            x, y,
            type,
            ...enemyData,
            maxHealth: enemyData.health,
            lastAttack: 0
        });
    }

    spawnBoss(wave) {
        const bossType = wave % 5 === 0 ? 'skeleton_giant' : 'hell_lord';
        this.enemies.push({
            x: 400,
            y: -50,
            type: bossType,
            name: 'BOSS',
            health: 500 + wave * 50,
            maxHealth: 500 + wave * 50,
            speed: 25,
            damage: 50,
            color: '#f00',
            size: 40,
            lastAttack: 0
        });
    }

    update(dt) {
        const player = this.game.player;
        const bullets = this.game.weapons.getBullets();

        this.enemies.forEach((enemy, i) => {
            // 追踪玩家
            const dx = player.x - enemy.x;
            const dy = player.y - enemy.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist > 5) {
                enemy.x += (dx / dist) * enemy.speed * dt;
                enemy.y += (dy / dist) * enemy.speed * dt;
            }

            // 攻击玩家
            if (dist < 30 && Date.now() - enemy.lastAttack > enemy.attackCooldown * 1000) {
                player.takeDamage(enemy.damage);
                enemy.lastAttack = Date.now();
            }

            // 攻击据点核心
            const coreX = 400, coreY = 300;
            const coreDist = Math.sqrt((coreX - enemy.x) ** 2 + (coreY - enemy.y) ** 2);
            if (coreDist < 30) {
                this.game.damageCore(enemy.damage * dt);
            }

            // 子弹碰撞
            bullets.forEach((bullet, bi) => {
                const bDist = Math.sqrt((bullet.x - enemy.x) ** 2 + (bullet.y - enemy.y) ** 2);
                if (bDist < enemy.size + 3) {
                    enemy.health -= bullet.damage;
                    bullets.splice(bi, 1);
                }
            });
        });

        // 移除死亡敌人
        this.enemies = this.enemies.filter(e => e.health > 0);

        // 波次完成检测
        if (this.enemies.length === 0) {
            this.game.nextWave();
        }
    }

    render(ctx) {
        this.enemies.forEach(enemy => {
            // 敌人阴影
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.beginPath();
            ctx.ellipse(enemy.x, enemy.y + enemy.size * 0.8, enemy.size * 0.8, enemy.size * 0.3, 0, 0, Math.PI * 2);
            ctx.fill();

            // 敌人身体
            ctx.fillStyle = enemy.color;
            ctx.beginPath();
            ctx.arc(enemy.x, enemy.y, enemy.size, 0, Math.PI * 2);
            ctx.fill();

            // 敌人眼睛
            ctx.fillStyle = '#f00';
            const eyeOffset = enemy.size * 0.3;
            ctx.beginPath();
            ctx.arc(enemy.x - eyeOffset, enemy.y - eyeOffset * 0.5, enemy.size * 0.2, 0, Math.PI * 2);
            ctx.arc(enemy.x + eyeOffset, enemy.y - eyeOffset * 0.5, enemy.size * 0.2, 0, Math.PI * 2);
            ctx.fill();

            // 血条背景
            const barWidth = enemy.size * 2;
            const barY = enemy.y - enemy.size - 10;
            ctx.fillStyle = '#400';
            ctx.fillRect(enemy.x - barWidth/2, barY, barWidth, 5);

            // 血条
            const healthPercent = enemy.health / enemy.maxHealth;
            ctx.fillStyle = healthPercent > 0.5 ? '#0f0' : healthPercent > 0.25 ? '#ff0' : '#f00';
            ctx.fillRect(enemy.x - barWidth/2, barY, barWidth * healthPercent, 5);

            // BOSS 标记
            if (enemy.size >= 35) {
                ctx.fillStyle = '#f00';
                ctx.font = 'bold 14px Courier New';
                ctx.textAlign = 'center';
                ctx.fillText('BOSS', enemy.x, enemy.y - enemy.size - 15);
            }
        });
    }
}