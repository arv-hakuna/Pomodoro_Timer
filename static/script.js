// Timer State
let timer;
let timeLeft;
let totalTime;
let isRunning = false;
let currentSession = 'WORK'; // WORK, SHORT_BREAK, LONG_BREAK
let cyclesCompleted = 0;

// Config
let config = {
    work: 25 * 60,
    short: 5 * 60,
    long: 20 * 60,
    cyclesBeforeLong: 4
};

// UI Elements
const timeLeftDisplay = document.getElementById('time-left');
const timerLabel = document.getElementById('timer-label');
const cyclesDisplay = document.getElementById('cycles-done');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const progressBar = document.getElementById('progress-bar');
const beepSound = document.getElementById('beep-sound');

// Progress Circle Calculation
const radius = progressBar.r.baseVal.value;
const circumference = radius * 2 * Math.PI;
progressBar.style.strokeDasharray = `${circumference} ${circumference}`;
progressBar.style.strokeDashoffset = circumference;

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
    
    document.title = `${timeLeftDisplay.textContent} - Pomodoro`;
}

function switchSession() {
    if (currentSession === 'WORK') {
        cyclesCompleted++;
        cyclesDisplay.textContent = cyclesCompleted;
        
        if (cyclesCompleted % config.cyclesBeforeLong === 0) {
            currentSession = 'LONG_BREAK';
            timeLeft = config.long;
            timerLabel.textContent = 'LONG BREAK';
            document.body.className = 'long-break-mode';
            progressBar.style.stroke = 'var(--accent-blue)';
        } else {
            currentSession = 'SHORT_BREAK';
            timeLeft = config.short;
            timerLabel.textContent = 'SHORT BREAK';
            document.body.className = 'short-break-mode';
            progressBar.style.stroke = 'var(--accent-green)';
        }
    } else {
        currentSession = 'WORK';
        timeLeft = config.work;
        timerLabel.textContent = 'WORK TIME';
        document.body.className = 'work-mode';
        progressBar.style.stroke = 'var(--accent-red)';
    }
    
    totalTime = timeLeft;
    updateDisplay();
    beepSound.play();
}

function startTimer() {
    if (isRunning) return;
    
    isRunning = true;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    
    timer = setInterval(() => {
        timeLeft--;
        updateDisplay();
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            isRunning = false;
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            switchSession();
            startTimer(); // Auto-start next session
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timer);
    isRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

function resetTimer() {
    pauseTimer();
    currentSession = 'WORK';
    timeLeft = config.work;
    totalTime = timeLeft;
    timerLabel.textContent = 'WORK TIME';
    document.body.className = 'work-mode';
    progressBar.style.stroke = 'var(--accent-red)';
    updateDisplay();
}

// Event Listeners
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

document.getElementById('apply-settings').addEventListener('click', () => {
    config.work = parseInt(document.getElementById('work-min').value) * 60;
    config.short = parseInt(document.getElementById('short-min').value) * 60;
    config.long = parseInt(document.getElementById('long-min').value) * 60;
    config.cyclesBeforeLong = parseInt(document.getElementById('cycle-count').value);
    resetTimer();
    alert('Settings applied!');
});

// Initialize
timeLeft = config.work;
totalTime = timeLeft;
updateDisplay();
