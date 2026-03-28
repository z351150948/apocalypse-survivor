export class UI {
    constructor(game) {
        this.game = game;
    }

    render() {
        const ctx = this.game.ctx;

        if (this.game.state === 'menu') {
            this.renderMenu(ctx);
        } else if (this.game.state === 'game') {
            this.renderHUD(ctx);
        } else if (this.game.state === 'dead') {
            this.renderDead(ctx);
        }
    }

    renderMenu(ctx) {
        ctx.fillStyle = 'rgba(0,0,0,0.8)';
        ctx.fillRect(0, 0, 800, 600);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 48px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText('末日幸存者', 400, 200);

        ctx.font = '24px Courier New';
        ctx.fillText('按 [空格] 开始游戏', 400, 300);
        ctx.fillText('WASD 移动 | 鼠标瞄准射击 | 1-4 切换武器', 400, 350);

        ctx.fillStyle = '#888';
        ctx.font = '18px Courier New';
        ctx.fillText('最高波次: ' + this.game.saveData.highestWave, 400, 450);
    }

    renderHUD(ctx) {
        const player = this.game.player;

        // HUD背景
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(5, 5, 150, 60);
        ctx.fillRect(645, 5, 150, 50);

        // 生命值
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Courier New';
        ctx.textAlign = 'left';
        ctx.fillText('生命', 10, 22);

        // 生命条
        ctx.fillStyle = '#400';
        ctx.fillRect(10, 28, 140, 12);
        const healthPercent = player.health / player.maxHealth;
        ctx.fillStyle = healthPercent > 0.5 ? '#0a0' : healthPercent > 0.25 ? '#aa0' : '#a00';
        ctx.fillRect(10, 28, 140 * healthPercent, 12);

        // 生命值文字
        ctx.fillStyle = '#fff';
        ctx.font = '10px Courier New';
        ctx.fillText(`${Math.floor(player.health)}/${player.maxHealth}`, 60, 38);

        // 武器
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Courier New';
        ctx.textAlign = 'left';
        ctx.fillText(`[${this.game.weapons.getCurrentWeaponName()}]`, 10, 58);

        // 波次
        ctx.textAlign = 'right';
        ctx.font = 'bold 20px Courier New';
        ctx.fillStyle = '#ff0';
        ctx.fillText(`波次 ${this.game.wave}`, 790, 25);

        // 据点血量
        ctx.font = '14px Courier New';
        ctx.fillStyle = '#fff';
        ctx.fillText('据点', 790, 45);
        ctx.fillStyle = '#040';
        ctx.fillRect(740, 48, 100, 8);
        ctx.fillStyle = this.game.coreHealth > 50 ? '#0f0' : this.game.coreHealth > 25 ? '#ff0' : '#f00';
        ctx.fillRect(740, 48, this.game.coreHealth, 8);
        ctx.fillStyle = '#fff';
        ctx.font = '10px Courier New';
        ctx.fillText(`${Math.floor(this.game.coreHealth)}%`, 790, 56);

        // 准星（更炫）
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        const mx = this.game.mouse.x;
        const my = this.game.mouse.y;

        // 外圈
        ctx.beginPath();
        ctx.arc(mx, my, 15, 0, Math.PI * 2);
        ctx.stroke();

        // 准星线
        ctx.beginPath();
        ctx.moveTo(mx - 20, my);
        ctx.lineTo(mx - 8, my);
        ctx.moveTo(mx + 8, my);
        ctx.lineTo(mx + 20, my);
        ctx.moveTo(mx, my - 20);
        ctx.lineTo(mx, my - 8);
        ctx.moveTo(mx, my + 8);
        ctx.lineTo(mx, my + 20);
        ctx.stroke();

        // 中心点
        ctx.fillStyle = '#f00';
        ctx.beginPath();
        ctx.arc(mx, my, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    renderDead(ctx) {
        ctx.fillStyle = 'rgba(0,0,0,0.85)';
        ctx.fillRect(0, 0, 800, 600);

        ctx.fillStyle = '#f00';
        ctx.font = 'bold 48px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束', 400, 200);

        ctx.fillStyle = '#fff';
        ctx.font = '24px Courier New';
        ctx.fillText(`存活波次: ${this.game.wave}`, 400, 280);
        ctx.fillText(`最高记录: ${this.game.saveData.highestWave}`, 400, 320);

        ctx.font = '20px Courier New';
        ctx.fillText('按 [空格] 重新开始', 400, 400);
        ctx.fillText('按 [ESC] 返回菜单', 400, 440);
    }
}