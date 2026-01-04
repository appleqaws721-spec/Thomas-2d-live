// 🔥 KEY အစစ်များ ထည့်ထားပြီးပါပြီ
const firebaseConfig = {
    apiKey: "AIzaSyDmtEVQ3bTb6evyP0tOEH3Zzu9UussJGW4",
    authDomain: "thomas2d-d2aa5.firebaseapp.com",
    databaseURL: "https://thomas2d-d2aa5-default-rtdb.firebaseio.com",
    projectId: "thomas2d-d2aa5",
    storageBucket: "thomas2d-d2aa5.firebasestorage.app",
    messagingSenderId: "341177547068",
    appId: "1:341177547068:web:d74b7d3a728dffadbb8639"
};

// Initialize Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.database();

// Elements
const els = {
    live: document.getElementById('liveNum'),
    set: document.getElementById('setNum'),
    val: document.getElementById('valNum'),
    date: document.getElementById('currentDate'),
    body: document.getElementById('mainBody'),
    toast: document.getElementById('notificationToast'),
    notifMsg: document.getElementById('notifMsg')
};

// Date Setup
const today = new Date();
const dateString = today.toLocaleDateString('en-GB'); 
if(els.date) els.date.innerText = dateString;

// Simulation Variables
let simInterval;
let isLive = false;

// ------------------------------------------
// 1. LIVE STATE LISTENER
// ------------------------------------------
db.ref('liveState').on('value', (snap) => {
    const data = snap.val();
    if (data) {
        if (data.status === 'live') {
            if (!isLive) { 
                isLive = true; 
                startSimulation(); 
            }
        } else {
            // Live Stop
            isLive = false;
            stopSimulation();
            if(els.live) els.live.innerText = data.twod;
            if(els.set) els.set.innerText = data.set;
            if(els.val) els.val.innerText = data.val;
        }
    }
});

// Simulation Logic (1 မိနစ် 7-8 ကြိမ်)
function startSimulation() {
    updateRandom(); 
    if(simInterval) clearInterval(simInterval);
    simInterval = setInterval(updateRandom, 8000); // 8 seconds
}

function stopSimulation() { 
    if(simInterval) clearInterval(simInterval); 
}

function updateRandom() {
    let r2d = Math.floor(Math.random() * 100);
    let r2dStr = r2d < 10 ? '0' + r2d : r2d;
    let rSet = (Math.random() * (9000) + 1000).toFixed(2);
    let rVal = Math.floor(Math.random() * 89999) + 10000;
    
    if(els.live) els.live.innerText = r2dStr;
    if(els.set) els.set.innerText = rSet;
    if(els.val) els.val.innerText = rVal;
}

// ------------------------------------------
// 2. TODAY HISTORY
// ------------------------------------------
db.ref('today_history').on('value', (snap) => {
    const data = snap.val();
    if(data) {
        if(document.getElementById('h_7pm')) document.getElementById('h_7pm').innerText = data['7pm'] || '--';
        if(document.getElementById('h_8pm')) document.getElementById('h_8pm').innerText = data['8pm'] || '--';
        if(document.getElementById('h_9pm')) document.getElementById('h_9pm').innerText = data['9pm'] || '--';
        if(document.getElementById('h_10pm')) document.getElementById('h_10pm').innerText = data['10pm'] || '--';
        if(document.getElementById('h_11pm')) document.getElementById('h_11pm').innerText = data['11pm'] || '--';
    }
});

// ------------------------------------------
// 3. SETTINGS
// ------------------------------------------
db.ref('settings').on('value', (snap) => {
    const data = snap.val();
    if(data) {
        if(data.wallpaper && els.body) {
            els.body.style.backgroundImage = `url('${data.wallpaper}')`;
        }
        if(data.notification && data.notification !== "" && els.toast) {
            els.notifMsg.innerText = data.notification;
            els.toast.classList.remove('hidden');
        }
    }
});

function closeNotif() {
    if(els.toast) els.toast.classList.add('hidden');
}

// ------------------------------------------
// 4. WEEKLY HISTORY
// ------------------------------------------
function openHistory() {
    document.getElementById('historyModal').style.display = "block";
    loadWeeklyData();
}
function closeHistory() {
    document.getElementById('historyModal').style.display = "none";
}

function loadWeeklyData() {
    const table = document.getElementById('weeklyTable');
    while(table.rows.length > 1) { table.deleteRow(1); }

    db.ref('weekly_history').limitToLast(7).once('value', (snap) => {
        snap.forEach(child => {
            const date = child.key;
            const dayData = child.val();
            const row = table.insertRow(-1);
            row.insertCell(0).innerText = date;
            row.insertCell(1).innerText = dayData.morning || "-";
            row.insertCell(2).innerText = dayData.evening || "-";
        });
    });
}
