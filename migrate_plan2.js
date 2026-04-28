const fs = require('fs-extra');
const path = require('path');

const SETTINGS_FILE = path.join(__dirname, 'data/settings.json');
const PROMPTS_FILE = path.join(__dirname, 'data/prompts.json');

const newSettings = {
    "siteTitle": "MY PROMPT SHOP",
    "siteLogo": "PROMPT MARKET",
    "categories": [
        {
            "id": "sex_acts",
            "name": "性行為・愛情表現",
            "icon": "zap",
            "subCategories": [
                { "id": "action_normal", "name": "正上位・屈曲位系" },
                { "id": "action_back", "name": "後背位・側位系" },
                { "id": "action_ride", "name": "騎乗位・座位系" },
                { "id": "action_stand", "name": "立位・机・壁際" },
                { "id": "face_oral", "name": "フェラチオ・イラマ" },
                { "id": "groin_cunnilingus", "name": "クンニ・手マン" },
                { "id": "pose_handjob", "name": "手コキ・足コキ" },
                { "id": "breast_action", "name": "パイズリ・胸責め" },
                { "id": "action_group", "name": "複数プレイ・輪姦" },
                { "id": "others_misc", "name": "自慰・キス・その他" }
            ]
        },
        {
            "id": "poses_gestures",
            "name": "ポーズ・仕草",
            "icon": "user",
            "subCategories": [
                { "id": "pose_legs", "name": "脚・足の仕草" },
                { "id": "pose_arms", "name": "手・腕の仕草" },
                { "id": "groin_spread", "name": "くぱぁ・見せつけ" }
            ]
        },
        {
            "id": "body_features",
            "name": "部位・身体特徴",
            "icon": "package",
            "subCategories": [
                { "id": "breast_size", "name": "胸サイズ・形・谷間" },
                { "id": "breast_nipple", "name": "乳首・乳輪・ニップレス" },
                { "id": "groin_pussy", "name": "股間の状態・毛・処女" },
                { "id": "face_features", "name": "メイク・顔の特徴・傷" }
            ]
        },
        {
            "id": "emotions",
            "name": "表情・感情",
            "icon": "smile",
            "subCategories": [
                { "id": "face_emotion", "name": "喜怒哀楽・基本" },
                { "id": "face_ecstasy", "name": "アヘ顔・悦楽・フェチ" }
            ]
        },
        {
            "id": "props_depictions",
            "name": "アイテム・液体・他",
            "icon": "activity",
            "subCategories": [
                { "id": "others_fluids", "name": "精液・愛液・放尿" },
                { "id": "others_acc", "name": "アクセサリー・服装など" },
                { "id": "others_toys", "name": "玩具・道具・拘束" }
            ]
        }
    ]
};

const customWeights = {
    // Breast sizes
    "貧乳": 1, "小さな胸": 2, "中くらいな胸": 3, "大きな胸": 4, "巨大な胸": 5, "超巨大な胸": 6, "垂れ下がった胸": 7, "尖った胸": 8, "谷間": 9, "横乳": 10, "下乳": 11,
    // Mouth
    "恥ずかしい": 1, "照れる": 2, "頬を赤らめる/チーク": 3, "笑顔": 4, "明るい笑顔": 5, "照れ笑い": 6, "笑う": 7,  
    // Groin parts
    "剃り跡": 1, "陰毛": 2, "剛毛陰毛": 3, "マンスジ（布越し）": 4, "マンスジ": 5, "マンコ": 6, "長い陰唇": 7, "破瓜": 8
};

async function run() {
    console.log("Starting Action-Centric Migration...");
    
    await fs.copy(PROMPTS_FILE, PROMPTS_FILE + '.bak3');
    await fs.copy(SETTINGS_FILE, SETTINGS_FILE + '.bak3');
    
    const prompts = await fs.readJson(PROMPTS_FILE);
    
    // Sort array so the Category matches the overall top-to-bottom priority
    // 1. Get flat list of subcategories in order
    const orderedSubCats = [];
    newSettings.categories.forEach(cat => {
        cat.subCategories.forEach(sub => orderedSubCats.push(sub.id));
    });

    prompts.forEach((p, idx) => {
        p._originalIndex = idx;
    });

    prompts.sort((a, b) => {
        const catIdxA = orderedSubCats.indexOf(a.category);
        const catIdxB = orderedSubCats.indexOf(b.category);
        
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
    await fs.writeJson(SETTINGS_FILE, newSettings, { spaces: 4 });
    console.log("Migration Successful.");
}

run();
