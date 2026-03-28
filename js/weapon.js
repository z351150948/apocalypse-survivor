const WEAPONS = {
    pistol: {
        name: '手枪',
        damage: 25,
        fireRate: 0.3,
        ammoType: 'normal',
        spread: 0.05,
        bulletSpeed: 400
    },
    rifle: {
        name: '步枪',
        damage: 15,
        fireRate: 0.1,
        ammoType: 'normal',
        spread: 0.1,
        bulletSpeed: 500,
        auto: true
    },
    shotgun: {
        name: '霰弹枪',
        damage: 12,
        fireRate: 0.8,
        ammoType: 'special',
        spread: 0.3,
        bulletSpeed: 350,
        pellets: 5
    },
    sniper: {
        name: '狙击枪',
        damage: 100,
        fireRate: 1.5,
        ammoType: 'rare',
        spread: 0.01,
        bulletSpeed: 800
    }
};

export class WeaponSystem {
    constructor(game) {
        this.game = game;
        this.currentWeapon = 'pistol';
        this.lastFireTime = 0;
        this.bullets = [];
        this.lastWeaponKey = null;
    }

    update(dt) {
        // 武器切换 (1-4键) - 只在按下瞬间切换
        const weapons = Object.keys(WEAPONS);
        for (let i = 1; i <= 4; i++) {
            const key = String(i);
            if (this.game.keys[key] && this.lastWeaponKey !== key) {
                this.currentWeapon = weapons[i - 1] || this.currentWeapon;
                this.lastWeaponKey = key;
            }
        }
        // 如果没有按任何数字键，重置
        if (!this.game.keys['1'] && !this.game.keys['2'] && !this.game.keys['3'] && !this.game.keys['4']) {
            this.lastWeaponKey = null;
        }

        // 射击（限速）
        const weapon = WEAPONS[this.currentWeapon];
        const now = Date.now();
        if (this.game.mouse.down && now - this.lastFireTime > weapon.fireRate * 1000) {
            this.fire(weapon);
            this.lastFireTime = now;
        }

        // 更新子弹
        this.bullets = this.bullets.filter(b => {
            b.x += Math.cos(b.angle) * b.speed * dt;
            b.y += Math.sin(b.angle) * b.speed * dt;
            return b.x > 0 && b.x < 800 && b.y > 0 && b.y < 600;
        });
    }

    fire(weapon) {
        const pellets = weapon.pellets || 1;
        for (let i = 0; i < pellets; i++) {
            const spread = (Math.random() - 0.5) * weapon.spread;
            const angle = this.game.player.angle + spread;

            // 子弹起点在枪口
            const startX = this.game.player.x + Math.cos(this.game.player.angle) * 35;
            const startY = this.game.player.y + Math.sin(this.game.player.angle) * 35;

            this.bullets.push({
                x: startX,
                y: startY,
                angle: angle,
                speed: weapon.bulletSpeed,
                damage: weapon.damage,
                color: weapon.name === '霰弹枪' ? '#ff8800' : '#ffff00'
            });
        }
    }

    render(ctx) {
        // 渲染子弹（带尾迹）
        this.bullets.forEach(b => {
            // 尾迹
            ctx.strokeStyle = b.color;
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.5;
            ctx.beginPath();
            ctx.moveTo(b.x, b.y);
            ctx.lineTo(
                b.x - Math.cos(b.angle) * 10,
                b.y - Math.sin(b.angle) * 10
            );
            ctx.stroke();
            ctx.globalAlpha = 1;

            // 子弹
            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    getBullets() {
        return this.bullets;
    }

    getCurrentWeaponName() {
        return WEAPONS[this.currentWeapon].name;
    }
}