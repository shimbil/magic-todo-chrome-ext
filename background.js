/**
 * Magic Todo - MV3 Background Service Worker
 * Keeps extension icon badge synced and schedules task reminder notifications.
 * Developer: Al Shimbil Khan <shimbilmax@gmail.com> | +8801516711976
 */

const ALARM_PREFIX = 'magic_todo_due_';
const REPEAT_PREFIX = 'magic_todo_repeat_';
const NOTIF_PREFIX = 'magic_todo_notif_';

const DEFAULT_SETTINGS = {
  notificationsEnabled: true,
  persistentNotifications: false,
  showBadge: true,
  moveCompletedToBottom: true,
  sortByDueDate: true,
  confirmDelete: true
};

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTaskTriggerTimestamp(task) {
  if (!task || task.completed || !task.dueDate || task.alwaysNotify === false) return null;
  const timePart = task.dueTime && /^\d{2}:\d{2}$/.test(task.dueTime) ? task.dueTime : '09:00';
  const [year, month, day] = task.dueDate.split('-').map(Number);
  const [hour, minute] = timePart.split(':').map(Number);
  if (!year || !month || !day) return null;
  const dt = new Date(year, month - 1, day, hour || 0, minute || 0, 0, 0);
  const ts = dt.getTime();
  return Number.isFinite(ts) ? ts : null;
}

async function syncBadge() {
  const data = await chrome.storage.local.get(['tasks', 'settings']);
  const tasks = Array.isArray(data.tasks) ? data.tasks : [];
  const settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };

  if (!settings.showBadge) {
    await chrome.action.setBadgeText({ text: '' });
    return;
  }

  const alwaysNotifyPendingCount = tasks.filter(
    (t) => !t.completed && t.alwaysNotify !== false
  ).length;
  await chrome.action.setBadgeBackgroundColor({ color: '#dc2626' });
  if (chrome.action.setBadgeTextColor) {
    await chrome.action.setBadgeTextColor({ color: '#ffffff' });
  }
  await chrome.action.setBadgeText({
    text:
      alwaysNotifyPendingCount > 0
        ? alwaysNotifyPendingCount > 99
          ? '99+'
          : String(alwaysNotifyPendingCount)
        : ''
  });
}

async function syncAlarms() {
  const data = await chrome.storage.local.get(['tasks', 'settings']);
  const tasks = Array.isArray(data.tasks) ? data.tasks : [];
  const settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };

  const existingAlarms = await chrome.alarms.getAll();
  const activeTaskIds = new Set(tasks.filter((t) => !t.completed).map((t) => t.id));

  await Promise.all(
    existingAlarms
      .filter(
        (a) =>
          a.name.startsWith(ALARM_PREFIX) ||
          (a.name.startsWith(REPEAT_PREFIX) &&
            (!settings.notificationsEnabled ||
              !settings.persistentNotifications ||
              !activeTaskIds.has(a.name.slice(REPEAT_PREFIX.length))))
      )
      .map((a) => chrome.alarms.clear(a.name))
  );

  if (!settings.notificationsEnabled) return;

  const now = Date.now();
  for (const task of tasks) {
    const triggerAt = getTaskTriggerTimestamp(task);
    if (triggerAt && triggerAt > now) {
      await chrome.alarms.create(`${ALARM_PREFIX}${task.id}`, { when: triggerAt });
    }
  }
}

async function syncAll() {
  await Promise.all([syncBadge(), syncAlarms()]);
}

async function showTaskNotification(task, isPersistent) {
  const notifId = `${NOTIF_PREFIX}${task.id}`;
  const message = task.notes
    ? task.notes.slice(0, 140)
    : `Due ${task.dueDate}${task.dueTime ? ` at ${task.dueTime}` : ''}`;

  await chrome.notifications.clear(notifId);
  await chrome.notifications.create(notifId, {
    type: 'basic',
    iconUrl: 'icon.png',
    title: `Magic Todo: ${task.title}`,
    message,
    priority: task.priority === 'high' ? 2 : 1,
    requireInteraction: isPersistent,
    buttons: [{ title: 'Mark Done' }, { title: 'Dismiss' }]
  });
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (!alarm || !alarm.name) return;

  let taskId = null;
  if (alarm.name.startsWith(ALARM_PREFIX)) {
    taskId = alarm.name.slice(ALARM_PREFIX.length);
  } else if (alarm.name.startsWith(REPEAT_PREFIX)) {
    taskId = alarm.name.slice(REPEAT_PREFIX.length);
  } else {
    return;
  }

  const data = await chrome.storage.local.get(['tasks', 'settings']);
  const tasks = Array.isArray(data.tasks) ? data.tasks : [];
  const settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
  if (!settings.notificationsEnabled) return;

  const task = tasks.find((t) => t.id === taskId);
  if (!task || task.completed) {
    await chrome.alarms.clear(`${REPEAT_PREFIX}${taskId}`);
    return;
  }

  const isPersistent = Boolean(settings.persistentNotifications);
  await showTaskNotification(task, isPersistent);

  if (isPersistent && alarm.name.startsWith(ALARM_PREFIX)) {
    await chrome.alarms.create(`${REPEAT_PREFIX}${task.id}`, { periodInMinutes: 1 });
  }
});

chrome.notifications.onButtonClicked.addListener(async (notifId, buttonIndex) => {
  if (!notifId.startsWith(NOTIF_PREFIX)) return;
  const taskId = notifId.slice(NOTIF_PREFIX.length);

  await chrome.alarms.clear(`${REPEAT_PREFIX}${taskId}`);

  if (buttonIndex === 0) {
    const data = await chrome.storage.local.get(['tasks']);
    const tasks = Array.isArray(data.tasks) ? data.tasks : [];
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx !== -1) {
      tasks[idx].completed = true;
      tasks[idx].completedAt = Date.now();
      await chrome.storage.local.set({ tasks });
      await syncAll();
    }
  }
  chrome.notifications.clear(notifId);
});

chrome.notifications.onClicked.addListener(async (notifId) => {
  if (notifId.startsWith(NOTIF_PREFIX)) {
    const taskId = notifId.slice(NOTIF_PREFIX.length);
    await chrome.alarms.clear(`${REPEAT_PREFIX}${taskId}`);
  }
  chrome.notifications.clear(notifId);
});

chrome.notifications.onClosed.addListener(async (notifId, byUser) => {
  if (byUser && notifId.startsWith(NOTIF_PREFIX)) {
    const taskId = notifId.slice(NOTIF_PREFIX.length);
    await chrome.alarms.clear(`${REPEAT_PREFIX}${taskId}`);
  }
});

chrome.runtime.onInstalled.addListener(syncAll);
chrome.runtime.onStartup.addListener(syncAll);

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'local') return;
  if (changes.tasks || changes.settings) {
    syncAll();
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && (msg.type === 'SYNC_ALL' || msg.type === 'SYNC_BADGE')) {
    syncAll().then(() => sendResponse({ ok: true }));
    return true;
  }
});
