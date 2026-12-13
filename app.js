// ==========================================
// Academic Era - Personal Study & Task PWA
// ==========================================

// 30 Diverse Motivational Phrases (No personal names, non-repeating back-to-back)
const ENCOURAGEMENTS = [
  "أقوى طالبة!",
  "يا بطلة!",
  "شطووورة!",
  "فخورة فيكِ مرة!",
  "يا عسل يا منجزة!",
  "مبدعة كالعادة!",
  "Engineering Queen!",
  "You did it, girl!",
  "إنجاز يفتح النفس!",
  "خطوة جديدة نحو القمة!",
  "تألقتي اليوم كعادتكِ!",
  "همّتكِ عالية وتُرفع لها القبعة!",
  "برافو عليكِ يا ذكية!",
  "استمري بهذا الشغف الجميل!",
  "أنتِ قدّها وقدود!",
  "نجمة الإنجاز لهذا اليوم!",
  "يا زين هالتركيز والاجتهاد!",
  "فخامة الإنجاز تليق بكِ!",
  "كل خطوة تقرّبكِ لحلمكِ!",
  "إصراركِ يصنع المعجزات!",
  "ملكة التنظيم والاجتهاد!",
  "مجهود رائع يستحق الاحتفال!",
  "تستاهلين أحلى فيونكة إنجاز!",
  "عقلية جبارة وروح جميلة!",
  "أبدعتي بكل تفاصيل المهمة!",
  "لا شيء يوقف طموحكِ!",
  "You are unstoppable!",
  "Pure academic brilliance!",
  "Keep shining, superstar!",
  "So proud of your focus!"
];

const STORAGE_KEY = "academic_era_state_v1";

// Initial clean state (No pre-filled tasks or personal info)
const defaultState = {
  tasks: [],
  subjects: [],
  exams: [],
  projects: [],
  rewards: [],
  points: 0,
  pomoSessionsToday: 0,
  pomoLastDate: getTodayISO(),
  lastPhraseIndex: -1,
  soundSettings: {
    preset: "sparkle",
    volume: 0.75,
    muted: false
  }
};

let state = loadState();
let scheduleFilter = "today";

// ==========================================
// Helpers & LocalStorage
// ==========================================
function getTodayISO() {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().split("T")[0];
}

function addDaysISO(isoDate, daysToAdd) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + daysToAdd);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().split("T")[0];
}

function getWeekBounds() {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun
  const start = new Date(now);
  start.setDate(now.getDate() - day);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const offset = now.getTimezoneOffset() * 60000;
  return {
    start: new Date(start.getTime() - offset).toISOString().split("T")[0],
    end: new Date(end.getTime() - offset).toISOString().split("T")[0]
  };
}

function formatArabicDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("ar-EG", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
}

function daysBetween(fromISO, toISO) {
  const [y1, m1, d1] = fromISO.split("-").map(Number);
  const [y2, m2, d2] = toISO.split("-").map(Number);
  const a = new Date(y1, m1 - 1, d1);
  const b = new Date(y2, m2 - 1, d2);
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    const merged = {
      ...structuredClone(defaultState),
      ...parsed,
      soundSettings: {
        ...defaultState.soundSettings,
        ...(parsed.soundSettings || {})
      }
    };
    if (merged.pomoLastDate !== getTodayISO()) {
      merged.pomoSessionsToday = 0;
      merged.pomoLastDate = getTodayISO();
    }
    return merged;
  } catch (e) {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ==========================================
// Web Audio API Celebration Sound Synthesizer
// ==========================================
let audioCtx = null;

function playCelebrationSound() {
  const { preset, volume, muted } = state.soundSettings;
  if (muted || volume <= 0) return;

  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(volume * 0.35, now);
    masterGain.connect(audioCtx.destination);

    const patterns = {
      sparkle: [
        { freq: 523.25, time: 0, dur: 0.18, type: "sine" },     // C5
        { freq: 659.25, time: 0.08, dur: 0.18, type: "sine" },  // E5
        { freq: 783.99, time: 0.16, dur: 0.22, type: "sine" },  // G5
        { freq: 1046.5, time: 0.24, dur: 0.42, type: "triangle" } // C6
      ],
      harp: [
        { freq: 440.0, time: 0, dur: 0.25, type: "triangle" },
        { freq: 554.37, time: 0.07, dur: 0.25, type: "triangle" },
        { freq: 659.25, time: 0.14, dur: 0.25, type: "triangle" },
        { freq: 880.0, time: 0.21, dur: 0.35, type: "sine" },
        { freq: 1108.73, time: 0.28, dur: 0.45, type: "sine" }
      ],
      musicbox: [
        { freq: 783.99, time: 0, dur: 0.2, type: "sine" },
        { freq: 987.77, time: 0.11, dur: 0.2, type: "sine" },
        { freq: 1174.66, time: 0.22, dur: 0.2, type: "sine" },
        { freq: 1567.98, time: 0.33, dur: 0.45, type: "sine" }
      ],
      fanfare: [
        { freq: 523.25, time: 0, dur: 0.14, type: "triangle" },
        { freq: 523.25, time: 0.15, dur: 0.14, type: "triangle" },
        { freq: 659.25, time: 0.30, dur: 0.18, type: "triangle" },
        { freq: 783.99, time: 0.48, dur: 0.45, type: "sine" }
      ]
    };

    const notes = patterns[preset] || patterns.sparkle;
    notes.forEach((n) => {
      const osc = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();
      osc.type = n.type;
      osc.frequency.setValueAtTime(n.freq, now + n.time);

      noteGain.gain.setValueAtTime(0.001, now + n.time);
      noteGain.gain.exponentialRampToValueAtTime(1, now + n.time + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + n.time + n.dur);

      osc.connect(noteGain);
      noteGain.connect(masterGain);

      osc.start(now + n.time);
      osc.stop(now + n.time + n.dur + 0.05);
    });
  } catch (err) {
    // Audio playback fallback silently ignored
  }
}

// ==========================================
// Celebration Visuals (Hearts, Bows, Stars & Toast)
// ==========================================
let toastTimeout = null;
let particles = [];
let animationFrameId = null;

function getNextEncouragement() {
  let idx;
  do {
    idx = Math.floor(Math.random() * ENCOURAGEMENTS.length);
  } while (idx === state.lastPhraseIndex && ENCOURAGEMENTS.length > 1);
  state.lastPhraseIndex = idx;
  saveState();
  return ENCOURAGEMENTS[idx];
}

function triggerCelebration(pointsEarned = 10, customMessage = null) {
  playCelebrationSound();

  const phrase = customMessage || getNextEncouragement();
  const toast = document.getElementById("celebration-toast");
  const textEl = document.getElementById("celebration-text");
  const ptsEl = document.getElementById("celebration-points");

  textEl.textContent = phrase;
  ptsEl.textContent = `+${pointsEarned} نقاط 💜`;
  toast.classList.remove("hidden");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3200);

  launchConfettiSymbols();
}

function launchConfettiSymbols() {
  const canvas = document.getElementById("celebration-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const symbols = ["💜", "🎀", "✨", "🤍", "🌸", "⭐", "🪻"];
  for (let i = 0; i < 36; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: canvas.height + 20 + Math.random() * 80,
      vx: (Math.random() - 0.5) * 3.2,
      vy: -(Math.random() * 5.5 + 4.5),
      gravity: 0.08,
      size: Math.floor(Math.random() * 14) + 18,
      symbol: symbols[Math.floor(Math.random() * symbols.length)],
      alpha: 1,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.08
    });
  }

  if (!animationFrameId) {
    renderParticles();
  }
}

function renderParticles() {
  const canvas = document.getElementById("celebration-canvas");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.rotation += p.vRot;
    if (p.vy > 0) p.alpha -= 0.015;

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.font = `${p.size}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(p.symbol, 0, 0);
    ctx.restore();
  });

  particles = particles.filter((p) => p.alpha > 0 && p.y < canvas.height + 60);

  if (particles.length > 0) {
    animationFrameId = requestAnimationFrame(renderParticles);
  } else {
    animationFrameId = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

// ==========================================
// Points & Progress Calculations
// ==========================================
function addPoints(amount) {
  state.points = Math.max(0, state.points + amount);
  saveState();
  updatePointsUI();
}

function updatePointsUI() {
  document.getElementById("header-points").textContent = state.points;
  document.getElementById("rewards-points-display").textContent = state.points;
  renderRewards();
}

function updateProgressRings() {
  const today = getTodayISO();
  const { start, end } = getWeekBounds();

  const dailyTasks = state.tasks.filter((t) => t.date === today);
  const dailyDone = dailyTasks.filter((t) => t.completed).length;
  const dailyPct = dailyTasks.length ? Math.round((dailyDone / dailyTasks.length) * 100) : 0;

  const weeklyTasks = state.tasks.filter((t) => t.date >= start && t.date <= end);
  const weeklyDone = weeklyTasks.filter((t) => t.completed).length;
  const weeklyPct = weeklyTasks.length ? Math.round((weeklyDone / weeklyTasks.length) * 100) : 0;

  const circumference = 2 * Math.PI * 42; // 263.89
  const dailyOffset = circumference - (dailyPct / 100) * circumference;
  const weeklyOffset = circumference - (weeklyPct / 100) * circumference;

  document.getElementById("daily-ring-circle").style.strokeDashoffset = dailyOffset;
  document.getElementById("weekly-ring-circle").style.strokeDashoffset = weeklyOffset;

  document.getElementById("daily-percent-text").textContent = `${dailyPct}%`;
  document.getElementById("weekly-percent-text").textContent = `${weeklyPct}%`;

  document.getElementById("daily-count-label").textContent = `${dailyDone} من ${dailyTasks.length} مهام`;
  document.getElementById("weekly-count-label").textContent = `${weeklyDone} من ${weeklyTasks.length} مهام`;
}

// ==========================================
// Render Functions
// ==========================================
function renderAll() {
  updatePointsUI();
  updateProgressRings();
  renderTasks();
  renderSubjects();
  renderExams();
  renderProjects();
  renderRewards();
  document.getElementById("pomo-sessions-count").textContent = state.pomoSessionsToday;
}

function renderTasks() {
  const container = document.getElementById("tasks-list");
  const today = getTodayISO();

  let filtered = [...state.tasks];
  if (scheduleFilter === "today") {
    filtered = filtered.filter((t) => t.date === today);
  } else if (scheduleFilter === "upcoming") {
    filtered = filtered.filter((t) => t.date > today);
  }

  filtered.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return (a.date || "").localeCompare(b.date || "");
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">لا توجد مهام في هذه القائمة بعد 🪻<br/>أضيفي أول مهمة لتبدئي رحلة الإنجاز!</div>`;
    return;
  }

  container.innerHTML = filtered
    .map(
      (task) => `
      <div class="task-item ${task.completed ? "completed" : ""}">
        <div class="task-left">
          <button type="button" class="task-checkbox" onclick="toggleTask('${task.id}')" aria-label="تحديد المهمة كمنجزة">
            ${task.completed ? "✓" : ""}
          </button>
          <div class="task-info">
            <span class="task-title">${escapeHTML(task.title)}</span>
            <div class="task-meta">
              ${task.subjectName ? `<span class="tag-pill" style="background:${task.color || '#EDE3F9'}33">${escapeHTML(task.subjectName)}</span>` : ""}
              <span>📅 ${formatArabicDate(task.date)}</span>
            </div>
          </div>
        </div>
        <div class="item-actions">
          <button type="button" class="mini-btn" onclick="openEditModal('task', '${task.id}')" title="تعديل">✏️</button>
          <button type="button" class="mini-btn delete" onclick="deleteTask('${task.id}')" title="حذف">🗑️</button>
        </div>
      </div>
    `
    )
    .join("");
}

function renderSubjects() {
  const container = document.getElementById("subjects-list");
  if (state.subjects.length === 0) {
    container.innerHTML = `<div class="empty-state">لم تضيفي أي مادة دراسية بعد 📚<br/>أضيفي موادكِ وسنوزع لكِ الأبواب والصفحات تلقائيًا!</div>`;
    return;
  }

  container.innerHTML = state.subjects
    .map((s) => {
      const pagesPerDay = Math.ceil(s.pages / s.days);
      const chaptersPerDay = (s.chapters / s.days).toFixed(1).replace(/\.0$/, "");
      return `
        <div class="entity-card">
          <div class="entity-top">
            <div>
              <div class="subject-title-row">
                <span class="color-dot" style="background:${s.color}"></span>
                <strong>${escapeHTML(s.name)}</strong>
              </div>
              <p class="muted-text">تبدأ في ${formatArabicDate(s.startDate)} • لمدة ${s.days} أيام</p>
            </div>
            <div class="item-actions">
              <button type="button" class="mini-btn" onclick="openEditModal('subject', '${s.id}')" title="تعديل">✏️</button>
              <button type="button" class="mini-btn delete" onclick="deleteSubject('${s.id}')" title="حذف">🗑️</button>
            </div>
          </div>
          <div class="distribution-box">
            <div><strong>${s.chapters}</strong>أبواب</div>
            <div><strong>${s.pages}</strong>صفحة</div>
            <div><strong>${pagesPerDay}</strong>صفحة / يوم</div>
            <div><strong>${chaptersPerDay}</strong>باب / يوم</div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderExams() {
  const listEl = document.getElementById("exams-list");
  const homePreviewEl = document.getElementById("home-exams-preview");
  const today = getTodayISO();

  const sorted = [...state.exams].sort((a, b) => a.date.localeCompare(b.date));

  if (sorted.length === 0) {
    const emptyMsg = `<div class="empty-state">لا توجد مواعيد اختبارات مسجلة حاليًا 🗓️</div>`;
    listEl.innerHTML = emptyMsg;
    homePreviewEl.innerHTML = emptyMsg;
    return;
  }

  const buildExamCard = (ex) => {
    const diff = daysBetween(today, ex.date);
    let badgeText = "";
    if (diff < 0) badgeText = "انتهى ✓";
    else if (diff === 0) badgeText = "اليوم! ✨";
    else if (diff === 1) badgeText = "غدًا 🎀";
    else badgeText = `متبقي ${diff} أيام`;

    return `
      <div class="task-item">
        <div class="task-info">
          <span class="task-title">${escapeHTML(ex.subject)} <span class="tag-pill">${escapeHTML(ex.type)}</span></span>
          <div class="task-meta">
            <span>📅 ${formatArabicDate(ex.date)}</span>
            ${ex.time ? `<span>⏰ ${ex.time}</span>` : ""}
          </div>
        </div>
        <div class="item-actions">
          <span class="countdown-badge">${badgeText}</span>
          <button type="button" class="mini-btn" onclick="openEditModal('exam', '${ex.id}')" title="تعديل">✏️</button>
          <button type="button" class="mini-btn delete" onclick="deleteExam('${ex.id}')" title="حذف">🗑️</button>
        </div>
      </div>
    `;
  };

  listEl.innerHTML = sorted.map(buildExamCard).join("");
  const upcomingOnly = sorted.filter((ex) => ex.date >= today).slice(0, 3);
  homePreviewEl.innerHTML = upcomingOnly.length
    ? upcomingOnly.map(buildExamCard).join("")
    : `<div class="empty-state">لا توجد اختبارات قادمة قريبة 🌸</div>`;
}

function renderProjects() {
  const container = document.getElementById("projects-list");
  if (state.projects.length === 0) {
    container.innerHTML = `<div class="empty-state">لا توجد مشاريع أو تسليمات جامعية مسجلة بعد 🎓</div>`;
    return;
  }

  const sorted = [...state.projects].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return a.deadline.localeCompare(b.deadline);
  });

  container.innerHTML = sorted
    .map(
      (p) => `
      <div class="task-item ${p.completed ? "completed" : ""}">
        <div class="task-left">
          <button type="button" class="task-checkbox" onclick="toggleProject('${p.id}')" aria-label="إنجاز المشروع">
            ${p.completed ? "✓" : ""}
          </button>
          <div class="task-info">
            <span class="task-title">${escapeHTML(p.title)} <span class="tag-pill">${escapeHTML(p.course)}</span></span>
            <div class="task-meta">
              <span>📅 التسليم: ${formatArabicDate(p.deadline)}</span>
              ${p.notes ? `<span>• ${escapeHTML(p.notes)}</span>` : ""}
            </div>
          </div>
        </div>
        <div class="item-actions">
          <button type="button" class="mini-btn" onclick="openEditModal('project', '${p.id}')" title="تعديل">✏️</button>
          <button type="button" class="mini-btn delete" onclick="deleteProject('${p.id}')" title="حذف">🗑️</button>
        </div>
      </div>
    `
    )
    .join("");
}

function renderRewards() {
  const container = document.getElementById("rewards-list");
  if (state.rewards.length === 0) {
    container.innerHTML = `<div class="empty-state">أضيفي مكافآتكِ المفضلة هنا لتحفّزي نفسكِ على جمع النقاط 🎁🎀</div>`;
    return;
  }

  container.innerHTML = state.rewards
    .map((r) => {
      const canAfford = state.points >= r.cost;
      return `
        <div class="task-item">
          <div class="task-info">
            <span class="task-title">🎁 ${escapeHTML(r.title)}</span>
            <div class="task-meta">
              <span>التكلفة: <strong>${r.cost} نقطة</strong></span>
              ${r.redeemedCount ? `<span>• حصلتِ عليها ${r.redeemedCount} مرة 👑</span>` : ""}
            </div>
          </div>
          <div class="item-actions">
            <button type="button" class="reward-redeem-btn" ${canAfford ? "" : "disabled"} onclick="redeemReward('${r.id}')">
              استبدال ✨
            </button>
            <button type="button" class="mini-btn delete" onclick="deleteReward('${r.id}')" title="حذف">🗑️</button>
          </div>
        </div>
      `;
    })
    .join("");
}

// ==========================================
// CRUD Actions
// ==========================================
window.toggleTask = function (id) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  if (task.completed) {
    addPoints(10);
    triggerCelebration(10);
  } else {
    addPoints(-10);
  }
  saveState();
  renderTasks();
  updateProgressRings();
};

window.deleteTask = function (id) {
  state.tasks = state.tasks.filter((t) => t.id !== id);
  saveState();
  renderTasks();
  updateProgressRings();
};

window.deleteSubject = function (id) {
  state.subjects = state.subjects.filter((s) => s.id !== id);
  state.tasks = state.tasks.filter((t) => t.subjectId !== id);
  saveState();
  renderSubjects();
  renderTasks();
  updateProgressRings();
};

window.deleteExam = function (id) {
  state.exams = state.exams.filter((e) => e.id !== id);
  saveState();
  renderExams();
};

window.toggleProject = function (id) {
  const proj = state.projects.find((p) => p.id === id);
  if (!proj) return;
  proj.completed = !proj.completed;
  if (proj.completed) {
    addPoints(30);
    triggerCelebration(30);
  } else {
    addPoints(-30);
  }
  saveState();
  renderProjects();
};

window.deleteProject = function (id) {
  state.projects = state.projects.filter((p) => p.id !== id);
  saveState();
  renderProjects();
};

window.redeemReward = function (id) {
  const reward = state.rewards.find((r) => r.id === id);
  if (!reward || state.points < reward.cost) return;
  state.points -= reward.cost;
  reward.redeemedCount = (reward.redeemedCount || 0) + 1;
  saveState();
  updatePointsUI();
  playCelebrationSound();
  launchConfettiSymbols();

  const toast = document.getElementById("celebration-toast");
  document.getElementById("celebration-text").textContent = `مبارك لكِ مكافأة: ${reward.title}! 🎀`;
  document.getElementById("celebration-points").textContent = `-${reward.cost} نقطة 👑`;
  toast.classList.remove("hidden");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.add("hidden"), 3400);
};

window.deleteReward = function (id) {
  state.rewards = state.rewards.filter((r) => r.id !== id);
  saveState();
  renderRewards();
};

// ==========================================
// Edit Modal Logic
// ==========================================
window.openEditModal = function (type, id) {
  const modal = document.getElementById("edit-modal");
  const fieldsContainer = document.getElementById("edit-modal-fields");
  document.getElementById("edit-item-type").value = type;
  document.getElementById("edit-item-id").value = id;

  if (type === "task") {
    const t = state.tasks.find((item) => item.id === id);
    if (!t) return;
    fieldsContainer.innerHTML = `
      <div class="form-group">
        <label>عنوان المهمة</label>
        <input type="text" id="edit-task-title" value="${escapeHTML(t.title)}" required />
      </div>
      <div class="form-group">
        <label>التاريخ</label>
        <input type="date" id="edit-task-date" value="${t.date}" required />
      </div>
    `;
  } else if (type === "subject") {
    const s = state.subjects.find((item) => item.id === id);
    if (!s) return;
    fieldsContainer.innerHTML = `
      <div class="form-group">
        <label>اسم المادة</label>
        <input type="text" id="edit-subj-name" value="${escapeHTML(s.name)}" required />
      </div>
      <div class="form-row triple">
        <div class="form-group">
          <label>الأبواب</label>
          <input type="number" id="edit-subj-chapters" min="1" value="${s.chapters}" required />
        </div>
        <div class="form-group">
          <label>الصفحات</label>
          <input type="number" id="edit-subj-pages" min="1" value="${s.pages}" required />
        </div>
        <div class="form-group">
          <label>الأيام</label>
          <input type="number" id="edit-subj-days" min="1" value="${s.days}" required />
        </div>
      </div>
    `;
  } else if (type === "exam") {
    const ex = state.exams.find((item) => item.id === id);
    if (!ex) return;
    fieldsContainer.innerHTML = `
      <div class="form-group">
        <label>اسم الاختبار</label>
        <input type="text" id="edit-exam-subject" value="${escapeHTML(ex.subject)}" required />
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>التاريخ</label>
          <input type="date" id="edit-exam-date" value="${ex.date}" required />
        </div>
        <div class="form-group">
          <label>الوقت</label>
          <input type="time" id="edit-exam-time" value="${ex.time || ""}" />
        </div>
      </div>
    `;
  } else if (type === "project") {
    const p = state.projects.find((item) => item.id === id);
    if (!p) return;
    fieldsContainer.innerHTML = `
      <div class="form-group">
        <label>عنوان المشروع</label>
        <input type="text" id="edit-proj-title" value="${escapeHTML(p.title)}" required />
      </div>
      <div class="form-group">
        <label>المقرر</label>
        <input type="text" id="edit-proj-course" value="${escapeHTML(p.course)}" required />
      </div>
      <div class="form-group">
        <label>موعد التسليم</label>
        <input type="date" id="edit-proj-deadline" value="${p.deadline}" required />
      </div>
      <div class="form-group">
        <label>ملاحظات</label>
        <input type="text" id="edit-proj-notes" value="${escapeHTML(p.notes || "")}" />
      </div>
    `;
  }

  modal.classList.remove("hidden");
};

// ==========================================
// Pomodoro Timer Logic
// ==========================================
let pomoDuration = 25 * 60;
let pomoRemaining = pomoDuration;
let pomoMode = "focus";
let pomoInterval = null;

function formatTimer(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2, "0");
  const s = (sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function updatePomoDisplay() {
  document.getElementById("pomo-timer-display").textContent = formatTimer(pomoRemaining);
}

function startPomodoro() {
  if (pomoInterval) return;
  document.getElementById("pomo-start-btn").disabled = true;
  document.getElementById("pomo-pause-btn").disabled = false;
  document.getElementById("pomo-status-label").textContent =
    pomoMode === "focus" || pomoMode === "deep" ? "وقت التركيز الهادئ 🪻" : "استراحة لطيفة لكِ ☕🎀";

  pomoInterval = setInterval(() => {
    pomoRemaining--;
    updatePomoDisplay();

    if (pomoRemaining <= 0) {
      clearInterval(pomoInterval);
      pomoInterval = null;
      document.getElementById("pomo-start-btn").disabled = false;
      document.getElementById("pomo-pause-btn").disabled = true;

      if (pomoMode === "focus" || pomoMode === "deep") {
        state.pomoSessionsToday += 1;
        state.pomoLastDate = getTodayISO();
        addPoints(25);
        triggerCelebration(25);
        document.getElementById("pomo-sessions-count").textContent = state.pomoSessionsToday;
        document.getElementById("pomo-status-label").textContent = "أتممتِ الجلسة بنجاح! 👑";
      } else {
        playCelebrationSound();
        document.getElementById("pomo-status-label").textContent = "انتهت الاستراحة، مستعدة؟ ✨";
      }
      pomoRemaining = pomoDuration;
      updatePomoDisplay();
    }
  }, 1000);
}

function pausePomodoro() {
  clearInterval(pomoInterval);
  pomoInterval = null;
  document.getElementById("pomo-start-btn").disabled = false;
  document.getElementById("pomo-pause-btn").disabled = true;
  document.getElementById("pomo-status-label").textContent = "تم الإيقاف مؤقتًا ⏸️";
}

function resetPomodoro() {
  clearInterval(pomoInterval);
  pomoInterval = null;
  pomoRemaining = pomoDuration;
  updatePomoDisplay();
  document.getElementById("pomo-start-btn").disabled = false;
  document.getElementById("pomo-pause-btn").disabled = true;
  document.getElementById("pomo-status-label").textContent = "مستعدة للبدء؟ ✨";
}

// ==========================================
// Initialization & Event Listeners
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  const today = getTodayISO();
  document.getElementById("today-date-label").textContent = new Date().toLocaleDateString("ar-EG", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  document.getElementById("quick-task-date").value = today;
  document.getElementById("subj-start").value = today;

  // Navigation Tabs
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));
      document.querySelectorAll(".tab-view").forEach((v) => v.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(target).classList.add("active");
    });
  });

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.jump;
      const navBtn = document.querySelector(`.nav-item[data-target="${target}"]`);
      if (navBtn) navBtn.click();
    });
  });

  // Schedule Filter Chips
  document.querySelectorAll("[data-schedule-filter]").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll("[data-schedule-filter]").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      scheduleFilter = chip.dataset.scheduleFilter;
      renderTasks();
    });
  });

  // Quick Task Form
  document.getElementById("quick-task-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const titleInput = document.getElementById("quick-task-input");
    const dateInput = document.getElementById("quick-task-date");
    const title = titleInput.value.trim();
    if (!title) return;

    state.tasks.push({
      id: generateId(),
      title,
      date: dateInput.value || getTodayISO(),
      completed: false
    });
    saveState();
    titleInput.value = "";
    renderTasks();
    updateProgressRings();
  });

  // Subject Form + Automatic Daily Study Distribution
  document.getElementById("subject-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("subj-name").value.trim();
    const color = document.getElementById("subj-color").value;
    const chapters = parseInt(document.getElementById("subj-chapters").value, 10);
    const pages = parseInt(document.getElementById("subj-pages").value, 10);
    const days = parseInt(document.getElementById("subj-days").value, 10);
    const startDate = document.getElementById("subj-start").value || getTodayISO();
    const autoTasks = document.getElementById("subj-auto-tasks").checked;

    if (!name || chapters < 1 || pages < 1 || days < 1) return;

    const subjectId = generateId();
    state.subjects.push({
      id: subjectId,
      name,
      color,
      chapters,
      pages,
      days,
      startDate
    });

    if (autoTasks) {
      let remainingPages = pages;
      let currentPage = 1;
      for (let i = 0; i < days; i++) {
        const daysLeft = days - i;
        const todayPages = Math.ceil(remainingPages / daysLeft);
        if (todayPages <= 0) break;
        const endPage = currentPage + todayPages - 1;
        const chStart = Math.min(chapters, Math.floor(((currentPage - 1) / pages) * chapters) + 1);
        const chEnd = Math.min(chapters, Math.floor(((endPage - 1) / pages) * chapters) + 1);
        const chapterText = chStart === chEnd ? `الباب ${chStart}` : `الأبواب ${chStart}-${chEnd}`;

        state.tasks.push({
          id: generateId(),
          subjectId,
          subjectName: name,
          color,
          title: `مذاكرة ${name}: ص ${currentPage} إلى ${endPage} (${chapterText})`,
          date: addDaysISO(startDate, i),
          completed: false
        });

        currentPage = endPage + 1;
        remainingPages -= todayPages;
      }
    }

    saveState();
    e.target.reset();
    document.getElementById("subj-start").value = getTodayISO();
    renderSubjects();
    renderTasks();
    updateProgressRings();
  });

  // Exam Form
  document.getElementById("exam-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const subject = document.getElementById("exam-subject").value.trim();
    const type = document.getElementById("exam-type").value;
    const date = document.getElementById("exam-date").value;
    const time = document.getElementById("exam-time").value;
    if (!subject || !date) return;

    state.exams.push({ id: generateId(), subject, type, date, time });
    saveState();
    e.target.reset();
    renderExams();
  });

  // Project Form
  document.getElementById("project-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("proj-title").value.trim();
    const course = document.getElementById("proj-course").value.trim();
    const deadline = document.getElementById("proj-deadline").value;
    const notes = document.getElementById("proj-notes").value.trim();
    if (!title || !course || !deadline) return;

    state.projects.push({
      id: generateId(),
      title,
      course,
      deadline,
      notes,
      completed: false
    });
    saveState();
    e.target.reset();
    renderProjects();
  });

  // Reward Form
  document.getElementById("reward-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("reward-title").value.trim();
    const cost = parseInt(document.getElementById("reward-cost").value, 10);
    if (!title || cost < 1) return;

    state.rewards.push({ id: generateId(), title, cost, redeemedCount: 0 });
    saveState();
    e.target.reset();
    document.getElementById("reward-cost").value = 50;
    renderRewards();
  });

  // Pomodoro Mode & Controls
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      pomoMode = btn.dataset.mode;
      pomoDuration = parseInt(btn.dataset.minutes, 10) * 60;
      resetPomodoro();
    });
  });

  document.getElementById("pomo-start-btn").addEventListener("click", startPomodoro);
  document.getElementById("pomo-pause-btn").addEventListener("click", pausePomodoro);
  document.getElementById("pomo-reset-btn").addEventListener("click", resetPomodoro);

  // Sound Modal Controls
  const soundModal = document.getElementById("sound-modal");
  const presetSelect = document.getElementById("sound-preset-select");
  const volumeSlider = document.getElementById("sound-volume-slider");
  const volumeVal = document.getElementById("sound-volume-val");
  const muteToggle = document.getElementById("sound-mute-toggle");

  presetSelect.value = state.soundSettings.preset;
  volumeSlider.value = Math.round(state.soundSettings.volume * 100);
  volumeVal.textContent = `${volumeSlider.value}%`;
  muteToggle.checked = state.soundSettings.muted;

  document.getElementById("open-sound-settings").addEventListener("click", () => {
    soundModal.classList.remove("hidden");
  });
  document.getElementById("close-sound-modal").addEventListener("click", () => {
    soundModal.classList.add("hidden");
  });
  soundModal.querySelector(".modal-backdrop").addEventListener("click", () => {
    soundModal.classList.add("hidden");
  });

  presetSelect.addEventListener("change", () => {
    state.soundSettings.preset = presetSelect.value;
    saveState();
    playCelebrationSound();
  });

  volumeSlider.addEventListener("input", () => {
    const v = parseInt(volumeSlider.value, 10);
    volumeVal.textContent = `${v}%`;
    state.soundSettings.volume = v / 100;
    saveState();
  });

  muteToggle.addEventListener("change", () => {
    state.soundSettings.muted = muteToggle.checked;
    saveState();
  });

  document.getElementById("test-celebration-btn").addEventListener("click", () => {
    triggerCelebration(10);
  });

  // Edit Modal Submit & Close
  const editModal = document.getElementById("edit-modal");
  document.getElementById("close-edit-modal").addEventListener("click", () => {
    editModal.classList.add("hidden");
  });
  editModal.querySelector(".modal-backdrop").addEventListener("click", () => {
    editModal.classList.add("hidden");
  });

  document.getElementById("edit-modal-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const type = document.getElementById("edit-item-type").value;
    const id = document.getElementById("edit-item-id").value;

    if (type === "task") {
      const t = state.tasks.find((item) => item.id === id);
      if (t) {
        t.title = document.getElementById("edit-task-title").value.trim();
        t.date = document.getElementById("edit-task-date").value;
      }
    } else if (type === "subject") {
      const s = state.subjects.find((item) => item.id === id);
      if (s) {
        s.name = document.getElementById("edit-subj-name").value.trim();
        s.chapters = parseInt(document.getElementById("edit-subj-chapters").value, 10);
        s.pages = parseInt(document.getElementById("edit-subj-pages").value, 10);
        s.days = parseInt(document.getElementById("edit-subj-days").value, 10);
      }
    } else if (type === "exam") {
      const ex = state.exams.find((item) => item.id === id);
      if (ex) {
        ex.subject = document.getElementById("edit-exam-subject").value.trim();
        ex.date = document.getElementById("edit-exam-date").value;
        ex.time = document.getElementById("edit-exam-time").value;
      }
    } else if (type === "project") {
      const p = state.projects.find((item) => item.id === id);
      if (p) {
        p.title = document.getElementById("edit-proj-title").value.trim();
        p.course = document.getElementById("edit-proj-course").value.trim();
        p.deadline = document.getElementById("edit-proj-deadline").value;
        p.notes = document.getElementById("edit-proj-notes").value.trim();
      }
    }

    saveState();
    editModal.classList.add("hidden");
    renderAll();
  });

  // Register Service Worker for Offline PWA Support
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  renderAll();
});
