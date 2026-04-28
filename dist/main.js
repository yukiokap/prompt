// Selectors
const promptGrid = document.getElementById('promptGrid');
const siteLogo = document.getElementById('siteLogo');
const sidebarNav = document.getElementById('sidebarNav');
const toast = document.getElementById('toast');
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');
const searchInput = document.querySelector('.search-input');

let allPrompts = [];
let siteSettings = {};

// Fetch Data from API
async function init() {
    try {
        if (window.STATIC_DATA) {
            siteSettings = window.STATIC_DATA.settings;
            allPrompts = window.STATIC_DATA.prompts;
        } else {
            const [settingsRes, promptsRes] = await Promise.all([
                fetch('/api/settings'),
                fetch('/api/prompts')
            ]);
            
            siteSettings = await settingsRes.json();
            allPrompts = await promptsRes.json();
        }
        
        renderSettings();
        renderSidebar();
        renderPrompts();
    } catch (err) {
        console.error('Failed to initialize:', err);
    }
}

function renderSettings() {
    siteLogo.textContent = siteSettings.siteTitle || 'PROMPT MARKET';
    document.title = siteSettings.siteTitle || 'Prompt Market';
}

function renderSidebar() {
    sidebarNav.innerHTML = '';
    
    // "Show All" item
    const allItem = document.createElement('a');
    allItem.href = '#';
    allItem.className = 'nav-item active';
    allItem.setAttribute('data-category', 'all');
    allItem.innerHTML = `<i data-lucide="layout-grid"></i><span>すべて表示</span><span class="count-badge">${allPrompts.length}</span>`;
    sidebarNav.appendChild(allItem);

    // Dynamic Categories
    (siteSettings.categories || []).forEach(cat => {
        const group = document.createElement('div');
        group.className = 'nav-group';
        group.innerHTML = `<div class="nav-label">${cat.name}</div>`;
        
        const wrapper = document.createElement('div');
        wrapper.className = 'nav-item-wrapper';
        
        const subCatIds = cat.subCategories ? cat.subCategories.map(s => s.id) : [];
        const parentPromptsCount = allPrompts.filter(p => p.category === cat.id || subCatIds.includes(p.category)).length;

        const mainItem = document.createElement('div');
        mainItem.className = 'nav-item';
        mainItem.setAttribute('data-category', cat.id);
        mainItem.innerHTML = `<i data-lucide="${cat.icon || 'package'}"></i><span>${cat.name}</span><span class="count-badge">${parentPromptsCount}</span>`;
        wrapper.appendChild(mainItem);
        
        if (cat.subCategories && cat.subCategories.length > 0) {
            const subContainer = document.createElement('div');
            subContainer.className = 'nav-sub';
            cat.subCategories.forEach(sub => {
                const subCount = allPrompts.filter(p => p.category === sub.id).length;
                const subItem = document.createElement('div');
                subItem.className = 'nav-sub-item';
                subItem.setAttribute('data-category', sub.id);
                subItem.innerHTML = `<span>${sub.name}</span><span class="count-badge">${subCount}</span>`;
                subContainer.appendChild(subItem);
            });
            wrapper.appendChild(subContainer);
        }
        
        group.appendChild(wrapper);
        sidebarNav.appendChild(group);
    });

    lucide.createIcons();
    attachNavListeners();
}

function attachNavListeners() {
    const navItems = document.querySelectorAll('.nav-item, .nav-sub-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            const category = item.getAttribute('data-category');
            renderPrompts(category, searchInput.value);
            if (window.innerWidth <= 768) sidebar.classList.remove('open');
        });
    });
}

// Render Function
function renderPrompts(filter = 'all', searchQuery = '') {
    promptGrid.innerHTML = '';
    
    // Grouping is used for "Show All" or "Parent Category" filters without search
    const isParentFilter = siteSettings.categories.some(c => c.id === filter);
    const useGrouping = (filter === 'all' || isParentFilter) && searchQuery === '';

    if (useGrouping) {
        promptGrid.classList.remove('prompt-grid');
        
        const categoriesToRender = filter === 'all' 
            ? siteSettings.categories 
            : [siteSettings.categories.find(c => c.id === filter)];

        categoriesToRender.forEach(parentCat => {
            const parentPrompts = allPrompts.filter(p => p.category === parentCat.id);
            const subCategorySections = [];

            (parentCat.subCategories || []).forEach(sub => {
                const subPrompts = allPrompts.filter(p => p.category === sub.id);
                if (subPrompts.length > 0) {
                    subCategorySections.push({ title: sub.name, prompts: subPrompts });
                }
            });

            if (parentPrompts.length > 0 || subCategorySections.length > 0) {
                const section = document.createElement('section');
                section.className = 'category-section';
                section.innerHTML = `<h2 class="category-header">${parentCat.name}</h2>`;
                
                if (parentPrompts.length > 0) {
                    const grid = document.createElement('div');
                    grid.className = 'prompt-grid';
                    parentPrompts.forEach(p => grid.appendChild(createPromptCard(p)));
                    section.appendChild(grid);
                }

                subCategorySections.forEach(subGroup => {
                    const subHeader = document.createElement('h3');
                    subHeader.className = 'sub-category-header';
                    subHeader.style.margin = '2rem 0 1rem';
                    subHeader.style.fontSize = '1.1rem';
                    subHeader.style.color = 'var(--text-secondary)';
                    subHeader.style.borderLeft = '3px solid var(--accent)';
                    subHeader.style.paddingLeft = '0.75rem';
                    subHeader.textContent = subGroup.title;
                    section.appendChild(subHeader);

                    const grid = document.createElement('div');
                    grid.className = 'prompt-grid';
                    subGroup.prompts.forEach(p => grid.appendChild(createPromptCard(p)));
                    section.appendChild(grid);
                });
                
                promptGrid.appendChild(section);
            }
        });
    } else {
        // Flat list (filtered or searching)
        promptGrid.classList.add('prompt-grid');
        
        const targetParent = (siteSettings.categories || []).find(c => c.id === filter);
        const subCatIds = targetParent ? targetParent.subCategories.map(s => s.id) : [];

        const filtered = allPrompts.filter(p => {
            const matchesCategory = filter === 'all' || p.category === filter || subCatIds.includes(p.category);
            const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                 p.prompt.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });

        if (filtered.length === 0) {
            promptGrid.innerHTML = '<p style="color: var(--text-secondary); grid-column: 1/-1; text-align: center; padding: 3rem;">該当するプロンプトが見つかりませんでした。</p>';
            return;
        }

        filtered.forEach(p => {
            promptGrid.appendChild(createPromptCard(p));
        });
    }
    
    lucide.createIcons();
}

function getCategoryName(id) {
    for (const cat of siteSettings.categories || []) {
        if (cat.id === id) return cat.name;
        if (cat.subCategories) {
            const sub = cat.subCategories.find(s => s.id === id);
            if (sub) return sub.name;
        }
    }
    return 'その他';
}

function createPromptCard(p) {
    const card = document.createElement('div');
    card.className = 'prompt-card';
    const catName = getCategoryName(p.category);
    card.innerHTML = `
        <img src="${p.image}" alt="${p.title}" class="card-image" onerror="this.src='https://via.placeholder.com/400x300?text=No+Image'">
        <div class="card-body">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
                <h3 class="card-title" style="margin-bottom: 0;">${p.title}</h3>
                <span class="tag" style="background: rgba(99, 102, 241, 0.2); color: var(--accent); white-space: nowrap;">${catName}</span>
            </div>
            <div class="prompt-text">${p.prompt}</div>
            <div class="card-footer">
                <button class="copy-btn" onclick="copyPrompt('${p.prompt.replace(/'/g, "\\'")}')">
                    <i data-lucide="copy" style="width: 1.1rem; height: 1.1rem;"></i>
                    <span>コピー</span>
                </button>
            </div>
        </div>
    `;
    return card;
}

// Actions
window.copyPrompt = (text) => {
    navigator.clipboard.writeText(text).then(() => {
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2000);
    });
};

if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });
}

if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const activeItem = document.querySelector('.nav-item.active, .nav-sub-item.active');
        const category = activeItem ? activeItem.getAttribute('data-category') : 'all';
        renderPrompts(category, e.target.value);
    });
}

// Initial Load
document.addEventListener('DOMContentLoaded', init);
