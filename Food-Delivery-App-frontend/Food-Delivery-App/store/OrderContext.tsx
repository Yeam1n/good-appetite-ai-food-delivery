import * as SecureStore from "expo-secure-store";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type OrderItem = {
  id: string;
  name: string;
  qty: number;
  price: number;
  image?: any;
};

export type OrderStatus =
  | "pending"
  | "accepted"
  | "hold"
  | "cancelled"
  | "on_the_way"
  | "delivered";

export type OrderType = {
  id: string;
  restaurantName: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;

  createdAt: string;
  createdAtISO: string;
  updatedAt: string;
  completedAt: string | null;
  acceptedAt: string | null;
  onTheWayAt: string | null;
  cancelledAt: string | null;
  heldAt: string | null;
};

type CreateOrderInput = {
  restaurantName: string;
  items: OrderItem[];
  total: number;
};

type OrderContextType = {
  orders: OrderType[];
  createOrder: (input: CreateOrderInput) => string;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  cancelOrder: (id: string) => void;
  completeOrder: (id: string) => void;
  getLatestOrder: () => OrderType | null;
};

const ORDER_STORAGE_KEY = "owner_customer_orders";

const OrderContext = createContext<OrderContextType | undefined>(undefined);

function formatDisplayDate(date: Date) {
  return date.toLocaleString([], {
    day: "2-digit",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<OrderType[]>([]);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const savedOrders = await SecureStore.getItemAsync(ORDER_STORAGE_KEY);

        if (savedOrders) {
          setOrders(JSON.parse(savedOrders));
        }
      } catch (error) {
        console.log("LOAD ORDERS ERROR:", error);
      }
    };

    loadOrders();
  }, []);

  useEffect(() => {
    const persistOrders = async () => {
      try {
        await SecureStore.setItemAsync(
          ORDER_STORAGE_KEY,
          JSON.stringify(orders)
        );
      } catch (error) {
        console.log("SAVE ORDERS ERROR:", error);
      }
    };

    persistOrders();
  }, [orders]);

  const createOrder = (input: CreateOrderInput) => {
    const now = new Date();

    const newOrder: OrderType = {
      id: `#${Math.floor(100000 + Math.random() * 900000)}`,
      restaurantName: input.restaurantName,
      items: input.items,
      total: input.total,
      status: "pending",
      createdAt: formatDisplayDate(now),
      createdAtISO: now.toISOString(),
      updatedAt: now.toISOString(),
      completedAt: null,
      acceptedAt: null,
      onTheWayAt: null,
      cancelledAt: null,
      heldAt: null,
    };

    setOrders((prev) => [newOrder, ...prev]);
    return newOrder.id;
  };

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    const nowISO = new Date().toISOString();

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== id) return order;

        const updatedOrder: OrderType = {
          ...order,
          status,
          updatedAt: nowISO,
        };

        if (status === "accepted") updatedOrder.acceptedAt = nowISO;
        if (status === "hold") updatedOrder.heldAt = nowISO;
        if (status === "cancelled") updatedOrder.cancelledAt = nowISO;
        if (status === "on_the_way") updatedOrder.onTheWayAt = nowISO;
        if (status === "delivered") updatedOrder.completedAt = nowISO;

        return updatedOrder;
      })
    );
  };

  const cancelOrder = (id: string) => {
    updateOrderStatus(id, "cancelled");
  };

  const completeOrder = (id: string) => {
    updateOrderStatus(id, "delivered");
  };

  const getLatestOrder = () => {
    return orders.length > 0 ? orders[0] : null;
  };

  const value = useMemo(
    () => ({
      orders,
      createOrder,
      updateOrderStatus,
      cancelOrder,
      completeOrder,
      getLatestOrder,
    }),
    [orders]
  );

  return (
    <OrderContext.Provider value={value}>{children}</OrderContext.Provider>
  );
}

export function useOrder() {
  const context = useContext(OrderContext);

  if (!context) {
    throw new Error("useOrder must be used inside OrderProvider");
  }

  return context;
}