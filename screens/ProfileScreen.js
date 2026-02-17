import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Image,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import Toast from "react-native-toast-message";
import { toast } from "react-toastify";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

import "react-toastify/dist/ReactToastify.css";

export default function ProfileScreen() {
  const [banner, setBanner] = useState(null);
  const [pfp, setPfp] = useState(null);
  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [bannerUrl, setBannerUrl] = useState(null);
  const [pfpUrl, setPfpUrl] = useState(null);

  // Request permissions + load existing data
  useEffect(() => {
    (async () => {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        showToast({
          type: "error",
          text1: "Permission Required",
          text2: "Please grant photo library access in settings.",
        });
      }

      // 🔹 Load profile data
      try {
        const ref = doc(db, "businessCard", "siteContent");
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data().profile;
          if (data) {
            setBannerUrl(data.banner || null);
            setPfpUrl(data.pfp || null);
            setName(data.name || "");
            setSubtitle(data.subtitle || "");
          }
        }
      } catch (err) {
        console.error("Error loading profile:", err);
      }
    })();
  }, []);

  const showToast = ({ type, text1, text2 }) => {
    if (Platform.OS === "web") {
      toast[type](`${text1}: ${text2}`, { position: "bottom-center" });
    } else {
      Toast.show({ type, text1, text2, position: "bottom" });
    }
  };

  const pickImage = async (setImage, type) => {
    try {
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true, // cropping enabled
        aspect: type === "banner" ? [16, 9] : [1, 1], // ✅ different ratios
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length > 0) {
        const uri = result.assets[0].uri;
        setImage(uri);
        showToast({
          type: "success",
          text1: "Selected",
          text2: `${type} selected`,
        });
      }
    } catch (e) {
      console.error("pickImage error:", e);
      showToast({ type: "error", text1: "Picker error", text2: e.message });
    }
  };

  const removeImage = (type) => {
    if (type === "banner") {
      setBanner(null);
      setBannerUrl(null);
    } else {
      setPfp(null);
      setPfpUrl(null);
    }
  };

  const uriToBlob = async (uri) => {
    const res = await fetch(uri);
    return await res.blob();
  };

  const uploadToCloudinary = async (uri, type) => {
    if (!uri) return;
    try {
      const formData = new FormData();
      if (Platform.OS === "web") {
        const blob = await uriToBlob(uri);
        formData.append("file", blob, "upload.jpg");
      } else {
        const extMatch = uri.match(/\.(\w+)$/);
        const ext = extMatch ? extMatch[1].toLowerCase() : "jpg";
        const mime = ext === "png" ? "image/png" : "image/jpeg";
        formData.append("file", { uri, type: mime, name: `upload.${ext}` });
      }
      formData.append("upload_preset", "businesscms_upload");
      const cloudName = "dm80sfzyi";
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData }
      );
      const json = await res.json();
      if (json.secure_url) {
        if (type === "banner") setBannerUrl(json.secure_url);
        if (type === "pfp") setPfpUrl(json.secure_url);
        showToast({
          type: "success",
          text1: "Upload Successful",
          text2: `${type} uploaded.`,
        });
      }
    } catch (err) {
      console.error("Upload error:", err);
      showToast({ type: "error", text1: "Upload failed", text2: err.message });
    }
  };

  const saveProfile = async () => {
    try {
      await setDoc(
        doc(db, "businessCard", "siteContent"),
        {
          profile: {
            banner: bannerUrl,
            pfp: pfpUrl,
            name,
            subtitle,
          },
        },
        { merge: true }
      );
      showToast({
        type: "success",
        text1: "Profile Saved",
        text2: "Profile updated successfully!",
      });
    } catch (err) {
      console.error("Save error:", err);
      showToast({ type: "error", text1: "Save failed", text2: err.message });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile Info</Text>

      {/* Banner */}
      <TouchableOpacity onPress={() => pickImage(setBanner, "banner")}>
        {banner || bannerUrl ? (
          <Image source={{ uri: banner || bannerUrl }} style={styles.banner} />
        ) : (
          <View style={styles.uploadBox}>
            <Text>Select Banner</Text>
          </View>
        )}
      </TouchableOpacity>
      {(banner || bannerUrl) && (
        <View style={styles.buttonContainer}>
          <Button
            title="Upload Banner"
            onPress={() => uploadToCloudinary(banner || bannerUrl, "banner")}
          />
          <Button
            title="Remove Banner"
            color="red"
            onPress={() => removeImage("banner")}
          />
        </View>
      )}

      {/* Profile Picture */}
      <TouchableOpacity onPress={() => pickImage(setPfp, "pfp")}>
        {pfp || pfpUrl ? (
          <Image source={{ uri: pfp || pfpUrl }} style={styles.pfp} />
        ) : (
          <View style={styles.uploadBox}>
            <Text>Select Profile Picture</Text>
          </View>
        )}
      </TouchableOpacity>
      {(pfp || pfpUrl) && (
        <View style={styles.buttonContainer}>
          <Button
            title="Upload Profile Picture"
            onPress={() => uploadToCloudinary(pfp || pfpUrl, "pfp")}
          />
          <Button
            title="Remove Profile Picture"
            color="red"
            onPress={() => removeImage("pfp")}
          />
        </View>
      )}

      {/* Text Inputs */}
      <TextInput
        style={styles.input}
        placeholder="Enter name"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Enter subtitle"
        value={subtitle}
        onChangeText={setSubtitle}
      />

      <Button title="Save Profile" onPress={saveProfile} />

      {Platform.OS !== "web" && <Toast />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  banner: { width: "100%", height: 150, borderRadius: 10, marginBottom: 10 },
  pfp: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignSelf: "center",
    marginBottom: 10,
  },
  uploadBox: {
    width: "100%",
    height: 100,
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    borderRadius: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginVertical: 10,
    borderRadius: 5,
  },
  buttonContainer: {
    flexDirection: "row",
    flexWrap: "wrap", // allow wrapping
    gap: 10, // spacing between buttons (RN >=0.71 supports gap)
    justifyContent: "center",
    marginBottom: 10,
  },
});
