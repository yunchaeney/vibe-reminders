import { useState, useEffect, useCallback } from "react";
import {
  type Reminder,
  getReminders,
  getSmartReminders,
  createReminder,
  updateReminder,
  deleteReminder,
  toggleReminder,
  getReminderById,
} from "@/lib/db";
import {
  scheduleNotification,
  cancelNotification,
} from "@/lib/notifications";
import type { SmartListType } from "@/lib/constants";

interface UseRemindersOptions {
  listId?: string;
  smartType?: SmartListType;
}

export function useReminders({ listId, smartType }: UseRemindersOptions) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    let result: Reminder[];
    if (smartType) {
      result = await getSmartReminders(smartType);
    } else if (listId) {
      result = await getReminders(listId);
    } else {
      result = [];
    }
    setReminders(result);
    setLoading(false);
  }, [listId, smartType]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addReminder = useCallback(async (title: string) => {
    if (!listId) return;
    await createReminder(listId, title);
    await refresh();
  }, [listId, refresh]);

  const editReminder = useCallback(async (
    id: string,
    data: Partial<Reminder>,
    listName?: string
  ) => {
    const existing = await getReminderById(id);
    if (existing) {
      if (existing.notification_id) {
        await cancelNotification(existing.notification_id);
        data.notification_id = null;
      }

      const newDueDate = data.due_date !== undefined ? data.due_date : existing.due_date;
      const newDueTime = data.due_time !== undefined ? data.due_time : existing.due_time;
      const newTitle = data.title !== undefined ? data.title : existing.title;

      if (newDueDate) {
        const notifId = await scheduleNotification(
          newTitle,
          listName || "리마인더",
          newDueDate,
          newDueTime ?? null
        );
        if (notifId) {
          data.notification_id = notifId;
        }
      }
    }

    await updateReminder(id, data);
    await refresh();
  }, [refresh]);

  const removeReminder = useCallback(async (id: string) => {
    const existing = await getReminderById(id);
    if (existing?.notification_id) {
      await cancelNotification(existing.notification_id);
    }
    await deleteReminder(id);
    await refresh();
  }, [refresh]);

  const toggle = useCallback(async (id: string) => {
    const updated = await toggleReminder(id);
    if (updated.is_completed && updated.notification_id) {
      await cancelNotification(updated.notification_id);
      await updateReminder(id, { notification_id: null });
    }
    await refresh();
  }, [refresh]);

  return { reminders, loading, refresh, addReminder, editReminder, removeReminder, toggle };
}
