import * as SecureStore from "expo-secure-store";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { getOwnerRestaurantAnyStatus } from "../lib/services/ownerStatusService";
import { getToken } from "../lib/storage";

export type RestaurantApprovalStatus =
  | "pending_approval"
  | "approved"
  | "rejected";

export type RestaurantProfile = {
  id: string;
  ownerName: string;
  restaurantName: string;
  email: string;
  mobile: string;
  cuisineType: string;
  streetAddress: string;
  city: string;
  stateProvince: string;
  postalCode: string;
  country: string;
  openingTime: string;
  description: string;
  image?: string;
  twitter?: string;
  instagram?: string;
  status: RestaurantApprovalStatus;
  createdAt: string;
};

type RestaurantOwnerContextType = {
  restaurantProfile: RestaurantProfile | null;
  allRestaurantRequests: RestaurantProfile[];
  createRestaurantProfile: (
    data: Omit<RestaurantProfile, "id" | "status" | "createdAt">
  ) => Promise<void>;
  updateRestaurantProfile: (
    data: Partial<Omit<RestaurantProfile, "id" | "status" | "createdAt">>
  ) => Promise<void>;
  approveRestaurant: (id: string) => Promise<void>;
  rejectRestaurant: (id: string) => Promise<void>;
  clearRestaurantProfile: () => Promise<void>;
  setRestaurantProfileFromApi: (apiData: any) => Promise<void>;
  reloadRestaurantProfile: () => Promise<RestaurantProfile | null>;
  hasRestaurantProfile: boolean;
  loaded: boolean;
};

const RESTAURANT_PROFILE_KEY_PREFIX = "owner_restaurant_profile";
const RESTAURANT_REQUESTS_KEY_PREFIX = "owner_all_restaurant_requests";

const RestaurantOwnerContext = createContext<
  RestaurantOwnerContextType | undefined
>(undefined);

function sanitizeStorageKeyPart(value: string) {
  const sanitized = String(value || "").replace(/[^a-zA-Z0-9._-]/g, "_");
  return sanitized || "guest";
}

function decodeJwtPayload(token: string) {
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
    console.log("DECODE OWNER JWT ERROR:", error);
    return null;
  }
}

async function getUserScope() {
  try {
    const token = await getToken();
    if (!token) return "guest";

    const payload = decodeJwtPayload(token);

    return String(
      payload?.email ||
        payload?.sub ||
        payload?.userId ||
        payload?.id ||
        "guest"
    );
  } catch (error) {
    console.log("GET OWNER USER SCOPE ERROR:", error);
    return "guest";
  }
}

function getRestaurantProfileKey(scope: string) {
  return `${RESTAURANT_PROFILE_KEY_PREFIX}_${sanitizeStorageKeyPart(scope)}`;
}

function getRestaurantRequestsKey(scope: string) {
  return `${RESTAURANT_REQUESTS_KEY_PREFIX}_${sanitizeStorageKeyPart(scope)}`;
}

function normalizeStatus(status: any): RestaurantApprovalStatus {
  const raw = String(status || "").toUpperCase();

  if (raw === "APPROVED") return "approved";
  if (raw === "REJECTED") return "rejected";
  return "pending_approval";
}

function normalizeRestaurantProfile(data: any): RestaurantProfile | null {
  if (!data) return null;

  const id = data?.id ?? data?._id ?? data?.restaurantId;
  if (!id) return null;

  return {
    id: String(id),
    ownerName:
      data?.ownerName ||
      data?.address?.fullName ||
      data?.owner?.fullName ||
      data?.owner?.name ||
      "Restaurant Owner",
    restaurantName: data?.restaurantName || data?.name || "Restaurant",
    email:
      data?.email ||
      data?.contactInformation?.email ||
      data?.owner?.email ||
      "owner@example.com",
    mobile:
      data?.mobile ||
      data?.contactInformation?.mobile ||
      data?.phone ||
      "Not added",
    cuisineType: data?.cuisineType || "Multi Cuisine",
    streetAddress:
      data?.streetAddress ||
      data?.address?.streetAddress ||
      "Restaurant Address",
    city: data?.city || data?.address?.city || "City",
    stateProvince:
      data?.stateProvince || data?.state || data?.address?.state || "",
    postalCode: data?.postalCode || data?.address?.postalCode || "",
    country: data?.country || data?.address?.country || "Bangladesh",
    openingTime:
      data?.openingTime ||
      data?.openingHours ||
      "Mon-Sun: 9:10 AM - 9:00 PM",
    description: data?.description || "No restaurant description added yet.",
    image: data?.image || data?.images?.[0] || undefined,
    twitter:
      data?.twitter || data?.contactInformation?.twitter || "Not added",
    instagram:
      data?.instagram || data?.contactInformation?.instagram || "Not added",
    status: normalizeStatus(data?.status),
    createdAt: data?.createdAt || new Date().toISOString(),
  };
}

export function RestaurantOwnerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [restaurantProfile, setRestaurantProfile] =
    useState<RestaurantProfile | null>(null);
  const [allRestaurantRequests, setAllRestaurantRequests] = useState<
    RestaurantProfile[]
  >([]);
  const [loaded, setLoaded] = useState(false);

  const activeScopeRef = useRef("");

  const persistProfile = useCallback(
    async (profile: RestaurantProfile | null, scope?: string) => {
      try {
        const finalScope = scope || (await getUserScope());

        if (profile) {
          await SecureStore.setItemAsync(
            getRestaurantProfileKey(finalScope),
            JSON.stringify(profile)
          );
        } else {
          await SecureStore.deleteItemAsync(getRestaurantProfileKey(finalScope));
        }
      } catch (error) {
        console.log("SAVE RESTAURANT PROFILE ERROR:", error);
      }
    },
    []
  );

  const persistRequests = useCallback(
    async (requests: RestaurantProfile[], scope?: string) => {
      try {
        const finalScope = scope || (await getUserScope());
        await SecureStore.setItemAsync(
          getRestaurantRequestsKey(finalScope),
          JSON.stringify(requests)
        );
      } catch (error) {
        console.log("SAVE RESTAURANT REQUESTS ERROR:", error);
      }
    },
    []
  );

  const loadStoredDataForScope = useCallback(
    async (scope: string) => {
      try {
        const savedProfile = await SecureStore.getItemAsync(
          getRestaurantProfileKey(scope)
        );
        const savedRequests = await SecureStore.getItemAsync(
          getRestaurantRequestsKey(scope)
        );

        if (savedProfile) {
          const parsedProfile = JSON.parse(savedProfile);
          setRestaurantProfile(normalizeRestaurantProfile(parsedProfile));
        } else {
          setRestaurantProfile(null);
        }

        if (savedRequests) {
          const parsedRequests = JSON.parse(savedRequests);
          const normalizedRequests = Array.isArray(parsedRequests)
            ? parsedRequests
                .map((item) => normalizeRestaurantProfile(item))
                .filter(Boolean)
            : [];

          setAllRestaurantRequests(normalizedRequests as RestaurantProfile[]);
        } else {
          setAllRestaurantRequests([]);
        }
      } catch (error) {
        console.log("LOAD RESTAURANT OWNER DATA ERROR:", error);
        setRestaurantProfile(null);
        setAllRestaurantRequests([]);
      } finally {
        setLoaded(true);
      }
    },
    []
  );

  const setRestaurantProfileFromApi = useCallback(
    async (apiData: any) => {
      const scope = await getUserScope();
      const normalized = normalizeRestaurantProfile(apiData);

      if (!normalized) {
        setRestaurantProfile(null);
        await persistProfile(null, scope);
        return;
      }

      setRestaurantProfile(normalized);

      setAllRestaurantRequests((prevRequests) => {
        const existingIndex = prevRequests.findIndex(
          (item) => item.id === normalized.id
        );

        let nextRequests = [...prevRequests];

        if (existingIndex >= 0) {
          nextRequests[existingIndex] = normalized;
        } else {
          nextRequests = [normalized, ...nextRequests];
        }

        void persistRequests(nextRequests, scope);
        return nextRequests;
      });

      await persistProfile(normalized, scope);
    },
    [persistProfile, persistRequests]
  );

  const reloadRestaurantProfile = useCallback(async () => {
    try {
      const scope = await getUserScope();
      activeScopeRef.current = scope;

      const apiData = await getOwnerRestaurantAnyStatus();
      const normalized = normalizeRestaurantProfile(apiData);

      if (normalized) {
        await setRestaurantProfileFromApi(apiData);
        return normalized;
      }

      setRestaurantProfile(null);
      setAllRestaurantRequests([]);
      await persistProfile(null, scope);
      await persistRequests([], scope);
      return null;
    } catch (error) {
      console.log("RELOAD RESTAURANT PROFILE ERROR:", error);
      return null;
    }
  }, [persistProfile, persistRequests, setRestaurantProfileFromApi]);

  useEffect(() => {
    let mounted = true;

    const sync = async () => {
      const scope = await getUserScope();
      if (!mounted) return;

      if (activeScopeRef.current !== scope) {
        activeScopeRef.current = scope;
        await loadStoredDataForScope(scope);
      } else if (!loaded) {
        await loadStoredDataForScope(scope);
      }
    };

    sync();

    return () => {
      mounted = false;
    };
  }, [loadStoredDataForScope, loaded]);

  const createRestaurantProfile = useCallback(
    async (data: Omit<RestaurantProfile, "id" | "status" | "createdAt">) => {
      const scope = await getUserScope();

      const newProfile: RestaurantProfile = {
        id: `res_${Date.now()}`,
        ...data,
        status: "pending_approval",
        createdAt: new Date().toISOString(),
      };

      const nextRequests = [
        newProfile,
        ...allRestaurantRequests.filter((item) => item.id !== newProfile.id),
      ];

      setRestaurantProfile(newProfile);
      setAllRestaurantRequests(nextRequests);

      await persistProfile(newProfile, scope);
      await persistRequests(nextRequests, scope);
    },
    [allRestaurantRequests, persistProfile, persistRequests]
  );

  const updateRestaurantProfile = useCallback(
    async (
      data: Partial<Omit<RestaurantProfile, "id" | "status" | "createdAt">>
    ) => {
      if (!restaurantProfile) return;

      const scope = await getUserScope();

      const updatedProfile: RestaurantProfile = {
        ...restaurantProfile,
        ...data,
        status: "pending_approval",
      };

      const existingIndex = allRestaurantRequests.findIndex(
        (item) => item.id === updatedProfile.id
      );

      let nextRequests = [...allRestaurantRequests];

      if (existingIndex >= 0) {
        nextRequests[existingIndex] = updatedProfile;
      } else {
        nextRequests = [updatedProfile, ...nextRequests];
      }

      setRestaurantProfile(updatedProfile);
      setAllRestaurantRequests(nextRequests);

      await persistProfile(updatedProfile, scope);
      await persistRequests(nextRequests, scope);
    },
    [
      restaurantProfile,
      allRestaurantRequests,
      persistProfile,
      persistRequests,
    ]
  );

  const approveRestaurant = useCallback(
    async (id: string) => {
      const scope = await getUserScope();

      const nextRequests = allRestaurantRequests.map((item) =>
        item.id === id ? { ...item, status: "approved" as const } : item
      );

      const nextProfile =
        restaurantProfile && restaurantProfile.id === id
          ? { ...restaurantProfile, status: "approved" as const }
          : restaurantProfile;

      setAllRestaurantRequests(nextRequests);
      setRestaurantProfile(nextProfile);

      await persistRequests(nextRequests, scope);
      await persistProfile(nextProfile, scope);
    },
    [
      allRestaurantRequests,
      restaurantProfile,
      persistProfile,
      persistRequests,
    ]
  );

  const rejectRestaurant = useCallback(
    async (id: string) => {
      const scope = await getUserScope();

      const nextRequests = allRestaurantRequests.map((item) =>
        item.id === id ? { ...item, status: "rejected" as const } : item
      );

      const nextProfile =
        restaurantProfile && restaurantProfile.id === id
          ? { ...restaurantProfile, status: "rejected" as const }
          : restaurantProfile;

      setAllRestaurantRequests(nextRequests);
      setRestaurantProfile(nextProfile);

      await persistRequests(nextRequests, scope);
      await persistProfile(nextProfile, scope);
    },
    [
      allRestaurantRequests,
      restaurantProfile,
      persistProfile,
      persistRequests,
    ]
  );

  const clearRestaurantProfile = useCallback(async () => {
    const scope = await getUserScope();

    setRestaurantProfile(null);
    setAllRestaurantRequests([]);
    activeScopeRef.current = "";

    try {
      await SecureStore.deleteItemAsync(getRestaurantProfileKey(scope));
      await SecureStore.deleteItemAsync(getRestaurantRequestsKey(scope));
    } catch (error) {
      console.log("CLEAR RESTAURANT PROFILE ERROR:", error);
    }
  }, []);

  const value = useMemo(
    () => ({
      restaurantProfile,
      allRestaurantRequests,
      createRestaurantProfile,
      updateRestaurantProfile,
      approveRestaurant,
      rejectRestaurant,
      clearRestaurantProfile,
      setRestaurantProfileFromApi,
      reloadRestaurantProfile,
      hasRestaurantProfile: !!restaurantProfile?.id,
      loaded,
    }),
    [
      restaurantProfile,
      allRestaurantRequests,
      createRestaurantProfile,
      updateRestaurantProfile,
      approveRestaurant,
      rejectRestaurant,
      clearRestaurantProfile,
      setRestaurantProfileFromApi,
      reloadRestaurantProfile,
      loaded,
    ]
  );

  return (
    <RestaurantOwnerContext.Provider value={value}>
      {children}
    </RestaurantOwnerContext.Provider>
  );
}

export function useRestaurantOwner() {
  const context = useContext(RestaurantOwnerContext);

  if (!context) {
    throw new Error(
      "useRestaurantOwner must be used inside RestaurantOwnerProvider"
    );
  }

  return context;
}