const fs = require('fs-extra');
const path = require('path');

const PROMPTS_FILE = path.join(__dirname, 'data/prompts.json');

const newOutfits3 = [
    // Tops/Full
    { title: "彼シャツ / ダボダボ", prompt: "oversized_shirt,", category: "sub-1777354404158" },
    { title: "キャビンアテンダント", prompt: "flight_attendant,", category: "sub-1777354404158" },
    { title: "くノ一 / 忍者装束", prompt: "kunoichi, ninja,", category: "sub-1777354404158" },
    { title: "女騎士 / 鎧", prompt: "armor, knight,", category: "sub-1777354404158" },
    { title: "囚人服", prompt: "prisoner,", category: "sub-1777354404158" },
    { title: "ミニスカート", prompt: "miniskirt,", category: "sub-1777354404158" },
    { title: "ホットパンツ", prompt: "hotpants, short_shorts,", category: "sub-1777354404158" },
    { title: "トレンチコート", prompt: "coat, trench_coat,", category: "sub-1777354404158" },
    // Underwear
    { title: "ブラジャー", prompt: "bra,", category: "sub-outfit-underwear" },
    { title: "ノーブラ", prompt: "no_bra,", category: "sub-outfit-underwear" },
    { title: "パンティ / ショーツ", prompt: "panties,", category: "sub-outfit-underwear" },
    { title: "紐パン", prompt: "string_panties,", category: "sub-outfit-underwear" },
    { title: "Tバック / ソング", prompt: "thong,", category: "sub-outfit-underwear" },
    { title: "ノーパン", prompt: "no_panties,", category: "sub-outfit-underwear" },
    { title: "ガーターベルト", prompt: "garter_belt,", category: "sub-outfit-underwear" },
    // Legwear
    { title: "パンティストッキング", prompt: "pantyhose,", category: "sub-outfit-legwear" },
    { title: "タイツ", prompt: "tights,", category: "sub-outfit-legwear" },
    { title: "網タイツ", prompt: "fishnets,", category: "sub-outfit-legwear" },
    { title: "黒ニーハイ", prompt: "black_thighhighs,", category: "sub-outfit-legwear" },
    { title: "白ニーハイ", prompt: "white_thighhighs,", category: "sub-outfit-legwear" },
    { title: "ルーズソックス", prompt: "loose_socks,", category: "sub-outfit-legwear" },
    { title: "ハイヒール", prompt: "high_heels,", category: "sub-outfit-legwear" },
    { title: "裸足", prompt: "barefoot,", category: "sub-outfit-legwear" }
];

async function addOutfits3() {
    let prompts = await fs.readJson(PROMPTS_FILE);

    newOutfits3.forEach((outfit, index) => {
        prompts.push({
            id: `auto3-${Date.now()}-${index}`,
            title: outfit.title,
            category: outfit.category,
            prompt: outfit.prompt,
            image: "https://via.placeholder.com/400x400?text=No+Image"
        });
    });

    await fs.writeJson(PROMPTS_FILE, prompts, { spaces: 4 });
    console.log(`Successfully added ${newOutfits3.length} segmented outfit prompts!`);
}

addOutfits3();
