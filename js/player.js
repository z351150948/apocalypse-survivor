export class Player {
    constructor(x, y, game) {
        this.x = x;
        this.y = y;
        this.game = game;
        this.width = 32;
        this.height = 32;
        this.speed = 150 + game.saveData.upgrades.moveSpeed * 10;
        this.health = game.baseHealth;
        this.maxHealth = game.baseHealth;
        this.angle = 0;
    }

    update(dt) {
        const keys = this.game.keys;
        let dx = 0, dy = 0;

        if (keys['w']) dy -= 1;
        if (keys['s']) dy += 1;
        if (keys['a']) dx -= 1;
        if (keys['d']) dx += 1;

        if (dx !== 0 || dy !== 0) {
            const len = Math.sqrt(dx * dx + dy * dy);
            dx /= len;
            dy /= len;
            this.x += dx * this.speed * dt;
            this.y += dy * this.speed * dt;
        }

        // 边界限制
        this.x = Math.max(16, Math.min(784, this.x));
        this.y = Math.max(16, Math.min(584, this.y));

        // 计算角度（朝向鼠标）
        const mx = this.game.mouse.x;
        const my = this.game.mouse.y;
        this.angle = Math.atan2(my - this.y, mx - this.x);
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // 玩家身体
        ctx.fillStyle = '#4a9';
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();

        // 枪口指示
        ctx.fillStyle = '#fff';
        ctx.fillRect(10, -2, 12, 4);

        ctx.restore();
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.game.gameOver();
        }
    }
}