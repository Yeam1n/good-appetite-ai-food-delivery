import React, { createContext, useContext, useMemo, useState } from "react";

export type PaymentMethodType =
  | "Cash"
  | "Visa"
  | "Mastercard"
  | "bKash"
  | "Rocket"
  | "Nagad";

export type SavedPaymentMethod = {
  key: PaymentMethodType;
  title: string;
  number: string;
};

type PaymentMethodContextType = {
  savedPayments: Partial<Record<PaymentMethodType, SavedPaymentMethod>>;
  savePaymentMethod: (method: SavedPaymentMethod) => void;
  removePaymentMethod: (key: PaymentMethodType) => void;
};

const PaymentMethodContext = createContext<PaymentMethodContextType | null>(
  null,
);

export function PaymentMethodProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [savedPayments, setSavedPayments] = useState<
    Partial<Record<PaymentMethodType, SavedPaymentMethod>>
  >({});

  const savePaymentMethod = (method: SavedPaymentMethod) => {
    setSavedPayments((prev) => ({
      ...prev,
      [method.key]: method,
    }));
  };

  const removePaymentMethod = (key: PaymentMethodType) => {
    setSavedPayments((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const value = useMemo(
    () => ({
      savedPayments,
      savePaymentMethod,
      removePaymentMethod,
    }),
    [savedPayments],
  );

  return (
    <PaymentMethodContext.Provider value={value}>
      {children}
    </PaymentMethodContext.Provider>
  );
}

export function usePaymentMethods() {
  const context = useContext(PaymentMethodContext);

  if (!context) {
    throw new Error(
      "usePaymentMethods must be used inside PaymentMethodProvider",
    );
  }

  return context;
}
