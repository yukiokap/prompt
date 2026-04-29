const fs = require('fs-extra');
const path = require('path');

const PROMPTS_FILE = path.join(__dirname, 'data/prompts.json');

async function run() {
    let prompts = await fs.readJson(PROMPTS_FILE);
    let count = 0;

    prompts.forEach(p => {
        if (p.image && p.image.startsWith('assets/') && p.image.endsWith('.png')) {
            // Remove the '.png'
            const base = p.image.slice(0, -4);
            // Append '1' if it doesn't already end with '1' (to prevent double appending if run twice)
            if (!base.endsWith('1')) {
                p.image = base + '1.png';
                count++;
            }
        }
    });

    await fs.writeJson(PROMPTS_FILE, prompts, { spaces: 4 });
    console.log(`Updated ${count} image URLs in prompts.json.`);
}

run();
