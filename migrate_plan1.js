const fs = require('fs-extra');
const path = require('path');

const SETTINGS_FILE = path.join(__dirname, 'data/settings.json');
const PROMPTS_FILE = path.join(__dirname, 'data/prompts.json');

const newSettings = {
    "siteTitle": "MY PROMPT SHOP",
    "siteLogo": "PROMPT MARKET",
    "categories": [
        {
            "id": "breast_group",
            "name": "胸・おっぱい系",
            "icon": "heart",
            "subCategories": [
                { "id": "breast_size", "name": "サイズ・形・谷間" },
                { "id": "breast_nipple", "name": "乳首・乳輪・装飾" },
                { "id": "breast_action", "name": "パイズリ・胸責め" }
            ]
        },
        {
            "id": "groin_group",
            "name": "股間・お尻系",
            "icon": "circle-dashed",
            "subCategories": [
                { "id": "groin_pussy", "name": "特徴・毛・処女" },
                { "id": "groin_spread", "name": "くぱぁ・開帳・拡張" },
                { "id": "groin_cunnilingus", "name": "クンニ・手マン" },
                { "id": "groin_anal", "name": "アナル" }
            ]
        },
        {
            "id": "face_group",
            "name": "顔・口・表情系",
            "icon": "smile",
            "subCategories": [
                { "id": "face_emotion", "name": "喜怒哀楽" },
                { "id": "face_ecstasy", "name": "アヘ顔・悦楽・フェチ" },
                { "id": "face_features", "name": "メイク・顔の特徴" },
                { "id": "face_oral", "name": "フェラチオ・イラマチオ" }
            ]
        },
        {
            "id": "pose_group",
            "name": "手・足・基本ポーズ",
            "icon": "user",
            "subCategories": [
                { "id": "pose_arms", "name": "手・腕の仕草" },
                { "id": "pose_legs", "name": "脚・足の仕草" },
                { "id": "pose_handjob", "name": "手コキ・足コキ" }
            ]
        },
        {
            "id": "action_group",
            "name": "全身・性交体位",
            "icon": "activity",
            "subCategories": [
                { "id": "action_normal", "name": "正上位・屈曲位系" },
                { "id": "action_back", "name": "後背位・側位系" },
                { "id": "action_ride", "name": "騎乗位・座位系" },
                { "id": "action_stand", "name": "立位・抱っこ系" },
                { "id": "action_group", "name": "輪姦・複数系" }
            ]
        },
        {
            "id": "others_group",
            "name": "アイテム・液体・他",
            "icon": "package",
            "subCategories": [
                { "id": "others_fluids", "name": "精液・愛液・潮吹き" },
                { "id": "others_acc", "name": "アクセサリー・服装" },
                { "id": "others_toys", "name": "玩具・道具・小物" },
                { "id": "others_misc", "name": "自慰・キス・その他" }
            ]
        }
    ]
};

const mapByCategoryTitle = {
    // Breasts
    "貧乳": "breast_size", "小さな胸": "breast_size", "中くらいな胸": "breast_size", "大きな胸": "breast_size", "巨大な胸": "breast_size", "超巨大な胸": "breast_size", "垂れ下がった胸": "breast_size", "尖った胸": "breast_size", "谷間": "breast_size", "横乳": "breast_size", "下乳": "breast_size",
    "乳輪": "breast_nipple", "大きい乳輪": "breast_nipple", "黒乳輪": "breast_nipple", "乳輪チラリズム": "breast_nipple", "乳首": "breast_nipple", "膨れ上がった乳首": "breast_nipple", "絆創膏乳首": "breast_nipple", "乳首ピアス": "breast_nipple", "乳首チラリズム": "breast_nipple", "ニップレス": "breast_nipple", "ハート型ニップレス": "breast_nipple", "星形ニップレス": "breast_nipple",
    "乳を揉む": "breast_action", "乳を揉ませる": "breast_action", "ぱふぱふ": "breast_action", "乳舐め": "breast_action", "パイズリ": "breast_action", "ノーハンドパイズリ": "breast_action", "垂直パイズリ": "breast_action", "協力パイズリ": "breast_action", "服の下からパイズリ": "breast_action", "胸に射精": "others_fluids",
    
    // Groin
    "マンスジ（布越し）": "groin_pussy", "マンスジ": "groin_pussy", "マンコ": "groin_pussy", "長い陰唇": "groin_pussy", "破瓜": "groin_pussy", "陰毛": "groin_pussy", "剛毛陰毛": "groin_pussy", "剃り跡": "groin_pussy",
    "くぱぁ": "groin_spread", "着衣くぱぁ": "groin_spread", "主観くぱぁ": "groin_spread", "テープ拡張くぱぁ": "groin_spread", "クスコ拡張": "groin_spread",
    "クンニ": "groin_cunnilingus", "手マン": "groin_cunnilingus",
    
    // Face
    "明るい笑顔": "face_emotion", "照れ笑い": "face_emotion", "笑う": "face_emotion", "嬉し泣き": "face_emotion", "笑顔": "face_emotion", "泣き笑い": "face_emotion", "頬を赤らめる/チーク": "face_emotion", "照れる": "face_emotion",
    "怒る": "face_emotion", "イライラ": "face_emotion", "しかめっ面": "face_emotion", "睨む": "face_emotion", "頬を膨らませる": "face_emotion", "叫ぶ": "face_emotion", "不貞腐れ": "face_emotion", "ふくれっ面": "face_emotion", "ジト目": "face_emotion", "抵抗/嫌がる": "face_emotion",
    "恥ずかしい": "face_emotion", "お願い、懇願": "face_emotion", "苦痛": "face_emotion", "伏せ目": "face_emotion", "泣く": "face_emotion", "絶望": "face_emotion", "恐怖": "face_emotion", "咽び泣く": "face_emotion", "がっかり": "face_emotion",
    "誘惑": "face_emotion", "見開く": "face_emotion", "邪悪な笑み": "face_emotion", "ニヤニヤ": "face_emotion", "悪だくみ": "face_emotion", "ウィンク": "face_emotion", "酔っている": "face_emotion", "流し目": "face_emotion", "ドヤ顔": "face_emotion",
    "アヘ顔": "face_ecstasy", "ハート目": "face_ecstasy", "涎を垂らす": "face_ecstasy", "絶頂": "face_ecstasy", "至福": "face_ecstasy", "我慢": "face_ecstasy", "虚ろな目": "face_ecstasy", "縮まる瞳孔": "face_ecstasy", "放心状態": "face_ecstasy", "催眠状態": "face_ecstasy", "マインドコントロール": "face_ecstasy", "オッホアイ": "face_ecstasy", "白目をむく": "face_ecstasy", "震える": "face_ecstasy", "目を回す": "face_ecstasy", "ヤンデレ": "face_ecstasy", "喘ぐ": "face_ecstasy", "かわいがり": "face_ecstasy",
    "顔の絆創膏": "face_features", "アイシャドウ": "face_features", "フェイスペイント": "face_features", "フェイスペイント（ハート）": "face_features", "八重歯": "face_features", "そばかす": "face_features", "口紅": "face_features", "泣きぼくろ": "face_features", "顔の傷": "face_features", "化粧顔": "face_features",
    "フェラチオ": "face_oral", "イラマチオ": "face_oral", "睾丸舐め": "face_oral", "協力フェラ": "face_oral", "フェラチオジェスチャー": "face_oral", "膝をついてフェラチオ": "face_oral", "口内射精": "others_fluids",
    "緊張した笑顔": "face_emotion", "目を閉じる": "face_emotion", "半目": "face_emotion", "退屈": "face_emotion", "疲れ果てた": "face_emotion", "感情のない": "face_emotion", "片目閉じ": "face_emotion", "考える": "face_emotion", "溜息": "face_emotion", "真剣": "face_emotion", "眠っている": "face_emotion", "目を細める": "face_emotion", "混乱": "face_emotion", "青ざめる": "face_emotion", "パニック": "face_emotion", "波打つ口": "face_emotion",
    
    // Pose
    "V字開脚": "pose_legs", "M字開脚": "pose_legs", "がに股": "pose_legs", "膝を立たせる": "pose_legs", "足を頭上に": "pose_legs", "足を広げる（股割）": "pose_legs", "片足を上げる": "pose_legs", "内股": "pose_legs", "足を組む": "pose_legs", "膝を曲げる": "pose_legs", "上体反らし": "pose_legs",
    "腕を組む": "pose_arms", "伸ばした腕": "pose_arms", "腕を頭の後ろに": "pose_arms", "V字腕": "pose_arms", "W字腕": "pose_arms", "腰に手": "pose_arms", "手を持つ": "pose_arms", "指を合わせる": "pose_arms", "手を握る": "pose_arms", "指をさす": "pose_arms", "手ハート": "pose_arms", "手を開く": "pose_arms", "手の銃": "pose_arms", "拍手": "pose_arms", "祈る": "pose_arms", "手を振る": "pose_arms", "手招き": "pose_arms", "手を差し出す": "pose_arms", "手を添える": "pose_arms", "口に手を当てる": "pose_arms", "手を腕の間に挟む": "pose_arms", "お尻に手": "pose_arms", "膝の上に手": "pose_arms", "手でツインテール": "pose_arms", "手を振り上げる": "pose_arms", "手を伸ばす": "pose_arms", "腕を後ろに": "pose_arms", "腕を上げる": "pose_arms", "手ブラ": "pose_arms", "髪を掴む": "pose_arms", "手ハート越しに覗く": "pose_arms",
    "手コキ": "pose_handjob", "W手コキ": "pose_handjob", "足コキ": "pose_handjob", "協力足コキ": "pose_handjob", "授乳テコキ": "pose_handjob", "背面テコキ": "pose_handjob", "手袋テコキ": "pose_handjob", "髪コキ": "pose_handjob", "寄り添い手コキ": "pose_handjob", "手コキジェスチャー": "pose_handjob",
    
    // Actions / Overall
    "正上位": "action_normal", "だいしゅきホールド": "action_normal", "足閉じ正常位": "action_normal", "種付けプレス": "action_normal", "膝を胸まで上げる": "action_normal", "膝をつけて脚を離す": "action_normal", "まんぐり返し": "action_normal", "パイルドライバー": "action_normal", "腕頭上正常位": "action_normal", "挿入する": "action_normal", "挿入直前": "action_normal",
    "後背位": "action_back", "側位": "action_back", "側位・スプーン体位": "action_back", "うつ伏せ": "action_back", "頭を下げる": "action_back", "お尻突き上げ": "action_back", "寝バック": "action_back", "四つん這い": "action_back", "開脚後背位": "action_back", "うつ伏せ尻上げ": "action_back",
    "騎乗位": "action_ride", "対面座位": "action_ride", "背面騎乗位": "action_ride", "背面座位": "action_ride", "馬乗り騎乗位": "action_ride", "頭の後ろ腕組み・騎乗位": "action_ride", "ちんぐり返し": "action_ride", "だいしゅきホールド座位": "action_ride", "フルネルソン（羽交い絞め）": "action_ride", "バタフライポジション": "action_ride", "ハッピーベイビーポジション": "action_ride", "杭打ち騎乗位": "action_ride", "顔面騎乗位": "action_ride", "蓮座り": "action_ride", "机を使ったSEX": "action_stand", "椅子を使ったSEX": "action_ride",
    "立位": "action_stand", "駅弁": "action_stand", "背面駅弁": "action_stand", "I字": "action_stand", "脚抱え背面駅弁": "action_stand", "だいしゅきホールド立位": "action_stand", "立ちバック": "action_stand", "お姫様抱っこ": "action_stand", "壁押し当て": "action_stand",
    "輪姦": "action_group", "異性愛": "action_group", "二穴攻め": "action_group", "乱交": "action_group", "複数のペニス": "action_group", "串刺し": "action_group", "侵入する": "action_group",
    "素股": "groin_pussy",
    
    // Others
    "フェラチオ直前": "face_oral", "キス直前": "others_misc",
    "胸をガラスに押し付ける": "breast_action", "お尻をガラスに押し付ける": "groin_pussy", "乳吸い": "breast_action", "セルフ乳吸い": "breast_action", "弾む乳": "breast_size", "左右離れた乳": "breast_size", "不揃いな乳": "breast_size",
    "ぽっかり拡張": "groin_spread", "スパンキング": "groin_pussy", "放尿": "others_fluids", "おしっこ我慢": "face_ecstasy",
    "断面図": "others_fluids", "レントゲン": "others_fluids", "着床": "others_fluids",
    "さらし首": "others_misc", "手探り": "pose_arms", "目を隠す": "pose_arms",
    "顔射": "others_fluids", "中出し": "others_fluids", "潮吹き": "others_fluids", "体に射精": "others_fluids", "滴る精液": "others_fluids", "精液の糸": "others_fluids", "射精透過": "others_fluids",
    "眼鏡": "others_acc", "サングラス": "others_acc", "ヘッドホン": "others_acc", "猫耳ヘッドホン": "others_acc", "ヘッドセット": "others_acc", "イヤーマフ": "others_acc", "イヤホン": "others_acc", "医療用マスク": "others_acc", "マスク": "others_acc", "狐のお面": "others_acc", "ガスマスク": "others_acc", "ペストマスク": "others_acc", "パンティずらし": "others_acc", "太ももストラップ": "others_acc", "猫しっぽ": "others_acc", "狐しっぽ": "others_acc", "兎しっぽ": "others_acc",
    "コンドーム": "others_toys", "使用済みコンドーム": "others_toys", "バイブ": "others_toys", "拘束": "others_toys", "定規": "others_toys", "開脚具": "others_toys", "ディルド": "others_toys", "アナルビーズ": "others_toys", "アナルプラグ": "others_toys", "電マ": "others_toys", "オナホ": "others_toys", "カウベル": "others_toys", "猿轡": "others_toys", "テープギャグ": "others_toys",
    "自慰・オナニー": "others_misc"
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
    console.log("Starting Body-Centric Migration...");
    
    await fs.copy(PROMPTS_FILE, PROMPTS_FILE + '.bak2');
    await fs.copy(SETTINGS_FILE, SETTINGS_FILE + '.bak2');
    
    const prompts = await fs.readJson(PROMPTS_FILE);
    
    prompts.forEach((p, idx) => {
        let newCat = mapByCategoryTitle[p.title];
        if (!newCat) {
            console.log("Warning: No mapping for", p.title);
            newCat = "others_misc"; // fallback
        }
        p.category = newCat;
        p._originalIndex = idx;
    });

    prompts.sort((a, b) => {
        if (a.category !== b.category) {
            return a.category.localeCompare(b.category);
        }
        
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
