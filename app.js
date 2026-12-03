/**
 * Your Fitness - Daily Fitness Tracker
 * Core state management, analytics charts, manual logging, localStorage & optional Firebase sync
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'your_fitness_tracker_v1';
  const THEME_KEY = 'your_fitness_theme';

  const EXERCISE_ICONS = {
    Running: '🏃',
    Walking: '🚶',
    Cycling: '🚴',
    'Strength Training': '🏋️',
    HIIT: '⚡',
    Yoga: '🧘',
    Swimming: '🏊',
    'Daily Steps': '👟',
    Other: '💪',
  };

  const CALORIES_PER_MIN = {
    Running: 10.5,
    Walking: 4.5,
    Cycling: 8.5,
    'Strength Training': 7.0,
    HIIT: 12.0,
    Yoga: 3.5,
    Swimming: 9.5,
    'Daily Steps': 0,
    Other: 6.5,
  };

  // Application State
  let appData = {
    activities: [], // { id, exercise, duration, calories, steps, date, notes }
    waterLogs: [],  // { id, amountMl, date }
    goals: {
      steps: 10000,
      calories: 600,
      minutes: 45,
      water: 2500,
    },
    firebaseUrl: '',
  };

  let viewMode = 'daily'; // 'daily' | 'weekly'
  let activeChartMetric = 'calories'; // 'calories' | 'steps' | 'minutes'

  // DOM Cache
  const els = {};

  function cacheDOM() {
    els.themeToggle = document.getElementById('themeToggle');
    els.currentDateLabel = document.getElementById('currentDateLabel');
    els.viewDailyBtn = document.getElementById('viewDailyBtn');
    els.viewWeeklyBtn = document.getElementById('viewWeeklyBtn');

    // KPI Elements
    els.statSteps = document.getElementById('statSteps');
    els.statStepsGoal = document.getElementById('statStepsGoal');
    els.stepsProgressBar = document.getElementById('stepsProgressBar');
    els.stepsPercentLabel = document.getElementById('stepsPercentLabel');
    els.quickStepBtn = document.getElementById('quickStepBtn');

    els.statCalories = document.getElementById('statCalories');
    els.statCaloriesGoal = document.getElementById('statCaloriesGoal');
    els.caloriesProgressBar = document.getElementById('caloriesProgressBar');
    els.caloriesPercentLabel = document.getElementById('caloriesPercentLabel');
    els.workoutsCountLabel = document.getElementById('workoutsCountLabel');

    els.statMinutes = document.getElementById('statMinutes');
    els.statMinutesGoal = document.getElementById('statMinutesGoal');
    els.minutesProgressBar = document.getElementById('minutesProgressBar');
    els.minutesPercentLabel = document.getElementById('minutesPercentLabel');
    els.avgDurationLabel = document.getElementById('avgDurationLabel');

    els.statWater = document.getElementById('statWater');
    els.statWaterGoal = document.getElementById('statWaterGoal');
    els.waterProgressBar = document.getElementById('waterProgressBar');
    els.waterPercentLabel = document.getElementById('waterPercentLabel');
    els.quickWaterBtn = document.getElementById('quickWaterBtn');

    // Chart
    els.metricTabs = document.querySelectorAll('.metric-tab');
    els.weeklyChartContainer = document.getElementById('weeklyChartContainer');
    els.chartTotalValue = document.getElementById('chartTotalValue');
    els.chartAvgValue = document.getElementById('chartAvgValue');
    els.chartBestDay = document.getElementById('chartBestDay');

    // Quick Log Form
    els.quickLogForm = document.getElementById('quickLogForm');
    els.quickExercise = document.getElementById('quickExercise');
    els.quickDuration = document.getElementById('quickDuration');
    els.quickCalories = document.getElementById('quickCalories');
    els.quickSteps = document.getElementById('quickSteps');
    els.quickDate = document.getElementById('quickDate');

    // History & Filters
    els.filterCategory = document.getElementById('filterCategory');
    els.filterDate = document.getElementById('filterDate');
    els.clearFiltersBtn = document.getElementById('clearFiltersBtn');
    els.activityList = document.getElementById('activityList');

    // Modals
    els.openLogModalBtn = document.getElementById('openLogModalBtn');
    els.activityModal = document.getElementById('activityModal');
    els.activityModalTitle = document.getElementById('activityModalTitle');
    els.closeActivityModal = document.getElementById('closeActivityModal');
    els.cancelActivityModal = document.getElementById('cancelActivityModal');
    els.modalActivityForm = document.getElementById('modalActivityForm');
    els.editActivityId = document.getElementById('editActivityId');
    els.modalExercise = document.getElementById('modalExercise');
    els.modalDuration = document.getElementById('modalDuration');
    els.modalCalories = document.getElementById('modalCalories');
    els.modalSteps = document.getElementById('modalSteps');
    els.modalDate = document.getElementById('modalDate');
    els.modalNotes = document.getElementById('modalNotes');

    els.openGoalsBtn = document.getElementById('openGoalsBtn');
    els.goalsModal = document.getElementById('goalsModal');
    els.closeGoalsModal = document.getElementById('closeGoalsModal');
    els.cancelGoalsModal = document.getElementById('cancelGoalsModal');
    els.goalsForm = document.getElementById('goalsForm');
    els.goalStepsInput = document.getElementById('goalStepsInput');
    els.goalCaloriesInput = document.getElementById('goalCaloriesInput');
    els.goalMinutesInput = document.getElementById('goalMinutesInput');
    els.goalWaterInput = document.getElementById('goalWaterInput');

    els.openSyncBtn = document.getElementById('openSyncBtn');
    els.syncModal = document.getElementById('syncModal');
    els.closeSyncModal = document.getElementById('closeSyncModal');
    els.exportJsonBtn = document.getElementById('exportJsonBtn');
    els.importJsonInput = document.getElementById('importJsonInput');
    els.resetDemoBtn = document.getElementById('resetDemoBtn');
    els.firebaseForm = document.getElementById('firebaseForm');
    els.firebaseUrlInput = document.getElementById('firebaseUrlInput');
    els.pullFirebaseBtn = document.getElementById('pullFirebaseBtn');

    // Toast
    els.toast = document.getElementById('toast');
    els.toastMessage = document.getElementById('toastMessage');
  }

  /* ==========================================================================
     Date Helpers & Starter Sample Data
     ========================================================================== */
  function getDateKey(daysAgo = 0) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatDisplayDate(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function createSampleData() {
    return {
      activities: [
        {
          id: 'act_1',
          exercise: 'Running',
          duration: 32,
          calories: 340,
          steps: 4800,
          date: getDateKey(0),
          notes: 'Morning neighborhood jog',
        },
        {
          id: 'act_2',
          exercise: 'Walking',
          duration: 25,
          calories: 115,
          steps: 3100,
          date: getDateKey(0),
          notes: 'Lunchtime walk',
        },
        {
          id: 'act_3',
          exercise: 'Strength Training',
          duration: 45,
          calories: 315,
          steps: 1400,
          date: getDateKey(1),
          notes: 'Upper body compound lifts',
        },
        {
          id: 'act_4',
          exercise: 'Cycling',
          duration: 40,
          calories: 360,
          steps: 6200,
          date: getDateKey(2),
          notes: 'Evening stationary ride',
        },
        {
          id: 'act_5',
          exercise: 'HIIT',
          duration: 25,
          calories: 300,
          steps: 4100,
          date: getDateKey(3),
          notes: 'Tabata circuit intervals',
        },
        {
          id: 'act_6',
          exercise: 'Yoga',
          duration: 35,
          calories: 130,
          steps: 5200,
          date: getDateKey(4),
          notes: 'Mobility & recovery flow',
        },
        {
          id: 'act_7',
          exercise: 'Running',
          duration: 45,
          calories: 475,
          steps: 8900,
          date: getDateKey(5),
          notes: 'Long weekend run',
        },
        {
          id: 'act_8',
          exercise: 'Swimming',
          duration: 30,
          calories: 285,
          steps: 3400,
          date: getDateKey(6),
          notes: 'Freestyle laps',
        },
      ],
      waterLogs: [
        { id: 'wat_1', amountMl: 750, date: getDateKey(0) },
        { id: 'wat_2', amountMl: 500, date: getDateKey(0) },
        { id: 'wat_3', amountMl: 2000, date: getDateKey(1) },
      ],
      goals: {
        steps: 10000,
        calories: 600,
        minutes: 45,
        water: 2500,
      },
      firebaseUrl: '',
    };
  }

  /* ==========================================================================
     Persistence (localStorage + optional Firebase REST)
     ========================================================================== */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.activities)) {
          appData = {
            activities: parsed.activities || [],
            waterLogs: parsed.waterLogs || [],
            goals: { steps: 10000, calories: 600, minutes: 45, water: 2500, ...(parsed.goals || {}) },
            firebaseUrl: parsed.firebaseUrl || '',
          };
          return;
        }
      }
    } catch (err) {
      console.warn('Could not load saved state:', err);
    }
    appData = createSampleData();
    saveState();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
    } catch (err) {
      console.error('Could not persist state:', err);
    }
  }

  async function syncToFirebase(silent = false) {
    const baseUrl = (appData.firebaseUrl || '').trim().replace(/\/$/, '');
    if (!baseUrl) return;
    try {
      const res = await fetch(`${baseUrl}/your_fitness_user.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appData),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (!silent) showToast('Synced records to Firebase!');
    } catch (err) {
      if (!silent) showToast(`Firebase sync failed: ${err.message}`);
    }
  }

  async function pullFromFirebase() {
    const baseUrl = (els.firebaseUrlInput.value || appData.firebaseUrl || '').trim().replace(/\/$/, '');
    if (!baseUrl) {
      showToast('Enter a valid Firebase Realtime Database URL first.');
      return;
    }
    try {
      const res = await fetch(`${baseUrl}/your_fitness_user.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const remote = await res.json();
      if (remote && Array.isArray(remote.activities)) {
        appData = {
          activities: remote.activities || [],
          waterLogs: remote.waterLogs || [],
          goals: { ...appData.goals, ...(remote.goals || {}) },
          firebaseUrl: baseUrl,
        };
        saveState();
        renderAll();
        showToast('Pulled latest records from Firebase!');
      } else {
        showToast('No Your Fitness records found at that Firebase URL.');
      }
    } catch (err) {
      showToast(`Pull failed: ${err.message}`);
    }
  }

  /* ==========================================================================
     Theme & Toast
     ========================================================================== */
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
    showToast(`${next.charAt(0).toUpperCase() + next.slice(1)} theme enabled`);
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!els.toast || !els.toastMessage) return;
    els.toastMessage.textContent = msg;
    els.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2500);
  }

  /* ==========================================================================
     Analytics & Dashboard Rendering
     ========================================================================== */
  function getWeekDatesSet() {
    const set = new Set();
    for (let i = 0; i < 7; i++) {
      set.add(getDateKey(i));
    }
    return set;
  }

  function renderKPIs() {
    const todayKey = getDateKey(0);
    const weekSet = getWeekDatesSet();

    const filteredActivities =
      viewMode === 'daily'
        ? appData.activities.filter((a) => a.date === todayKey)
        : appData.activities.filter((a) => weekSet.has(a.date));

    const filteredWater =
      viewMode === 'daily'
        ? appData.waterLogs.filter((w) => w.date === todayKey)
        : appData.waterLogs.filter((w) => weekSet.has(w.date));

    const multiplier = viewMode === 'daily' ? 1 : 7;
    const stepsTarget = appData.goals.steps * multiplier;
    const caloriesTarget = appData.goals.calories * multiplier;
    const minutesTarget = appData.goals.minutes * multiplier;
    const waterTarget = appData.goals.water * multiplier;

    const totalSteps = filteredActivities.reduce((sum, a) => sum + (Number(a.steps) || 0), 0);
    const totalCalories = filteredActivities.reduce((sum, a) => sum + (Number(a.calories) || 0), 0);
    const totalMinutes = filteredActivities.reduce((sum, a) => sum + (Number(a.duration) || 0), 0);
    const workoutsCount = filteredActivities.filter((a) => a.exercise !== 'Daily Steps').length;
    const avgDuration = workoutsCount > 0 ? Math.round(totalMinutes / workoutsCount) : 0;
    const totalWater = filteredWater.reduce((sum, w) => sum + (Number(w.amountMl) || 0), 0);

    // Date subtitle
    els.currentDateLabel.textContent =
      viewMode === 'daily'
        ? `Today • ${formatDisplayDate(todayKey)}`
        : `Weekly Summary • ${formatDisplayDate(getDateKey(6))} – ${formatDisplayDate(todayKey)}`;

    // Update Steps
    const stepsPct = Math.min(100, Math.round((totalSteps / stepsTarget) * 100));
    els.statSteps.textContent = totalSteps.toLocaleString();
    els.statStepsGoal.textContent = `/ ${stepsTarget.toLocaleString()}`;
    els.stepsProgressBar.style.width = `${stepsPct}%`;
    els.stepsPercentLabel.textContent = `${stepsPct}% of goal`;

    // Update Calories
    const calPct = Math.min(100, Math.round((totalCalories / caloriesTarget) * 100));
    els.statCalories.textContent = totalCalories.toLocaleString();
    els.statCaloriesGoal.textContent = `/ ${caloriesTarget.toLocaleString()} kcal`;
    els.caloriesProgressBar.style.width = `${calPct}%`;
    els.caloriesPercentLabel.textContent = `${calPct}% of goal`;
    els.workoutsCountLabel.textContent = `${workoutsCount} ${workoutsCount === 1 ? 'workout' : 'workouts'}`;

    // Update Minutes
    const minPct = Math.min(100, Math.round((totalMinutes / minutesTarget) * 100));
    els.statMinutes.textContent = totalMinutes.toLocaleString();
    els.statMinutesGoal.textContent = `/ ${minutesTarget.toLocaleString()} min`;
    els.minutesProgressBar.style.width = `${minPct}%`;
    els.minutesPercentLabel.textContent = `${minPct}% of goal`;
    els.avgDurationLabel.textContent = `Avg ${avgDuration} min`;

    // Update Water
    const waterPct = Math.min(100, Math.round((totalWater / waterTarget) * 100));
    els.statWater.textContent = totalWater.toLocaleString();
    els.statWaterGoal.textContent = `/ ${waterTarget.toLocaleString()} ml`;
    els.waterProgressBar.style.width = `${waterPct}%`;
    els.waterPercentLabel.textContent = `${waterPct}% of goal`;
  }

  function renderWeeklyChart() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const dateKey = getDateKey(i);
      const [y, m, d] = dateKey.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const dayLabel = dt.toLocaleDateString('en-US', { weekday: 'short' });

      const dayActivities = appData.activities.filter((a) => a.date === dateKey);
      const calories = dayActivities.reduce((s, a) => s + (Number(a.calories) || 0), 0);
      const steps = dayActivities.reduce((s, a) => s + (Number(a.steps) || 0), 0);
      const minutes = dayActivities.reduce((s, a) => s + (Number(a.duration) || 0), 0);

      days.push({
        dateKey,
        dayLabel,
        isToday: i === 0,
        value: activeChartMetric === 'calories' ? calories : activeChartMetric === 'steps' ? steps : minutes,
      });
    }

    const maxVal = Math.max(...days.map((d) => d.value), 1);
    const total = days.reduce((s, d) => s + d.value, 0);
    const avg = Math.round(total / 7);
    const best = days.reduce((prev, curr) => (curr.value > prev.value ? curr : prev), days[0]);

    const unitSuffix = activeChartMetric === 'calories' ? 'kcal' : activeChartMetric === 'steps' ? 'steps' : 'min';

    els.chartTotalValue.textContent = `${total.toLocaleString()} ${unitSuffix}`;
    els.chartAvgValue.textContent = `${avg.toLocaleString()} ${unitSuffix}`;
    els.chartBestDay.textContent = best && best.value > 0 ? `${best.dayLabel} (${best.value.toLocaleString()})` : '—';

    els.weeklyChartContainer.innerHTML = days
      .map((d) => {
        const heightPct = d.value > 0 ? Math.max(6, Math.round((d.value / maxVal) * 100)) : 2;
        return `
          <div class="chart-bar-col ${d.isToday ? 'is-today' : ''}" title="${d.dateKey}: ${d.value.toLocaleString()} ${unitSuffix}">
            <span class="chart-bar-val">${d.value > 0 ? d.value.toLocaleString() : '0'}</span>
            <div class="chart-bar-track">
              <div class="chart-bar-fill metric-${activeChartMetric}" style="height: ${heightPct}%;"></div>
            </div>
            <span class="chart-bar-day">${d.isToday ? 'Today' : d.dayLabel}</span>
          </div>
        `;
      })
      .join('');
  }

  function renderActivityHistory() {
    const catFilter = els.filterCategory.value;
    const dateFilter = els.filterDate.value;

    const hasFilters = catFilter !== 'ALL' || dateFilter !== '';
    els.clearFiltersBtn.classList.toggle('hidden', !hasFilters);

    const filtered = appData.activities
      .filter((a) => {
        const matchesCat = catFilter === 'ALL' || a.exercise === catFilter;
        const matchesDate = !dateFilter || a.date === dateFilter;
        return matchesCat && matchesDate;
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

    if (filtered.length === 0) {
      els.activityList.innerHTML = `
        <div class="empty-history">
          No activities found. Log a workout above or clear your filters to view your history.
        </div>
      `;
      return;
    }

    els.activityList.innerHTML = filtered
      .map((act) => {
        const icon = EXERCISE_ICONS[act.exercise] || '💪';
        const safeExercise = escapeHtml(act.exercise);
        const safeNotes = act.notes ? ` &bull; ${escapeHtml(act.notes)}` : '';
        return `
          <div class="activity-row">
            <div class="activity-main">
              <div class="activity-badge-icon">${icon}</div>
              <div>
                <div class="activity-title">${safeExercise}</div>
                <div class="activity-meta">${formatDisplayDate(act.date)}${safeNotes}</div>
              </div>
            </div>
            <div class="activity-stats">
              ${act.steps > 0 ? `<span class="activity-pill">${Number(act.steps).toLocaleString()} steps</span>` : ''}
              ${act.duration > 0 ? `<span class="activity-pill">${act.duration} min</span>` : ''}
              <span class="activity-pill burn">${act.calories} kcal</span>
              <div class="row-actions">
                <button class="row-btn edit" data-id="${act.id}" title="Edit entry" aria-label="Edit entry">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button class="row-btn delete" data-id="${act.id}" title="Delete entry" aria-label="Delete entry">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    els.activityList.querySelectorAll('.row-btn.edit').forEach((btn) => {
      btn.addEventListener('click', () => openEditActivityModal(btn.getAttribute('data-id')));
    });

    els.activityList.querySelectorAll('.row-btn.delete').forEach((btn) => {
      btn.addEventListener('click', () => deleteActivity(btn.getAttribute('data-id')));
    });
  }

  function renderAll() {
    renderKPIs();
    renderWeeklyChart();
    renderActivityHistory();
  }

  /* ==========================================================================
     CRUD Actions
     ========================================================================== */
  function addActivity(entry) {
    appData.activities.unshift({
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ...entry,
    });
    saveState();
    syncToFirebase(true);
    renderAll();
  }

  function updateActivity(id, updatedFields) {
    const idx = appData.activities.findIndex((a) => a.id === id);
    if (idx === -1) return;
    appData.activities[idx] = { ...appData.activities[idx], ...updatedFields };
    saveState();
    syncToFirebase(true);
    renderAll();
  }

  function deleteActivity(id) {
    appData.activities = appData.activities.filter((a) => a.id !== id);
    saveState();
    syncToFirebase(true);
    renderAll();
    showToast('Activity entry deleted.');
  }

  function addQuickSteps(stepsCount) {
    const today = getDateKey(0);
    const estCalories = Math.round(stepsCount * 0.04);
    addActivity({
      exercise: 'Daily Steps',
      duration: 0,
      calories: estCalories,
      steps: stepsCount,
      date: today,
      notes: 'Quick step log',
    });
    showToast(`+${stepsCount.toLocaleString()} steps added!`);
  }

  function addQuickWater(amountMl) {
    appData.waterLogs.push({
      id: `wat_${Date.now()}`,
      amountMl,
      date: getDateKey(0),
    });
    saveState();
    syncToFirebase(true);
    renderKPIs();
    showToast(`+${amountMl} ml water logged!`);
  }

  /* ==========================================================================
     Modals
     ========================================================================== */
  function openNewActivityModal() {
    els.activityModalTitle.textContent = 'Log Fitness Activity';
    els.editActivityId.value = '';
    els.modalExercise.value = 'Running';
    els.modalDuration.value = '30';
    els.modalCalories.value = '315';
    els.modalSteps.value = '4000';
    els.modalDate.value = getDateKey(0);
    els.modalNotes.value = '';
    openModal(els.activityModal);
  }

  function openEditActivityModal(id) {
    const act = appData.activities.find((a) => a.id === id);
    if (!act) return;
    els.activityModalTitle.textContent = 'Edit Activity';
    els.editActivityId.value = act.id;
    els.modalExercise.value = act.exercise;
    els.modalDuration.value = String(act.duration);
    els.modalCalories.value = String(act.calories);
    els.modalSteps.value = String(act.steps || 0);
    els.modalDate.value = act.date;
    els.modalNotes.value = act.notes || '';
    openModal(els.activityModal);
  }

  function openGoalsModal() {
    els.goalStepsInput.value = String(appData.goals.steps);
    els.goalCaloriesInput.value = String(appData.goals.calories);
    els.goalMinutesInput.value = String(appData.goals.minutes);
    els.goalWaterInput.value = String(appData.goals.water);
    openModal(els.goalsModal);
  }

  function openSyncModal() {
    els.firebaseUrlInput.value = appData.firebaseUrl || '';
    openModal(els.syncModal);
  }

  function openModal(modal) {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal(modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  /* ==========================================================================
     Helpers & Event Wiring
     ========================================================================== */
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function autoEstimateCalories(exerciseSelect, durationInput, caloriesInput) {
    const rate = CALORIES_PER_MIN[exerciseSelect.value] ?? 6.5;
    const mins = Number(durationInput.value) || 0;
    if (mins > 0 && rate > 0) {
      caloriesInput.value = String(Math.round(mins * rate));
    }
  }

  function attachEvents() {
    els.themeToggle.addEventListener('click', toggleTheme);

    // Daily / Weekly view switch
    els.viewDailyBtn.addEventListener('click', () => {
      viewMode = 'daily';
      els.viewDailyBtn.classList.add('active');
      els.viewWeeklyBtn.classList.remove('active');
      renderKPIs();
    });

    els.viewWeeklyBtn.addEventListener('click', () => {
      viewMode = 'weekly';
      els.viewWeeklyBtn.classList.add('active');
      els.viewDailyBtn.classList.remove('active');
      renderKPIs();
    });

    // Quick Dashboard Buttons
    els.quickStepBtn.addEventListener('click', () => addQuickSteps(1000));
    els.quickWaterBtn.addEventListener('click', () => addQuickWater(250));

    // Chart metric tabs
    els.metricTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        els.metricTabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        activeChartMetric = tab.getAttribute('data-metric');
        renderWeeklyChart();
      });
    });

    // Quick Log Form auto-estimate & submit
    els.quickExercise.addEventListener('change', () =>
      autoEstimateCalories(els.quickExercise, els.quickDuration, els.quickCalories)
    );
    els.quickDuration.addEventListener('input', () =>
      autoEstimateCalories(els.quickExercise, els.quickDuration, els.quickCalories)
    );

    els.quickLogForm.addEventListener('submit', (e) => {
      e.preventDefault();
      addActivity({
        exercise: els.quickExercise.value,
        duration: Number(els.quickDuration.value) || 0,
        calories: Number(els.quickCalories.value) || 0,
        steps: Number(els.quickSteps.value) || 0,
        date: els.quickDate.value || getDateKey(0),
        notes: '',
      });
      showToast(`${els.quickExercise.value} logged!`);
    });

    // History Filters
    els.filterCategory.addEventListener('change', renderActivityHistory);
    els.filterDate.addEventListener('change', renderActivityHistory);
    els.clearFiltersBtn.addEventListener('click', () => {
      els.filterCategory.value = 'ALL';
      els.filterDate.value = '';
      renderActivityHistory();
    });

    // Activity Modal
    els.openLogModalBtn.addEventListener('click', openNewActivityModal);
    els.closeActivityModal.addEventListener('click', () => closeModal(els.activityModal));
    els.cancelActivityModal.addEventListener('click', () => closeModal(els.activityModal));
    els.activityModal.addEventListener('click', (e) => {
      if (e.target === els.activityModal) closeModal(els.activityModal);
    });

    els.modalExercise.addEventListener('change', () =>
      autoEstimateCalories(els.modalExercise, els.modalDuration, els.modalCalories)
    );
    els.modalDuration.addEventListener('input', () =>
      autoEstimateCalories(els.modalExercise, els.modalDuration, els.modalCalories)
    );

    els.modalActivityForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = els.editActivityId.value.trim();
      const entry = {
        exercise: els.modalExercise.value,
        duration: Number(els.modalDuration.value) || 0,
        calories: Number(els.modalCalories.value) || 0,
        steps: Number(els.modalSteps.value) || 0,
        date: els.modalDate.value || getDateKey(0),
        notes: els.modalNotes.value.trim(),
      };

      if (id) {
        updateActivity(id, entry);
        showToast('Activity updated!');
      } else {
        addActivity(entry);
        showToast('Activity logged!');
      }
      closeModal(els.activityModal);
    });

    // Goals Modal
    els.openGoalsBtn.addEventListener('click', openGoalsModal);
    els.closeGoalsModal.addEventListener('click', () => closeModal(els.goalsModal));
    els.cancelGoalsModal.addEventListener('click', () => closeModal(els.goalsModal));
    els.goalsModal.addEventListener('click', (e) => {
      if (e.target === els.goalsModal) closeModal(els.goalsModal);
    });

    els.goalsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      appData.goals = {
        steps: Number(els.goalStepsInput.value) || 10000,
        calories: Number(els.goalCaloriesInput.value) || 600,
        minutes: Number(els.goalMinutesInput.value) || 45,
        water: Number(els.goalWaterInput.value) || 2500,
      };
      saveState();
      syncToFirebase(true);
      renderKPIs();
      closeModal(els.goalsModal);
      showToast('Daily goals updated!');
    });

    // Sync Modal
    els.openSyncBtn.addEventListener('click', openSyncModal);
    els.closeSyncModal.addEventListener('click', () => closeModal(els.syncModal));
    els.syncModal.addEventListener('click', (e) => {
      if (e.target === els.syncModal) closeModal(els.syncModal);
    });

    els.exportJsonBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(appData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `your_fitness_backup_${getDateKey(0)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported fitness data JSON!');
    });

    els.importJsonInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target.result);
          if (!imported || !Array.isArray(imported.activities)) {
            throw new Error('Invalid Your Fitness JSON format');
          }
          appData = {
            activities: imported.activities || [],
            waterLogs: imported.waterLogs || [],
            goals: { ...appData.goals, ...(imported.goals || {}) },
            firebaseUrl: imported.firebaseUrl || appData.firebaseUrl || '',
          };
          saveState();
          renderAll();
          closeModal(els.syncModal);
          showToast('Backup imported successfully!');
        } catch (err) {
          showToast(`Import error: ${err.message}`);
        }
      };
      reader.readAsText(file);
    });

    els.resetDemoBtn.addEventListener('click', () => {
      appData = createSampleData();
      saveState();
      renderAll();
      closeModal(els.syncModal);
      showToast('Sample 7-day fitness data loaded!');
    });

    els.firebaseForm.addEventListener('submit', (e) => {
      e.preventDefault();
      appData.firebaseUrl = els.firebaseUrlInput.value.trim();
      saveState();
      syncToFirebase(false);
    });

    els.pullFirebaseBtn.addEventListener('click', pullFromFirebase);

    // Escape closes open modals
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal(els.activityModal);
        closeModal(els.goalsModal);
        closeModal(els.syncModal);
      }
    });
  }

  /* ==========================================================================
     Init
     ========================================================================== */
  function init() {
    cacheDOM();
    initTheme();
    loadState();
    els.quickDate.value = getDateKey(0);
    attachEvents();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
