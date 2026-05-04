import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  createOwnerRestaurant,
  getMyOwnerRestaurantAnyStatus,
  updateOwnerRestaurant,
  type RestaurantPayload,
} from "../../lib/services/ownerRestaurantService";
import { uploadImageFile } from "../../lib/services/uploadService";
import { useRestaurantOwner } from "../../store/RestaurantOwnerContext";

type SetupFormType = {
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
};

type ExistingRestaurantType = {
  id?: number | string;
  name?: string;
  description?: string;
  cuisineType?: string;
  openingHours?: string;
  images?: string[];
  status?: string;
  address?: {
    fullName?: string;
    streetAddress?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  contactInformation?: {
    email?: string;
    mobile?: string;
    twitter?: string;
    instagram?: string;
  };
};

export default function SetupRestaurantScreen() {
  const { setRestaurantProfileFromApi } = useRestaurantOwner();

  const scrollRef = useRef<ScrollView>(null);
  const fieldPositions = useRef<Record<string, number>>({});

  const [form, setForm] = useState<SetupFormType>({
    ownerName: "",
    restaurantName: "",
    email: "",
    mobile: "",
    cuisineType: "",
    streetAddress: "",
    city: "",
    stateProvince: "",
    postalCode: "",
    country: "",
    openingTime: "",
    description: "",
    image: "",
    twitter: "",
    instagram: "",
  });

  const [loading, setLoading] = useState(false);
  const [checkingExisting, setCheckingExisting] = useState(true);
  const [existingRestaurant, setExistingRestaurant] =
    useState<ExistingRestaurantType | null>(null);

  const setFieldPosition = (key: string, y: number) => {
    fieldPositions.current[key] = y;
  };

  const scrollToField = (key: string) => {
    setTimeout(() => {
      const y = fieldPositions.current[key] ?? 0;
      scrollRef.current?.scrollTo({
        y: Math.max(0, y - (Platform.OS === "ios" ? 140 : 190)),
        animated: true,
      });
    }, 150);
  };

  const handleChange = (key: keyof SetupFormType, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    const loadExistingRestaurant = async () => {
      try {
        setCheckingExisting(true);
        const data = await getMyOwnerRestaurantAnyStatus();

        if (data && data.id) {
          setExistingRestaurant(data);
          await setRestaurantProfileFromApi(data);

          setForm({
            ownerName: data.address?.fullName || "",
            restaurantName: data.name || "",
            email: data.contactInformation?.email || "",
            mobile: data.contactInformation?.mobile || "",
            cuisineType: data.cuisineType || "",
            streetAddress: data.address?.streetAddress || "",
            city: data.address?.city || "",
            stateProvince: data.address?.state || "",
            postalCode: data.address?.postalCode || "",
            country: data.address?.country || "",
            openingTime: data.openingHours || "",
            description: data.description || "",
            image: data.images && data.images.length > 0 ? data.images[0] : "",
            twitter: data.contactInformation?.twitter || "",
            instagram: data.contactInformation?.instagram || "",
          });
        } else {
          setExistingRestaurant(null);
        }
      } catch (error) {
        console.log("GET OWNER RESTAURANT ERROR:", error);
        setExistingRestaurant(null);
      } finally {
        setCheckingExisting(false);
      }
    };

    loadExistingRestaurant();
  }, [setRestaurantProfileFromApi]);

  const handlePickRestaurantImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        "Permission Needed",
        "Please allow gallery access to upload restaurant image."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      const selectedUri = result.assets[0].uri;

      setForm((prev) => ({
        ...prev,
        image: selectedUri,
      }));
    }
  };

  const buildPayload = (imageUrl?: string): RestaurantPayload => {
    const finalImage = imageUrl || form.image?.trim() || "";

    return {
      name: form.restaurantName.trim(),
      description: form.description.trim(),
      cuisineType: form.cuisineType.trim(),
      openingHours: form.openingTime.trim(),
      images: finalImage ? [finalImage] : [],
      registrationDate: new Date().toISOString(),
      address: {
        fullName: form.ownerName.trim(),
        streetAddress: form.streetAddress.trim(),
        city: form.city.trim(),
        state: form.stateProvince.trim(),
        postalCode: form.postalCode.trim(),
        country: form.country.trim(),
      },
      contactInformation: {
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        twitter: form.twitter?.trim() || "",
        instagram: form.instagram?.trim() || "",
      },
    };
  };

  const validateForm = () => {
    if (
      !form.ownerName.trim() ||
      !form.restaurantName.trim() ||
      !form.email.trim() ||
      !form.mobile.trim() ||
      !form.cuisineType.trim() ||
      !form.streetAddress.trim() ||
      !form.city.trim() ||
      !form.country.trim() ||
      !form.openingTime.trim()
    ) {
      Alert.alert("Missing info", "Required fields আগে fill up করো");
      return false;
    }

    return true;
  };

  const shouldUploadImage = (value?: string) => {
    if (!value) return false;
    return value.startsWith("file://") || value.startsWith("content://");
  };

  const handleSubmit = async () => {
    if (checkingExisting) {
      Alert.alert("Please wait", "Restaurant info checking চলছে");
      return;
    }

    if (!validateForm()) return;

    try {
      setLoading(true);

      let uploadedImageUrl = form.image?.trim() || "";

      if (shouldUploadImage(form.image)) {
        const uploadResult = await uploadImageFile(form.image!);
        uploadedImageUrl = uploadResult.url;
      }

      const payload = buildPayload(uploadedImageUrl);

      if (existingRestaurant?.id) {
        const updatedRestaurant = await updateOwnerRestaurant(
          existingRestaurant.id,
          payload
        );

        await setRestaurantProfileFromApi(updatedRestaurant);

        const updatedStatus = String(
          updatedRestaurant?.status || existingRestaurant.status || ""
        ).toUpperCase();

        if (updatedStatus === "APPROVED") {
          router.replace("/owner/(tabs)/dashboard");
          return;
        }

        router.replace("/owner/pending-approval");
        return;
      }

      const createdRestaurant = await createOwnerRestaurant(payload);
      await setRestaurantProfileFromApi(createdRestaurant);
      router.replace("/owner/pending-approval");
    } catch (error: any) {
      console.log("SUBMIT RESTAURANT ERROR:", error);
      Alert.alert(
        "Failed",
        error?.message || "Restaurant request submit failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const isEditMode = !!existingRestaurant?.id;
  const titleText = isEditMode ? "Edit Restaurant" : "Add New Restaurant";
  const buttonText = loading
    ? isEditMode
      ? "UPDATING..."
      : "SUBMITTING..."
    : isEditMode
    ? "UPDATE RESTAURANT"
    : "CREATE RESTAURANT";

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={20}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <Text style={styles.title}>
            {checkingExisting ? "Loading..." : titleText}
          </Text>

          <Pressable
            style={styles.imageUploadBox}
            onPress={handlePickRestaurantImage}
          >
            {form.image ? (
              <Image
                source={{ uri: form.image }}
                style={styles.uploadedImage}
                resizeMode="cover"
              />
            ) : (
              <>
                <Ionicons name="image-outline" size={34} color="#20263a" />
                <Ionicons
                  name="add-circle-outline"
                  size={22}
                  color="#20263a"
                  style={styles.imageAddIcon}
                />
              </>
            )}
          </Pressable>

          <TextInput
            style={styles.input}
            placeholder="Owner Name"
            placeholderTextColor="#9ca3af"
            value={form.ownerName}
            onChangeText={(text) => handleChange("ownerName", text)}
            onLayout={(e) =>
              setFieldPosition("ownerName", e.nativeEvent.layout.y)
            }
            onFocus={() => scrollToField("ownerName")}
          />

          <TextInput
            style={styles.input}
            placeholder="Restaurant Name"
            placeholderTextColor="#9ca3af"
            value={form.restaurantName}
            onChangeText={(text) => handleChange("restaurantName", text)}
            onLayout={(e) =>
              setFieldPosition("restaurantName", e.nativeEvent.layout.y)
            }
            onFocus={() => scrollToField("restaurantName")}
          />

          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Description"
            placeholderTextColor="#9ca3af"
            multiline
            value={form.description}
            onChangeText={(text) => handleChange("description", text)}
            onLayout={(e) =>
              setFieldPosition("description", e.nativeEvent.layout.y)
            }
            onFocus={() => scrollToField("description")}
          />

          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="Cuisine Type"
              placeholderTextColor="#9ca3af"
              value={form.cuisineType}
              onChangeText={(text) => handleChange("cuisineType", text)}
              onLayout={(e) =>
                setFieldPosition("cuisineType", e.nativeEvent.layout.y)
              }
              onFocus={() => scrollToField("cuisineType")}
            />
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="Opening Hours"
              placeholderTextColor="#cbd5e1"
              value={form.openingTime}
              onChangeText={(text) => handleChange("openingTime", text)}
              onLayout={(e) =>
                setFieldPosition("openingTime", e.nativeEvent.layout.y)
              }
              onFocus={() => scrollToField("openingTime")}
            />
          </View>

          <TextInput
            style={styles.input}
            placeholder="Street Address"
            placeholderTextColor="#9ca3af"
            value={form.streetAddress}
            onChangeText={(text) => handleChange("streetAddress", text)}
            onLayout={(e) =>
              setFieldPosition("streetAddress", e.nativeEvent.layout.y)
            }
            onFocus={() => scrollToField("streetAddress")}
          />

          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.thirdInput]}
              placeholder="City"
              placeholderTextColor="#9ca3af"
              value={form.city}
              onChangeText={(text) => handleChange("city", text)}
              onLayout={(e) => setFieldPosition("city", e.nativeEvent.layout.y)}
              onFocus={() => scrollToField("city")}
            />
            <TextInput
              style={[styles.input, styles.thirdInput]}
              placeholder="State/Province"
              placeholderTextColor="#9ca3af"
              value={form.stateProvince}
              onChangeText={(text) => handleChange("stateProvince", text)}
              onLayout={(e) =>
                setFieldPosition("stateProvince", e.nativeEvent.layout.y)
              }
              onFocus={() => scrollToField("stateProvince")}
            />
            <TextInput
              style={[styles.input, styles.thirdInput]}
              placeholder="Postal Code"
              placeholderTextColor="#9ca3af"
              value={form.postalCode}
              onChangeText={(text) => handleChange("postalCode", text)}
              onLayout={(e) =>
                setFieldPosition("postalCode", e.nativeEvent.layout.y)
              }
              onFocus={() => scrollToField("postalCode")}
            />
          </View>

          <TextInput
            style={styles.input}
            placeholder="Country"
            placeholderTextColor="#9ca3af"
            value={form.country}
            onChangeText={(text) => handleChange("country", text)}
            onLayout={(e) =>
              setFieldPosition("country", e.nativeEvent.layout.y)
            }
            onFocus={() => scrollToField("country")}
          />

          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="Email"
              placeholderTextColor="#9ca3af"
              keyboardType="email-address"
              autoCapitalize="none"
              value={form.email}
              onChangeText={(text) => handleChange("email", text)}
              onLayout={(e) => setFieldPosition("email", e.nativeEvent.layout.y)}
              onFocus={() => scrollToField("email")}
            />
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="Mobile"
              placeholderTextColor="#9ca3af"
              keyboardType="phone-pad"
              value={form.mobile}
              onChangeText={(text) => handleChange("mobile", text)}
              onLayout={(e) =>
                setFieldPosition("mobile", e.nativeEvent.layout.y)
              }
              onFocus={() => scrollToField("mobile")}
            />
          </View>

          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="Twitter"
              placeholderTextColor="#9ca3af"
              autoCapitalize="none"
              value={form.twitter}
              onChangeText={(text) => handleChange("twitter", text)}
              onLayout={(e) =>
                setFieldPosition("twitter", e.nativeEvent.layout.y)
              }
              onFocus={() => scrollToField("twitter")}
            />
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="Instagram"
              placeholderTextColor="#9ca3af"
              autoCapitalize="none"
              value={form.instagram}
              onChangeText={(text) => handleChange("instagram", text)}
              onLayout={(e) =>
                setFieldPosition("instagram", e.nativeEvent.layout.y)
              }
              onFocus={() => scrollToField("instagram")}
            />
          </View>

          <Pressable
            style={[
              styles.createBtn,
              (loading || checkingExisting) && styles.createBtnDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading || checkingExisting}
          >
            <Text style={styles.createBtnText}>{buttonText}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safe: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  container: {
    padding: 18,
    paddingBottom: 140,
  },
  title: {
    textAlign: "center",
    fontSize: 22,
    fontWeight: "800",
    color: "#20263a",
    marginBottom: 20,
  },
  imageUploadBox: {
    width: 120,
    height: 120,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#d9dde5",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
    position: "relative",
    overflow: "hidden",
  },
  uploadedImage: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
  },
  imageAddIcon: {
    position: "absolute",
    top: 28,
    right: 28,
  },
  input: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#20263a",
    marginBottom: 14,
  },
  textarea: {
    height: 110,
    paddingTop: 16,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  halfInput: {
    flex: 1,
  },
  thirdInput: {
    flex: 1,
  },
  createBtn: {
    marginTop: 10,
    alignSelf: "flex-start",
    backgroundColor: "#ff7a1a",
    paddingHorizontal: 36,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  createBtnDisabled: {
    opacity: 0.6,
  },
  createBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
  },
});