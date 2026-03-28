const SAVE_KEY = 'apocalypse_survivor_save';

export const SaveSystem = {
    getDefaultData() {
        return {
            coins: 0,
            exp: 0,
            highestWave: 0,
            unlockedWeapons: ['pistol'],
            upgrades: {
                maxHealth: 0,
                startAmmo: 0,
                moveSpeed: 0,
                damage: 0
            }
        };
    },

    load() {
        const data = localStorage.getItem(SAVE_KEY);
        if (data) {
            return JSON.parse(data);
        }
        return this.getDefaultData();
    },

    save(data) {
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    },

    reset() {
        localStorage.removeItem(SAVE_KEY);
    }
};