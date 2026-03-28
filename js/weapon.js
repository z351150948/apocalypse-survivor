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
    }

    update(dt) {
        // 武器切换 (1-4键)
        for (let i = 1; i <= 4; i++) {
            const weapons = Object.keys(WEAPONS);
            if (this.game.keys[String(i)]) {
                this.currentWeapon = weapons[i - 1] || this.currentWeapon;
            }
        }

        // 射击
        const weapon = WEAPONS[this.currentWeapon];
        if (this.game.mouse.down) {
            if (weapon.auto || Date.now() - this.lastFireTime > weapon.fireRate * 1000) {
                this.fire(weapon);
                this.lastFireTime = Date.now();
            }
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
            this.bullets.push({
                x: this.game.player.x + Math.cos(this.game.player.angle) * 20,
                y: this.game.player.y + Math.sin(this.game.player.angle) * 20,
                angle: this.game.player.angle + spread,
                speed: weapon.bulletSpeed,
                damage: weapon.damage
            });
        }
    }

    render(ctx) {
        // 渲染子弹
        ctx.fillStyle = '#ff0';
        this.bullets.forEach(b => {
            ctx.beginPath();
            ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    getBullets() {
        return this.bullets;
    }
}