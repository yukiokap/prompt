const fs = require('fs-extra');
const path = require('path');

const SETTINGS_FILE = path.join(__dirname, 'data/settings.json');

const finalSettings = {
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
                { "id": "sub-1777350006681", "name": "尻のサイズ・形" },
                { "id": "groin_pussy", "name": "股間の状態・毛・処女" },
                { "id": "groin_anal", "name": "アナル" }, 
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
                { "id": "others_acc", "name": "アクセサリー・その他衣類" },
                { "id": "others_toys", "name": "玩具・道具・拘束" }
            ]
        },
        {
            "id": "cat-1777354398706",
            "name": "衣装・コスプレ",
            "icon": "package",
            "subCategories": [
                { "id": "sub-1777354404158", "name": "全身コーディネート" },
                { "id": "sub-outfit-underwear", "name": "下着・インナー周り" },
                { "id": "sub-outfit-legwear", "name": "靴下・レッグウェア" }
            ]
        }
    ]
};

async function run() {
    await fs.writeJson(SETTINGS_FILE, finalSettings, { spaces: 4 });
    console.log("Settings taxonomy successfully restored to Action-Centric layout with Outfits retained.");
}

run();
