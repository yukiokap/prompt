const express = require('express');
const bodyParser = require('body-parser');
const multer = require('multer');
const fs = require('fs-extra');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(express.static('public'));

// Multer Setup for Image Uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dest = path.join(__dirname, 'public/assets');
        fs.ensureDirSync(dest);
        cb(null, dest);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

const DATA_FILE = path.join(__dirname, 'public/data/prompts.json');
const SETTINGS_FILE = path.join(__dirname, 'public/data/settings.json');

// API: Get Settings
app.get('/api/settings', async (req, res) => {
    try {
        const data = await fs.readJson(SETTINGS_FILE);
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: 'Failed to read settings' });
    }
});

// API: Save Settings
app.post('/api/settings', async (req, res) => {
    try {
        await fs.writeJson(SETTINGS_FILE, req.body, { spaces: 4 });
        await exportStatic(); // Auto-export
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save settings' });
    }
});

// API: Get Prompts
app.get('/api/prompts', async (req, res) => {
    try {
        const data = await fs.readJson(DATA_FILE);
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: 'Failed to read data' });
    }
});

// API: Save Prompts
app.post('/api/prompts', async (req, res) => {
    try {
        await fs.writeJson(DATA_FILE, req.body, { spaces: 4 });
        await exportStatic(); // Auto-export
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save data' });
    }
});

// API: Upload Image
app.post('/api/upload', upload.single('image'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    await exportStatic(); // Export when image uploaded
    res.json({ filePath: `assets/${req.file.filename}` });
});

// Static Export Function
async function exportStatic() {
    const distPath = path.join(__dirname, 'dist');
    const publicPath = path.join(__dirname, 'public');
    
    try {
        await fs.ensureDir(distPath);
        
        // Copy static files
        await fs.copy(path.join(publicPath, 'style.css'), path.join(distPath, 'style.css'));
        await fs.copy(path.join(publicPath, 'main.js'), path.join(distPath, 'main.js'));
        await fs.copy(path.join(publicPath, 'assets'), path.join(distPath, 'assets'));
        
        // Read data to inline
        const prompts = await fs.readJson(DATA_FILE);
        const settings = await fs.readJson(SETTINGS_FILE);
        
        // Read index.html and inject data
        let html = await fs.readFile(path.join(publicPath, 'index.html'), 'utf8');
        const staticDataScript = `
    <script>
        window.STATIC_DATA = {
            prompts: ${JSON.stringify(prompts)},
            settings: ${JSON.stringify(settings)}
        };
    </script>`;
        
        // Insert before main.js script
        html = html.replace('<script src="main.js"></script>', `${staticDataScript}\n    <script src="main.js"></script>`);
        
        await fs.writeFile(path.join(distPath, 'index.html'), html);
        console.log('Static export updated in /dist');
    } catch (err) {
        console.error('Export failed:', err);
    }
}

// Start Server
app.listen(PORT, async () => {
    await exportStatic(); // Export once on start
    console.log(`Server is running at http://localhost:${PORT}`);
    console.log(`Admin Dashboard: http://localhost:${PORT}/admin.html`);
    console.log(`Static Export generated in: ${path.join(__dirname, 'dist')}`);
});
