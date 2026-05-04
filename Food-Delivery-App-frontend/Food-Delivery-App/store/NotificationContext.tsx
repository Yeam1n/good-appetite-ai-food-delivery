import * as SecureStore from "expo-secure-store";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getUserNotifications } from "../lib/services/notificationService";

export type NotificationType = "all" | "promo" | "order" | "review";

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  createdAt: string;
  isRead: boolean;
  sortTime: number;
};

type NotificationContextType = {
  notifications: NotificationItem[];
  refreshNotifications: () => Promise<void>;
  addNotification: (
    item: Omit<NotificationItem, "id" | "createdAt" | "isRead" | "sortTime">
  ) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
};

const NotificationContext = createContext<NotificationContextType | null>(null);

const LOCAL_NOTIFICATION_KEY = "customer_local_notifications";

function formatNow() {
  const now = new Date();
  return now.toLocaleString([], {
    day: "2-digit",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDate(value: any) {
  if (!value) return formatNow();

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return formatNow();
  }

  return date.toLocaleString([], {
    day: "2-digit",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getSortTime(value: any) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return Date.now();
  return date.getTime();
}

function detectNotificationType(message: string): NotificationType {
  const text = String(message || "").toLowerCase();

  if (
    text.includes("offer") ||
    text.includes("discount") ||
    text.includes("promo") ||
    text.includes("free delivery")
  ) {
    return "promo";
  }

  if (text.includes("review") || text.includes("star")) {
    return "review";
  }

  return "order";
}

function detectTitle(message: string): string {
  const text = String(message || "").toLowerCase();

  if (
    text.includes("offer") ||
    text.includes("discount") ||
    text.includes("promo") ||
    text.includes("free delivery")
  ) {
    return "Promo Update";
  }

  if (text.includes("review") || text.includes("star")) {
    return "Review Update";
  }

  return "Order Update";
}

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [localNotifications, setLocalNotifications] = useState<
    NotificationItem[]
  >([]);
  const [backendNotifications, setBackendNotifications] = useState<
    NotificationItem[]
  >([]);

  const persistLocalNotifications = useCallback(
    async (items: NotificationItem[]) => {
      try {
        await SecureStore.setItemAsync(
          LOCAL_NOTIFICATION_KEY,
          JSON.stringify(items)
        );
      } catch (error) {
        console.log("SAVE LOCAL NOTIFICATIONS ERROR:", error);
      }
    },
    []
  );

  useEffect(() => {
    const loadLocalNotifications = async () => {
      try {
        const saved = await SecureStore.getItemAsync(LOCAL_NOTIFICATION_KEY);

        if (saved) {
          const parsed = JSON.parse(saved);
          setLocalNotifications(Array.isArray(parsed) ? parsed : []);
          return;
        }

        setLocalNotifications([]);
      } catch (error) {
        console.log("LOAD LOCAL NOTIFICATIONS ERROR:", error);
      }
    };

    loadLocalNotifications();
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      const data = await getUserNotifications();

      const normalized: NotificationItem[] = Array.isArray(data)
        ? data.map((item: any) => {
            const message = item?.message || "You have a new notification";
            const type = detectNotificationType(message);
            const rawSentAt = item?.sentAt;

            return {
              id: `backend-${String(item?.id ?? Date.now())}`,
              title: detectTitle(message),
              message,
              type,
              createdAt: formatDate(rawSentAt),
              isRead: Boolean(item?.readStatus),
              sortTime: getSortTime(rawSentAt),
            };
          })
        : [];

      setBackendNotifications(normalized);
    } catch (error) {
      console.log("GET USER NOTIFICATIONS ERROR:", error);
      setBackendNotifications([]);
    }
  }, []);

  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  const addNotification = useCallback(
    (
      item: Omit<NotificationItem, "id" | "createdAt" | "isRead" | "sortTime">
    ) => {
      const newItem: NotificationItem = {
        id: `local-${Date.now()}`,
        createdAt: formatNow(),
        isRead: false,
        sortTime: Date.now(),
        ...item,
      };

      setLocalNotifications((prev) => {
        const next = [newItem, ...prev];
        void persistLocalNotifications(next);
        return next;
      });
    },
    [persistLocalNotifications]
  );

  const markAllAsRead = useCallback(() => {
    setLocalNotifications((prev) => {
      const next = prev.map((item) => ({
        ...item,
        isRead: true,
      }));
      void persistLocalNotifications(next);
      return next;
    });

    setBackendNotifications((prev) =>
      prev.map((item) => ({
        ...item,
        isRead: true,
      }))
    );
  }, [persistLocalNotifications]);

  const clearNotifications = useCallback(() => {
    setLocalNotifications([]);
    setBackendNotifications([]);
    void persistLocalNotifications([]);
  }, [persistLocalNotifications]);

  const notifications = useMemo(() => {
    const merged = [...localNotifications, ...backendNotifications];

    return merged.sort((a, b) => b.sortTime - a.sortTime);
  }, [localNotifications, backendNotifications]);

  const value = useMemo(
    () => ({
      notifications,
      refreshNotifications,
      addNotification,
      markAllAsRead,
      clearNotifications,
    }),
    [
      notifications,
      refreshNotifications,
      addNotification,
      markAllAsRead,
      clearNotifications,
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider"
    );
  }

  return context;
}