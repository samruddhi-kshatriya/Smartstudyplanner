document.addEventListener("DOMContentLoaded", () => {
  // Header JavaScript
  const dateElement = document.getElementById("current-date");
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const today = new Date();
  dateElement.textContent = today.toLocaleDateString("en-US", options);

  // Initialize study sessions from localStorage or default data
  let studySessions = JSON.parse(localStorage.getItem("studySessions")) || [
    {
      id: 1,
      subject: "Mathematics",
      topic: "Calculus - Derivatives",
      priority: "high",
      time: "09:00",
      duration: 60,
      completed: true,
      date: today.toDateString(),
    },
    {
      id: 2,
      subject: "Physics",
      topic: "Quantum Mechanics",
      priority: "medium",
      time: "10:00",
      duration: 45,
      completed: false,
      date: today.toDateString(),
    },
    {
      id: 3,
      subject: "History",
      topic: "World War II",
      priority: "high",
      time: "11:00",
      duration: 90,
      completed: false,
      date: today.toDateString(),
    },
    {
      id: 4,
      subject: "Chemistry",
      topic: "Organic Chemistry Basics",
      priority: "medium",
      time: "14:00",
      duration: 60,
      completed: false,
      date: today.toDateString(),
    },
  ];

  // Initialize studied time from localStorage
  let studiedToday = parseInt(localStorage.getItem("studiedToday")) || 0;

  // DOM Elements
  const scheduleItemsContainer = document.getElementById(
    "schedule-items-container"
  );
  const addSessionBtn = document.getElementById("add-session-btn");
  const addSessionModal = document.getElementById("add-session-modal");
  const closeModalBtn = document.getElementById("close-modal");
  const cancelBtn = document.getElementById("cancel-btn");
  const addSessionForm = document.getElementById("add-session-form");

  // Stats elements
  const sessionsLeftElement = document.getElementById("sessions-left");
  const studiedTodayElement = document.getElementById("studied-today");
  const completedCountElement = document.getElementById("completed-count");
  const progressPercentElement = document.getElementById("progress-percent");

  // Render schedule items
  function renderScheduleItems() {
    scheduleItemsContainer.innerHTML = "";

    // Filter today's sessions
    const todaySessions = studySessions.filter(
      (session) => session.date === today.toDateString()
    );

    // Sort by time
    todaySessions.sort((a, b) => {
      const timeA = a.time.replace(":", "");
      const timeB = b.time.replace(":", "");
      return timeA - timeB;
    });

    todaySessions.forEach((session) => {
      const scheduleItem = document.createElement("div");
      scheduleItem.className = `schedule-item ${
        session.completed ? "completed" : ""
      }`;
      scheduleItem.dataset.id = session.id;

      scheduleItem.innerHTML = `
                        <div class="schedule-details">
                            <div class="subject-and-label">
                                <span class="subject">${session.subject}</span>
                                <span class="priority-label ${
                                  session.priority
                                }">${
        session.priority.charAt(0).toUpperCase() + session.priority.slice(1)
      }</span>
                            </div>
                            <div class="topic">${session.topic}</div>
                            <div class="time-and-duration">
                                <span class="time">${session.time}</span>
                                <span class="duration">${
                                  session.duration
                                } minutes</span>
                            </div>
                        </div>
                        <div class="schedule-actions">
                            <button class="action-btn start-timer-btn" ${
                              session.completed ? "disabled" : ""
                            }>
                                <span class="icon">▷</span> Start Timer
                            </button>
                            <button class="action-btn mark-complete-btn">
                                <span class="icon">✓</span> ${
                                  session.completed
                                    ? "Completed"
                                    : "Mark Complete"
                                }
                            </button>
                            <button class="action-btn delete-btn">
                                <span class="icon">🗑️</span> Delete
                            </button>
                        </div>
                    `;

      scheduleItemsContainer.appendChild(scheduleItem);
    });

    updateStats();
  }

  // Update statistics
  function updateStats() {
    const todaySessions = studySessions.filter(
      (session) => session.date === today.toDateString()
    );

    const totalSessions = todaySessions.length;
    const completedSessions = todaySessions.filter(
      (session) => session.completed
    ).length;
    const sessionsLeft = totalSessions - completedSessions;

    // Update stats elements
    sessionsLeftElement.textContent = sessionsLeft;
    studiedTodayElement.textContent = `${studiedToday}m`;
    completedCountElement.textContent = completedSessions;

    const progressPercent =
      totalSessions > 0
        ? Math.round((completedSessions / totalSessions) * 100)
        : 0;
    progressPercentElement.textContent = `${progressPercent}%`;

    // Save to localStorage
    localStorage.setItem("studySessions", JSON.stringify(studySessions));
    localStorage.setItem("studiedToday", studiedToday.toString());
  }

  // Add session functionality
  addSessionBtn.addEventListener("click", () => {
    addSessionModal.style.display = "flex";
  });

  closeModalBtn.addEventListener("click", () => {
    addSessionModal.style.display = "none";
  });

  cancelBtn.addEventListener("click", () => {
    addSessionModal.style.display = "none";
  });

  addSessionForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const subject = document.getElementById("subject").value;
    const topic = document.getElementById("topic").value;
    const priority = document.getElementById("priority").value;
    const time = document.getElementById("time").value;
    const duration = parseInt(document.getElementById("duration").value);

    // Generate a unique ID
    const newId =
      studySessions.length > 0
        ? Math.max(...studySessions.map((s) => s.id)) + 1
        : 1;

    // Add new session
    studySessions.push({
      id: newId,
      subject,
      topic,
      priority,
      time,
      duration,
      completed: false,
      date: today.toDateString(),
    });

    // Reset form and close modal
    addSessionForm.reset();
    addSessionModal.style.display = "none";

    // Re-render schedule
    renderScheduleItems();
  });

  // Schedule item interactions
  scheduleItemsContainer.addEventListener("click", (e) => {
    const scheduleItem = e.target.closest(".schedule-item");
    if (!scheduleItem) return;

    const sessionId = parseInt(scheduleItem.dataset.id);
    const sessionIndex = studySessions.findIndex((s) => s.id === sessionId);

    if (e.target.closest(".mark-complete-btn")) {
      // Toggle completion status
      studySessions[sessionIndex].completed =
        !studySessions[sessionIndex].completed;

      // If marking as completed, add to studied time
      if (studySessions[sessionIndex].completed) {
        studiedToday += studySessions[sessionIndex].duration;
      } else {
        studiedToday -= studySessions[sessionIndex].duration;
      }

      renderScheduleItems();
    } else if (e.target.closest(".delete-btn")) {
      // Remove session
      studySessions.splice(sessionIndex, 1);
      renderScheduleItems();
    } else if (e.target.closest(".start-timer-btn")) {
      // Set timer to session duration
      const session = studySessions[sessionIndex];
      setTimer(session.duration);

      // Update session label
      document.querySelector(
        ".session-label"
      ).textContent = `${session.subject} - ${session.topic}`;
    }
  });

  // Pomodoro Timer JavaScript
  const timerDisplay = document.getElementById("timer-display");
  const startPauseBtn = document.getElementById("start-pause-btn");
  const resetBtn = document.getElementById("reset-btn");
  const timerTabs = document.querySelectorAll(".timer-tab");

  let isRunning = false;
  let totalSeconds;
  let interval;

  const timerSettings = {
    25: 25 * 60,
    5: 5 * 60,
    15: 15 * 60,
  };

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  }

  function updateDisplay() {
    timerDisplay.textContent = formatTime(totalSeconds);
  }

  function startTimer() {
    if (isRunning) return;
    isRunning = true;
    startPauseBtn.textContent = "⏸";
    interval = setInterval(() => {
      if (totalSeconds > 0) {
        totalSeconds--;
        updateDisplay();
      } else {
        clearInterval(interval);
        isRunning = false;
        startPauseBtn.textContent = "▶";

        // Add to studied time when timer completes
        studiedToday += getTimerDuration() / 60;
        updateStats();

        alert("Session complete!");
      }
    }, 1000);
  }

  function pauseTimer() {
    isRunning = false;
    clearInterval(interval);
    startPauseBtn.textContent = "▶";
  }

  function resetTimer() {
    pauseTimer();
    const activeTab = document.querySelector(".timer-tab.active");
    const selectedTime = activeTab.dataset.time;
    totalSeconds = timerSettings[selectedTime];
    updateDisplay();
    document.querySelector(
      ".session-label"
    ).textContent = `${activeTab.textContent} Session`;
  }

  function setTimer(minutes) {
    pauseTimer();
    totalSeconds = minutes * 60;
    updateDisplay();

    // Update tabs to show custom time
    timerTabs.forEach((tab) => tab.classList.remove("active"));
    document.querySelector(".session-label").textContent = "Custom Session";
  }

  function getTimerDuration() {
    const activeTab = document.querySelector(".timer-tab.active");
    if (activeTab) {
      return parseInt(activeTab.dataset.time) * 60;
    }
    return totalSeconds;
  }

  startPauseBtn.addEventListener("click", () => {
    if (isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  });

  resetBtn.addEventListener("click", resetTimer);

  timerTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      timerTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      resetTimer();
    });
  });

  // Initialize
  const initialTab = document.querySelector(".timer-tab.active");
  totalSeconds = timerSettings[initialTab.dataset.time];
  updateDisplay();
  renderScheduleItems();
});
