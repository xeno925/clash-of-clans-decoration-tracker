document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    const searchInput = document.getElementById('search-input');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const tabs = document.querySelectorAll('.glow-btn');
    const categories = document.querySelectorAll('.category');
    const totalProgress = document.getElementById('total-progress');
    const progressPercentText = document.getElementById('progress-percent');
    const tierListContainer = document.getElementById('tier-list-container');
    const toggleTierMaker = document.getElementById('toggle-tier-maker');
    const missingFilterAll = document.getElementById('filter-missing-all');
    const mainContent = document.querySelector('main');

    let currentFilter = 'all';
    let currentSort = 'default';
    let lastActiveTabId = 'standard'; 

    console.log("Model 4.1.1 Debug: DOM Loaded");
    console.log("std data:", typeof std !== 'undefined' ? std.length : "UNDEFINED");

    // Theme Persistence
    if (localStorage.getItem('clash_theme') === 'light') {
        body.classList.add('light-theme');
    }

    themeToggle.addEventListener('click', () => {
        body.classList.toggle('light-theme');
        const isLight = body.classList.contains('light-theme');
        localStorage.setItem('clash_theme', isLight ? 'light' : 'dark');
    });

    // Unified Tab Switching Logic (Model 3.1)
    const switchTab = (id) => {
        tabs.forEach(t => {
            t.classList.toggle('active', t.dataset.target === id);
        });
        categories.forEach(c => {
            const isActive = c.id === id;
            c.classList.toggle('active', isActive);
            c.style.display = isActive ? 'block' : 'none';
            // Special init for Rank Maker
            if (isActive && id === 'tier-list-container') {
                // Removed initTierList() here to prevent wiping progress when switching tabs
            }
        });
        
        // Update state
        const query = searchInput.value.trim();
        if(!query) {
            lastActiveTabId = id;
        }

        // Model 3.5: Smart Auto-Scroll
        const headerOffset = 80;
        if (id === 'tier-list-container') {
            const el = document.getElementById('tier-list-container');
            if (el) {
                const top = el.getBoundingClientRect().top + window.pageYOffset - headerOffset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        } else {
            const dashboard = document.querySelector('.dashboard');
            if (dashboard) {
                const top = dashboard.getBoundingClientRect().top + window.pageYOffset - headerOffset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        }
    };

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            switchTab(tab.dataset.target);
        });
    });

    const formatCost = (c) => {
        if(c === "FREE") return c;
        let final = c;
        if(final.includes("Elixir")) final = final.replace("Elixir", `<img class="icon" src="${icons.elixir}" alt="Elixir">`);
        if(final.includes("Gold")) final = final.replace("Gold", `<img class="icon" src="${icons.gold}" alt="Gold">`);
        if(final.includes("Gems")) final = final.replace("Gems", `<img class="icon" src="${icons.gems}" alt="Gems">`);
        if(final.includes("League Medals")) final = final.replace("League Medals", `<img class="icon" src="${icons.league}" alt="League">`);
        if(final.includes("Sparky Stones")) final = final.replace("Sparky Stones", `<img class="icon" src="${icons.sparky}" alt="Stones">`);
        return final;
    };

    const formatXp = (xp) => {
        if(xp==="N/A" || !xp) return xp;
        return xp.replace("Experience", `<img class="icon" src="${icons.xp}" alt="XP">`);
    };

    const getEpicHtml = (name) => {
        if(epicChestItems.includes(name)) {
            return ` / <img class="epic-chest-icon" src="${icons.epicChest}" alt="Epic Chest" title="Available in Epic Chest">`;
        }
        return '';
    };

    // Tracker helpers
    const loadTracker = (id) => localStorage.getItem("clash_deco_" + id) === "true";
    const saveTracker = (id, val) => localStorage.setItem("clash_deco_" + id, val);
    const loadCount = (id) => parseInt(localStorage.getItem("clash_count_" + id)) || 1;
    const saveCount = (id, val) => localStorage.setItem("clash_count_" + id, val);

    function updateStats() {
        let totalNeeded = 0;
        let acquiredCount = 0;

        const excludeDuplicates = document.getElementById('exclude-duplicates-toggle') && document.getElementById('exclude-duplicates-toggle').checked;

        // Standard
        std.forEach((item, i) => {
            const id = 'std_' + i;
            const acquired = loadTracker(id);
            const count = loadCount(id);
            const max = excludeDuplicates ? 1 : item.max;
            
            totalNeeded += max;
            if(acquired) acquiredCount += excludeDuplicates ? 1 : count;
        });

        // CWL
        cwl.forEach((item, i) => {
            const id = 'cwl_' + i;
            const acquired = loadTracker(id);
            const count = loadCount(id);
            const max = excludeDuplicates ? 1 : item.max;
            
            totalNeeded += max;
            if(acquired) acquiredCount += excludeDuplicates ? 1 : count;
        });

        // Special
        special.forEach((item, i) => {
            const id = 'sp_' + i;
            const acquired = loadTracker(id);
            const count = loadCount(id);
            const max = excludeDuplicates ? 1 : item.max;
            
            totalNeeded += max;
            if(acquired) acquiredCount += excludeDuplicates ? 1 : count;
        });

        const progress = Math.round((acquiredCount / totalNeeded) * 100) || 0;
        totalProgress.style.width = progress + '%';
        progressPercentText.textContent = progress + '%';

        // Update detailed stats
        const statTotal = document.getElementById('stat-total');
        const statOwned = document.getElementById('stat-owned');
        const statMissing = document.getElementById('stat-missing');

        if(statTotal) statTotal.textContent = totalNeeded;
        if(statOwned) statOwned.textContent = acquiredCount;
        if(statMissing) statMissing.textContent = totalNeeded - acquiredCount;
    }

    function filterTable() {
        const query = searchInput.value.toLowerCase().trim();
        const rows = document.querySelectorAll('tbody tr');
        let firstMatchTab = null;
        let anyMatchFound = false;

        // Reset visibility for all rows and identify match tabs
        rows.forEach(row => {
            const rowText = row.textContent.toLowerCase();
            const checked = row.querySelector('.status-checkbox').checked;
            
            const matchesSearch = rowText.includes(query);
            let matchesFilter = true;
            if(currentFilter === 'missing') matchesFilter = !checked;
            else if(currentFilter === 'acquired') matchesFilter = checked;

            const isVisible = matchesSearch && matchesFilter;
            row.style.display = isVisible ? '' : 'none';
            
            if(isVisible && !anyMatchFound) {
                anyMatchFound = true;
                const categorySection = row.closest('.category');
                firstMatchTab = categorySection.id;
            }
        });

        if (query) {
            // Auto-switch to the first category that has matches
            if (firstMatchTab) {
                switchTab(firstMatchTab);
            }
        } else {
            // Revert to the last manually selected tab when search is empty
            switchTab(lastActiveTabId);
        }
    }

    // This renderTable function is likely intended to replace or augment the existing filterTable logic.
    // Given the provided diff, it seems to be a new function that will be called by renderAll.
    const renderTable = (data, containerId, type) => {
        console.log(`Rendering ${type} to ${containerId}...`);
        const container = document.getElementById(containerId);
        if (!container) {
            console.error(`ERROR: Container ${containerId} not found!`);
            return;
        }
        const query = searchInput.value.toLowerCase();
        const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;

        let filtered = data.filter(item => {
            const itemName = item.n.toLowerCase();
            const itemCost = item.c ? item.c.toLowerCase() : '';
            const itemTh = item.th ? item.th.toLowerCase() : '';
            const itemAvail = item.avail ? item.avail.toLowerCase() : '';

            const matchesSearch = itemName.includes(query) ||
                                  itemCost.includes(query) ||
                                  itemTh.includes(query) ||
                                  itemAvail.includes(query);

            const id = `${type}_${data.indexOf(item)}`; // Reconstruct ID for status check
            const acquired = loadTracker(id);
            let matchesFilter = true;
            if(activeFilter === 'missing') matchesFilter = !acquired;
            else if(activeFilter === 'acquired') matchesFilter = acquired;
            
            return matchesSearch && matchesFilter;
        });

        // Model 4.1: Apply Sorting
        if (currentSort === 'name') {
            filtered.sort((a, b) => a.n.localeCompare(b.n));
        } else if (currentSort === 'reverse') {
            filtered.reverse(); // Reverse original chronological order
        }
        // Default sorting is implicit (original order)

        container.innerHTML = filtered.map(item => {
            const i = data.indexOf(item); // Get original index to form ID
            if (type === 'std') {
                return `
                    <tr>
                        <td class="decoration-cell"><img src="${item.img}" class="decoration-img" alt="${item.n}">${item.n}</td>
                        <td>${formatCost(item.c)}</td>
                        <td>${item.max}</td>
                        <td>${formatXp(item.xp)}</td>
                        <td>${item.th}</td>
                        <td>In the decorations shop${getEpicHtml(item.n)}</td>
                        <td>${buildAcquiredCell('std_'+i, item.max)}</td>
                    </tr>
                `;
            } else if (type === 'cwl') {
                return `
                    <tr>
                        <td class="decoration-cell"><img src="${item.img}" class="decoration-img" alt="${item.n}">${item.n}</td>
                        <td>${formatCost(item.c)}</td>
                        <td>${item.max}</td>
                        <td>${item.wl}</td>
                        <td>${item.d}</td>
                        <td>${buildAcquiredCell('cwl_'+i, item.max)}</td>
                    </tr>
                `;
            } else if (type === 'sp') {
                return `
                    <tr>
                        <td class="decoration-cell"><img src="${item.img}" class="decoration-img" alt="${item.n}">${item.n}</td>
                        <td>${item.avail}${getEpicHtml(item.n)}</td>
                        <td>${item.max}</td>
                        <td>${buildAcquiredCell('sp_'+i, item.max)}</td>
                    </tr>
                `;
            }
            return '';
        }).join('');

        updateSelectAllStates(); // Sync headers after every render
    };

    const updateSelectAllStates = () => {
        document.querySelectorAll('.select-all-checkbox').forEach(headerCb => {
            const category = headerCb.dataset.category;
            let tbodyId = '';
            if (category === 'std') tbodyId = 'standard-body';
            else if (category === 'cwl') tbodyId = 'cwl-body';
            else if (category === 'sp') tbodyId = 'special-body';

            const tbody = document.getElementById(tbodyId);
            if (tbody) {
                const checkboxes = Array.from(tbody.querySelectorAll('.status-checkbox'));
                const allChecked = checkboxes.length > 0 && checkboxes.every(cb => cb.checked);
                headerCb.checked = allChecked;
            }
        });
    };


    const buildAcquiredCell = (id, max) => {
        const checked = loadTracker(id) ? "checked" : "";
        const count = loadCount(id);
        const inputHtml = max > 1 ? `<div class="amount-input-wrapper ${checked ? 'visible' : ''}" id="wrap_${id}">
            <input type="number" class="amount-input" id="count_${id}" min="1" max="${max}" value="${count}">
            <span class="amount-max">/ ${max}</span>
        </div>` : '';
        
        return `<div class="acquired-container">
            <input type="checkbox" class="status-checkbox" id="check_${id}" ${checked}>
            ${inputHtml}
        </div>`;
    };

    const attachListeners = () => {
        // Individual Checkboxes
        document.querySelectorAll('.status-checkbox').forEach(cb => {
            cb.addEventListener('change', (e) => {
                const id = e.target.id.replace('check_', '');
                saveTracker(id, e.target.checked);
                const wrapper = document.getElementById('wrap_' + id);
                if(wrapper) {
                    if(e.target.checked) wrapper.classList.add('visible');
                    else wrapper.classList.remove('visible');
                }
                updateStats();
                updateSelectAllStates(); // Sync header checkboxes
                renderAll(); // Re-render to apply filters/sorts
            });
        });

        document.querySelectorAll('.amount-input').forEach(input => {
            input.addEventListener('input', (e) => {
                const id = e.target.id.replace('count_', '');
                let val = parseInt(e.target.value) || 1;
                const max = parseInt(e.target.getAttribute('max'));
                if(val > max) val = max;
                if(val < 1) val = 1;
                e.target.value = val;
                saveCount(id, val);
                updateStats();
            });
        });
    };

    // Render Logic
    const renderAll = () => {
        const query = searchInput.value.toLowerCase().trim();
        
        // Model 5.2: Auto-Switch Tab based on Search Matches
        if (query) {
            const hasMatch = (data) => data.some(item => 
                item.n.toLowerCase().includes(query) || 
                (item.c && item.c.toLowerCase().includes(query)) ||
                (item.th && item.th.toLowerCase().includes(query)) ||
                (item.avail && item.avail.toLowerCase().includes(query))
            );

            // Get active tab ID safely
            const activeTabBtn = document.querySelector('.glow-btn.active');
            const activeTab = activeTabBtn ? activeTabBtn.dataset.target : 'standard';
            
            // Priority: Check active tab first. If no matches, search others.
            const currentDataMap = { 'standard': std, 'cwl': cwl, 'special': special };
            const currentData = currentDataMap[activeTab] || std;
            
            if (!hasMatch(currentData)) {
                if (hasMatch(std)) switchTab('standard');
                else if (hasMatch(cwl)) switchTab('cwl');
                else if (hasMatch(special)) switchTab('special');
            }
        } else {
            // Model 5.3: Revert to last manually selected tab when search is cleared
            switchTab(lastActiveTabId);
        }

        // Standard
        renderTable(std, 'standard-body', 'std');

        // CWL
        renderTable(cwl, 'cwl-body', 'cwl');

        // Special
        renderTable(special, 'special-body', 'sp');

        attachListeners();
        updateStats();
    };

    // Search and Filter Events
    searchInput.addEventListener('input', renderAll); // Changed to renderAll

    // Sorting Event
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            currentSort = e.target.value;
            renderAll();
        });
    }

    // Exclude Duplicates Toggle
    const excludeDuplicatesToggle = document.getElementById('exclude-duplicates-toggle');
    if (excludeDuplicatesToggle) {
        const savedExclude = localStorage.getItem('clash_exclude_duplicates') === 'true';
        if (savedExclude) {
            excludeDuplicatesToggle.checked = true;
        }
        
        excludeDuplicatesToggle.addEventListener('change', (e) => {
            localStorage.setItem('clash_exclude_duplicates', e.target.checked);
            updateStats();
        });
    }

    // Filter Buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderAll(); // Changed to renderAll
        });
    });

    // Select All Checkboxes - Attach exactly ONCE on page load
    document.querySelectorAll('.select-all-checkbox').forEach(headerCb => {
        headerCb.addEventListener('change', (e) => {
            const category = e.target.dataset.category;
            const isChecked = e.target.checked;
            
            let tbodyId = '';
            if (category === 'std') tbodyId = 'standard-body';
            else if (category === 'cwl') tbodyId = 'cwl-body';
            else if (category === 'sp') tbodyId = 'special-body';

            const tbody = document.getElementById(tbodyId);
            if (tbody) {
                tbody.querySelectorAll('.status-checkbox').forEach(cb => {
                    const id = cb.id.replace('check_', '');
                    saveTracker(id, isChecked);
                });
            }

            updateStats();
            renderAll();
        });
    });

    const initTierList = () => {
        const repo = document.getElementById('tier-repo');
        const dropzones = document.querySelectorAll('.tier-dropzone');
        
        // Clear all dropzones (including repo and tiers) to prevent duplicates
        dropzones.forEach(dz => dz.innerHTML = '');

        // Populate Repository with all decorations
        const allDecos = [
            ...std.map((d, i) => ({ ...d, id: 'std_' + i })),
            ...cwl.map((d, i) => ({ ...d, id: 'cwl_' + i })),
            ...special.map((d, i) => ({ ...d, id: 'sp_' + i }))
        ];

        allDecos.forEach((deco, index) => {
            const item = document.createElement('div');
            item.className = 'draggable-item';
            item.draggable = true;
            item.id = `drag-${deco.id}`;
            item.dataset.index = index; // Store original position
            item.title = deco.n;
            item.innerHTML = `<img src="${deco.img}" alt="${deco.n}">`;
            
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', item.id);
                setTimeout(() => item.classList.add('dragging'), 0);
            });

            item.addEventListener('dragend', () => {
                item.classList.remove('dragging');
            });

            repo.appendChild(item);
        });

    };

    // Attach static dropzone listeners exactly once
    const dropzones = document.querySelectorAll('.tier-dropzone');
    dropzones.forEach(zone => {
        zone.addEventListener('dragover', (e) => {
            e.preventDefault();
            zone.classList.add('over');
        });

        zone.addEventListener('dragleave', () => {
            zone.classList.remove('over');
        });

        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('over');
            const id = e.dataTransfer.getData('text/plain');
            const draggable = document.getElementById(id);
            if (!draggable) return;

            // Relative positioning logic
            const targetItem = e.target.closest('.draggable-item');
            if (targetItem && targetItem !== draggable && zone.contains(targetItem)) {
                zone.insertBefore(draggable, targetItem);
            } else {
                zone.appendChild(draggable);
            }
            
            // If dropped back to repo, re-sort it
            if (zone.id === 'tier-repo') {
                const items = Array.from(zone.children);
                items.sort((a, b) => a.dataset.index - b.dataset.index);
                items.forEach(child => zone.appendChild(child));
            }
        });
    });

    // Navigation/Toggle logic
    // Expand/Collapse Repository Logic (Model 2.4)
    const toggleRepoBtn = document.getElementById('toggle-repo-view');
    const repoContainer = document.querySelector('.tier-repository-container');

    if (toggleRepoBtn) {
        toggleRepoBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            repoContainer.classList.toggle('collapsed');
            const isCollapsed = repoContainer.classList.contains('collapsed');
            toggleRepoBtn.textContent = isCollapsed ? 'Expand' : 'Collapse';
        });
    }

    // Reset Tier List Logic
    const resetIcon = document.getElementById('reset-tier-icon');
    const resetModal = document.getElementById('reset-modal');
    const modalConfirm = document.getElementById('modal-confirm');
    const modalCancel = document.getElementById('modal-cancel');
    
    if (resetIcon && resetModal) {
        resetIcon.addEventListener('click', () => {
            resetModal.classList.add('active');
        });

        modalConfirm.addEventListener('click', () => {
            initTierList();
            resetModal.classList.remove('active');
        });

        modalCancel.addEventListener('click', () => {
            resetModal.classList.remove('active');
        });

        // Close modal if clicking overlay
        resetModal.addEventListener('click', (e) => {
            if (e.target === resetModal) {
                resetModal.classList.remove('active');
            }
        });
    }

    // Rank Maker Button Shortcut (Model 3.1 Redirect)
    if (toggleTierMaker) {
        const rankBtn = toggleTierMaker.querySelector('.rank-maker-btn');
        if (rankBtn) {
            rankBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                // Direct call to switchTab instead of simulated click
                switchTab('tier-list-container');
            });
        }
    }

    initTierList(); // Initialize Rank Maker repository exactly once
    renderAll();
});
