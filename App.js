import "react-native-gesture-handler";
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack"; 
import { AuthProvider, useAuth } from "./contexts/AuthContext";

import LoginScreen from "./screens/LoginScreen";
import DashboardScreen from "./screens/DashboardScreen";
import LoadingScreen from "./screens/LoadingScreen";
import ProfileScreen from "./screens/ProfileScreen";
import ServicesScreen from "./screens/ServicesScreen";
import GalleryScreen from "./screens/GalleryScreen";
import LocationScreen from "./screens/LocationScreen";
import SocialsScreen from "./screens/SocialsScreen";
import { Platform } from "react-native";

import { ToastContainer } from "react-toastify";
import Toast from "react-native-toast-message";
import "react-toastify/dist/ReactToastify.css";

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator>
      {user ? (
        <>
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="Socials" component={SocialsScreen} />
          <Stack.Screen name="Services" component={ServicesScreen} />
          <Stack.Screen name="Gallery" component={GalleryScreen} />
          <Stack.Screen name="Location" component={LocationScreen} />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
      {Platform.OS === "web" ? <ToastContainer position="bottom-center" /> : <Toast />}
    </AuthProvider>
  );
}
