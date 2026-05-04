import * as SecureStore from "expo-secure-store";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { getToken } from "../lib/storage";

export type AddressType = {
  id: string;
  label: string;
  fullAddress: string;
  city: string;
  postalCode: string;
  phone?: string;
  isDefault?: boolean;
};

type AddressContextType = {
  addresses: AddressType[];
  primaryAddress: AddressType | null;
  hasAddress: boolean;
  addAddress: (address: Omit<AddressType, "id">) => Promise<void>;
  updateAddress: (
    id: string,
    data: Partial<Omit<AddressType, "id">>
  ) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;
  resetAddresses: () => Promise<void>;
  clearAddressState: () => void;
};

const AddressContext = createContext<AddressContextType | undefined>(undefined);

const ADDRESS_KEY_PREFIX = "user_addresses";

const sanitizeStorageKeyPart = (value: string) => {
  const sanitized = String(value || "").replace(/[^a-zA-Z0-9._-]/g, "_");
  return sanitized || "guest";
};

const decodeJwtPayload = (token: string) => {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;

    let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4 !== 0) {
      base64 += "=";
    }

    const json = globalThis.atob(base64);
    return JSON.parse(json);
  } catch (error) {
    console.log("DECODE JWT ERROR:", error);
    return null;
  }
};

const getUserScope = async () => {
  try {
    const token = await getToken();

    if (!token) return "guest";

    const payload = decodeJwtPayload(token);

    return String(
      payload?.email || payload?.sub || payload?.userId || payload?.id || "guest"
    );
  } catch (error) {
    console.log("GET USER SCOPE ERROR:", error);
    return "guest";
  }
};

const getAddressStorageKey = (scope: string) =>
  `${ADDRESS_KEY_PREFIX}_${sanitizeStorageKeyPart(scope)}`;

export function AddressProvider({ children }: { children: React.ReactNode }) {
  const [addresses, setAddresses] = useState<AddressType[]>([]);
  const activeScopeRef = useRef<string>("");

  const saveAddressesToStorage = async (
    nextAddresses: AddressType[],
    scope?: string
  ) => {
    try {
      const finalScope = scope || (await getUserScope());
      await SecureStore.setItemAsync(
        getAddressStorageKey(finalScope),
        JSON.stringify(nextAddresses)
      );
    } catch (error) {
      console.log("SAVE ADDRESSES ERROR:", error);
      throw error;
    }
  };

  const loadAddressesForScope = async (scope: string) => {
    try {
      const saved = await SecureStore.getItemAsync(getAddressStorageKey(scope));

      if (saved) {
        const parsed = JSON.parse(saved);
        setAddresses(Array.isArray(parsed) ? parsed : []);
      } else {
        setAddresses([]);
      }
    } catch (error) {
      console.log("LOAD ADDRESSES ERROR:", error);
      setAddresses([]);
    }
  };

  useEffect(() => {
    let mounted = true;

    const syncAddresses = async () => {
      const nextScope = await getUserScope();

      if (!mounted) return;

      if (activeScopeRef.current !== nextScope) {
        activeScopeRef.current = nextScope;
        await loadAddressesForScope(nextScope);
      }
    };

    syncAddresses();

    const interval = setInterval(syncAddresses, 1000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const addAddress = async (address: Omit<AddressType, "id">) => {
    const scope = await getUserScope();

    let nextAddresses: AddressType[] = [];

    setAddresses((prev) => {
      const newAddress: AddressType = {
        id: Date.now().toString(),
        ...address,
      };

      if (newAddress.isDefault || prev.length === 0) {
        nextAddresses = [
          { ...newAddress, isDefault: true },
          ...prev.map((item) => ({ ...item, isDefault: false })),
        ];
      } else {
        nextAddresses = [...prev, { ...newAddress, isDefault: false }];
      }

      return nextAddresses;
    });

    await saveAddressesToStorage(nextAddresses, scope);
  };

  const updateAddress = async (
    id: string,
    data: Partial<Omit<AddressType, "id">>
  ) => {
    const scope = await getUserScope();

    let nextAddresses: AddressType[] = [];

    setAddresses((prev) => {
      if (data.isDefault) {
        nextAddresses = prev.map((item) =>
          item.id === id
            ? { ...item, ...data, isDefault: true }
            : { ...item, isDefault: false }
        );
      } else {
        nextAddresses = prev.map((item) =>
          item.id === id ? { ...item, ...data } : item
        );
      }

      return nextAddresses;
    });

    await saveAddressesToStorage(nextAddresses, scope);
  };

  const deleteAddress = async (id: string) => {
    const scope = await getUserScope();

    let nextAddresses: AddressType[] = [];

    setAddresses((prev) => {
      const filtered = prev.filter((item) => item.id !== id);

      if (filtered.length === 0) {
        nextAddresses = [];
        return [];
      }

      const hasDefault = filtered.some((item) => item.isDefault);

      if (hasDefault) {
        nextAddresses = filtered;
        return filtered;
      }

      nextAddresses = filtered.map((item, index) =>
        index === 0 ? { ...item, isDefault: true } : item
      );

      return nextAddresses;
    });

    await saveAddressesToStorage(nextAddresses, scope);
  };

  const setDefaultAddress = async (id: string) => {
    const scope = await getUserScope();

    let nextAddresses: AddressType[] = [];

    setAddresses((prev) => {
      nextAddresses = prev.map((item) =>
        item.id === id
          ? { ...item, isDefault: true }
          : { ...item, isDefault: false }
      );

      return nextAddresses;
    });

    await saveAddressesToStorage(nextAddresses, scope);
  };

  const resetAddresses = async () => {
    const scope = await getUserScope();
    setAddresses([]);

    try {
      await SecureStore.deleteItemAsync(getAddressStorageKey(scope));
    } catch (error) {
      console.log("RESET ADDRESSES ERROR:", error);
    }
  };

  const clearAddressState = () => {
    setAddresses([]);
  };

  const primaryAddress = useMemo(() => {
    if (!addresses.length) return null;
    return addresses.find((item) => item.isDefault) || addresses[0];
  }, [addresses]);

  const hasAddress = useMemo(() => addresses.length > 0, [addresses]);

  const value = useMemo(
    () => ({
      addresses,
      primaryAddress,
      hasAddress,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      resetAddresses,
      clearAddressState,
    }),
    [addresses, primaryAddress, hasAddress]
  );

  return (
    <AddressContext.Provider value={value}>{children}</AddressContext.Provider>
  );
}

export function useAddress() {
  const context = useContext(AddressContext);

  if (!context) {
    throw new Error("useAddress must be used inside AddressProvider");
  }

  return context;
}