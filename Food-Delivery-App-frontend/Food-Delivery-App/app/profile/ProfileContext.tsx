import React, { createContext, useContext, useState } from "react";

type ProfileType = {
  name: string;
  email: string;
  phone: string;
  bio: string;
  image: any;
};

type ProfileContextType = {
  profile: ProfileType;
  updateProfile: (data: Partial<ProfileType>) => void;
};

const ProfileContext = createContext<ProfileContextType | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<ProfileType>({
    name: "Vishal Khadok",
    email: "hello@halallab.co",
    phone: "408-841-0926",
    bio: "I love fast food",
    image: require("../../assets/images/profile_placeholder.png"),
  });

  const updateProfile = (data: Partial<ProfileType>) => {
    setProfile((prev) => ({ ...prev, ...data }));
  };

  return (
    <ProfileContext.Provider value={{ profile, updateProfile }}>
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
