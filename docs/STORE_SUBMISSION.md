# Magic Todo — Chrome Web Store Submission & Privacy Practices

---

## 1. Privacy practices tab

### Single purpose description

```text
A lightweight local todo and task manager with priorities, categories, due dates, checklists, and reminder notifications.
```

### Permission justifications

#### `alarms`

```text
Used to schedule local reminder alarms for tasks that have a due date and reminder time set. When a reminder fires, the background service worker displays a task notification, and if the user enables persistent notifications in settings, schedules a 1-minute repeat alarm until the task is marked done or the notification is dismissed.
```

#### `notifications`

```text
Used to display Chrome desktop notifications when a scheduled task reminder is due, showing the task title, notes or due date/time, and interactive "Mark Done" and "Dismiss" buttons so users can complete or dismiss tasks directly from the notification.
```

#### `storage`

```text
Used with chrome.storage.local to store the user's tasks, extension preferences (notification toggles, badge display, sorting, delete confirmation), UI theme, and selected language locally in the browser profile, and to sync the toolbar badge count and scheduled alarms when tasks or settings change.
```

### Data usage & certification

- **Data collection:** Magic Todo stores task and preference data locally in `chrome.storage.local` and does not collect, sell, or transmit user data to developer-controlled servers or third parties.
- **Privacy policy:** Use the hosted URL for `docs/PRIVACY_POLICY.md` / `docs/privacy-policy.html` if requested on the Privacy practices tab.
- **Certification:** Check the certification box confirming that your data usage complies with the Chrome Web Store Developer Program Policies, then click **Save draft**.

---

## 2. Settings page — Publisher contact email

1. Open **Account / Settings** in the Chrome Web Store Developer Dashboard.
2. Enter the publisher contact email:

```text
shimbilmax@gmail.com
```

3. Save the Settings page.
4. Click **Verify** next to the contact email, then open the verification email in that inbox and click the confirmation link.
5. Return to the item edit page, click **Save draft**, and submit for review.
