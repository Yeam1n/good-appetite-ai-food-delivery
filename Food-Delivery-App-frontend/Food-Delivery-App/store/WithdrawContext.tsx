import * as SecureStore from "expo-secure-store";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getOwnerRestaurantOrders } from "../lib/services/ownerOrderService";

export type WithdrawMethod =
  | "bKash"
  | "Nagad"
  | "Rocket"
  | "Visa"
  | "Mastercard";

export type SavedWithdrawMethod = {
  title: string;
  number: string;
};

export type WithdrawalStatus = "Processing" | "Completed" | "Rejected";

export type WithdrawalItem = {
  id: string;
  amount: number;
  method: WithdrawMethod;
  account: string;
  date: string;
  status: WithdrawalStatus;
};

type SaveMethodInput = {
  title: string;
  number: string;
};

type BackendOrder = {
  id?: number | string;
  orderStatus?: string;
  totalAmount?: number;
  totalPrice?: number;
  createdAt?: string;
};

type WithdrawContextType = {
  availableBalance: number;
  deliveredRevenue: number;
  totalReservedForWithdrawal: number;
  savedMethods: Partial<Record<WithdrawMethod, SavedWithdrawMethod>>;
  withdrawalHistory: WithdrawalItem[];
  refreshWithdrawBalance: () => Promise<void>;
  saveWithdrawMethod: (
    method: WithdrawMethod,
    input: SaveMethodInput
  ) => Promise<void>;
  requestWithdraw: (input: {
    method: WithdrawMethod;
    amount: number;
  }) => Promise<WithdrawalItem>;
};

const SAVED_METHODS_KEY = "owner_saved_withdraw_methods";
const WITHDRAW_HISTORY_KEY = "owner_withdraw_history";

const WithdrawContext = createContext<WithdrawContextType | undefined>(
  undefined
);

function formatWithdrawDate(date: Date) {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function WithdrawProvider({ children }: { children: React.ReactNode }) {
  const [savedMethods, setSavedMethods] = useState<
    Partial<Record<WithdrawMethod, SavedWithdrawMethod>>
  >({});
  const [withdrawalHistory, setWithdrawalHistory] = useState<WithdrawalItem[]>(
    []
  );
  const [ownerOrders, setOwnerOrders] = useState<BackendOrder[]>([]);

  useEffect(() => {
    const loadStored = async () => {
      try {
        const methodsJson = await SecureStore.getItemAsync(SAVED_METHODS_KEY);
        const historyJson = await SecureStore.getItemAsync(WITHDRAW_HISTORY_KEY);

        if (methodsJson) {
          setSavedMethods(JSON.parse(methodsJson));
        }

        if (historyJson) {
          setWithdrawalHistory(JSON.parse(historyJson));
        }
      } catch (error) {
        console.log("LOAD WITHDRAW DATA ERROR:", error);
      }
    };

    loadStored();
  }, []);

  const refreshWithdrawBalance = useCallback(async () => {
    try {
      const data = await getOwnerRestaurantOrders();
      setOwnerOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("LOAD OWNER ORDERS FOR WITHDRAW ERROR:", error);
      setOwnerOrders([]);
    }
  }, []);

  useEffect(() => {
    refreshWithdrawBalance();
  }, [refreshWithdrawBalance]);

  const persistMethods = useCallback(
    async (
      methods: Partial<Record<WithdrawMethod, SavedWithdrawMethod>>
    ) => {
      try {
        await SecureStore.setItemAsync(
          SAVED_METHODS_KEY,
          JSON.stringify(methods)
        );
      } catch (error) {
        console.log("SAVE WITHDRAW METHODS ERROR:", error);
      }
    },
    []
  );

  const persistHistory = useCallback(async (history: WithdrawalItem[]) => {
    try {
      await SecureStore.setItemAsync(
        WITHDRAW_HISTORY_KEY,
        JSON.stringify(history)
      );
    } catch (error) {
      console.log("SAVE WITHDRAW HISTORY ERROR:", error);
    }
  }, []);

  const deliveredRevenue = useMemo(() => {
    return ownerOrders
      .filter((order) => {
        const status = String(order?.orderStatus || "").toUpperCase();

        return status === "DELIVERED" || status === "COMPLETED";
      })
      .reduce((sum, order) => {
        return sum + Number(order?.totalAmount ?? order?.totalPrice ?? 0);
      }, 0);
  }, [ownerOrders]);

  const totalReservedForWithdrawal = useMemo(() => {
    return withdrawalHistory
      .filter((item) => item.status !== "Rejected")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [withdrawalHistory]);

  const availableBalance = useMemo(() => {
    const value = deliveredRevenue - totalReservedForWithdrawal;
    return value > 0 ? value : 0;
  }, [deliveredRevenue, totalReservedForWithdrawal]);

  const saveWithdrawMethod = useCallback(
    async (method: WithdrawMethod, input: SaveMethodInput) => {
      const nextMethods = {
        ...savedMethods,
        [method]: input,
      };

      setSavedMethods(nextMethods);
      await persistMethods(nextMethods);
    },
    [savedMethods, persistMethods]
  );

  const requestWithdraw = useCallback(
    async ({ method, amount }: { method: WithdrawMethod; amount: number }) => {
      const selectedMethod = savedMethods[method];

      if (!selectedMethod) {
        throw new Error("Please save a withdraw method first");
      }

      if (!amount || amount <= 0) {
        throw new Error("Please enter a valid amount");
      }

      if (amount > availableBalance) {
        throw new Error("Withdraw amount is greater than available balance");
      }

      const newItem: WithdrawalItem = {
        id: `wd_${Date.now()}`,
        amount,
        method,
        account: selectedMethod.number,
        date: formatWithdrawDate(new Date()),
        status: "Processing",
      };

      const nextHistory = [newItem, ...withdrawalHistory];

      setWithdrawalHistory(nextHistory);
      await persistHistory(nextHistory);

      return newItem;
    },
    [savedMethods, availableBalance, withdrawalHistory, persistHistory]
  );

  const value = useMemo(
    () => ({
      availableBalance,
      deliveredRevenue,
      totalReservedForWithdrawal,
      savedMethods,
      withdrawalHistory,
      refreshWithdrawBalance,
      saveWithdrawMethod,
      requestWithdraw,
    }),
    [
      availableBalance,
      deliveredRevenue,
      totalReservedForWithdrawal,
      savedMethods,
      withdrawalHistory,
      refreshWithdrawBalance,
      saveWithdrawMethod,
      requestWithdraw,
    ]
  );

  return (
    <WithdrawContext.Provider value={value}>
      {children}
    </WithdrawContext.Provider>
  );
}

export function useWithdraw() {
  const context = useContext(WithdrawContext);

  if (!context) {
    throw new Error("useWithdraw must be used inside WithdrawProvider");
  }

  return context;
}