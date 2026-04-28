const fs = require('fs-extra');
const path = require('path');

const SETTINGS_FILE = path.join(__dirname, 'data/settings.json');
const PROMPTS_FILE = path.join(__dirname, 'data/prompts.json');

const customWeights = {
    // Breast sizes
    "貧乳": 1, "小さな胸": 2, "中くらいな胸": 3, "大きな胸": 4, "巨大な胸": 5, "超巨大な胸": 6, "垂れ下がった胸": 7, "尖った胸": 8, "谷間": 9, "横乳": 10, "下乳": 11,
    // Mouth
    "恥ずかしい": 1, "照れる": 2, "頬を赤らめる/チーク": 3, "笑顔": 4, "明るい笑顔": 5, "照れ笑い": 6, "笑う": 7,  
    // Groin parts
    "剃り跡": 1, "陰毛": 2, "剛毛陰毛": 3, "マンスジ（布越し）": 4, "マンスジ": 5, "マンコ": 6, "長い陰唇": 7, "破瓜": 8,
    // Skin
    "色白": 1, "白い肌": 2, "日焼け跡": 3, "褐色肌": 4
};

async function run() {
    const settings = await fs.readJson(SETTINGS_FILE);
    const prompts = await fs.readJson(PROMPTS_FILE);

    // Build absolute order list from settings
    const orderedCats = [];
    settings.categories.forEach(cat => {
        orderedCats.push(cat.id);
        if (cat.subCategories) {
            cat.subCategories.forEach(sub => orderedCats.push(sub.id));
        }
    });

    prompts.forEach((p, idx) => {
        p._originalIndex = idx;
    });

    prompts.sort((a, b) => {
        let catIdxA = orderedCats.indexOf(a.category);
        let catIdxB = orderedCats.indexOf(b.category);
        
        // If they assigned a category that somehow doesn't exist, put at the end
        if (catIdxA === -1) catIdxA = 999;
        if (catIdxB === -1) catIdxB = 999;
        
        if (catIdxA !== catIdxB) return catIdxA - catIdxB;
        
        const wA = customWeights[a.title];
        const wB = customWeights[b.title];
        
        if (wA !== undefined && wB !== undefined) return wA - wB;
        if (wA !== undefined) return -1;
        if (wB !== undefined) return 1;
        
        return a._originalIndex - b._originalIndex;
    });

    prompts.forEach(p => delete p._originalIndex);

    await fs.writeJson(PROMPTS_FILE, prompts, { spaces: 4 });
    console.log("Prompts natively sorted by UI architecture successfully.");
}

run();
