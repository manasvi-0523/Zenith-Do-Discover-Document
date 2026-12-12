# Deadline reminders

Zenith schedules one-off local notifications for unfinished tasks on this device. There is no server push, AURA scheduling, or session start notification in this feature. The inbox works without OS notification permission.

- Enter a date and an optional 24-hour time in Task & deadline. A timed deadline schedules 24h and 1h alerts and an optional 15m alert. A date without a time schedules one alert at 9 AM in the local timezone where the deadline was set.
- In Settings, enable phone reminders. Quiet hours default to 22:00–07:00, can be changed or disabled, and apply in the device timezone. Notification permission and exact alarm access are separate on Android. Without precise timing, Android can delay delivery.
- Tap a reminder or **View task** to open its task. **Snooze 15 min** adds a reminder only if it still fits before the deadline and doesn't overlap the next alert. Snoozing never changes the deadline.
- Tasks that were added too late don't generate missed alerts. Check **Your attention**; when eligible, use **Remind me in 5 minutes**. Completing a session does not finish the task.
- Pending alerts are reconciled on workspace entry, edits, completion, record deletion, settings changes, and return to the app. Zenith manages up to 48 automatically scheduled deadline alerts at a time, earliest first, plus explicit one-off alerts. When signing out or switching workspaces, stale Zenith deadline alerts are removed.

## Android device smoke test

Use a standalone/release build or a compatible development build, not only the TypeScript tests. Start with a workspace containing no other time-sensitive reminders.

1. Enable phone notifications. On Android, allow precise timing for this test. Create a task due in 17 minutes and opt into the 15-minute alert. Background the app normally; do not force-stop it. Verify exactly one alert after about 2 minutes.
2. Tap **View task** and confirm it opens the same task. Repeat from a cold app launch. Check the correct date and time on the task and in **Your attention**.
3. Create another task due in 17 minutes with its final alert enabled. Move its due time before the old alert fires. Verify no notification at the old time, then mark the task done and verify no notification at the new time.
4. To test snoozing, set a date-time task due in 63 minutes with the 15-minute alert off. Wait for the 1-hour alert and select **Snooze 15 min**. Verify the new alert and the unchanged deadline. Confirm a final alert cannot be snoozed past the deadline.
5. Turn phone notifications off, then try an overdue and a date-only task. Neither should trigger past reminders; the inbox remains usable. Verify account/workspace switching removes the old workspace’s pending alerts.
