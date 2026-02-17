import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Button,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import Toast from "react-native-toast-message";
import { toast } from "react-toastify";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

import "react-toastify/dist/ReactToastify.css";

export default function GalleryScreen() {
  const [gallery, setGallery] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const snap = await getDoc(doc(db, "businessCard", "siteContent"));
        if (snap.exists() && snap.data().gallery) {
          setGallery(snap.data().gallery);
        }
      } catch (err) {
        console.error("Error fetching gallery:", err);
        showToast({ type: "error", text1: "Error", text2: err.message });
      }
    };
    fetchGallery();
  }, []);

  const showToast = ({ type, text1, text2 }) => {
    if (Platform.OS === "web") {
      toast[type](`${text1}: ${text2}`, { position: "bottom-center" });
    } else {
      Toast.show({ type, text1, text2, position: "bottom" });
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3], // gallery aspect ratio
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const uriToBlob = async (uri) => {
    const res = await fetch(uri);
    return await res.blob();
  };

  const uploadToCloudinary = async () => {
    if (!selectedImage) return;

    try {
      const formData = new FormData();
      if (Platform.OS === "web") {
        const blob = await uriToBlob(selectedImage);
        formData.append("file", blob, "upload.jpg");
      } else {
        formData.append("file", {
          uri: selectedImage,
          type: "image/jpeg",
          name: "upload.jpg",
        });
      }
      formData.append("upload_preset", "businesscms_upload");

      const cloudName = "dm80sfzyi";
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData }
      );
      const json = await res.json();

      if (json.secure_url) {
        const newGallery = [...gallery, json.secure_url];
        setGallery(newGallery);
        setSelectedImage(null);
        showToast({
          type: "success",
          text1: "Uploaded",
          text2: "Image added!",
        });
      }
    } catch (err) {
      console.error("Upload error:", err);
      showToast({ type: "error", text1: "Upload failed", text2: err.message });
    }
  };

  const removeImage = (index) => {
    const newGallery = gallery.filter((_, i) => i !== index);
    setGallery(newGallery);
  };

  const saveGallery = async () => {
    try {
      await setDoc(
        doc(db, "businessCard", "siteContent"),
        { gallery },
        { merge: true }
      );
      showToast({ type: "success", text1: "Saved", text2: "Gallery updated!" });
    } catch (err) {
      console.error("Save error:", err);
      showToast({ type: "error", text1: "Save failed", text2: err.message });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gallery</Text>

      <FlatList
        data={gallery}
        numColumns={2}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.imageWrapper}>
            <Image source={{ uri: item }} style={styles.image} />
            <Button
              title="Remove"
              color="red"
              onPress={() => removeImage(index)}
            />
          </View>
        )}
      />

      {selectedImage && (
        <View style={styles.preview}>
          <Image source={{ uri: selectedImage }} style={styles.image} />
          <Button title="Upload to Cloudinary" onPress={uploadToCloudinary} />
        </View>
      )}

      {/* Action buttons */}
      <View style={styles.buttonRow}>
        <View style={styles.buttonWrapper}>
          <Button title="Pick New Image" color="#007BFF" onPress={pickImage} />
        </View>
        <View style={styles.buttonWrapper}>
          <Button title="Save Gallery" color="#28A745" onPress={saveGallery} />
        </View>
      </View>

      {Platform.OS !== "web" && <Toast />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  imageWrapper: { flex: 1, margin: 5, alignItems: "center" },
  image: { width: 150, height: 150, borderRadius: 10, marginBottom: 5 },
  preview: { marginVertical: 20, alignItems: "center" },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  buttonWrapper: {
    flex: 1,
    marginHorizontal: 5,
  },
});
