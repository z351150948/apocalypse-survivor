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

        // 战士身体（盔甲效果）
        ctx.fillStyle = '#3a7a5a';
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();

        // 头盔
        ctx.fillStyle = '#2a5a3a';
        ctx.beginPath();
        ctx.arc(0, -2, 10, Math.PI, 0);
        ctx.fill();

        // 护甲
        ctx.fillStyle = '#5a9a7a';
        ctx.fillRect(-8, 2, 16, 10);

        // 武器（步枪形状）
        ctx.fillStyle = '#888';
        ctx.fillRect(8, -3, 25, 6);
        ctx.fillStyle = '#666';
        ctx.fillRect(25, -5, 8, 10);

        // 准星（枪上的）
        ctx.fillStyle = '#f00';
        ctx.beginPath();
        ctx.arc(33, 0, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // 绘制射线（表示射击方向）
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 0, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(
            this.x + Math.cos(this.angle) * 100,
            this.y + Math.sin(this.angle) * 100
        );
        ctx.stroke();
        ctx.restore();
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.game.gameOver();
        }
    }
}