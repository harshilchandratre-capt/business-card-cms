import React, { useEffect, useState } from "react";
import {
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  View,
  Button,
} from "react-native";
import { Ionicons } from "@expo/vector-icons"; // ✅ works in Expo Go
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { getAuth, signOut } from "firebase/auth";

export default function DashboardScreen({ navigation }) {
  const [data, setData] = useState(null);
  const auth = getAuth();

  const sections = [
    { title: "Profile", screen: "Profile", icon: "person-circle-outline" },
    { title: "Socials", screen: "Socials", icon: "logo-instagram" },
    { title: "Services", screen: "Services", icon: "briefcase-outline" },
    { title: "Gallery", screen: "Gallery", icon: "images-outline" },
    { title: "Location", screen: "Location", icon: "location-outline" },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const ref = doc(db, "businessCard", "siteContent");
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setData(snap.data());
          console.log("Fetched data:", snap.data());
        } else {
          console.log("No such document!");
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };

    fetchData();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      console.log("User logged out");
    } catch (err) {
      console.error("Error logging out:", err);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Dashboard</Text>
      <View style={styles.grid}>
        {sections.map((section, i) => (
          <TouchableOpacity
            key={i}
            style={styles.card}
            onPress={() => navigation.navigate(section.screen)}
          >
            <Ionicons name={section.icon} size={40} color="#fff" />
            <Text style={styles.cardText}>{section.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Button title="Logout" onPress={handleLogout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 15,
  },
  card: {
    width: "40%",
    aspectRatio: 1,
    margin: 10,
    borderRadius: 15,
    backgroundColor: "#0a65b0",
    alignItems: "center",
    justifyContent: "center",
  },
  cardText: {
    marginTop: 10,
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
});
