import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAddress } from "../../context/AddressContext";
import { useProfile } from "../../context/ProfileContext";

export default function EditProfileScreen() {
  const { profile, updateProfile, profileLoaded } = useProfile();
  const { primaryAddress, hasAddress, addAddress, updateAddress } = useAddress();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [image, setImage] = useState<any>(
    require("../../assets/images/profile_placeholder.png")
  );

  useEffect(() => {
    if (!profileLoaded) return;

    setName(profile.name || "");
    setEmail(profile.email || "");
    setPhone(profile.phone || "");
    setBio(profile.bio || "");
    setAddress(profile.address || primaryAddress?.fullAddress || "");
    setCity(profile.city || primaryAddress?.city || "");
    setPostalCode(profile.postalCode || primaryAddress?.postalCode || "");
    setImage(
      profile.image || require("../../assets/images/profile_placeholder.png")
    );
  }, [profile, primaryAddress, profileLoaded]);

  const handleBack = () => {
    router.replace("/profile/personal-info");
  };

  const handleEditAvatar = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        "Permission Needed",
        "Please allow gallery access to upload a profile image."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      const selectedUri = result.assets[0].uri;
      setImage({ uri: selectedUri });
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Missing info", "Please enter your full name");
      return;
    }

    if (!email.trim()) {
      Alert.alert("Missing info", "Please enter your email");
      return;
    }

    if (!phone.trim()) {
      Alert.alert("Missing info", "Please enter your phone number");
      return;
    }

    if (!address.trim()) {
      Alert.alert("Missing info", "Please enter your address");
      return;
    }

    if (!city.trim()) {
      Alert.alert("Missing info", "Please enter your city");
      return;
    }

    try {
      await updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        address: address.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
        image,
      });

      if (hasAddress && primaryAddress?.id) {
        await updateAddress(primaryAddress.id, {
          label: primaryAddress.label || "Home",
          fullAddress: address.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          phone: phone.trim(),
          isDefault: true,
        });
      } else {
        await addAddress({
          label: "Home",
          fullAddress: address.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          phone: phone.trim(),
          isDefault: true,
        });
      }

      Alert.alert("Success", "Profile updated successfully");
      router.replace("/profile/personal-info");
    } catch (error: any) {
      console.log("UPDATE PROFILE ERROR:", error);
      Alert.alert("Failed", error?.message || "Could not update profile");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable style={styles.topBtn} onPress={handleBack}>
            <Ionicons name="chevron-back" size={22} color="#20263a" />
          </Pressable>

          <Text style={styles.headerTitle}>Edit Profile</Text>

          <View style={{ width: 44 }} />
        </View>

        <View style={styles.avatarWrap}>
          <Image source={image} style={styles.avatar} />

          <Pressable style={styles.editAvatarBtn} onPress={handleEditAvatar}>
            <Ionicons name="pencil" size={16} color="#fff" />
          </Pressable>
        </View>

        <Text style={styles.label}>FULL NAME</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          style={styles.input}
          placeholder="Enter full name"
          placeholderTextColor="#9ca3af"
        />

        <Text style={styles.label}>EMAIL</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          placeholder="Enter email"
          placeholderTextColor="#9ca3af"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>PHONE NUMBER</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          style={styles.input}
          placeholder="Enter phone number"
          placeholderTextColor="#9ca3af"
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>BIO</Text>
        <TextInput
          value={bio}
          onChangeText={setBio}
          style={[styles.input, styles.bioInput]}
          multiline
          textAlignVertical="top"
          placeholder="Write something about yourself"
          placeholderTextColor="#9ca3af"
        />

        <Text style={styles.label}>ADDRESS</Text>
        <TextInput
          value={address}
          onChangeText={setAddress}
          style={styles.input}
          placeholder="Enter delivery address"
          placeholderTextColor="#9ca3af"
        />

        <Text style={styles.label}>CITY</Text>
        <TextInput
          value={city}
          onChangeText={setCity}
          style={styles.input}
          placeholder="Enter city"
          placeholderTextColor="#9ca3af"
        />

        <Text style={styles.label}>POSTAL CODE</Text>
        <TextInput
          value={postalCode}
          onChangeText={setPostalCode}
          style={styles.input}
          placeholder="Enter postal code"
          placeholderTextColor="#9ca3af"
        />

        <Pressable style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>SAVE</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  container: {
    padding: 24,
    paddingBottom: 40,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 28,
  },
  topBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    marginLeft: 16,
    fontSize: 20,
    fontWeight: "700",
    color: "#20263a",
  },
  avatarWrap: {
    alignSelf: "center",
    marginBottom: 28,
    position: "relative",
  },
  avatar: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: "#f4c2aa",
  },
  editAvatarBtn: {
    position: "absolute",
    right: 0,
    bottom: 6,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    marginBottom: 10,
    marginTop: 12,
    fontSize: 14,
    fontWeight: "800",
    color: "#20263a",
    letterSpacing: 1,
  },
  input: {
    minHeight: 56,
    borderRadius: 14,
    backgroundColor: "#eef2f6",
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#20263a",
    justifyContent: "center",
  },
  bioInput: {
    height: 102,
    paddingTop: 16,
  },
  saveBtn: {
    marginTop: 32,
    height: 62,
    borderRadius: 16,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
});