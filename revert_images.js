const fs = require('fs-extra');
const path = require('path');

const PROMPTS_FILE = path.join(__dirname, 'data/prompts.json');

async function run() {
    let prompts = await fs.readJson(PROMPTS_FILE);
    let count = 0;

    prompts.forEach(p => {
        if (p.image && p.image.startsWith('assets/') && p.image.endsWith('1.png')) {
            // Remove the '1' before '.png'
            p.image = p.image.slice(0, -5) + '.png';
            count++;
        }
    });

    await fs.writeJson(PROMPTS_FILE, prompts, { spaces: 4 });
    console.log(`Reverted ${count} image URLs in prompts.json.`);
}

run();
