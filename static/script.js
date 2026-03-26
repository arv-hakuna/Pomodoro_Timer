// Timer State
let timer;
let timeLeft;
let totalTime;
let isRunning = false;
let currentSession = 'WORK'; // WORK, SHORT_BREAK, LONG_BREAK
let cyclesCompleted = 0;

// Config with LocalStorage support
let config = {
    work: parseInt(localStorage.getItem('workMin')) * 60 || 25 * 60,
    short: parseInt(localStorage.getItem('shortMin')) * 60 || 5 * 60,
    long: parseInt(localStorage.getItem('longMin')) * 60 || 20 * 60,
    cyclesBeforeLong: parseInt(localStorage.getItem('cycleCount')) || 4,
    autoStart: localStorage.getItem('autoStart') === 'true',
    soundEnabled: localStorage.getItem('soundEnabled') !== 'false'
};

// UI Elements
const timeLeftDisplay = document.getElementById('time-left');
const timerLabel = document.getElementById('timer-label');
const cyclesDisplay = document.getElementById('cycles-done');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const skipBtn = document.getElementById('skip-btn');
const progressBar = document.getElementById('progress-bar');
const beepSound = document.getElementById('beep-sound');
const modeBtns = document.querySelectorAll('.mode-btn');

// Settings Elements
const settingsOverlay = document.getElementById('settings-overlay');
const settingsToggle = document.getElementById('settings-toggle');
const settingsClose = document.getElementById('settings-close');
const applySettingsBtn = document.getElementById('apply-settings');

// Initialize Progress Circle
const radius = progressBar.r.baseVal.value;
const circumference = radius * 2 * Math.PI;
progressBar.style.strokeDasharray = `${circumference} ${circumference}`;

function setProgress(percent) {
    const offset = circumference - (percent / 100 * circumference);
    progressBar.style.strokeDashoffset = offset;
}

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timeLeftDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    const percent = ((totalTime - timeLeft) / totalTime) * 100;
    setProgress(percent);
    
    document.title = `${timeLeftDisplay.textContent} - Pomodoro Pro`;
}

function switchMode(mode, manual = false) {
    pauseTimer();
    currentSession = mode;
    
    // Update UI Classes
    document.body.className = mode.toLowerCase().replace('_', '-') + '-mode';
    
    // Update Mode Buttons
    modeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    // Update Label & Time
    if (mode === 'WORK') {
        timeLeft = config.work;
        timerLabel.textContent = 'FOCUS';
    } else if (mode === 'SHORT_BREAK') {
        timeLeft = config.short;
        timerLabel.textContent = 'REST';
    } else if (mode === 'LONG_BREAK') {
        timeLeft = config.long;
        timerLabel.textContent = 'RECOVER';
    }
    
    totalTime = timeLeft;
    updateDisplay();

    if (!manual && config.autoStart) {
        startTimer();
    }
}

function nextSession() {
    if (config.soundEnabled) beepSound.play();

    if (currentSession === 'WORK') {
        cyclesCompleted++;
        cyclesDisplay.textContent = cyclesCompleted;
        
        if (cyclesCompleted % config.cyclesBeforeLong === 0) {
            switchMode('LONG_BREAK');
        } else {
            switchMode('SHORT_BREAK');
        }
    } else {
        switchMode('WORK');
    }
}

function startTimer() {
    if (isRunning) return;
    
    isRunning = true;
    startBtn.classList.add('hidden');
    pauseBtn.classList.remove('hidden');
    
    timer = setInterval(() => {
        timeLeft--;
        updateDisplay();
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            isRunning = false;
            nextSession();
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timer);
    isRunning = false;
    startBtn.classList.remove('hidden');
    pauseBtn.classList.add('hidden');
}

function resetTimer() {
    pauseTimer();
    switchMode(currentSession, true);
}

// Event Listeners
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);
skipBtn.addEventListener('click', nextSession);

modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        switchMode(btn.dataset.mode, true);
    });
});

// Settings Logic
settingsToggle.addEventListener('click', () => settingsOverlay.classList.remove('hidden'));
settingsClose.addEventListener('click', () => settingsOverlay.classList.add('hidden'));

applySettingsBtn.addEventListener('click', () => {
    const w = parseInt(document.getElementById('work-min').value);
    const s = parseInt(document.getElementById('short-min').value);
    const l = parseInt(document.getElementById('long-min').value);
    const c = parseInt(document.getElementById('cycle-count').value);
    
    config.work = w * 60;
    config.short = s * 60;
    config.long = l * 60;
    config.cyclesBeforeLong = c;
    config.autoStart = document.getElementById('auto-start-toggle').checked;
    config.soundEnabled = document.getElementById('sound-toggle').checked;

    // Save to LocalStorage
    localStorage.setItem('workMin', w);
    localStorage.setItem('shortMin', s);
    localStorage.setItem('longMin', l);
    localStorage.setItem('cycleCount', c);
    localStorage.setItem('autoStart', config.autoStart);
    localStorage.setItem('soundEnabled', config.soundEnabled);

    resetTimer();
    settingsOverlay.classList.add('hidden');
});

// Initialize UI with saved settings
function init() {
    document.getElementById('work-min').value = config.work / 60;
    document.getElementById('short-min').value = config.short / 60;
    document.getElementById('long-min').value = config.long / 60;
    document.getElementById('cycle-count').value = config.cyclesBeforeLong;
    document.getElementById('auto-start-toggle').checked = config.autoStart;
    document.getElementById('sound-toggle').checked = config.soundEnabled;

    timeLeft = config.work;
    totalTime = timeLeft;
    updateDisplay();
}

init();
