// Application State
let state = {
    currentView: 'dashboard',
    selectedFarmId: null,
    farms: [
        { id: 1, name: 'ฟาร์ม A (Batavia)', icon: 'sprout', plants: 20, sensors: { moisture: 85, oxygen: 8.5, ph: 6.2, nutrients: 65, light: 8500 }, controls: { auto: true, water: true, light: true }, logs: [] },
        { id: 2, name: 'ฟาร์ม B (Red Oak)', icon: 'leaf', plants: 20, sensors: { moisture: 82, oxygen: 7.9, ph: 5.8, nutrients: 35, light: 7200 }, controls: { auto: true, water: true, light: true }, logs: [] },
        { id: 3, name: 'ฟาร์ม C (Green Oak)', icon: 'trees', plants: 20, sensors: { moisture: 88, oxygen: 8.2, ph: 6.5, nutrients: 75, light: 9500 }, controls: { auto: false, water: true, light: true }, logs: [] },
        { id: 4, name: 'ฟาร์ม D (Cos)', icon: 'shrub', plants: 20, sensors: { moisture: 80, oxygen: 7.5, ph: 6.1, nutrients: 45, light: 6000 }, controls: { auto: true, water: false, light: true }, logs: [] },
        { id: 5, name: 'ฟาร์ม E (Butterhead)', icon: 'flower-2', plants: 20, sensors: { moisture: 90, oxygen: 8.8, ph: 6.8, nutrients: 90, light: 8800 }, controls: { auto: true, water: true, light: false }, logs: [] }
    ]
};

// DOM Elements
const mainContainer = document.getElementById('main-view-container');
const farmNavList = document.getElementById('farm-nav-list');
const viewTitle = document.getElementById('view-title');
const viewSubtitle = document.getElementById('view-subtitle');
const timeDisplay = document.getElementById('current-time');

// Initialization
function init() {
    renderSidebarFarms();
    setupEventListeners();
    updateTime();
    setInterval(updateTime, 1000);
    setInterval(simulateData, 1000); // Update sensors every 1 second
    
    // Load Dashboard by default
    renderDashboard();
}

// Rendering Logic
function renderSidebarFarms() {
    farmNavList.innerHTML = '';
    state.farms.forEach(farm => {
        const btn = document.createElement('button');
        btn.className = 'nav-item';
        btn.innerHTML = `<i data-lucide="${farm.icon}"></i> ${farm.name}`;
        btn.onclick = () => selectFarm(farm.id);
        farmNavList.appendChild(btn);
    });
    lucide.createIcons();
}

function selectFarm(id) {
    state.currentView = 'detail';
    state.selectedFarmId = id;
    
    // Update Sidebar Active state
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    // Find the button in navbar
    const btns = Array.from(farmNavList.children);
    const target = btns.find(b => b.textContent.includes(state.farms.find(f => f.id === id).name));
    if (target) target.classList.add('active');

    renderFarmDetail(id);
}

function selectDashboard() {
    state.currentView = 'dashboard';
    state.selectedFarmId = null;
    
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    document.querySelector('[data-view="dashboard"]').classList.add('active');
    
    renderDashboard();
}

function renderDashboard() {
    viewTitle.textContent = 'ภาพรวมฟาร์ม';
    viewSubtitle.textContent = 'ติดตามและควบคุมระบบปลูกผักไฮโดรโปนิกส์ของคุณ';
    
    const template = document.getElementById('dashboard-template');
    mainContainer.innerHTML = '';
    mainContainer.appendChild(template.content.cloneNode(true));
    
    const grid = document.getElementById('dashboard-grid');
    state.farms.forEach(farm => {
        const card = document.createElement('div');
        card.className = 'farm-card';
        card.onclick = () => selectFarm(farm.id);
        card.innerHTML = `
            <h2><i data-lucide="${farm.icon}"></i> ${farm.name}</h2>
            <div class="card-stats">
                <div class="c-stat">
                    <label>สารอาหาร</label>
                    <span style="color: #8b4513">${farm.sensors.nutrients.toFixed(3)}%</span>
                </div>
                <div class="c-stat">
                    <label>ค่า pH</label>
                    <span style="color: #2ecc71">${farm.sensors.ph.toFixed(3)}</span>
                </div>
                <div class="c-stat">
                    <label>แสง</label>
                    <span style="color: #f39c12">${farm.sensors.light.toFixed(3)} lm</span>
                </div>
                <div class="c-stat">
                    <label>ออกซิเจน</label>
                    <span style="color: #e74c3c">${farm.sensors.oxygen.toFixed(3)} mg/L</span>
                </div>
                <div class="c-stat">
                    <label>ความชื้น</label>
                    <span style="color: #00d2ff">${farm.sensors.moisture.toFixed(3)}%</span>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
    lucide.createIcons();
}

function renderFarmDetail(id) {
    const farm = state.farms.find(f => f.id === id);
    viewTitle.textContent = farm.name;
    viewSubtitle.textContent = `ระบบน้ำวน (Hydroponics) - สถานะเรียลไทม์`;
    
    const template = document.getElementById('farm-detail-template');
    mainContainer.innerHTML = '';
    mainContainer.appendChild(template.content.cloneNode(true));
    
    updateDetailView(farm);
    
    // Setup Controls
    const autoToggle = document.getElementById('auto-nutrients-toggle');
    const waterToggle = document.getElementById('water-valve-toggle');
    
    const sliders = {
        moisture: document.getElementById('moisture-slider'),
        oxygen: document.getElementById('oxygen-slider'),
        ph: document.getElementById('ph-slider'),
        nutrients: document.getElementById('nutrient-slider'),
        light: document.getElementById('light-slider')
    };

    autoToggle.checked = farm.controls.auto;
    waterToggle.checked = farm.controls.water;

    // Set initial slider values
    for (const [key, el] of Object.entries(sliders)) {
        el.value = farm.sensors[key];
        el.oninput = (e) => {
            const val = parseFloat(e.target.value);
            farm.sensors[key] = val;
            updateSensorUI(farm);
        };
    }

    autoToggle.onchange = (e) => { 
        farm.controls.auto = e.target.checked; 
        addLog(farm, e.target.checked ? 'เปิดระบบอัตโนมัติ' : 'ปิดระบบอัตโนมัติ'); 
    };
    waterToggle.onchange = (e) => { 
        farm.controls.water = e.target.checked; 
        addLog(farm, e.target.checked ? 'เปิดวาล์วน้ำ' : 'ปิดวาล์วน้ำ'); 
    };

    // Render Plants
    const plantsGrid = document.getElementById('plants-grid');
    plantsGrid.innerHTML = '';
    const plantIcons = ['sprout', 'leaf', 'trees', 'shrub', 'flower-2'];
    const plantColors = ['#2ecc71', '#27ae60', '#3498db', '#9b59b6', '#f1c40f'];

    for(let i=1; i<=20; i++) {
        const plant = document.createElement('div');
        plant.className = 'plant-item';
        const health = 85 + Math.random() * 15;
        const iconIndex = Math.floor(Math.random() * plantIcons.length);
        const colorIndex = Math.floor(Math.random() * plantColors.length);
        
        plant.innerHTML = `
            <div class="plant-icon-wrapper" style="color: ${plantColors[colorIndex]}">
                <i data-lucide="${plantIcons[iconIndex]}"></i>
            </div>
            <span class="plant-health">ต้นที่ ${i}</span>
            <div class="plant-hp-bar">
                <div class="plant-hp-fill" style="width: ${health}%"></div>
            </div>
        `;
        plantsGrid.appendChild(plant);
    }
    
    renderLogs(farm);
    lucide.createIcons();
}

function updateDetailView(farm) {
    updateSensorUI(farm);
}

function updateSensorUI(farm) {
    if (state.currentView !== 'detail' || state.selectedFarmId !== farm.id) return;
    
    const sensors = {
        moisture: farm.sensors.moisture.toFixed(3) + ' %',
        oxygen: farm.sensors.oxygen.toFixed(3) + ' mg/L',
        ph: farm.sensors.ph.toFixed(3),
        nutrients: farm.sensors.nutrients.toFixed(3) + ' %',
        light: farm.sensors.light.toFixed(3) + ' lm'
    };
    
    for (const [key, val] of Object.entries(sensors)) {
        const el = document.querySelector(`[data-sensor="${key}"] .value`);
        if (el) el.textContent = val;
    }
}

// Simulation Logic
let lastLogTime = Date.now();

function simulateData() {
    const now = Date.now();
    const shouldLog = (now - lastLogTime) >= 60000; // Log every 60 seconds

    state.farms.forEach(farm => {
        // Ideal Targets for "Balancing"
        const targets = {
            moisture: 80,
            oxygen: 8.0,
            ph: 6.0,
            nutrients: 70,
            light: 7500
        };

        // Natural fluctuations + Balancing drift
        for (const [key, target] of Object.entries(targets)) {
            // Random jitter
            let jitter = (Math.random() - 0.5) * (key === 'light' ? 200 : 0.05);
            
            // Balancing force (move towards target)
            let drift = (target - farm.sensors[key]) * 0.01;
            
            if (key !== 'light' || farm.controls.light) {
                farm.sensors[key] += jitter + drift;
            }
        }

        // Specific automation for nutrients
        if (farm.controls.auto && farm.sensors.nutrients < 40) {
            farm.sensors.nutrients += 10;
            addLog(farm, 'เติมสารอาหารอัตโนมัติ (ระดับต่ำกว่า 40.000%)');
        }
        
        // Boundaries
        farm.sensors.moisture = Math.max(0, Math.min(100, farm.sensors.moisture));
        farm.sensors.ph = Math.max(0, Math.min(14, farm.sensors.ph));
        farm.sensors.nutrients = Math.max(0, Math.min(100, farm.sensors.nutrients));
        farm.sensors.light = Math.max(0, Math.min(10000, farm.sensors.light));

        // History Logging
        if (shouldLog) {
            const historyEntry = {
                time: new Date().toLocaleTimeString('th-TH', { timeZone: 'Asia/Bangkok' }),
                data: { ...farm.sensors }
            };
            if (!farm.history) farm.history = [];
            farm.history.unshift(historyEntry);
            if (farm.history.length > 60) farm.history.pop();
        }

        // Update UI if viewing
        if (state.currentView === 'dashboard') {
            updateDashboardValues(); 
        } else if (state.currentView === 'detail' && state.selectedFarmId === farm.id) {
            updateSensorUI(farm);
        }
    });

    if (shouldLog) lastLogTime = now;
}

function updateDashboardValues() {
    if (state.currentView !== 'dashboard') return;
    const cards = document.querySelectorAll('.farm-card');
    state.farms.forEach((farm, index) => {
        const card = cards[index];
        if (!card) return;
        
        const stats = card.querySelectorAll('.c-stat span');
        stats[0].textContent = farm.sensors.nutrients.toFixed(3) + '%';
        stats[1].textContent = farm.sensors.ph.toFixed(3);
        stats[2].textContent = farm.sensors.light.toFixed(3) + ' lm';
        stats[3].textContent = farm.sensors.oxygen.toFixed(3) + ' mg/L';
        stats[4].textContent = farm.sensors.moisture.toFixed(3) + '%';
    });
}

function addLog(farm, message) {
    const time = new Date().toLocaleTimeString('th-TH', { timeZone: 'Asia/Bangkok' });
    farm.logs.unshift({ time, message });
    if (farm.logs.length > 20) farm.logs.pop();
    
    if (state.currentView === 'detail' && state.selectedFarmId === farm.id) {
        renderLogs(farm);
    }
}

function renderLogs(farm) {
    const list = document.getElementById('automation-log-list');
    if (!list) return;
    list.innerHTML = farm.logs.map(log => `<li><span>${log.time}</span> ${log.message}</li>`).join('') || '<li>ไม่มีประวัติการทำงาน</li>';
}

function updateTime() {
    // Show Thai Date and Time
    const options = { 
        timeZone: 'Asia/Bangkok', 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit', 
        hour12: false 
    };
    timeDisplay.textContent = new Date().toLocaleTimeString('th-TH', options);
}

function setupEventListeners() {
    document.querySelector('[data-view="dashboard"]').onclick = selectDashboard;
    document.querySelector('.logo').onclick = selectDashboard;
}

// Start the app
init();
