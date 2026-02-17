import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Platform,
  ScrollView,
} from "react-native";
import Toast from "react-native-toast-message";
import { toast } from "react-toastify";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

import "react-toastify/dist/ReactToastify.css";

export default function LocationScreen() {
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [address, setAddress] = useState("");

  // Toast helper
  const showToast = ({ type, text1, text2 }) => {
    if (Platform.OS === "web") {
      toast[type](`${text1}: ${text2}`, { position: "bottom-center" });
    } else {
      Toast.show({ type, text1, text2, position: "bottom" });
    }
  };

  // Load existing location data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const docRef = doc(db, "businessCard", "siteContent");
        const snapshot = await getDoc(docRef);
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data.location) {
            setLat(data.location.coordinates.lat.toString());
            setLng(data.location.coordinates.lng.toString());
            setAddress(data.location.address);
          }
        }
      } catch (err) {
        console.error("Error fetching location:", err);
      }
    };
    fetchData();
  }, []);

  // Save location
  const saveLocation = async () => {
    if (!lat || !lng || !address.trim()) {
      showToast({
        type: "error",
        text1: "Validation Error",
        text2: "Please fill all fields.",
      });
      return;
    }

    try {
      await setDoc(
        doc(db, "businessCard", "siteContent"),
        {
          location: {
            coordinates: { lat: parseFloat(lat), lng: parseFloat(lng) },
            address,
          },
        },
        { merge: true }
      );

      showToast({
        type: "success",
        text1: "Saved",
        text2: "Location updated successfully!",
      });
    } catch (err) {
      console.error("Error saving location:", err);
      showToast({
        type: "error",
        text1: "Error",
        text2: "Could not save location: " + err.message,
      });
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Location</Text>

      <TextInput
        style={styles.input}
        placeholder="Latitude"
        keyboardType="numeric"
        value={lat}
        onChangeText={setLat}
      />
      <TextInput
        style={styles.input}
        placeholder="Longitude"
        keyboardType="numeric"
        value={lng}
        onChangeText={setLng}
      />
      <TextInput
        style={styles.input}
        placeholder="Address"
        value={address}
        onChangeText={setAddress}
      />

      <View style={styles.buttonWrapper}>
        <Button title="Save Location" color="#28A745" onPress={saveLocation} />
      </View>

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
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginVertical: 10,
    borderRadius: 5,
  },
  buttonWrapper: {
    marginTop: 20,
  },
});
