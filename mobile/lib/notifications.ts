import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// 포그라운드 알림 표시 설정 — Expo Go에서는 지원 안 됨
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
} catch {}

export async function requestPermissions(): Promise<boolean> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      return false;
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
      });
    }

    return true;
  } catch {
    // Expo Go에서는 알림 미지원
    return false;
  }
}

export async function scheduleNotification(
  title: string,
  body: string,
  dueDate: string,
  dueTime: string | null
): Promise<string> {
  try {
    const [year, month, day] = dueDate.split("-").map(Number);
    let hour = 9;
    let minute = 0;

    if (dueTime) {
      const [h, m] = dueTime.split(":").map(Number);
      hour = h;
      minute = m;
    }

    const trigger = new Date(year, month - 1, day, hour, minute);

    if (trigger.getTime() <= Date.now()) {
      return "";
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: trigger,
      },
    });

    return id;
  } catch {
    return "";
  }
}

export async function cancelNotification(notificationId: string): Promise<void> {
  try {
    if (notificationId) {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    }
  } catch {}
}
