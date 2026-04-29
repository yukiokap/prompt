const fs = require('fs-extra');
const path = require('path');

const PROMPTS_FILE = path.join(__dirname, 'data/prompts.json');

const newEnvs = [
    // Poses / Gestures
    { title: "ダイナミックポーズ", prompt: "dynamic_pose, action_pose,", category: "pose_legs" },
    { title: "ストレッチ / 柔軟体操", prompt: "stretching,", category: "pose_legs" },
    { title: "しゃがむ / うずくまる", prompt: "squatting, crouching,", category: "pose_legs" },
    { title: "体育座り", prompt: "sitting_on_floor, hugging_knees,", category: "pose_legs" },
    { title: "振り向く / 見返り", prompt: "looking_back, looking_over_shoulder,", category: "pose_arms" },
    { title: "ジャンプ / 跳躍", prompt: "jumping, midair,", category: "pose_legs" },

    // Camera / Angle
    { title: "ダイナミックアングル", prompt: "dynamic_angle,", category: "camera_angle" },
    { title: "魚眼レンズ / 広角", prompt: "fisheye, wide-angle,", category: "camera_angle" },
    { title: "マクロ撮影 / 接写", prompt: "macro_shot, extreme_close-up,", category: "camera_angle" },

    // Emotions / Status (Trembling etc)
    { title: "震える / ガクガク", prompt: "trembling, shivering,", category: "face_ecstasy" },
    { title: "ビクビク / 痙攣", prompt: "twitching, convulsing,", category: "face_ecstasy" },
    { title: "息切れ / 荒い息遣い", prompt: "panting, heavy_breathing,", category: "face_ecstasy" },
    { title: "よだれ / 涎を垂らす", prompt: "drooling, saliva_trail,", category: "face_ecstasy" },
    { title: "涙目 / 泣き顔", prompt: "tearing_up, crying, tears,", category: "face_emotion" },
    { title: "発汗 / 汗だく", prompt: "heavy_sweat, profusely_sweating,", category: "face_ecstasy" },
    { title: "限界 / 昇天（アヘ顔）", prompt: "ahegao, rolled_back_eyes, tongue_out,", category: "face_ecstasy" },
    { title: "ハート目", prompt: "heart-shaped_pupils,", category: "face_ecstasy" }
];

async function addDynamicEnvs() {
    let prompts = await fs.readJson(PROMPTS_FILE);

    newEnvs.forEach((env, index) => {
        prompts.push({
            id: `auto-env-dynamic-${Date.now()}-${index}`,
            title: env.title,
            category: env.category,
            prompt: env.prompt,
            image: "https://via.placeholder.com/400x300?text=No+Image"
        });
    });

    await fs.writeJson(PROMPTS_FILE, prompts, { spaces: 4 });
    console.log(`Successfully added ${newEnvs.length} dynamic environment prompts!`);
}

addDynamicEnvs();
