// Global State
let allPrompts = [];
let siteSettings = {};
let cropper = null;
let currentCroppedBlob = null;
let uploadedImagePath = '';
let editingId = null;

const AVAILABLE_ICONS = [
    'package', 'heart', 'flame', 'sparkles', 'zap', 'star', 'user', 'camera', 'ghost', 'activity', 'award', 'box', 'layout', 'image'
];

// Selectors
const promptForm = document.getElementById('promptForm');
const settingsForm = document.getElementById('settingsForm');
const previewCard = document.getElementById('previewCard');
const promptList = document.getElementById('promptList');
const categorySelect = document.getElementById('categorySelect');
const filterCategory = document.getElementById('filterCategory');
const toast = document.getElementById('toast');
const cropperModal = document.getElementById('cropperModal');
const cropImageTarget = document.getElementById('cropImageTarget');
const imageInput = document.getElementById('imageInput');
const submitBtn = promptForm.querySelector('button[type="submit"]');

// --- Initialization ---
async function init() {
    try {
        const [settingsRes, promptsRes] = await Promise.all([
            fetch('/data/settings.json'),
            fetch('/data/prompts.json')
        ]);
        
        siteSettings = await settingsRes.json();
        allPrompts = await promptsRes.json();
        
        refreshUI();
    } catch (err) {
        console.error('Initialization failed:', err);
    }
}

function refreshUI() {
    updateAdminSettings();
    updateCategorySelects();
    renderPromptList();
    updatePreview();
}

// --- Tabs ---
window.showTab = (tabName) => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    document.querySelector(`.tab-btn[onclick="showTab('${tabName}')"]`).classList.add('active');
    document.getElementById(`${tabName}Tab`).classList.add('active');
};

// --- Settings Management ---
function updateAdminSettings() {
    if (document.getElementById('adminSiteTitle')) {
        document.getElementById('adminSiteTitle').textContent = siteSettings.siteTitle;
    }
    document.getElementById('siteTitleInput').value = siteSettings.siteTitle;
    renderCategoryManager();
}

function renderCategoryManager() {
    const manager = document.getElementById('categoryManager');
    manager.innerHTML = '';
    
    (siteSettings.categories || []).forEach((cat, index) => {
        const catDiv = document.createElement('div');
        catDiv.className = 'editor-section';
        catDiv.style.marginBottom = '1rem';
        catDiv.style.borderStyle = 'dashed';
        
        catDiv.innerHTML = `
            <div class="cat-manager-item" style="display: flex; gap: 0.5rem; margin-bottom: 0.5rem; align-items: center;">
                <div class="reorder-btns">
                    <button type="button" class="reorder-btn" onclick="moveCategory(${index}, -1)">▲</button>
                    <button type="button" class="reorder-btn" onclick="moveCategory(${index}, 1)">▼</button>
                </div>
                <input type="text" value="${cat.name}" onchange="updateCatName(${index}, this.value)" placeholder="大カテゴリ名" style="flex: 1;">
                
                <select class="icon-select" onchange="updateCatIcon(${index}, this.value)">
                    ${AVAILABLE_ICONS.map(icon => `<option value="${icon}" ${cat.icon === icon ? 'selected' : ''}>${icon}</option>`).join('')}
                </select>
                <div style="width: 24px; display: flex; justify-content: center;">
                    <i data-lucide="${cat.icon || 'package'}" style="width: 1.2rem; height: 1.2rem;"></i>
                </div>

                <button type="button" class="delete-btn" onclick="removeParentCat(${index})"><i data-lucide="trash-2"></i></button>
            </div>
            <div id="subCats-${index}" style="margin-top: 1rem; border-left: 2px solid var(--border); padding-left: 1rem;">
                ${(cat.subCategories || []).map((sub, sIdx) => `
                    <div class="cat-manager-item" style="display: flex; gap: 0.5rem; margin-bottom: 0.5rem; align-items: center;">
                        <div class="reorder-btns">
                            <button type="button" class="reorder-btn" onclick="moveSubCategory(${index}, ${sIdx}, -1)">▲</button>
                            <button type="button" class="reorder-btn" onclick="moveSubCategory(${index}, ${sIdx}, 1)">▼</button>
                        </div>
                        <input type="text" value="${sub.name}" onchange="updateSubCatName(${index}, ${sIdx}, this.value)" style="font-size: 0.8rem; flex: 1;">
                        <button type="button" class="delete-btn" onclick="removeSubCat(${index}, ${sIdx})" style="padding: 0.3rem;"><i data-lucide="x"></i></button>
                    </div>
                `).join('')}
                <button type="button" class="btn-primary" onclick="addSubCat(${index})" style="padding: 0.4rem 1rem; font-size: 0.7rem; width: auto; background: none; border: 1px solid var(--border);">
                    + 小項目を追加
                </button>
            </div>
        `;
        manager.appendChild(catDiv);
    });
    lucide.createIcons();
}

window.moveCategory = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= siteSettings.categories.length) return;
    
    const temp = siteSettings.categories[index];
    siteSettings.categories[index] = siteSettings.categories[newIndex];
    siteSettings.categories[newIndex] = temp;
    
    renderCategoryManager();
};

window.moveSubCategory = (pIdx, sIdx, direction) => {
    const subCats = siteSettings.categories[pIdx].subCategories;
    const newIndex = sIdx + direction;
    if (newIndex < 0 || newIndex >= subCats.length) return;
    
    const temp = subCats[sIdx];
    subCats[sIdx] = subCats[newIndex];
    subCats[newIndex] = temp;
    
    renderCategoryManager();
};

window.updateCatName = (idx, val) => { siteSettings.categories[idx].name = val; };
window.updateCatIcon = (idx, val) => { 
    siteSettings.categories[idx].icon = val; 
    renderCategoryManager(); 
};
window.updateSubCatName = (pIdx, sIdx, val) => { siteSettings.categories[pIdx].subCategories[sIdx].name = val; };
window.removeParentCat = (idx) => { siteSettings.categories.splice(idx, 1); renderCategoryManager(); };
window.removeSubCat = (pIdx, sIdx) => { siteSettings.categories[pIdx].subCategories.splice(sIdx, 1); renderCategoryManager(); };
window.addSubCat = (idx) => {
    const id = 'sub-' + Date.now();
    siteSettings.categories[idx].subCategories.push({ id, name: '新しい小項目' });
    renderCategoryManager();
};
window.addNewParentCategory = () => {
    const id = 'cat-' + Date.now();
    siteSettings.categories.push({ id, name: '新しい大カテゴリ', icon: 'package', subCategories: [] });
    renderCategoryManager();
};

settingsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    siteSettings.siteTitle = document.getElementById('siteTitleInput').value;
    
    const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteSettings)
    });
    if (res.ok) {
        showToast('設定を保存しました');
        updateAdminSettings();
        updateCategorySelects();
    }
});

// --- Category Logic for Form ---
function updateCategorySelects() {
    let options = '<option value="all">共通・指定なし</option>';
    (siteSettings.categories || []).forEach(cat => {
        options += `<optgroup label="${cat.name}">`;
        options += `<option value="${cat.id}">${cat.name} (全体)</option>`;
        (cat.subCategories || []).forEach(sub => {
            options += `<option value="${sub.id}">${sub.name}</option>`;
        });
        options += `</optgroup>`;
    });
    categorySelect.innerHTML = options;
    filterCategory.innerHTML = `<option value="all">すべてのカテゴリ</option>` + options;
}

// --- Image Cropping Logic ---
imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        cropImageTarget.src = event.target.result;
        cropperModal.style.display = 'block';
        if (cropper) cropper.destroy();
        cropper = new Cropper(cropImageTarget, {
            aspectRatio: 1 / 1,
            viewMode: 1
        });
    };
    reader.readAsDataURL(file);
});

window.closeCropper = () => {
    cropperModal.style.display = 'none';
    imageInput.value = '';
};

window.confirmCrop = () => {
    const canvas = cropper.getCroppedCanvas({ width: 800, height: 800 });
    canvas.toBlob(async (blob) => {
        currentCroppedBlob = blob;
        const formData = new FormData();
        formData.append('image', blob, 'cropped.png');
        
        const res = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });
        const result = await res.json();
        uploadedImagePath = result.filePath;
        
        cropperModal.style.display = 'none';
        showToast('画像を処理しました');
        updatePreview();
    }, 'image/png');
};

// --- Prompt Management ---
filterCategory.addEventListener('change', renderPromptList);
const adminSearchInput = document.getElementById('adminSearchInput');
if (adminSearchInput) {
    adminSearchInput.addEventListener('input', renderPromptList);
}
categorySelect.addEventListener('change', () => {
    filterCategory.value = categorySelect.value;
    renderPromptList();
    updatePreview();
});

function getCategoryName(id) {
    for (const cat of (siteSettings.categories || [])) {
        if (cat.id === id) return cat.name;
        const sub = (cat.subCategories || []).find(s => s.id === id);
        if (sub) return `${cat.name} > ${sub.name}`;
    }
    return '未分類';
}

function renderPromptList() {
    const filter = filterCategory.value;
    const search = adminSearchInput ? adminSearchInput.value.toLowerCase() : '';
    
    const filtered = allPrompts.filter(p => {
        const matchCat = filter === 'all' || p.category === filter;
        const matchSearch = p.title.toLowerCase().includes(search) || p.prompt.toLowerCase().includes(search);
        return matchCat && matchSearch;
    });
    
    promptList.innerHTML = filtered.map((p, idx) => `
        <div class="prompt-list-item">
            <div class="list-info">
                <div class="reorder-btns">
                    <button type="button" class="reorder-btn" onclick="movePrompt('${p.id}', -1)">▲</button>
                    <button type="button" class="reorder-btn" onclick="movePrompt('${p.id}', 1)">▼</button>
                </div>
                <img src="${p.image}" class="list-thumb">
                <div>
                    <div style="font-weight: 600; font-size: 0.9rem;">${p.title}</div>
                    <div style="font-size: 0.75rem; color: var(--text-secondary);">${getCategoryName(p.category)}</div>
                </div>
            </div>
            <div style="display: flex; gap: 0.5rem;">
                <button class="edit-btn" onclick="editPrompt('${p.id}')">
                    <i data-lucide="edit-3" style="width: 1rem;"></i>
                </button>
                <button class="delete-btn" onclick="deletePrompt('${p.id}')">
                    <i data-lucide="trash-2" style="width: 1rem;"></i>
                </button>
            </div>
        </div>
    `).join('');
    lucide.createIcons();
}

window.movePrompt = async (id, direction) => {
    const filter = filterCategory.value;
    const filtered = allPrompts.filter(p => filter === 'all' || p.category === filter);
    
    const filteredIndex = filtered.findIndex(p => String(p.id) === String(id));
    if (filteredIndex === -1) return;
    
    const targetFilteredIndex = filteredIndex + direction;
    if (targetFilteredIndex < 0 || targetFilteredIndex >= filtered.length) return;
    
    const item1 = filtered[filteredIndex];
    const item2 = filtered[targetFilteredIndex];
    
    const masterIndex1 = allPrompts.findIndex(p => String(p.id) === String(item1.id));
    const masterIndex2 = allPrompts.findIndex(p => String(p.id) === String(item2.id));
    
    if (masterIndex1 !== -1 && masterIndex2 !== -1) {
        const temp = allPrompts[masterIndex1];
        allPrompts[masterIndex1] = allPrompts[masterIndex2];
        allPrompts[masterIndex2] = temp;
        
        if (await savePrompts()) {
            renderPromptList();
        }
    }
};

window.editPrompt = (id) => {
    const p = allPrompts.find(item => String(item.id) === String(id));
    if (!p) return;
    
    editingId = id;
    document.getElementById('title').value = p.title;
    categorySelect.value = p.category;
    document.getElementById('promptContent').value = p.prompt;
    uploadedImagePath = p.image;
    
    submitBtn.innerHTML = '<i data-lucide="refresh-cw"></i> 更新する';
    lucide.createIcons();
    updatePreview();
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.deletePrompt = async (id) => {
    if (!confirm('このプロンプトを削除しますか？')) return;
    
    allPrompts = allPrompts.filter(p => String(p.id) !== String(id));
    
    await savePrompts();
    showToast('削除しました');
    renderPromptList();
};

async function savePrompts() {
    const res = await fetch('/api/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(allPrompts)
    });
    return res.ok;
}

promptForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const promptData = {
        title: document.getElementById('title').value,
        category: categorySelect.value,
        prompt: document.getElementById('promptContent').value,
        image: uploadedImagePath || 'assets/cyberpunk.png'
    };
    
    if (editingId) {
        const index = allPrompts.findIndex(p => String(p.id) === String(editingId));
        if (index !== -1) {
            allPrompts[index] = { ...allPrompts[index], ...promptData };
            showToast('更新しました！');
        }
    } else {
        allPrompts.push({
            id: Date.now().toString(),
            ...promptData
        });
        showToast('追加しました！');
    }
    
    if (await savePrompts()) {
        resetForm();
        renderPromptList();
        updatePreview();
    }
});

function resetForm() {
    promptForm.reset();
    editingId = null;
    uploadedImagePath = '';
    submitBtn.innerHTML = '<i data-lucide="save"></i> 保存して追加';
    lucide.createIcons();
}

// --- Preview Logic ---
function updatePreview() {
    const title = document.getElementById('title').value || 'プレビュータイトル';
    const prompt = document.getElementById('promptContent').value || 'プロンプトの内容がここに表示されます...';
    const image = uploadedImagePath || 'https://via.placeholder.com/400x300?text=Preview+Image';

    previewCard.innerHTML = `
        <div class="prompt-card" style="max-width: 400px; margin: 0 auto;">
            <img src="${image}" class="card-image">
            <div class="card-body">
                <h3 class="card-title">${title}</h3>
                <div class="prompt-text">${prompt}</div>
            </div>
        </div>
    `;
    lucide.createIcons();
}

['title', 'promptContent'].forEach(id => {
    document.getElementById(id).addEventListener('input', updatePreview);
});

function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
}

// Start
init();
