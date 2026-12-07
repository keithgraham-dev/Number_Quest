const guessForm = document.querySelector("#guess-form");
const guessInput = document.querySelector("#guess-input");
const guessButton = guessForm.querySelector('button[type="submit"]');
const feedback = document.querySelector("#feedback");
const difficultySelect = document.querySelector("#difficulty-select");
const currentDifficultyDisplay = document.querySelector("#current-difficulty");
const attemptsDisplay = document.querySelector("#attempts");
const remainingAttemptsDisplay = document.querySelector("#remaining-attempts");
const restartButton = document.querySelector("#restart-button");
const newSessionButton = document.querySelector("#new-session-button");
const newSessionDialog = document.querySelector("#new-session-dialog");
const cancelNewSessionButton = document.querySelector("#cancel-new-session");
const confirmNewSessionButton = document.querySelector("#confirm-new-session");
const resultPanel = document.querySelector("#result-panel");
const resultIcon = document.querySelector("#result-icon");
const resultHeading = document.querySelector("#result-heading");
const resultMessage = document.querySelector("#result-message");
const resultSecret = document.querySelector("#result-secret");
const resultAttempts = document.querySelector("#result-attempts");
const resultRoundScore = document.querySelector("#result-round-score");
const resultScoreBreakdown = document.querySelector("#result-score-breakdown");
const resultRestartButton = document.querySelector("#result-restart-button");
const changeDifficultyButton = document.querySelector("#change-difficulty-button");
const resultMenuButton = document.querySelector("#result-menu-button");
const latestRoundScoreDisplay = document.querySelector("#latest-round-score");
const scoreBreakdownDisplay = document.querySelector("#score-breakdown");
const sessionScoreDisplay = document.querySelector("#session-score");
const mainMenuScreen = document.querySelector("#main-menu-screen");
const difficultyScreen = document.querySelector("#difficulty-screen");
const gameplayScreen = document.querySelector("#gameplay-screen");
const statisticsScreen = document.querySelector("#statistics-screen");
const settingsScreen = document.querySelector("#settings-screen");
const menuHeading = document.querySelector("#menu-heading");
const difficultyHeading = document.querySelector("#difficulty-heading");
const gameHeading = document.querySelector("#game-heading");
const statisticsHeading = document.querySelector("#statistics-heading");
const settingsHeading = document.querySelector("#settings-heading");
const menuPlayButton = document.querySelector("#menu-play-button");
const menuStatsButton = document.querySelector("#menu-stats-button");
const menuSettingsButton = document.querySelector("#menu-settings-button");
const difficultyBackButton = document.querySelector("#difficulty-back-button");
const startGameButton = document.querySelector("#start-game-button");
const difficultyOptions = document.querySelectorAll('input[name="difficulty"]');
const gameMenuButton = document.querySelector("#game-menu-button");
const statisticsBackButton = document.querySelector("#statistics-back-button");
const settingsBackButton = document.querySelector("#settings-back-button");
const soundEffectsToggle = document.querySelector("#sound-effects-toggle");
const volumeControl = document.querySelector("#volume-control");
const volumeSlider = document.querySelector("#volume-level");
const volumeValue = document.querySelector("#volume-value");
const leaveGameDialog = document.querySelector("#leave-game-dialog");
const cancelLeaveButton = document.querySelector("#cancel-leave-button");
const confirmLeaveButton = document.querySelector("#confirm-leave-button");
const statsEmptyState = document.querySelector("#stats-empty-state");
const statsStorageStatus = document.querySelector("#stats-storage-status");
const resetStatisticsButton = document.querySelector("#reset-statistics-button");
const resetStatisticsDialog = document.querySelector("#reset-statistics-dialog");
const cancelStatisticsResetButton = document.querySelector("#cancel-statistics-reset");
const confirmStatisticsResetButton = document.querySelector("#confirm-statistics-reset");
const statisticsElements = {
  completedRounds: document.querySelector("#stat-completed-rounds"),
  wins: document.querySelector("#stat-wins"),
  losses: document.querySelector("#stat-losses"),
  winRate: document.querySelector("#stat-win-rate"),
  totalPoints: document.querySelector("#stat-total-points"),
  overallRecord: document.querySelector("#record-overall")
};

const difficulties = {
  easy: { name: "Easy", min: 1, max: 50, maxAttempts: 10, baseScore: 100 },
  medium: { name: "Medium", min: 1, max: 100, maxAttempts: 7, baseScore: 150 },
  hard: { name: "Hard", min: 1, max: 500, maxAttempts: 8, baseScore: 250 }
};

let secretNumber;
let attempts;
let roundIsOver;
let currentDifficulty;
let sessionScore = 0;
let lifetimeStatistics;
let statisticsStorageMessage = "Lifetime statistics are saved in this browser.";

const STATISTICS_STORAGE_KEY = "numberQuest.lifetimeStatistics";
const STATISTICS_VERSION = 1;

function createEmptyStatistics() {
  const difficultyStatistics = {};

  Object.keys(difficulties).forEach((key) => {
    difficultyStatistics[key] = {
      completedRounds: 0,
      wins: 0,
      losses: 0,
      highestRoundScore: 0
    };
  });

  return {
    version: STATISTICS_VERSION,
    overall: {
      completedRounds: 0,
      wins: 0,
      losses: 0,
      highestRoundScore: 0,
      totalPoints: 0
    },
    difficulties: difficultyStatistics
  };
}

function isNonNegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isValidStatistics(data) {
  if (!data || typeof data !== "object" || Array.isArray(data) ||
      data.version !== STATISTICS_VERSION || !data.overall ||
      !data.difficulties) {
    return false;
  }

  const overall = data.overall;
  const overallFields = [
    overall.completedRounds,
    overall.wins,
    overall.losses,
    overall.highestRoundScore,
    overall.totalPoints
  ];

  if (!overallFields.every(isNonNegativeInteger) ||
      overall.completedRounds !== overall.wins + overall.losses) {
    return false;
  }

  let completedRounds = 0;
  let wins = 0;
  let losses = 0;
  let highestRoundScore = 0;
  let minimumTotalPoints = 0;
  let maximumTotalPoints = 0;

  for (const key of Object.keys(difficulties)) {
    const stats = data.difficulties[key];
    const difficulty = difficulties[key];

    if (!stats || typeof stats !== "object" || Array.isArray(stats) ||
        !isNonNegativeInteger(stats.completedRounds) ||
        !isNonNegativeInteger(stats.wins) ||
        !isNonNegativeInteger(stats.losses) ||
        !isNonNegativeInteger(stats.highestRoundScore) ||
        stats.completedRounds !== stats.wins + stats.losses) {
      return false;
    }

    const maximumScore = difficulty.baseScore +
      Math.round((difficulty.maxAttempts - 1) * difficulty.baseScore * 0.1);

    if (stats.highestRoundScore > maximumScore ||
        (stats.wins === 0 && stats.highestRoundScore !== 0) ||
        (stats.wins > 0 && stats.highestRoundScore < difficulty.baseScore)) {
      return false;
    }

    completedRounds += stats.completedRounds;
    wins += stats.wins;
    losses += stats.losses;
    highestRoundScore = Math.max(highestRoundScore, stats.highestRoundScore);
    minimumTotalPoints += stats.highestRoundScore;
    maximumTotalPoints += stats.wins * maximumScore;
  }

  if (![completedRounds, wins, losses, highestRoundScore,
    minimumTotalPoints, maximumTotalPoints].every(Number.isSafeInteger)) {
    return false;
  }

  return overall.completedRounds === completedRounds &&
    overall.wins === wins &&
    overall.losses === losses &&
    overall.highestRoundScore === highestRoundScore &&
    overall.totalPoints >= minimumTotalPoints &&
    overall.totalPoints <= maximumTotalPoints;
}

function loadLifetimeStatistics() {
  let storedValue;

  try {
    storedValue = window.localStorage.getItem(STATISTICS_STORAGE_KEY);
  } catch {
    statisticsStorageMessage =
      "Browser storage is unavailable or unreadable. Statistics will last only until this page is closed.";
    return createEmptyStatistics();
  }

  if (storedValue === null) {
    return createEmptyStatistics();
  }

  let parsedValue;

  try {
    parsedValue = JSON.parse(storedValue);
  } catch {
    statisticsStorageMessage =
      "Saved lifetime statistics were malformed. A fresh set is being used.";
    return createEmptyStatistics();
  }

  if (isValidStatistics(parsedValue)) {
    return parsedValue;
  }

  statisticsStorageMessage =
    "Saved lifetime statistics were invalid. A fresh set is being used.";
  return createEmptyStatistics();
}

function saveLifetimeStatistics() {
  try {
    window.localStorage.setItem(
      STATISTICS_STORAGE_KEY,
      JSON.stringify(lifetimeStatistics)
    );
    statisticsStorageMessage = "Lifetime statistics are saved in this browser.";
    return true;
  } catch {
    statisticsStorageMessage =
      "Could not save lifetime statistics. They remain available for this page only.";
    return false;
  }
}

function formatWinRate(wins, completedRounds) {
  if (completedRounds === 0) {
    return "—";
  }

  return `${((wins / completedRounds) * 100).toFixed(1)}%`;
}

function renderStatistics() {
  const overall = lifetimeStatistics.overall;
  statisticsElements.completedRounds.textContent = overall.completedRounds;
  statisticsElements.wins.textContent = overall.wins;
  statisticsElements.losses.textContent = overall.losses;
  statisticsElements.winRate.textContent =
    formatWinRate(overall.wins, overall.completedRounds);
  statisticsElements.totalPoints.textContent = overall.totalPoints;
  statisticsElements.overallRecord.textContent = overall.wins > 0
    ? `${overall.highestRoundScore} points`
    : "No record yet";
  statsEmptyState.hidden = overall.completedRounds !== 0;
  statsStorageStatus.textContent = statisticsStorageMessage;

  Object.keys(difficulties).forEach((key) => {
    const stats = lifetimeStatistics.difficulties[key];
    const prefix = `difficulty-${key}`;

    document.querySelector(`#${prefix}-rounds`).textContent = stats.completedRounds;
    document.querySelector(`#${prefix}-wins`).textContent = stats.wins;
    document.querySelector(`#${prefix}-losses`).textContent = stats.losses;
    document.querySelector(`#${prefix}-win-rate`).textContent =
      formatWinRate(stats.wins, stats.completedRounds);
    document.querySelector(`#${prefix}-highest`).textContent =
      stats.wins > 0 ? `${stats.highestRoundScore} points` : "—";
    document.querySelector(`#record-${key}`).textContent =
      stats.wins > 0 ? `${stats.highestRoundScore} points` : "No record yet";
  });
}

function recordCompletedRound(difficultyKey, won, roundScore) {
  const overall = lifetimeStatistics.overall;
  const difficultyStats = lifetimeStatistics.difficulties[difficultyKey];

  overall.completedRounds += 1;
  difficultyStats.completedRounds += 1;

  if (won) {
    overall.wins += 1;
    difficultyStats.wins += 1;
    overall.totalPoints += roundScore;
    overall.highestRoundScore = Math.max(overall.highestRoundScore, roundScore);
    difficultyStats.highestRoundScore = Math.max(
      difficultyStats.highestRoundScore,
      roundScore
    );
  } else {
    overall.losses += 1;
    difficultyStats.losses += 1;
  }

  saveLifetimeStatistics();
  renderStatistics();
}

function showScreen(screen) {
  const screens = [
    mainMenuScreen,
    difficultyScreen,
    gameplayScreen,
    statisticsScreen,
    settingsScreen
  ];

  screens.forEach((item) => {
    item.hidden = item !== screen;
  });
}

function focusScreenHeading(screen) {
  let heading;

  if (screen === mainMenuScreen) {
    heading = menuHeading;
  } else if (screen === difficultyScreen) {
    heading = difficultyHeading;
  } else if (screen === gameplayScreen) {
    heading = gameHeading;
  } else if (screen === statisticsScreen) {
    heading = statisticsHeading;
  } else if (screen === settingsScreen) {
    heading = settingsHeading;
  }

  if (heading) {
    heading.classList.add("screen-heading--programmatic-focus");
    heading.addEventListener("blur", () => {
      heading.classList.remove("screen-heading--programmatic-focus");
    }, { once: true });
    heading.focus();
  }
}

function openScreen(screen) {
  showScreen(screen);
  focusScreenHeading(screen);

  if (screen === statisticsScreen) {
    renderStatistics();
  }
}

function synchronizeDifficultyControls() {
  const selectedOption = document.querySelector(
    `input[name="difficulty"][value="${difficultySelect.value}"]`
  );

  if (selectedOption) {
    selectedOption.checked = true;
  }
}

function openMainMenu() {
  openScreen(mainMenuScreen);
  menuPlayButton.focus();
  menuHeading.classList.remove("screen-heading--programmatic-focus");
}

function updateVolumeAvailability() {
  const isSoundEnabled = soundEffectsToggle.checked;
  volumeSlider.disabled = !isSoundEnabled;
  volumeControl.classList.toggle("volume-control--inactive", !isSoundEnabled);
}

function requestMainMenu() {
  if (!roundIsOver && gameplayScreen.hidden === false) {
    leaveGameDialog.showModal();
    return;
  }

  openMainMenu();
}

function setFeedback(message, state) {
  feedback.textContent = message;
  feedback.className = `feedback feedback--${state}`;
}

function startNewRound(shouldFocusGuess = false) {
  currentDifficulty = difficulties[difficultySelect.value];
  const rangeSize = currentDifficulty.max - currentDifficulty.min + 1;
  secretNumber = Math.floor(Math.random() * rangeSize) + currentDifficulty.min;
  attempts = 0;
  roundIsOver = false;

  guessInput.value = "";
  guessInput.disabled = false;
  guessButton.disabled = false;
  resultPanel.hidden = true;
  resultPanel.classList.remove("result-panel--victory", "result-panel--defeat");
  feedback.hidden = false;
  guessInput.min = currentDifficulty.min;
  guessInput.max = currentDifficulty.max;
  guessInput.placeholder = `Enter ${currentDifficulty.min}–${currentDifficulty.max}`;
  currentDifficultyDisplay.querySelector(".game-status-value").textContent =
    currentDifficulty.name;
  attemptsDisplay.querySelector(".game-status-value").textContent =
    `0 / ${currentDifficulty.maxAttempts}`;
  remainingAttemptsDisplay.querySelector(".game-status-value").textContent =
    currentDifficulty.maxAttempts;
  setFeedback(`Guess a number from ${currentDifficulty.min} to ${currentDifficulty.max}.`, "neutral");

  if (shouldFocusGuess) {
    guessInput.focus();
  }
}

function endRound(won) {
  if (roundIsOver) {
    return;
  }

  roundIsOver = true;
  guessInput.disabled = true;
  guessButton.disabled = true;

  const remainingAttempts = currentDifficulty.maxAttempts - attempts;
  const baseScore = won ? currentDifficulty.baseScore : 0;
  const efficiencyBonus = won
    ? Math.round(remainingAttempts * currentDifficulty.baseScore * 0.1)
    : 0;
  const roundScore = baseScore + efficiencyBonus;
  sessionScore += roundScore;

  latestRoundScoreDisplay.textContent = `Latest round score: ${roundScore} points`;
  scoreBreakdownDisplay.textContent =
    `Base points: ${baseScore} + Efficiency bonus: ${efficiencyBonus} = ${roundScore} points.`;
  sessionScoreDisplay.textContent = `Session score: ${sessionScore} points`;

  feedback.hidden = true;
  resultPanel.className = `result-panel result-panel--${won ? "victory" : "defeat"}`;
  resultIcon.textContent = won ? "✓" : "!";
  resultHeading.textContent = won ? "Victory!" : "Game Over";
  resultMessage.textContent = won
    ? "You found the secret number!"
    : "Your attempts are up. Try another round!";
  resultSecret.textContent = `Secret number: ${secretNumber}`;
  resultAttempts.textContent = `Attempts used: ${attempts}`;
  resultRoundScore.textContent = won
    ? `Round score: ${roundScore} points`
    : "Points earned: 0 points";
  resultScoreBreakdown.textContent =
    `Base points: ${baseScore} + Efficiency bonus: ${efficiencyBonus} = ${roundScore} points.`;
  resultRestartButton.textContent = won ? "Play again" : "Try again";
  resultPanel.hidden = false;
  recordCompletedRound(difficultySelect.value, won, roundScore);
  resultHeading.focus();
}

function handleGuess(event) {
  event.preventDefault();

  if (roundIsOver) {
    return;
  }

  const enteredValue = guessInput.value.trim();

  if (enteredValue === "") {
    setFeedback(
      `Please enter a number from ${currentDifficulty.min} to ${currentDifficulty.max}.`,
      "invalid"
    );
    guessInput.focus();
    return;
  }

  const guess = Number(enteredValue);

  if (!Number.isInteger(guess)) {
    setFeedback("Please enter a whole number.", "invalid");
    guessInput.focus();
    return;
  }

  if (guess < currentDifficulty.min || guess > currentDifficulty.max) {
    setFeedback(
      `Your guess must be between ${currentDifficulty.min} and ${currentDifficulty.max}.`,
      "invalid"
    );
    guessInput.focus();
    return;
  }

  guessInput.value = "";
  attempts += 1;
  const remainingAttempts = currentDifficulty.maxAttempts - attempts;
  attemptsDisplay.querySelector(".game-status-value").textContent =
    `${attempts} / ${currentDifficulty.maxAttempts}`;
  remainingAttemptsDisplay.querySelector(".game-status-value").textContent =
    remainingAttempts;

  if (guess === secretNumber) {
    endRound(true);
  } else if (remainingAttempts === 0) {
    endRound(false);
  } else if (guess > secretNumber) {
    setFeedback("Too high! Try again.", "high");
  } else {
    setFeedback("Too low! Try again.", "low");
  }
}

guessForm.addEventListener("submit", handleGuess);
restartButton.addEventListener("click", () => startNewRound(true));
resultRestartButton.addEventListener("click", () => startNewRound(true));
difficultySelect.addEventListener("change", () => {
  synchronizeDifficultyControls();
  startNewRound(true);
});
changeDifficultyButton.addEventListener("click", () => {
  synchronizeDifficultyControls();
  openScreen(difficultyScreen);
});
resultMenuButton.addEventListener("click", openMainMenu);
menuPlayButton.addEventListener("click", () => {
  synchronizeDifficultyControls();
  openScreen(difficultyScreen);
});
menuStatsButton.addEventListener("click", () => openScreen(statisticsScreen));
menuSettingsButton.addEventListener("click", () => openScreen(settingsScreen));
difficultyBackButton.addEventListener("click", openMainMenu);
statisticsBackButton.addEventListener("click", openMainMenu);
settingsBackButton.addEventListener("click", openMainMenu);
soundEffectsToggle.addEventListener("change", updateVolumeAvailability);
volumeSlider.addEventListener("input", () => {
  volumeValue.textContent = `${volumeSlider.value}%`;
});

difficultyOptions.forEach((option) => {
  option.addEventListener("change", () => {
    difficultySelect.value = option.value;
  });
});

startGameButton.addEventListener("click", () => {
  const selectedDifficulty = document.querySelector(
    'input[name="difficulty"]:checked'
  );

  if (selectedDifficulty) {
    difficultySelect.value = selectedDifficulty.value;
  }

  showScreen(gameplayScreen);
  startNewRound(true);
});

gameMenuButton.addEventListener("click", requestMainMenu);

newSessionButton.addEventListener("click", () => {
  newSessionDialog.showModal();
});
newSessionDialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    newSessionDialog.close();
  }
});
cancelNewSessionButton.addEventListener("click", () => {
  newSessionDialog.close();
});
confirmNewSessionButton.addEventListener("click", () => {
  newSessionDialog.close();
  sessionScore = 0;
  latestRoundScoreDisplay.textContent = "Latest round score: Not completed";
  scoreBreakdownDisplay.textContent =
    "Complete a round to see the base points and efficiency bonus.";
  sessionScoreDisplay.textContent = "Session score: 0 points";
  startNewRound(true);
});

cancelLeaveButton.addEventListener("click", () => {
  leaveGameDialog.close();
  gameMenuButton.focus();
});
confirmLeaveButton.addEventListener("click", () => {
  leaveGameDialog.close();
  openMainMenu();
});
leaveGameDialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    leaveGameDialog.close();
    gameMenuButton.focus();
  }
});

lifetimeStatistics = loadLifetimeStatistics();
renderStatistics();
updateVolumeAvailability();

resetStatisticsButton.addEventListener("click", () => {
  resetStatisticsDialog.showModal();
});
resetStatisticsDialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    resetStatisticsDialog.close();
    resetStatisticsButton.focus();
  }
});
cancelStatisticsResetButton.addEventListener("click", () => {
  resetStatisticsDialog.close();
  resetStatisticsButton.focus();
});
confirmStatisticsResetButton.addEventListener("click", () => {
  lifetimeStatistics = createEmptyStatistics();
  saveLifetimeStatistics();
  renderStatistics();
  resetStatisticsDialog.close();
  resetStatisticsButton.focus();
});

openScreen(mainMenuScreen);
