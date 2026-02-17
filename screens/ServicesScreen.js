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

export default function ServicesScreen() {
  const [services, setServices] = useState([]);

  // Toast helper
  const showToast = ({ type, text1, text2 }) => {
    if (Platform.OS === "web") {
      toast[type](`${text1}: ${text2}`, { position: "bottom-center" });
    } else {
      Toast.show({ type, text1, text2, position: "bottom" });
    }
  };

  // Fetch existing services on mount
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const ref = doc(db, "businessCard", "siteContent");
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data();
          if (data.services) {
            setServices(data.services);
            console.log("Loaded services:", data.services);
          }
        }
      } catch (err) {
        console.error("Error fetching services:", err);
      }
    };
    fetchServices();
  }, []);

  // Update service fields
  const updateService = (index, key, value) => {
    const updated = [...services];
    updated[index][key] = value;
    setServices(updated);
  };

  // Add new blank service
  const addService = () => {
    setServices([
      ...services,
      { title: "", desc: "", icon: "car" }, // default icon
    ]);
  };

  // Remove service
  const removeService = (index) => {
    const updated = services.filter((_, i) => i !== index);
    setServices(updated);
  };

  // Save services to Firestore
  const saveServices = async () => {
    try {
      await setDoc(
        doc(db, "businessCard", "siteContent"),
        { services },
        { merge: true }
      );
      showToast({
        type: "success",
        text1: "Saved",
        text2: "Services updated successfully!",
      });
    } catch (err) {
      console.error("Error saving services:", err);
      showToast({
        type: "error",
        text1: "Error",
        text2: "Could not save services: " + err.message,
      });
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Services</Text>

      {services.map((service, index) => (
        <View key={index} style={styles.card}>
          <Text style={styles.label}>Service {index + 1}</Text>
          <TextInput
            style={styles.input}
            placeholder="Title"
            value={service.title}
            onChangeText={(text) => updateService(index, "title", text)}
          />
          <TextInput
            style={[styles.input, { height: 60 }]}
            placeholder="Description"
            value={service.desc}
            multiline
            onChangeText={(text) => updateService(index, "desc", text)}
          />
          <TextInput
            style={styles.input}
            placeholder="Icon (e.g. car, tools, truck, chat-1)"
            value={service.icon}
            onChangeText={(text) => updateService(index, "icon", text)}
          />
          <Button
            title="Remove Service"
            color="red"
            onPress={() => removeService(index)}
          />
        </View>
      ))}

      <TouchableOpacity style={styles.addBtn} onPress={addService}>
        <Text style={styles.addBtnText}>+ Add Service</Text>
      </TouchableOpacity>

      <Button title="Save Services" onPress={saveServices} />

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
    marginVertical: 8,
    borderRadius: 5,
  },
  addBtn: {
    backgroundColor: "#007BFF",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: "center",
  },
  addBtnText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
