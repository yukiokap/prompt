const fs = require('fs-extra');
const path = require('path');

const PROMPTS_FILE = path.join(__dirname, 'data/prompts.json');

const newEnvs = [
    // Location / Background
    { title: "カジノ", prompt: "casino, slot_machines, roulette_table,", category: "background_location" },
    { title: "バー / 居酒屋", prompt: "bar, pub, tavern,", category: "background_location" },
    { title: "オフィス / 会議室", prompt: "office, meeting_room, office_desk,", category: "background_location" },
    { title: "廃墟 / 廃屋", prompt: "ruins, abandoned_building, debris,", category: "background_location" },
    { title: "ダンジョン / 地下牢", prompt: "dungeon, prison_cell, iron_bars,", category: "background_location" },
    { title: "サイバーパンク都市", prompt: "cyberpunk_city, sci-fi_interior, neon_city,", category: "background_location" },
    { title: "中世の城 / 宮殿", prompt: "castle, palace, fantasy_scenery,", category: "background_location" },
    { title: "コンビニ / スーパー", prompt: "convenience_store, supermarket_aisle,", category: "background_location" },
    { title: "遊園地 / テーマパーク", prompt: "amusement_park, ferris_wheel,", category: "background_location" },

    // Camera / Angle
    { title: "ダッチアングル（斜め構図）", prompt: "dutch_angle,", category: "camera_angle" },
    { title: "真上から（俯瞰）", prompt: "from_above, bird's-eye_view,", category: "camera_angle" },
    { title: "真下から", prompt: "from_below, worm's-eye_view,", category: "camera_angle" },
    { title: "見上げる", prompt: "looking_up,", category: "camera_angle" },
    { title: "見下ろす", prompt: "looking_down,", category: "camera_angle" },
    { title: "肩越し（背後から）", prompt: "over_the_shoulder,", category: "camera_angle" },

    // Lighting / Effects
    { title: "パーティクル / 光の粒", prompt: "floating_particles, glowing_particles,", category: "lighting_effects" },
    { title: "グリッチ / 色収差", prompt: "glitch_effect, chromatic_aberration,", category: "lighting_effects" },
    { title: "炎 / 燃え盛る火", prompt: "fire, flames, sparks,", category: "lighting_effects" },
    { title: "稲妻 / 電撃", prompt: "lightning, electricity,", category: "lighting_effects" },
    { title: "魔法陣", prompt: "magic_circle, glowing_runes,", category: "lighting_effects" },
    { title: "シルエット / 逆光シルエット", prompt: "silhouette, dark_silhouette,", category: "lighting_effects" },
    { title: "モノクロ / セピア", prompt: "monochrome, sepia,", category: "lighting_effects" }
];

async function addMoreEnvs() {
    let prompts = await fs.readJson(PROMPTS_FILE);

    newEnvs.forEach((env, index) => {
        prompts.push({
            id: `auto-env-more-${Date.now()}-${index}`,
            title: env.title,
            category: env.category,
            prompt: env.prompt,
            image: "https://via.placeholder.com/400x300?text=No+Image"
        });
    });

    await fs.writeJson(PROMPTS_FILE, prompts, { spaces: 4 });
    console.log(`Successfully added ${newEnvs.length} additional environment prompts!`);
}

addMoreEnvs();
