const fs = require('fs-extra');
const path = require('path');

const PROMPTS_FILE = path.join(__dirname, 'data/prompts.json');

const newEnvs = [
    // Camera
    { title: "俯瞰 / ハイアングル", prompt: "high_angle,", category: "camera_angle" },
    { title: "煽り / ローアングル", prompt: "low_angle,", category: "camera_angle" },
    { title: "背面から", prompt: "from_behind,", category: "camera_angle" },
    { title: "顔アップ / クローズアップ", prompt: "close-up,", category: "camera_angle" },
    { title: "上半身", prompt: "upper_body,", category: "camera_angle" },
    { title: "太ももから上 / カウボーイショット", prompt: "cowboy_shot,", category: "camera_angle" },
    { title: "全身", prompt: "full_body,", category: "camera_angle" },
    { title: "一人称視点 (POV)", prompt: "pov,", category: "camera_angle" },
    { title: "寝転がり下から", prompt: "from_below,", category: "camera_angle" },

    // Location
    { title: "ベッドルーム", prompt: "bedroom,", category: "background_location" },
    { title: "和室 / 畳", prompt: "japanese_room, tatami,", category: "background_location" },
    { title: "トイレの個室", prompt: "public_toilet,", category: "background_location" },
    { title: "お風呂場", prompt: "bathroom, shower,", category: "background_location" },
    { title: "教室", prompt: "classroom,", category: "background_location" },
    { title: "野外 / 森", prompt: "outdoors, forest,", category: "background_location" },
    { title: "ビーチ / 海辺", prompt: "beach, ocean,", category: "background_location" },
    { title: "路地裏", prompt: "alley, dark_alley,", category: "background_location" },

    // Lighting/Effects
    { title: "被写界深度 / ボケ効果", prompt: "depth_of_field, bokeh,", category: "lighting_effects" },
    { title: "シネマティック照明", prompt: "cinematic_lighting,", category: "lighting_effects" },
    { title: "逆光", prompt: "backlighting,", category: "lighting_effects" },
    { title: "レンズフレア", prompt: "lens_flare,", category: "lighting_effects" },
    { title: "ネオンライト", prompt: "neon_lights,", category: "lighting_effects" },
    { title: "暗闇・暗室", prompt: "dark_room,", category: "lighting_effects" },
    { title: "汗ばむ肌", prompt: "sweaty_skin, glistening_skin,", category: "lighting_effects" },
    { title: "水しぶき", prompt: "water_drops, splashing,", category: "lighting_effects" }
];

async function addEnvs() {
    let prompts = await fs.readJson(PROMPTS_FILE);

    newEnvs.forEach((env, index) => {
        prompts.push({
            id: `auto-env-${Date.now()}-${index}`,
            title: env.title,
            category: env.category,
            prompt: env.prompt,
            image: "https://via.placeholder.com/400x300?text=No+Image"
        });
    });

    await fs.writeJson(PROMPTS_FILE, prompts, { spaces: 4 });
    console.log(`Successfully added ${newEnvs.length} environment prompts!`);
}

addEnvs();
