const fs = require('fs-extra');
const path = require('path');

const PROMPTS_FILE = path.join(__dirname, 'data/prompts.json');

const newEnvs = [
    // Location
    { title: "体育館", prompt: "gymnasium,", category: "background_location" },
    { title: "体育倉庫", prompt: "gym_storage, storage_room,", category: "background_location" },
    { title: "更衣室", prompt: "locker_room,", category: "background_location" },
    { title: "男子トイレ", prompt: "men's_toilet, urinal,", category: "background_location" },
    { title: "プール / 水泳場", prompt: "pool,", category: "background_location" },
    { title: "屋上", prompt: "rooftop,", category: "background_location" },
    { title: "保健室 / 診察室", prompt: "infirmary, clinic,", category: "background_location" },
    { title: "電車 / 車内", prompt: "train_interior,", category: "background_location" },
    { title: "ホテル / モーテル", prompt: "hotel_room,", category: "background_location" },

    // Camera / Angle
    { title: "横から / サイドビュー", prompt: "from_side, profile,", category: "camera_angle" },
    { title: "鏡越し", prompt: "reflection_in_mirror,", category: "camera_angle" },

    // Lighting / Effects (Manga effects)
    { title: "集中線 / 効果線", prompt: "speed_lines, motion_lines,", category: "lighting_effects" },
    { title: "描き文字 / 効果音", prompt: "sound_effects, text,", category: "lighting_effects" },
    { title: "浮かぶハート", prompt: "floating_hearts,", category: "lighting_effects" },
    { title: "湯気 / スチーム", prompt: "steam,", category: "lighting_effects" },
    { title: "湯気による検閲", prompt: "censor_steam,", category: "lighting_effects" },
    { title: "モザイク / 検閲", prompt: "mosaic_censoring, bar_censor,", category: "lighting_effects" }
];

async function addExtraEnvs() {
    let prompts = await fs.readJson(PROMPTS_FILE);

    newEnvs.forEach((env, index) => {
        prompts.push({
            id: `auto-env-extra-${Date.now()}-${index}`,
            title: env.title,
            category: env.category,
            prompt: env.prompt,
            image: "https://via.placeholder.com/400x300?text=No+Image"
        });
    });

    await fs.writeJson(PROMPTS_FILE, prompts, { spaces: 4 });
    console.log(`Successfully added ${newEnvs.length} extra environment prompts!`);
}

addExtraEnvs();
