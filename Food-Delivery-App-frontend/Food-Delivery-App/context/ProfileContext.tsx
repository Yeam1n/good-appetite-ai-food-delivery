import * as SecureStore from "expo-secure-store";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  getMyProfile,
  updateMyProfile,
} from "../lib/services/userProfileService";
import { getToken } from "../lib/storage";

export type ProfileType = {
  name: string;
  email: string;
  phone: string;
  bio: string;
  image: any;
  address: string;
  city: string;
  postalCode: string;
};

type ProfileContextType = {
  profile: ProfileType;
  updateProfile: (data: Partial<ProfileType>) => Promise<void>;
  isProfileComplete: boolean;
  resetProfile: () => Promise<void>;
  clearProfileState: () => void;
  reloadProfileForCurrentUser: () => Promise<ProfileType>;
  profileLoaded: boolean;
};

const PROFILE_KEY_PREFIX = "user_profile";

const defaultProfile: ProfileType = {
  name: "",
  email: "",
  phone: "",
  bio: "",
  image: require("../assets/images/profile_placeholder.png"),
  address: "",
  city: "",
  postalCode: "",
};

const ProfileContext = createContext<ProfileContextType | null>(null);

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

const getProfileStorageKey = (scope: string) =>
  `${PROFILE_KEY_PREFIX}_${sanitizeStorageKeyPart(scope)}`;

const mapBackendToProfile = (data: any): ProfileType => {
  const imageValue = data?.profileImageUrl
    ? { uri: data.profileImageUrl }
    : defaultProfile.image;

  return {
    name: data?.fullName || "",
    email: data?.email || "",
    phone: data?.phone || "",
    bio: data?.bio || "",
    image: imageValue,
    address: data?.address || "",
    city: data?.city || "",
    postalCode: data?.postalCode || "",
  };
};

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<ProfileType>(defaultProfile);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const activeScopeRef = useRef<string>("");

  const loadProfileForScope = async (scope: string): Promise<ProfileType> => {
    try {
      setProfileLoaded(false);

      const token = await getToken();

      if (token) {
        try {
          const backendProfile = await getMyProfile();
          const nextProfile = mapBackendToProfile(backendProfile);

          setProfile(nextProfile);

          await SecureStore.setItemAsync(
            getProfileStorageKey(scope),
            JSON.stringify({
              ...nextProfile,
              image:
                nextProfile.image && nextProfile.image.uri
                  ? nextProfile.image.uri
                  : "",
            })
          );

          return nextProfile;
        } catch (backendError) {
          console.log("BACKEND PROFILE LOAD ERROR:", backendError);
        }
      }

      const saved = await SecureStore.getItemAsync(getProfileStorageKey(scope));

      if (saved) {
        const parsed = JSON.parse(saved);

        const nextProfile: ProfileType = {
          ...defaultProfile,
          ...parsed,
          image: parsed?.image ? { uri: parsed.image } : defaultProfile.image,
        };

        setProfile(nextProfile);
        return nextProfile;
      }

      const nextProfile = {
        ...defaultProfile,
        email: scope.includes("@") ? scope : "",
      };

      setProfile(nextProfile);
      return nextProfile;
    } catch (error) {
      console.log("LOAD PROFILE ERROR:", error);
      setProfile(defaultProfile);
      return defaultProfile;
    } finally {
      setProfileLoaded(true);
    }
  };

  const reloadProfileForCurrentUser = async (): Promise<ProfileType> => {
    const scope = await getUserScope();
    activeScopeRef.current = scope;
    return await loadProfileForScope(scope);
  };

  useEffect(() => {
    let mounted = true;

    const syncProfile = async () => {
      const nextScope = await getUserScope();

      if (!mounted) return;

      if (activeScopeRef.current !== nextScope) {
        activeScopeRef.current = nextScope;
        await loadProfileForScope(nextScope);
      } else if (!profileLoaded) {
        await loadProfileForScope(nextScope);
      }
    };

    syncProfile();

    const interval = setInterval(syncProfile, 1000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [profileLoaded]);

  const updateProfile = async (data: Partial<ProfileType>) => {
    const scope = await getUserScope();

    const nextProfile = {
      ...profile,
      ...data,
    };

    setProfile(nextProfile);

    try {
      const profileImageUrl =
        nextProfile.image && nextProfile.image.uri ? nextProfile.image.uri : "";

      await updateMyProfile({
        fullName: nextProfile.name,
        phone: nextProfile.phone,
        bio: nextProfile.bio,
        profileImageUrl,
        address: nextProfile.address,
        city: nextProfile.city,
        postalCode: nextProfile.postalCode,
      });

      await SecureStore.setItemAsync(
        getProfileStorageKey(scope),
        JSON.stringify({
          ...nextProfile,
          image: profileImageUrl,
        })
      );
    } catch (error) {
      console.log("SAVE PROFILE ERROR:", error);
      throw error;
    }
  };

  const resetProfile = async () => {
    const scope = await getUserScope();

    setProfile(defaultProfile);

    try {
      await SecureStore.deleteItemAsync(getProfileStorageKey(scope));
    } catch (error) {
      console.log("RESET PROFILE ERROR:", error);
    }
  };

  const clearProfileState = () => {
    activeScopeRef.current = "";
    setProfile(defaultProfile);
    setProfileLoaded(false);
  };

  const isProfileComplete = useMemo(() => {
    return !!(
      profile.name.trim() &&
      profile.email.trim() &&
      profile.phone.trim() &&
      profile.address.trim() &&
      profile.city.trim()
    );
  }, [profile]);

  return (
    <ProfileContext.Provider
      value={{
        profile,
        updateProfile,
        isProfileComplete,
        resetProfile,
        clearProfileState,
        reloadProfileForCurrentUser,
        profileLoaded,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);

  if (!context) {
    throw new Error("useProfile must be used inside ProfileProvider");
  }

  return context;
}