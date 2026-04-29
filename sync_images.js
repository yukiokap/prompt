const fs = require('fs-extra');
const path = require('path');

const PROMPTS_FILE = path.join(__dirname, 'data/prompts.json');
const ASSETS_DIR = path.join(__dirname, 'public/assets');

async function run() {
    let prompts = await fs.readJson(PROMPTS_FILE);
    let count = 0;

    prompts.forEach(p => {
        if (p.image && p.image.startsWith('assets/')) {
            const filename = p.image.replace('assets/', '');
            const filePath = path.join(ASSETS_DIR, filename);
            
            // If the exact file doesn't exist, check if adding '1' makes it exist
            if (!fs.existsSync(filePath)) {
                // Remove .png, add 1.png
                if (filename.endsWith('.png')) {
                    const altFilename = filename.slice(0, -4) + '1.png';
                    const altFilePath = path.join(ASSETS_DIR, altFilename);
                    
                    if (fs.existsSync(altFilePath)) {
                        p.image = 'assets/' + altFilename;
                        count++;
                    }
                }
            }
        }
    });

    await fs.writeJson(PROMPTS_FILE, prompts, { spaces: 4 });
    console.log(`Smart synced ${count} image URLs in prompts.json based on actual files.`);
}

run();
