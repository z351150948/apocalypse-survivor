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

        // 生命值
        ctx.fillStyle = '#fff';
        ctx.font = '16px Courier New';
        ctx.textAlign = 'left';
        ctx.fillText(`生命: ${Math.floor(player.health)}/${player.maxHealth}`, 10, 25);

        // 生命条
        ctx.fillStyle = '#400';
        ctx.fillRect(10, 35, 100, 10);
        ctx.fillStyle = '#f00';
        ctx.fillRect(10, 35, 100 * (player.health / player.maxHealth), 10);

        // 武器
        ctx.fillStyle = '#fff';
        ctx.fillText(`武器: ${this.game.weapons.getCurrentWeaponName()}`, 10, 60);

        // 波次
        ctx.textAlign = 'right';
        ctx.fillText(`波次: ${this.game.wave}`, 790, 25);

        // 据点血量
        ctx.fillText(`据点: ${Math.floor(this.game.coreHealth)}%`, 790, 45);
        ctx.fillStyle = '#040';
        ctx.fillRect(690, 50, 100, 8);
        ctx.fillStyle = '#0f0';
        ctx.fillRect(690, 50, this.game.coreHealth, 8);

        // 准星
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        const mx = this.game.mouse.x;
        const my = this.game.mouse.y;
        ctx.beginPath();
        ctx.moveTo(mx - 10, my);
        ctx.lineTo(mx - 4, my);
        ctx.moveTo(mx + 4, my);
        ctx.lineTo(mx + 10, my);
        ctx.moveTo(mx, my - 10);
        ctx.lineTo(mx, my - 4);
        ctx.moveTo(mx, my + 4);
        ctx.lineTo(mx, my + 10);
        ctx.stroke();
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