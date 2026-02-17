import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import Toast from "react-native-toast-message";
import { toast } from "react-toastify";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

import "react-toastify/dist/ReactToastify.css";

export default function SocialScreen() {
  // Predefined platform presets
  const presets = {
    facebook: {
      platform: "facebook",
      icon: "facebook",
      bg: "bg-[#1877F2]",
      shadow: "shadow-blue-500/50",
    },
    instagram: {
      platform: "instagram",
      icon: "instagram",
      bg: "bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600",
      shadow: "shadow-pink-400/50",
    },
    whatsapp: {
      platform: "whatsapp",
      icon: "whatsapp",
      bg: "bg-[#25D366]",
      shadow: "shadow-green-400/50",
    },
    x: {
      platform: "x",
      icon: "twitter",
      bg: "bg-black",
      shadow: "shadow-gray-600/50",
    },
  };

  const [socials, setSocials] = useState([]);

  // Toast helper
  const showToast = ({ type, text1, text2 }) => {
    if (Platform.OS === "web") {
      toast[type](`${text1}: ${text2}`, { position: "bottom-center" });
    } else {
      Toast.show({ type, text1, text2, position: "bottom" });
    }
  };

  // 🔹 Load socials from Firestore
  useEffect(() => {
    const fetchSocials = async () => {
      try {
        const ref = doc(db, "businessCard", "siteContent");
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data();
          if (data.socials) {
            setSocials(data.socials);
            console.log("Loaded socials:", data.socials);
          }
        }
      } catch (err) {
        console.error("Error fetching socials:", err);
      }
    };

    fetchSocials();
  }, []);

  // Add a social platform
  const addPlatform = (platformKey) => {
    if (socials.find((s) => s.platform === platformKey)) {
      showToast({
        type: "info",
        text1: "Already Added",
        text2: `${platformKey} is already in your list.`,
      });
      return;
    }
    setSocials([...socials, { ...presets[platformKey], url: "" }]);
  };

  // Update URL for a social
  const updateUrl = (index, url) => {
    const updated = [...socials];
    updated[index].url = url;
    setSocials(updated);
  };

  // Remove a social link
  const removeSocial = (index) => {
    const updated = socials.filter((_, i) => i !== index);
    setSocials(updated);
  };

  // Save socials to Firestore
  const saveSocials = async () => {
    try {
      await setDoc(
        doc(db, "businessCard", "siteContent"),
        { socials },
        { merge: true } // ✅ prevents overwriting other fields
      );
      showToast({
        type: "success",
        text1: "Saved",
        text2: "Social links updated!",
      });
    } catch (err) {
      console.error("Error saving socials:", err);
      showToast({
        type: "error",
        text1: "Error",
        text2: "Could not save socials: " + err.message,
      });
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Social Links</Text>

      {/* Preset buttons */}
      <View style={styles.presetRow}>
        {Object.keys(presets).map((key) => (
          <TouchableOpacity
            key={key}
            style={styles.presetBtn}
            onPress={() => addPlatform(key)}
          >
            <Text style={styles.presetText}>{presets[key].platform}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Added socials */}
      {socials.map((social, index) => (
        <View key={index} style={styles.card}>
          <Text style={styles.label}>{social.platform.toUpperCase()}</Text>
          <TextInput
            style={styles.input}
            placeholder={`Enter ${social.platform} URL`}
            value={social.url}
            onChangeText={(text) => updateUrl(index, text)}
          />
          <Button
            title="Remove"
            color="red"
            onPress={() => removeSocial(index)}
          />
        </View>
      ))}

      <Button title="Save Socials" onPress={saveSocials} />

      {Platform.OS !== "web" && <Toast />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },
  presetRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 20,
  },
  presetBtn: {
    backgroundColor: "#007BFF",
    padding: 10,
    borderRadius: 8,
    margin: 5,
  },
  presetText: {
    color: "#fff",
    fontWeight: "bold",
  },
  card: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 15,
    marginBottom: 15,
    borderRadius: 8,
  },
  label: {
    fontWeight: "bold",
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginVertical: 10,
    borderRadius: 5,
  },
});
