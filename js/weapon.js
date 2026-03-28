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
        this.muzzleFlash = 0; // 枪口火焰计时器
        this.effects = []; // 击中效果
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
            this.muzzleFlash = 0.1; // 枪口火焰持续100ms
            this.game.screenShake = 3; // 屏幕震动
        }

        // 更新枪口火焰
        if (this.muzzleFlash > 0) {
            this.muzzleFlash -= dt;
        }

        // 更新子弹
        this.bullets = this.bullets.filter(b => {
            b.x += Math.cos(b.angle) * b.speed * dt;
            b.y += Math.sin(b.angle) * b.speed * dt;
            return b.x > 0 && b.x < 800 && b.y > 0 && b.y < 600;
        });

        // 更新击中效果
        this.effects = this.effects.filter(e => {
            e.life -= dt;
            e.radius += e.growSpeed * dt;
            return e.life > 0;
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

    // 添加击中效果
    addHitEffect(x, y, color) {
        this.effects.push({
            x, y,
            radius: 5,
            maxRadius: 25,
            growSpeed: 150,
            life: 0.2,
            color: color || '#fff'
        });
    }

    render(ctx) {
        // 渲染击中效果
        this.effects.forEach(e => {
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
            ctx.strokeStyle = e.color;
            ctx.lineWidth = 3;
            ctx.globalAlpha = e.life / 0.2;
            ctx.stroke();
            ctx.globalAlpha = 1;
        });

        // 渲染子弹（带尾迹）
        this.bullets.forEach(b => {
            // 尾迹
            ctx.strokeStyle = b.color;
            ctx.lineWidth = 3;
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.moveTo(b.x, b.y);
            ctx.lineTo(
                b.x - Math.cos(b.angle) * 15,
                b.y - Math.sin(b.angle) * 15
            );
            ctx.stroke();
            ctx.globalAlpha = 1;

            // 子弹发光
            const gradient = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, 8);
            gradient.addColorStop(0, '#fff');
            gradient.addColorStop(0.5, b.color);
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(b.x, b.y, 8, 0, Math.PI * 2);
            ctx.fill();

            // 子弹核心
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(b.x, b.y, 2, 0, Math.PI * 2);
            ctx.fill();
        });

        // 渲染枪口火焰
        if (this.muzzleFlash > 0) {
            const px = this.game.player.x;
            const py = this.game.player.y;
            const angle = this.game.player.angle;
            const fx = px + Math.cos(angle) * 38;
            const fy = py + Math.sin(angle) * 38;

            // 火焰渐变
            const fgrad = ctx.createRadialGradient(fx, fy, 0, fx, fy, 20);
            fgrad.addColorStop(0, '#fff');
            fgrad.addColorStop(0.3, '#ff0');
            fgrad.addColorStop(0.6, '#f80');
            fgrad.addColorStop(1, 'transparent');
            ctx.fillStyle = fgrad;
            ctx.beginPath();
            ctx.arc(fx, fy, 20, 0, Math.PI * 2);
            ctx.fill();

            // 火花
            ctx.fillStyle = '#ff0';
            for (let i = 0; i < 5; i++) {
                const sa = angle + (Math.random() - 0.5) * 0.5;
                const sd = 20 + Math.random() * 15;
                ctx.beginPath();
                ctx.arc(
                    fx + Math.cos(sa) * sd,
                    fy + Math.sin(sa) * sd,
                    2 + Math.random() * 2,
                    0, Math.PI * 2
                );
                ctx.fill();
            }
        }
    }

    getBullets() {
        return this.bullets;
    }

    getCurrentWeaponName() {
        return WEAPONS[this.currentWeapon].name;
    }
}