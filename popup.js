/**
 * Magic Todo - General-Purpose Todo & Task Management Controller
 * Developer: Al Shimbil Khan <shimbilmax@gmail.com> | +8801516711976
 */

document.addEventListener('DOMContentLoaded', async () => {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const DEFAULT_SETTINGS = {
    notificationsEnabled: true,
    persistentNotifications: false,
    showBadge: true,
    moveCompletedToBottom: true,
    sortByDueDate: true,
    confirmDelete: true
  };

  const CATEGORIES = ['personal', 'work', 'shopping', 'health', 'study', 'other'];

  const THEME_ICON_SHAPES = {
    moon: [
      ['path', { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' }]
    ],
    sun: [
      ['circle', { cx: '12', cy: '12', r: '5' }],
      ['line', { x1: '12', y1: '1', x2: '12', y2: '3' }],
      ['line', { x1: '12', y1: '21', x2: '12', y2: '23' }],
      ['line', { x1: '4.22', y1: '4.22', x2: '5.64', y2: '5.64' }],
      ['line', { x1: '18.36', y1: '18.36', x2: '19.78', y2: '19.78' }],
      ['line', { x1: '1', y1: '12', x2: '3', y2: '12' }],
      ['line', { x1: '21', y1: '12', x2: '23', y2: '12' }],
      ['line', { x1: '4.22', y1: '19.78', x2: '5.64', y2: '18.36' }],
      ['line', { x1: '18.36', y1: '5.64', x2: '19.78', y2: '4.22' }]
    ]
  };

  const ICON_SHAPES = {
    check: [['polyline', { points: '20 6 9 17 4 12' }]],
    pin: [
      ['polygon', { points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' }]
    ],
    edit: [
      ['path', { d: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' }],
      ['path', { d: 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' }]
    ],
    eye: [
      ['path', { d: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z' }],
      ['circle', { cx: '12', cy: '12', r: '3' }]
    ],
    copy: [
      ['rect', { x: '9', y: '9', width: '13', height: '13', rx: '2', ry: '2' }],
      ['path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }]
    ],
    trash: [
      ['polyline', { points: '3 6 5 6 21 6' }],
      ['path', { d: 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6' }],
      ['path', { d: 'M10 11v6' }],
      ['path', { d: 'M14 11v6' }]
    ],
    calendar: [
      ['rect', { x: '3', y: '4', width: '18', height: '18', rx: '2', ry: '2' }],
      ['line', { x1: '16', y1: '2', x2: '16', y2: '6' }],
      ['line', { x1: '8', y1: '2', x2: '8', y2: '6' }],
      ['line', { x1: '3', y1: '10', x2: '21', y2: '10' }]
    ],
    subtask: [
      ['line', { x1: '8', y1: '6', x2: '21', y2: '6' }],
      ['line', { x1: '8', y1: '12', x2: '21', y2: '12' }],
      ['line', { x1: '8', y1: '18', x2: '21', y2: '18' }],
      ['line', { x1: '3', y1: '6', x2: '3.01', y2: '6' }],
      ['line', { x1: '3', y1: '12', x2: '3.01', y2: '12' }],
      ['line', { x1: '3', y1: '18', x2: '3.01', y2: '18' }]
    ],
    close: [
      ['line', { x1: '18', y1: '6', x2: '6', y2: '18' }],
      ['line', { x1: '6', y1: '6', x2: '18', y2: '18' }]
    ],
    emptyCheck: [
      ['polyline', { points: '9 11 12 14 22 4' }],
      ['path', { d: 'M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11' }]
    ]
  };

  function createSvgIcon(shapes, className = 'icon-svg', viewBox = '0 0 24 24') {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', className);
    svg.setAttribute('viewBox', viewBox);
    (shapes || []).forEach(([tag, attrs]) => {
      const node = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs || {}).forEach(([key, val]) => {
        node.setAttribute(key, String(val));
      });
      svg.appendChild(node);
    });
    return svg;
  }

  // --- DOM Elements ---
  const popupBody = document.querySelector('.popup-body');
  const popupAlert = document.getElementById('popupAlert');

  const mainView = document.getElementById('main-view');
  const settingsPanel = document.getElementById('settings-panel');

  const toggleCreateBtn = document.getElementById('toggle-create-btn');
  const creationBody = document.getElementById('creation-body');
  const tasksListSection = document.getElementById('tasks-list-section');
  const toggleSearchBtn = document.getElementById('toggle-search-btn');
  const taskToolbar = document.getElementById('task-toolbar');
  const taskTitleInput = document.getElementById('task-title-input');
  const taskNotesInput = document.getElementById('task-notes-input');
  const taskCategorySelect = document.getElementById('task-category-select');
  const taskDueInput = document.getElementById('task-due-input');
  const taskTimeInput = document.getElementById('task-time-input');
  const taskAlwaysNotifyInput = document.getElementById('task-always-notify');
  const cancelCreateBtn = document.getElementById('cancel-create-btn');
  const addTaskBtn = document.getElementById('add-task-btn');
  const clearDoneBtn = document.getElementById('clear-done-btn');

  const prioLowBtn = document.getElementById('prioLowBtn');
  const prioMedBtn = document.getElementById('prioMedBtn');
  const prioHighBtn = document.getElementById('prioHighBtn');

  const taskSearchInput = document.getElementById('task-search');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const taskTabs = document.getElementById('task-tabs');
  const tasksList = document.getElementById('tasks-list');
  const paginationBar = document.getElementById('pagination-bar');

  const themeToggle = document.getElementById('theme-toggle');
  const themeToggleIcon = document.getElementById('themeToggleIcon');
  const langToggle = document.getElementById('lang-toggle');
  const langText = langToggle.querySelector('.lang-text');

  const settingsToggle = document.getElementById('settings-toggle');
  const settingsBackBtn = document.getElementById('settingsBackBtn');

  const settingNotifications = document.getElementById('setting-notifications');
  const settingPersistentNotifications = document.getElementById('setting-persistent-notifications');
  const settingShowBadge = document.getElementById('setting-show-badge');
  const settingMoveCompleted = document.getElementById('setting-move-completed');
  const settingSortDue = document.getElementById('setting-sort-due');
  const settingConfirmDelete = document.getElementById('setting-confirm-delete');

  const exportBtn = document.getElementById('export-btn');
  const importBtn = document.getElementById('import-btn');
  const importFile = document.getElementById('import-file');

  // --- Translations ---
  const translations = {
    en: {
      subtitle: 'Personal Task Manager',
      newBtnShort: 'New',
      todayShort: 'Today',
      todayFilterTitle: 'Focus Due Today & Overdue',
      clearDoneShort: 'Clear Completed',
      clearDoneTitle: 'Clear Completed Tasks',
      inputPlaceholder: 'What needs to be done?',
      descPlaceholder: 'Description (optional)...',
      addBtnTitle: 'Add Task',
      addShort: 'Add Task',
      alwaysNotifyLabel: 'Always Notify',
      prioLow: 'Low',
      prioMed: 'Med',
      prioHigh: 'High',
      catAll: 'All Categories',
      catPersonal: 'Personal',
      catWork: 'Work',
      catShopping: 'Shopping',
      catHealth: 'Health',
      catStudy: 'Study',
      catOther: 'Other',
      yourTasks: 'Your Tasks',
      searchPlaceholder: 'Search tasks...',
      tabToday: 'Today',
      tabUpcoming: 'Upcoming',
      tabPast: 'Past',
      tabCompleted: 'Completed',
      tabAll: 'All',
      prevPage: 'Prev',
      nextPage: 'Next',
      pageLabel: 'Page',
      backToTasks: 'Back to Tasks',
      preferences: 'Preferences',
      notificationsTitle: 'Task Notifications',
      notificationsDesc: 'Notify when a task reaches its scheduled date and reminder time.',
      persistentNotifTitle: 'Persistent Notifications',
      persistentNotifDesc: 'Keep task notifications visible until you dismiss them.',
      showBadgeTitle: 'Show Badge Count',
      showBadgeDesc: 'Display pending task count on the app icon.',
      moveCompletedTitle: 'Move Completed to Bottom',
      moveCompletedDesc: 'Keep active tasks at the top and completed ones below.',
      sortDueDateTitle: 'Sort by Due Date First',
      sortDueDateDesc: 'Prioritize tasks with upcoming or overdue due dates.',
      confirmDeleteTitle: 'Confirm Before Delete',
      confirmDeleteDesc: 'Ask for inline confirmation before deleting a task.',
      dataManagement: 'Data Management',
      export: 'Export',
      import: 'Import',
      exportTitle: 'Export Tasks',
      importTitle: 'Import Tasks',
      developer: 'Developer',
      devEmail: 'Email',
      devPhone: 'Phone',
      settings: 'Settings',
      noTasks: 'No tasks yet. Add one above!',
      noMatchingTasks: 'No matching tasks found.',
      enterTaskTitle: 'Please enter a task title.',
      taskAdded: 'Task added.',
      taskUpdated: 'Task updated.',
      taskDeleted: 'Task deleted.',
      taskDuplicated: 'Task duplicated.',
      clearedDone: 'Cleared completed tasks.',
      noDoneToClear: 'No completed tasks to clear.',
      confirmDeletePrompt: 'Delete this task?',
      deleteBtn: 'Delete',
      cancel: 'Cancel',
      saveChanges: 'Save Changes',
      viewTask: 'View',
      editTask: 'Edit & Subtasks',
      close: 'Close',
      edit: 'Edit',
      noDescription: 'No description.',
      pinTask: 'Pin to Top',
      unpinTask: 'Unpin',
      duplicateTask: 'Duplicate',
      titlePlaceholder: 'Task title...',
      notesPlaceholder: 'Notes (optional)...',
      subtasksHeader: 'Checklist / Subtasks',
      subtaskPlaceholder: 'Add a subtask...',
      addSubtask: 'Add',
      today: 'Today',
      overdue: 'Overdue',
      doneSuffix: 'done',
      undo: 'Undo',
      restored: 'Restored.',
      resetFilters: 'Reset Filters',
      exportSuccess: 'Tasks exported.',
      noDataToExport: 'No tasks to export.',
      importSuccess: 'Tasks imported successfully.',
      importError: 'Invalid backup file format.',
      copied: 'Copied'
    },
    bn: {
      subtitle: 'ব্যক্তিগত টাস্ক ম্যানেজার',
      newBtnShort: 'নতুন',
      todayShort: 'আজ',
      todayFilterTitle: 'আজকের ও মেয়াদোত্তীর্ণ কাজ দেখুন',
      clearDoneShort: 'সম্পন্ন মুছুন',
      clearDoneTitle: 'সম্পন্ন কাজগুলো মুছে ফেলুন',
      inputPlaceholder: 'কী করতে হবে লিখুন...',
      descPlaceholder: 'বিস্তারিত বিবরণ (ঐচ্ছিক)...',
      addBtnTitle: 'কাজ যোগ করুন',
      addShort: 'যোগ করুন',
      alwaysNotifyLabel: 'সর্বদা নোটিফাই',
      prioLow: 'কম',
      prioMed: 'মাঝারি',
      prioHigh: 'জরুরি',
      catAll: 'সব ক্যাটাগরি',
      catPersonal: 'ব্যক্তিগত',
      catWork: 'অফিস/কাজ',
      catShopping: 'কেনাকাটা',
      catHealth: 'স্বাস্থ্য',
      catStudy: 'পড়াশোনা',
      catOther: 'অন্যান্য',
      yourTasks: 'আপনার কাজসমূহ',
      searchPlaceholder: 'কাজ খুঁজুন...',
      tabToday: 'আজ',
      tabUpcoming: 'আসন্ন',
      tabPast: 'পূর্বের',
      tabCompleted: 'সম্পন্ন',
      tabAll: 'সব',
      prevPage: 'আগে',
      nextPage: 'পরে',
      pageLabel: 'পৃষ্ঠা',
      backToTasks: 'কাজের তালিকায় ফিরুন',
      preferences: 'পছন্দসমূহ',
      notificationsTitle: 'টাস্ক নোটিফিকেশন',
      notificationsDesc: 'নির্ধারিত তারিখ ও সময়ে পৌঁছালে নোটিফিকেশন দেখান।',
      persistentNotifTitle: 'স্থায়ী নোটিফিকেশন',
      persistentNotifDesc: 'আপনি বন্ধ না করা পর্যন্ত নোটিফিকেশন স্ক্রিনে রাখুন।',
      showBadgeTitle: 'ব্যাজ সংখ্যা দেখান',
      showBadgeDesc: 'অ্যাপ আইকনে বাকি কাজের সংখ্যা দেখান।',
      moveCompletedTitle: 'সম্পন্ন কাজ নিচে রাখুন',
      moveCompletedDesc: 'চলমান কাজ উপরে এবং সম্পন্ন কাজ নিচে রাখুন।',
      sortDueDateTitle: 'তারিখ অনুযায়ী সাজান',
      sortDueDateDesc: 'নিকটবর্তী ও মেয়াদোত্তীর্ণ কাজগুলো আগে দেখান।',
      confirmDeleteTitle: 'মুছার আগে নিশ্চিত করুন',
      confirmDeleteDesc: 'কাজ মুছে ফেলার আগে নিশ্চিতকরণ জিজ্ঞাসা করুন।',
      dataManagement: 'ডেটা ব্যবস্থাপনা',
      export: 'এক্সপোর্ট',
      import: 'ইমপোর্ট',
      exportTitle: 'কাজ এক্সপোর্ট করুন',
      importTitle: 'কাজ ইমপোর্ট করুন',
      developer: 'ডেভেলপার',
      devEmail: 'ইমেইল',
      devPhone: 'ফোন',
      settings: 'সেটিংস',
      noTasks: 'এখনো কোনো কাজ নেই। উপরে নতুন কাজ যোগ করুন!',
      noMatchingTasks: 'মিলে এমন কোনো কাজ পাওয়া যায়নি।',
      enterTaskTitle: 'অনুগ্রহ করে কাজের শিরোনাম লিখুন।',
      taskAdded: 'কাজ যোগ হয়েছে।',
      taskUpdated: 'কাজ আপডেট হয়েছে।',
      taskDeleted: 'কাজ মুছে ফেলা হয়েছে।',
      taskDuplicated: 'কাজের কপি তৈরি হয়েছে।',
      clearedDone: 'সম্পন্ন কাজগুলো মুছে ফেলা হয়েছে।',
      noDoneToClear: 'মুছার মতো কোনো সম্পন্ন কাজ নেই।',
      confirmDeletePrompt: 'এই কাজটি মুছে ফেলবেন?',
      deleteBtn: 'মুছুন',
      cancel: 'বাতিল',
      saveChanges: 'পরিবর্তন সেভ করুন',
      viewTask: 'বিস্তারিত দেখুন',
      editTask: 'সম্পাদনা ও সাবটাস্ক',
      close: 'বন্ধ করুন',
      edit: 'সম্পাদনা',
      noDescription: 'কোনো বিবরণ নেই।',
      pinTask: 'উপরে পিন করুন',
      unpinTask: 'আনপিন করুন',
      duplicateTask: 'ডুপ্লিকেট করুন',
      titlePlaceholder: 'কাজের শিরোনাম...',
      notesPlaceholder: 'নোট (ঐচ্ছিক)...',
      subtasksHeader: 'চেকলিস্ট / সাবটাস্ক',
      subtaskPlaceholder: 'সাবটাস্ক লিখুন...',
      addSubtask: 'যোগ',
      today: 'আজ',
      overdue: 'মেয়াদোত্তীর্ণ',
      doneSuffix: 'সম্পন্ন',
      undo: 'ফিরিয়ে আনুন',
      restored: 'পুনরুদ্ধার করা হয়েছে।',
      resetFilters: 'ফিল্টার রিসেট',
      exportSuccess: 'কাজ এক্সপোর্ট সম্পন্ন হয়েছে।',
      noDataToExport: 'এক্সপোর্ট করার মতো কোনো কাজ নেই।',
      importSuccess: 'কাজ সফলভাবে ইমপোর্ট হয়েছে।',
      importError: 'ফাইলের ফরম্যাট সঠিক নয়।',
      copied: 'কপি হয়েছে'
    }
  };

  const PAGE_SIZE = 10;

  // --- State ---
  let tasks = [];
  let settings = { ...DEFAULT_SETTINGS };
  let currentLang = 'en';
  let currentTheme = 'light';
  let selectedPriority = 'medium';
  let currentTab = 'today';
  let currentPage = 1;
  let searchQuery = '';
  let viewingTaskId = null;
  let editingTaskId = null;
  let confirmingDeleteId = null;
  let alertTimer = null;

  function t(key) {
    return (translations[currentLang] && translations[currentLang][key]) || translations.en[key] || key;
  }

  function getCategoryLabel(cat) {
    const map = {
      personal: 'catPersonal',
      work: 'catWork',
      shopping: 'catShopping',
      health: 'catHealth',
      study: 'catStudy',
      other: 'catOther'
    };
    return t(map[cat] || 'catOther');
  }

  function showAlert(message, type = 'info', duration = 2600, onUndo = null) {
    if (alertTimer) {
      clearTimeout(alertTimer);
      alertTimer = null;
    }
    popupAlert.replaceChildren();
    const msgSpan = document.createElement('span');
    msgSpan.textContent = message;
    popupAlert.appendChild(msgSpan);

    if (typeof onUndo === 'function') {
      const undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'alert-undo-btn';
      undoBtn.textContent = t('undo');
      undoBtn.addEventListener('click', async () => {
        if (alertTimer) clearTimeout(alertTimer);
        popupAlert.classList.add('hidden');
        await onUndo();
      });
      popupAlert.appendChild(undoBtn);
      duration = 4500;
    }

    popupAlert.className = `alert alert-${type}`;
    popupAlert.classList.remove('hidden');
    if (duration > 0) {
      alertTimer = setTimeout(() => {
        popupAlert.classList.add('hidden');
      }, duration);
    }
  }

  function generateId(prefix = 'todo') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDueDate(dueStr) {
    if (!dueStr) return null;
    const today = getTodayISO();
    if (dueStr === today) {
      return { label: t('today'), status: 'today' };
    }
    if (dueStr < today) {
      return { label: `${dueStr} (${t('overdue')})`, status: 'overdue' };
    }
    return { label: dueStr, status: 'upcoming' };
  }

  // --- Storage & Sync ---
  async function loadState() {
    const data = await chrome.storage.local.get(['tasks', 'settings', 'theme', 'lang']);
    tasks = Array.isArray(data.tasks) ? data.tasks : [];
    settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
    currentTheme = data.theme === 'dark' ? 'dark' : 'light';
    currentLang = data.lang === 'bn' ? 'bn' : 'en';
  }

  async function saveTasks() {
    await chrome.storage.local.set({ tasks });
    chrome.runtime.sendMessage({ type: 'SYNC_ALL' }).catch(() => {});
  }

  async function saveSettings() {
    await chrome.storage.local.set({ settings });
    chrome.runtime.sendMessage({ type: 'SYNC_ALL' }).catch(() => {});
  }

  // --- Theme & Language ---
  function applyTheme(theme) {
    currentTheme = theme === 'dark' ? 'dark' : 'light';
    document.body.setAttribute('data-theme', currentTheme);
    themeToggleIcon.replaceChildren(
      createSvgIcon(currentTheme === 'dark' ? THEME_ICON_SHAPES.sun : THEME_ICON_SHAPES.moon)
    );
  }

  function applyLanguage() {
    langText.textContent = currentLang.toUpperCase();
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) el.setAttribute('title', t(key));
    });
    updateTabCounts();
  }

  // --- Navigation ---
  function toggleSettingsView(showSettings) {
    if (showSettings) {
      mainView.classList.add('hidden');
      settingsPanel.classList.remove('hidden');
      settingsToggle.classList.add('active');
    } else {
      settingsPanel.classList.add('hidden');
      mainView.classList.remove('hidden');
      settingsToggle.classList.remove('active');
    }
    popupBody.scrollTop = 0;
  }

  // --- Task Operations ---
  async function addTask({
    title,
    priority = 'medium',
    category = 'personal',
    dueDate = '',
    dueTime = '',
    alwaysNotify = true,
    notes = ''
  }) {
    const cleanTitle = (title || '').trim();
    if (!cleanTitle) {
      showAlert(t('enterTaskTitle'), 'warning');
      return false;
    }

    const newTask = {
      id: generateId(),
      title: cleanTitle,
      notes: (notes || '').trim(),
      priority: ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
      category: CATEGORIES.includes(category) ? category : 'personal',
      dueDate: dueDate || '',
      dueTime: dueTime || '',
      alwaysNotify: alwaysNotify !== false,
      subtasks: [],
      completed: false,
      pinned: false,
      createdAt: Date.now()
    };

    tasks.unshift(newTask);
    await saveTasks();
    renderTasks();
    return true;
  }

  async function toggleTaskCompleted(taskId) {
    const idx = tasks.findIndex((item) => item.id === taskId);
    if (idx === -1) return;
    tasks[idx].completed = !tasks[idx].completed;
    tasks[idx].completedAt = tasks[idx].completed ? Date.now() : null;
    await saveTasks();
    renderTasks();
  }

  async function togglePinTask(taskId) {
    const idx = tasks.findIndex((item) => item.id === taskId);
    if (idx === -1) return;
    tasks[idx].pinned = !tasks[idx].pinned;
    await saveTasks();
    renderTasks();
  }

  async function duplicateTask(taskId) {
    const src = tasks.find((item) => item.id === taskId);
    if (!src) return;
    const copy = {
      ...src,
      id: generateId(),
      subtasks: Array.isArray(src.subtasks)
        ? src.subtasks.map((s) => ({ ...s, id: generateId('sub'), done: false }))
        : [],
      completed: false,
      completedAt: null,
      createdAt: Date.now()
    };
    tasks.unshift(copy);
    await saveTasks();
    renderTasks();
    showAlert(t('taskDuplicated'), 'success');
  }

  async function deleteTask(taskId) {
    const idx = tasks.findIndex((item) => item.id === taskId);
    if (idx === -1) return;
    const removed = tasks[idx];
    tasks = tasks.filter((item) => item.id !== taskId);
    if (editingTaskId === taskId) editingTaskId = null;
    if (confirmingDeleteId === taskId) confirmingDeleteId = null;
    await saveTasks();
    renderTasks();
    showAlert(t('taskDeleted'), 'success', 4500, async () => {
      tasks.splice(Math.min(idx, tasks.length), 0, removed);
      await saveTasks();
      renderTasks();
      showAlert(t('restored'), 'info', 1800);
    });
  }

  async function clearCompletedTasks() {
    const doneCount = tasks.filter((item) => item.completed).length;
    if (doneCount === 0) {
      showAlert(t('noDoneToClear'), 'info');
      return;
    }
    const previousTasks = tasks.map((item) => ({ ...item }));
    tasks = tasks.filter((item) => !item.completed);
    await saveTasks();
    renderTasks();
    showAlert(t('clearedDone'), 'success', 4500, async () => {
      tasks = previousTasks;
      await saveTasks();
      renderTasks();
      showAlert(t('restored'), 'info', 1800);
    });
  }

  // --- Sorting & Filtering ---
  function getFilteredAndSortedTasks() {
    const q = searchQuery.trim().toLowerCase();
    const today = getTodayISO();
    const prioWeight = { high: 3, medium: 2, low: 1 };

    const filtered = tasks.filter((task) => {
      if (currentTab === 'today') {
        if (task.completed || task.dueDate !== today) return false;
      } else if (currentTab === 'upcoming') {
        if (task.completed || !task.dueDate || task.dueDate <= today) return false;
      } else if (currentTab === 'past') {
        if (task.completed || !task.dueDate || task.dueDate >= today) return false;
      } else if (currentTab === 'completed') {
        if (!task.completed) return false;
      }

      if (!q) return true;
      const inTitle = task.title.toLowerCase().includes(q);
      const inNotes = task.notes && task.notes.toLowerCase().includes(q);
      const inSubtasks =
        Array.isArray(task.subtasks) && task.subtasks.some((s) => s.text.toLowerCase().includes(q));
      return inTitle || inNotes || inSubtasks;
    });

    return filtered.sort((a, b) => {
      if (settings.moveCompletedToBottom && a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      if (a.pinned !== b.pinned) {
        return a.pinned ? -1 : 1;
      }
      if (settings.sortByDueDate) {
        const aDue = a.dueDate || '9999-12-31';
        const bDue = b.dueDate || '9999-12-31';
        if (aDue !== bDue) return aDue < bDue ? -1 : 1;
      }
      const pDiff = (prioWeight[b.priority] || 2) - (prioWeight[a.priority] || 2);
      if (pDiff !== 0) return pDiff;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }

  function setSearchOpen(open) {
    toggleSearchBtn.setAttribute('aria-expanded', String(open));
    toggleSearchBtn.classList.toggle('active', open);
    taskToolbar.classList.toggle('hidden', !open);
    if (open) {
      taskSearchInput.focus();
    } else if (searchQuery) {
      taskSearchInput.value = '';
      searchQuery = '';
      currentPage = 1;
      clearSearchBtn.classList.add('hidden');
      renderTasks();
    }
  }

  function resetAllFilters() {
    setSearchOpen(false);
    currentTab = 'all';
    taskTabs.querySelectorAll('.seg-btn').forEach((b) =>
      b.classList.toggle('active', b.getAttribute('data-tab') === 'all')
    );
    currentPage = 1;
    renderTasks();
  }

  function renderPagination(totalItems, totalPages) {
    if (totalItems <= PAGE_SIZE) {
      paginationBar.classList.add('hidden');
      paginationBar.replaceChildren();
      return;
    }

    paginationBar.classList.remove('hidden');
    paginationBar.replaceChildren();

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'btn-secondary btn-sm pagination-btn';
    prevBtn.textContent = `‹ ${t('prevPage')}`;
    prevBtn.disabled = currentPage <= 1;
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage -= 1;
        renderTasks();
        popupBody.scrollTop = 0;
      }
    });

    const info = document.createElement('span');
    info.className = 'pagination-info';
    info.textContent = `${t('pageLabel')} ${currentPage} / ${totalPages} (${totalItems})`;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn-secondary btn-sm pagination-btn';
    nextBtn.textContent = `${t('nextPage')} ›`;
    nextBtn.disabled = currentPage >= totalPages;
    nextBtn.addEventListener('click', () => {
      if (currentPage < totalPages) {
        currentPage += 1;
        renderTasks();
        popupBody.scrollTop = 0;
      }
    });

    paginationBar.append(prevBtn, info, nextBtn);
  }

  function updateTabCounts() {
    if (!taskTabs) return;
    const today = getTodayISO();
    const counts = {
      today: 0,
      upcoming: 0,
      past: 0,
      completed: 0,
      all: tasks.length
    };

    tasks.forEach((task) => {
      if (task.completed) {
        counts.completed += 1;
        return;
      }
      if (task.dueDate === today) {
        counts.today += 1;
      } else if (task.dueDate && task.dueDate > today) {
        counts.upcoming += 1;
      } else if (task.dueDate && task.dueDate < today) {
        counts.past += 1;
      }
    });

    const labelKeys = {
      today: 'tabToday',
      upcoming: 'tabUpcoming',
      past: 'tabPast',
      completed: 'tabCompleted',
      all: 'tabAll'
    };

    taskTabs.querySelectorAll('.seg-btn').forEach((btn) => {
      const tab = btn.getAttribute('data-tab') || 'all';
      const baseLabel = t(labelKeys[tab] || 'tabAll');
      const count = counts[tab] || 0;
      btn.textContent = count > 0 ? `${baseLabel} (${count})` : baseLabel;
    });
  }

  // --- Rendering ---
  function renderTasks() {
    updateTabCounts();

    const visibleTasks = getFilteredAndSortedTasks();
    const totalPages = Math.max(1, Math.ceil(visibleTasks.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const startIdx = (currentPage - 1) * PAGE_SIZE;
    const pagedTasks = visibleTasks.slice(startIdx, startIdx + PAGE_SIZE);

    tasksList.replaceChildren();

    if (visibleTasks.length === 0) {
      renderPagination(0, 1);
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      const iconWrap = document.createElement('span');
      iconWrap.className = 'empty-state-icon';
      iconWrap.appendChild(createSvgIcon(ICON_SHAPES.emptyCheck, 'icon-svg icon-svg-lg'));
      const msg = document.createElement('span');
      msg.textContent = tasks.length === 0 ? t('noTasks') : t('noMatchingTasks');
      empty.append(iconWrap, msg);

      const hasFilters = Boolean(searchQuery.trim()) || currentTab !== 'all';
      if (tasks.length > 0 && hasFilters) {
        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'btn-secondary btn-sm empty-reset-btn';
        resetBtn.textContent = t('resetFilters');
        resetBtn.addEventListener('click', resetAllFilters);
        empty.appendChild(resetBtn);
      }

      tasksList.appendChild(empty);
      return;
    }

    pagedTasks.forEach((task) => {
      const item = document.createElement('div');
      const prioClass = `prio-${task.priority || 'medium'}`;
      item.className = `task-item ${prioClass}${task.completed ? ' is-completed' : ''}${task.pinned ? ' is-pinned' : ''}`;

      const topRow = document.createElement('div');
      topRow.className = 'task-item-top';

      // Checkbox
      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'task-check-btn';
      checkBtn.setAttribute('aria-label', task.title);
      checkBtn.appendChild(createSvgIcon(ICON_SHAPES.check, 'icon-svg icon-svg-sm'));
      checkBtn.addEventListener('click', () => toggleTaskCompleted(task.id));

      // Task Info
      const info = document.createElement('div');
      info.className = 'task-info';
      info.addEventListener('click', () => {
        confirmingDeleteId = null;
        editingTaskId = null;
        viewingTaskId = viewingTaskId === task.id ? null : task.id;
        renderTasks();
      });

      const titleLine = document.createElement('div');
      titleLine.className = 'task-title-line';

      const titleEl = document.createElement('span');
      titleEl.className = 'task-title';
      titleEl.textContent = task.title;
      titleEl.title = task.title;
      titleLine.appendChild(titleEl);
      info.appendChild(titleLine);

      if (task.notes && editingTaskId !== task.id && viewingTaskId !== task.id) {
        const notesPreview = document.createElement('div');
        notesPreview.className = 'task-notes-preview';
        notesPreview.textContent = task.notes;
        info.appendChild(notesPreview);
      }

      // Actions
      const actions = document.createElement('div');
      actions.className = 'task-actions';

      const viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = `btn-icon${viewingTaskId === task.id ? ' active' : ''}`;
      viewBtn.title = t('viewTask');
      viewBtn.appendChild(createSvgIcon(ICON_SHAPES.eye, 'icon-svg icon-svg-sm'));
      viewBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        confirmingDeleteId = null;
        editingTaskId = null;
        viewingTaskId = viewingTaskId === task.id ? null : task.id;
        renderTasks();
      });

      const pinBtn = document.createElement('button');
      pinBtn.type = 'button';
      pinBtn.className = `btn-icon pin-action${task.pinned ? ' is-pinned' : ''}`;
      pinBtn.title = task.pinned ? t('unpinTask') : t('pinTask');
      pinBtn.appendChild(createSvgIcon(ICON_SHAPES.pin, 'icon-svg icon-svg-sm'));
      pinBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePinTask(task.id);
      });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = `btn-icon${editingTaskId === task.id ? ' active' : ''}`;
      editBtn.title = t('editTask');
      editBtn.appendChild(createSvgIcon(ICON_SHAPES.edit, 'icon-svg icon-svg-sm'));
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        confirmingDeleteId = null;
        viewingTaskId = null;
        editingTaskId = editingTaskId === task.id ? null : task.id;
        renderTasks();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-icon delete-action';
      delBtn.title = t('deleteBtn');
      delBtn.appendChild(createSvgIcon(ICON_SHAPES.trash, 'icon-svg icon-svg-sm'));
      delBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (settings.confirmDelete) {
          viewingTaskId = null;
          editingTaskId = null;
          confirmingDeleteId = confirmingDeleteId === task.id ? null : task.id;
          renderTasks();
        } else {
          await deleteTask(task.id);
        }
      });

      actions.append(viewBtn, pinBtn, editBtn, delBtn);
      topRow.append(checkBtn, info, actions);
      item.appendChild(topRow);

      // Bottom row: Deadline on left, Priority + Category + Create Date + Subtasks on right
      const bottomRow = document.createElement('div');
      bottomRow.className = 'task-bottom-row';

      const dueInfo = formatDueDate(task.dueDate);
      if (dueInfo || task.dueTime) {
        const dueBottom = document.createElement('div');
        const statusClass =
          dueInfo && !task.completed
            ? dueInfo.status === 'overdue'
              ? ' is-overdue'
              : dueInfo.status === 'today'
                ? ' is-today'
                : ''
            : '';
        dueBottom.className = `task-due-bottom${statusClass}`;
        const parts = [];
        if (dueInfo) parts.push(dueInfo.label);
        if (task.dueTime) parts.push(task.dueTime);
        dueBottom.append(createSvgIcon(ICON_SHAPES.calendar, 'icon-svg icon-svg-sm'), parts.join(' '));
        bottomRow.appendChild(dueBottom);
      }

      const meta = document.createElement('div');
      meta.className = 'task-meta';

      const prioBadge = document.createElement('span');
      const prioKey = task.priority === 'high' ? 'prioHigh' : task.priority === 'low' ? 'prioLow' : 'prioMed';
      prioBadge.className = `priority-badge priority-${task.priority || 'medium'}`;
      prioBadge.textContent = t(prioKey);
      meta.appendChild(prioBadge);

      const catTag = document.createElement('span');
      catTag.className = 'category-tag';
      catTag.textContent = getCategoryLabel(task.category || 'personal');
      meta.appendChild(catTag);

      if (task.createdAt) {
        const createdDate = new Date(task.createdAt);
        if (!Number.isNaN(createdDate.getTime())) {
          const createdPill = document.createElement('span');
          createdPill.className = 'created-pill';
          createdPill.textContent = createdDate.toLocaleDateString(
            currentLang === 'bn' ? 'bn-BD' : 'en-US',
            { month: 'short', day: 'numeric' }
          );
          createdPill.title = createdDate.toLocaleString();
          meta.appendChild(createdPill);
        }
      }

      const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
      if (subtasks.length > 0) {
        const subDone = subtasks.filter((s) => s.done).length;
        const subPill = document.createElement('span');
        subPill.className = 'subtask-pill';
        subPill.append(createSvgIcon(ICON_SHAPES.subtask, 'icon-svg icon-svg-sm'), `${subDone}/${subtasks.length}`);
        meta.appendChild(subPill);
      }

      bottomRow.appendChild(meta);
      item.appendChild(bottomRow);

      // Inline Delete Confirmation Row
      if (confirmingDeleteId === task.id) {
        const confirmRow = document.createElement('div');
        confirmRow.className = 'preset-confirm-row';
        const promptSpan = document.createElement('span');
        promptSpan.textContent = t('confirmDeletePrompt');

        const btns = document.createElement('div');
        btns.className = 'preset-confirm-btns';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'btn-ghost btn-sm';
        cancelBtn.textContent = t('cancel');
        cancelBtn.addEventListener('click', () => {
          confirmingDeleteId = null;
          renderTasks();
        });

        const confirmBtn = document.createElement('button');
        confirmBtn.type = 'button';
        confirmBtn.className = 'btn-danger btn-sm';
        confirmBtn.textContent = t('deleteBtn');
        confirmBtn.addEventListener('click', () => deleteTask(task.id));

        btns.append(cancelBtn, confirmBtn);
        confirmRow.append(promptSpan, btns);
        item.appendChild(confirmRow);
      }

      // Full Task View Drawer
      if (viewingTaskId === task.id) {
        const viewDrawer = document.createElement('div');
        viewDrawer.className = 'task-view-drawer';

        const fullTitle = document.createElement('div');
        fullTitle.className = 'task-view-title';
        fullTitle.textContent = task.title;
        viewDrawer.appendChild(fullTitle);

        if (task.notes) {
          const fullDesc = document.createElement('div');
          fullDesc.className = 'task-view-description';
          fullDesc.textContent = task.notes;
          viewDrawer.appendChild(fullDesc);
        } else {
          const emptyDesc = document.createElement('div');
          emptyDesc.className = 'task-view-empty-desc';
          emptyDesc.textContent = t('noDescription');
          viewDrawer.appendChild(emptyDesc);
        }

        if (subtasks.length > 0) {
          const viewSubSection = document.createElement('div');
          viewSubSection.className = 'subtasks-section';
          const viewSubHeader = document.createElement('div');
          viewSubHeader.className = 'subtasks-header';
          viewSubHeader.textContent = t('subtasksHeader');
          const viewSubList = document.createElement('div');
          viewSubList.className = 'subtask-list';

          subtasks.forEach((sub) => {
            const row = document.createElement('div');
            row.className = 'subtask-row';

            const subCheck = document.createElement('button');
            subCheck.type = 'button';
            subCheck.className = `subtask-check${sub.done ? ' is-done' : ''}`;
            subCheck.appendChild(createSvgIcon(ICON_SHAPES.check, 'icon-svg icon-svg-sm'));
            subCheck.addEventListener('click', async () => {
              sub.done = !sub.done;
              await saveTasks();
              renderTasks();
            });

            const subLabel = document.createElement('span');
            subLabel.className = `subtask-label${sub.done ? ' is-done' : ''}`;
            subLabel.textContent = sub.text;

            row.append(subCheck, subLabel);
            viewSubList.appendChild(row);
          });

          viewSubSection.append(viewSubHeader, viewSubList);
          viewDrawer.appendChild(viewSubSection);
        }

        const viewActions = document.createElement('div');
        viewActions.className = 'preset-drawer-actions';

        const closeViewBtn = document.createElement('button');
        closeViewBtn.type = 'button';
        closeViewBtn.className = 'btn-ghost btn-sm';
        closeViewBtn.textContent = t('close');
        closeViewBtn.addEventListener('click', () => {
          viewingTaskId = null;
          renderTasks();
        });

        const switchEditBtn = document.createElement('button');
        switchEditBtn.type = 'button';
        switchEditBtn.className = 'btn-secondary btn-sm';
        switchEditBtn.append(createSvgIcon(ICON_SHAPES.edit, 'icon-svg icon-svg-sm'), t('edit'));
        switchEditBtn.addEventListener('click', () => {
          viewingTaskId = null;
          editingTaskId = task.id;
          renderTasks();
        });

        viewActions.append(closeViewBtn, switchEditBtn);
        viewDrawer.appendChild(viewActions);
        item.appendChild(viewDrawer);
      }

      // Inline Edit & Subtasks Drawer
      if (editingTaskId === task.id) {
        const drawer = document.createElement('div');
        drawer.className = 'task-detail-drawer';

        const editTitle = document.createElement('input');
        editTitle.type = 'text';
        editTitle.className = 'task-edit-input';
        editTitle.value = task.title;
        editTitle.placeholder = t('titlePlaceholder');

        const editNotes = document.createElement('textarea');
        editNotes.className = 'task-edit-textarea';
        editNotes.value = task.notes || '';
        editNotes.placeholder = t('notesPlaceholder');

        const editRow = document.createElement('div');
        editRow.className = 'task-edit-row';

        const editCat = document.createElement('select');
        CATEGORIES.forEach((cat) => {
          const opt = document.createElement('option');
          opt.value = cat;
          opt.textContent = getCategoryLabel(cat);
          if ((task.category || 'personal') === cat) opt.selected = true;
          editCat.appendChild(opt);
        });

        const editPrio = document.createElement('select');
        [
          ['low', t('prioLow')],
          ['medium', t('prioMed')],
          ['high', t('prioHigh')]
        ].forEach(([val, label]) => {
          const opt = document.createElement('option');
          opt.value = val;
          opt.textContent = label;
          if ((task.priority || 'medium') === val) opt.selected = true;
          editPrio.appendChild(opt);
        });

        const editDue = document.createElement('input');
        editDue.type = 'date';
        editDue.value = task.dueDate || '';

        const editTime = document.createElement('input');
        editTime.type = 'time';
        editTime.className = 'creation-time-input';
        editTime.value = task.dueTime || '';

        const editNotifyLabel = document.createElement('label');
        editNotifyLabel.className = 'inline-switch-label';
        const editNotifyText = document.createElement('span');
        editNotifyText.textContent = t('alwaysNotifyLabel');
        const editNotifySwitch = document.createElement('span');
        editNotifySwitch.className = 'switch switch-sm';
        const editAlwaysNotify = document.createElement('input');
        editAlwaysNotify.type = 'checkbox';
        editAlwaysNotify.checked = task.alwaysNotify !== false;
        const editNotifySlider = document.createElement('span');
        editNotifySlider.className = 'slider';
        editNotifySwitch.append(editAlwaysNotify, editNotifySlider);
        editNotifyLabel.append(editNotifyText, editNotifySwitch);

        editRow.append(editCat, editPrio, editDue, editTime);

        // Subtasks / Checklist Section
        const subSection = document.createElement('div');
        subSection.className = 'subtasks-section';

        const subHeader = document.createElement('div');
        subHeader.className = 'subtasks-header';
        subHeader.textContent = t('subtasksHeader');
        subSection.appendChild(subHeader);

        const subList = document.createElement('div');
        subList.className = 'subtask-list';

        let draftSubtasks = subtasks.map((s) => ({ ...s }));

        function renderDraftSubtasks() {
          subList.replaceChildren();
          draftSubtasks.forEach((sub) => {
            const row = document.createElement('div');
            row.className = 'subtask-row';

            const subCheck = document.createElement('button');
            subCheck.type = 'button';
            subCheck.className = `subtask-check${sub.done ? ' is-done' : ''}`;
            subCheck.appendChild(createSvgIcon(ICON_SHAPES.check, 'icon-svg icon-svg-sm'));
            subCheck.addEventListener('click', async () => {
              sub.done = !sub.done;
              const idx = tasks.findIndex((item) => item.id === task.id);
              if (idx !== -1) {
                tasks[idx].subtasks = draftSubtasks.map((s) => ({ ...s }));
                await saveTasks();
              }
              renderDraftSubtasks();
            });

            const subLabel = document.createElement('span');
            subLabel.className = `subtask-label${sub.done ? ' is-done' : ''}`;
            subLabel.textContent = sub.text;

            const subRemove = document.createElement('button');
            subRemove.type = 'button';
            subRemove.className = 'btn-icon subtask-remove-btn';
            subRemove.appendChild(createSvgIcon(ICON_SHAPES.close, 'icon-svg icon-svg-sm'));
            subRemove.addEventListener('click', async () => {
              draftSubtasks = draftSubtasks.filter((s) => s.id !== sub.id);
              const idx = tasks.findIndex((item) => item.id === task.id);
              if (idx !== -1) {
                tasks[idx].subtasks = draftSubtasks.map((s) => ({ ...s }));
                await saveTasks();
              }
              renderDraftSubtasks();
            });

            row.append(subCheck, subLabel, subRemove);
            subList.appendChild(row);
          });
        }

        renderDraftSubtasks();

        const subAddRow = document.createElement('div');
        subAddRow.className = 'subtask-add-row';

        const subInput = document.createElement('input');
        subInput.type = 'text';
        subInput.className = 'subtask-add-input';
        subInput.placeholder = t('subtaskPlaceholder');

        const subAddBtn = document.createElement('button');
        subAddBtn.type = 'button';
        subAddBtn.className = 'btn-secondary btn-sm';
        subAddBtn.textContent = t('addSubtask');

        async function handleAddSubtask() {
          const text = subInput.value.trim();
          if (!text) return;
          draftSubtasks.push({ id: generateId('sub'), text, done: false });
          subInput.value = '';
          const idx = tasks.findIndex((item) => item.id === task.id);
          if (idx !== -1) {
            tasks[idx].subtasks = draftSubtasks.map((s) => ({ ...s }));
            await saveTasks();
          }
          renderDraftSubtasks();
          subInput.focus();
        }

        subAddBtn.addEventListener('click', handleAddSubtask);
        subInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleAddSubtask();
          }
        });

        subAddRow.append(subInput, subAddBtn);
        subSection.append(subList, subAddRow);

        const drawerActions = document.createElement('div');
        drawerActions.className = 'creation-actions-bar';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'btn-secondary creation-cancel-btn';
        cancelBtn.append(createSvgIcon(ICON_SHAPES.close, 'icon-svg icon-svg-sm'), t('cancel'));
        cancelBtn.addEventListener('click', () => {
          editingTaskId = null;
          renderTasks();
        });

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'btn-primary creation-save-btn';
        saveBtn.append(createSvgIcon(ICON_SHAPES.check, 'icon-svg icon-svg-sm'), t('saveChanges'));
        saveBtn.addEventListener('click', async () => {
          const nextTitle = editTitle.value.trim();
          if (!nextTitle) {
            showAlert(t('enterTaskTitle'), 'warning');
            return;
          }
          const idx = tasks.findIndex((item) => item.id === task.id);
          if (idx !== -1) {
            tasks[idx].title = nextTitle;
            tasks[idx].notes = editNotes.value.trim();
            tasks[idx].category = editCat.value;
            tasks[idx].priority = editPrio.value;
            tasks[idx].dueDate = editDue.value;
            tasks[idx].dueTime = editTime.value;
            tasks[idx].alwaysNotify = editAlwaysNotify.checked;
            tasks[idx].subtasks = draftSubtasks;
            await saveTasks();
            editingTaskId = null;
            renderTasks();
            showAlert(t('taskUpdated'), 'success');
          }
        });

        drawerActions.append(editNotifyLabel, cancelBtn, saveBtn);
        drawer.append(editTitle, editNotes, editRow, subSection, drawerActions);
        item.appendChild(drawer);
      }

      tasksList.appendChild(item);
    });

    renderPagination(visibleTasks.length, totalPages);
  }

  function setCreateMode(open) {
    toggleCreateBtn.setAttribute('aria-expanded', String(open));
    creationBody.classList.toggle('hidden', !open);
    tasksListSection.classList.toggle('hidden', open);
    if (open) {
      if (currentTab === 'today' && !taskDueInput.value) {
        taskDueInput.value = getTodayISO();
      }
      taskTitleInput.focus();
    }
  }

  // --- Event Listeners ---
  toggleCreateBtn.addEventListener('click', () => {
    const isExpanded = toggleCreateBtn.getAttribute('aria-expanded') === 'true';
    setCreateMode(!isExpanded);
  });

  cancelCreateBtn.addEventListener('click', () => setCreateMode(false));

  [prioLowBtn, prioMedBtn, prioHighBtn].forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedPriority = btn.getAttribute('data-priority') || 'medium';
      [prioLowBtn, prioMedBtn, prioHighBtn].forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  async function handleAddTask() {
    const ok = await addTask({
      title: taskTitleInput.value,
      notes: taskNotesInput.value,
      priority: selectedPriority,
      category: taskCategorySelect.value,
      dueDate: taskDueInput.value,
      dueTime: taskTimeInput.value,
      alwaysNotify: taskAlwaysNotifyInput.checked
    });
    if (ok) {
      taskTitleInput.value = '';
      taskNotesInput.value = '';
      taskDueInput.value = '';
      taskTimeInput.value = '';
      taskAlwaysNotifyInput.checked = true;
      setCreateMode(false);
      showAlert(t('taskAdded'), 'success');
    }
  }

  addTaskBtn.addEventListener('click', handleAddTask);
  taskTitleInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTask();
    }
  });

  toggleSearchBtn.addEventListener('click', () => {
    if (!creationBody.classList.contains('hidden')) {
      setCreateMode(false);
    }
    const isOpen = !taskToolbar.classList.contains('hidden');
    setSearchOpen(!isOpen);
  });

  clearDoneBtn.addEventListener('click', clearCompletedTasks);

  taskSearchInput.addEventListener('input', () => {
    searchQuery = taskSearchInput.value;
    currentPage = 1;
    clearSearchBtn.classList.toggle('hidden', !searchQuery);
    renderTasks();
  });

  clearSearchBtn.addEventListener('click', () => {
    taskSearchInput.value = '';
    searchQuery = '';
    currentPage = 1;
    clearSearchBtn.classList.add('hidden');
    renderTasks();
    taskSearchInput.focus();
  });

  taskTabs.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('.seg-btn');
    if (!tabBtn) return;
    currentTab = tabBtn.getAttribute('data-tab') || 'all';
    currentPage = 1;
    taskTabs.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b === tabBtn));
    renderTasks();
  });

  themeToggle.addEventListener('click', async () => {
    const next = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    await chrome.storage.local.set({ theme: next });
  });

  langToggle.addEventListener('click', async () => {
    currentLang = currentLang === 'en' ? 'bn' : 'en';
    await chrome.storage.local.set({ lang: currentLang });
    applyLanguage();
    renderTasks();
  });

  settingsToggle.addEventListener('click', () => {
    const isSettingsOpen = !settingsPanel.classList.contains('hidden');
    toggleSettingsView(!isSettingsOpen);
  });

  settingsBackBtn.addEventListener('click', () => toggleSettingsView(false));

  // Settings Toggles
  settingNotifications.addEventListener('change', async () => {
    settings.notificationsEnabled = settingNotifications.checked;
    await saveSettings();
  });

  settingPersistentNotifications.addEventListener('change', async () => {
    settings.persistentNotifications = settingPersistentNotifications.checked;
    await saveSettings();
  });

  settingShowBadge.addEventListener('change', async () => {
    settings.showBadge = settingShowBadge.checked;
    await saveSettings();
  });

  settingMoveCompleted.addEventListener('change', async () => {
    settings.moveCompletedToBottom = settingMoveCompleted.checked;
    await saveSettings();
    renderTasks();
  });

  settingSortDue.addEventListener('change', async () => {
    settings.sortByDueDate = settingSortDue.checked;
    await saveSettings();
    renderTasks();
  });

  settingConfirmDelete.addEventListener('change', async () => {
    settings.confirmDelete = settingConfirmDelete.checked;
    await saveSettings();
  });

  // Export & Import
  exportBtn.addEventListener('click', () => {
    if (tasks.length === 0) {
      showAlert(t('noDataToExport'), 'info');
      return;
    }
    const payload = {
      app: 'Magic Todo',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      tasks
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `magic-todo-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showAlert(t('exportSuccess'), 'success');
  });

  importBtn.addEventListener('click', () => importFile.click());

  importFile.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const imported = Array.isArray(parsed) ? parsed : Array.isArray(parsed.tasks) ? parsed.tasks : null;
      if (!imported) {
        showAlert(t('importError'), 'danger');
        return;
      }
      const existingIds = new Set(tasks.map((item) => item.id));
      const validImported = imported
        .filter((item) => item && typeof item.title === 'string' && item.title.trim())
        .map((item) => ({
          id: existingIds.has(item.id) ? generateId() : item.id || generateId(),
          title: item.title.trim(),
          notes: typeof item.notes === 'string' ? item.notes : '',
          priority: ['low', 'medium', 'high'].includes(item.priority) ? item.priority : 'medium',
          category: CATEGORIES.includes(item.category) ? item.category : 'personal',
          dueDate: typeof item.dueDate === 'string' ? item.dueDate : '',
          dueTime: typeof item.dueTime === 'string' ? item.dueTime : '',
          alwaysNotify: item.alwaysNotify !== false,
          subtasks: Array.isArray(item.subtasks)
            ? item.subtasks
                .filter((s) => s && typeof s.text === 'string' && s.text.trim())
                .map((s) => ({
                  id: s.id || generateId('sub'),
                  text: s.text.trim(),
                  done: Boolean(s.done)
                }))
            : [],
          completed: Boolean(item.completed),
          pinned: Boolean(item.pinned),
          createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now()
        }));

      tasks = [...validImported, ...tasks];
      await saveTasks();
      renderTasks();
      showAlert(t('importSuccess'), 'success');
    } catch {
      showAlert(t('importError'), 'danger');
    } finally {
      importFile.value = '';
    }
  });

  // Developer Support Copy Button
  document.querySelectorAll('.support-copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        const labelEl = btn.querySelector('.copy-btn-label');
        if (labelEl) {
          const prev = labelEl.textContent;
          labelEl.textContent = t('copied');
          setTimeout(() => {
            labelEl.textContent = prev;
          }, 1500);
        }
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
    });
  });

  // Keyboard shortcuts: 'n' for New Task, '/' for Search, 'Escape' to close drawers
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (e.key === 'Escape') {
      if (!creationBody.classList.contains('hidden')) {
        setCreateMode(false);
        return;
      }
      if (!taskToolbar.classList.contains('hidden')) {
        setSearchOpen(false);
        return;
      }
      if (viewingTaskId || editingTaskId || confirmingDeleteId) {
        viewingTaskId = null;
        editingTaskId = null;
        confirmingDeleteId = null;
        renderTasks();
      }
      return;
    }

    if (isTyping || !settingsPanel.classList.contains('hidden')) return;

    if (e.key === 'n' || e.key === 'N') {
      e.preventDefault();
      setCreateMode(true);
    } else if (e.key === '/') {
      e.preventDefault();
      if (!creationBody.classList.contains('hidden')) {
        setCreateMode(false);
      }
      setSearchOpen(true);
    }
  });

  // --- Initialize ---
  await loadState();
  applyTheme(currentTheme);
  applyLanguage();

  settingNotifications.checked = settings.notificationsEnabled;
  settingPersistentNotifications.checked = settings.persistentNotifications;
  settingShowBadge.checked = settings.showBadge;
  settingMoveCompleted.checked = settings.moveCompletedToBottom;
  settingSortDue.checked = settings.sortByDueDate;
  settingConfirmDelete.checked = settings.confirmDelete;

  renderTasks();
  chrome.runtime.sendMessage({ type: 'SYNC_BADGE' }).catch(() => {});
});
