document.addEventListener('DOMContentLoaded', () => {
    // Header JavaScript
    const dateElement = document.getElementById('current-date');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date();
    dateElement.textContent = today.toLocaleDateString('en-US', options);

    // Pomodoro Timer JavaScript
    const timerDisplay = document.getElementById('timer-display');
    const startPauseBtn = document.getElementById('start-pause-btn');
    const resetBtn = document.getElementById('reset-btn');
    const timerTabs = document.querySelectorAll('.timer-tab');

    let isRunning = false;
    let totalSeconds;
    let interval;

    const timerSettings = {
        '25': 25 * 60,
        '5': 5 * 60,
        '15': 15 * 60
    };

    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
    }

    function updateDisplay() {
        timerDisplay.textContent = formatTime(totalSeconds);
    }

    function startTimer() {
        if (isRunning) return;
        isRunning = true;
        startPauseBtn.textContent = '⏸';
        interval = setInterval(() => {
            if (totalSeconds > 0) {
                totalSeconds--;
                updateDisplay();
            } else {
                clearInterval(interval);
                isRunning = false;
                startPauseBtn.textContent = '▶';
                alert('Session complete!');
            }
        }, 1000);
    }

    function pauseTimer() {
        isRunning = false;
        clearInterval(interval);
        startPauseBtn.textContent = '▶';
    }

    function resetTimer() {
        pauseTimer();
        const activeTab = document.querySelector('.timer-tab.active');
        const selectedTime = activeTab.dataset.time;
        totalSeconds = timerSettings[selectedTime];
        updateDisplay();
    }

    startPauseBtn.addEventListener('click', () => {
        if (isRunning) {
            pauseTimer();
        } else {
            startTimer();
        }
    });

    resetBtn.addEventListener('click', resetTimer);

    timerTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            timerTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            resetTimer();
        });
    });

    const initialTab = document.querySelector('.timer-tab.active');
    totalSeconds = timerSettings[initialTab.dataset.time];
    updateDisplay();

    // Schedule JavaScript
    const scheduleList = document.querySelector('.schedule-list');

    scheduleList.addEventListener('click', (event) => {
        if (event.target.closest('.mark-complete-btn')) {
            const button = event.target.closest('.mark-complete-btn');
            const scheduleItem = button.closest('.schedule-item');
            scheduleItem.classList.toggle('completed');
        }
    });
});