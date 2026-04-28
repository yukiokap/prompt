const fs = require('fs-extra');
const path = require('path');

const SETTINGS_FILE = path.join(__dirname, 'data/settings.json');
const PROMPTS_FILE = path.join(__dirname, 'data/prompts.json');

// 1. Rewrite settings.json
const newSettings = {
    "siteTitle": "MY PROMPT SHOP",
    "siteLogo": "PROMPT MARKET",
    "categories": [
        {
            "id": "positions",
            "name": "性交体位",
            "icon": "user",
            "subCategories": [
                { "id": "pos-normal", "name": "正上位・屈曲位系" },
                { "id": "pos-back", "name": "後背位・側位系" },
                { "id": "pos-ride", "name": "騎乗位・座位系" },
                { "id": "pos-stand", "name": "立位系" },
                { "id": "pos-group", "name": "複数系" }
            ]
        },
        {
            "id": "body",
            "name": "部位・身体",
            "icon": "package",
            "subCategories": [
                { "id": "body-chest", "name": "乳系" },
                { "id": "body-groin", "name": "股間系" }
            ]
        },
        {
            "id": "poses",
            "name": "ポーズ・仕草",
            "icon": "package",
            "subCategories": [
                { "id": "pose-legs", "name": "脚・足系" },
                { "id": "pose-arms", "name": "手・腕系" },
                { "id": "pose-spread", "name": "開帳・拡張系" }
            ]
        },
        {
            "id": "expressions",
            "name": "表情・特徴",
            "icon": "sparkles",
            "subCategories": [
                { "id": "exp-joy", "name": "喜" },
                { "id": "exp-anger", "name": "怒" },
                { "id": "exp-sorrow", "name": "哀" },
                { "id": "exp-fun", "name": "楽" },
                { "id": "exp-ecstasy", "name": "悦" },
                { "id": "exp-features", "name": "メイク・顔の特徴" },
                { "id": "exp-others", "name": "その他" }
            ]
        },
        {
            "id": "actions",
            "name": "刺激・描写",
            "icon": "zap",
            "subCategories": [
                { "id": "stim-oral", "name": "フェラ・オーラル" },
                { "id": "stim-hand", "name": "手コキ・足コキ" },
                { "id": "stim-chest", "name": "パイズリ" },
                { "id": "stim-cuni", "name": "クンニ・手マン" },
                { "id": "stim-solo", "name": "自慰・その他" }
            ]
        },
        {
            "id": "others",
            "name": "アイテム・液体",
            "icon": "package",
            "subCategories": [
                { "id": "fluids", "name": "精液・愛液" },
                { "id": "items-acc", "name": "アクセサリー" },
                { "id": "items-toys", "name": "玩具・道具" }
            ]
        }
    ]
};

// Map old categories to new ones, or assign by Title substrings
const catMap = {
    "pos-normal": "pos-normal",
    "pos-back": "pos-back",
    "pos-ride": "pos-ride",
    "sub-1776743907431": "pos-stand", // 立位系 -> pos-stand
    "sub-1776869590753": "pos-group", // 複数系 -> pos-group
    "sub-1776748661919": "body-chest", // 乳系 -> body-chest
    "sub-1777299130583": "body-groin", // 股系 -> body-groin
    "sub-1776749558298": "pose-legs", // 脚系
    "sub-1776869881951": "pose-arms", // 腕系
    "sub-1777299738809": "pose-spread", // 陰部(くぱぁ系)
    "cat-1776749549889": "pose-legs", // mixed poses
    "stim-oral": "stim-oral",
    "stim-hand": "stim-hand",
    "sub-1776952855825": "stim-chest", // パイズリ
    "stim-cuni": "stim-cuni",
    "fluids": "fluids",
    "sub-exp-joy": "exp-joy",
    "sub-exp-anger": "exp-anger",
    "sub-exp-sorrow": "exp-sorrow",
    "sub-exp-fun": "exp-fun",
    "sub-exp-extasy": "exp-ecstasy",
    "sub-exp-others": "exp-others",
    "props": "items-toys"
};

const overridesByTitle = {
    "顔の絆創膏": "exp-features", "アイシャドウ": "exp-features", "フェイスペイント": "exp-features", 
    "フェイスペイント（ハート）": "exp-features", "八重歯": "exp-features", "そばかす": "exp-features", 
    "口紅": "exp-features", "泣きぼくろ": "exp-features", "顔の傷": "exp-features",
    "眼鏡": "items-acc", "サングラス": "items-acc", "ヘッドホン": "items-acc", "猫耳ヘッドホン": "items-acc",
    "ヘッドセット": "items-acc", "イヤーマフ": "items-acc", "イヤホン": "items-acc",
    "自慰・オナニー": "stim-solo", "異性愛": "stim-solo", "お姫様抱っこ": "pos-stand",
    "挿入する": "pos-normal", "杭打ち騎乗位": "pos-ride", "上体反らし": "pose-legs",
    "うつ伏せ尻上げ": "pos-back", "蓮座り": "pos-ride", "髪を掴む": "pose-arms", "顔面騎乗位": "pos-ride"
};

const orderWeights = {
    // Body Chest Order
    "貧乳": 10, "小さな胸": 20, "中くらいな胸": 30, "大きな胸": 40, "巨大な胸": 50, "超巨大な胸": 60, "垂れ下がった胸": 70, "尖った胸": 80,
    "谷間": 90, "横乳": 100, "下乳": 110,
    "乳を揉む": 200, "乳を揉ませる": 210, "ぱふぱふ": 220, "乳舐め": 230,
    "乳首": 300, "膨れ上がった乳首": 310, "絆創膏乳首": 320, "乳首チラリズム": 330, "乳首ピアス": 340,
    "乳輪": 350, "大きい乳輪": 360, "黒乳輪": 370, "乳輪チラリズム": 380,
    "ニップレス": 400, "ハート型ニップレス": 410, "星形ニップレス": 420,

    // Body Groin Order
    "剃り跡": 10, "陰毛": 20, "剛毛陰毛": 30,
    "マンスジ（布越し）": 40, "マンスジ": 50, "破瓜": 60, "長い陰唇": 70, "マンコ": 80, 

    // Pose spread
    "くぱぁ": 10, "着衣くぱぁ": 20, "主観くぱぁ": 30, "テープ拡張くぱぁ": 40, "クスコ拡張": 50,
};

function getSortWeight(title) {
    if (orderWeights[title] !== undefined) return orderWeights[title];
    return 1000; // default weight to put them at the end, so we maintain internal array stability
}

async function run() {
    console.log("Starting Migration...");
    
    // Backup
    await fs.copy(PROMPTS_FILE, PROMPTS_FILE + '.bak');
    await fs.copy(SETTINGS_FILE, SETTINGS_FILE + '.bak');
    
    const prompts = await fs.readJson(PROMPTS_FILE);
    
    prompts.forEach((p, idx) => {
        // Find new category
        let newCat = overridesByTitle[p.title];
        if (!newCat) {
            newCat = catMap[p.category] || "exp-others";
        }
        p.category = newCat;
        p._originalIndex = idx;
    });

    // Custom multi-level sort
    // Priority 1: Category logic (We want them grouped together within the category layout)
    // Priority 2: Custom weights
    // Priority 3: Original Index (stable sort)
    prompts.sort((a, b) => {
        if (a.category !== b.category) {
            return a.category.localeCompare(b.category);
        }
        
        const wA = getSortWeight(a.title);
        const wB = getSortWeight(b.title);
        if (wA !== wB) return wA - wB;
        
        return a._originalIndex - b._originalIndex;
    });

    // Clean temp internal vars
    prompts.forEach(p => delete p._originalIndex);

    await fs.writeJson(PROMPTS_FILE, prompts, { spaces: 4 });
    await fs.writeJson(SETTINGS_FILE, newSettings, { spaces: 4 });
    console.log("Migration Successful.");
}

run();
