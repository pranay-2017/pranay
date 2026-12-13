import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Switch,
  Alert,
  StyleSheet,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_USER_KEY = "@pranay_app_user";
const STORAGE_NOTIF_KEY = "@pranay_app_notif";

export default function App() {
  const [screen, setScreen] = useState("login"); // login | signup | home | detail | settings
  const [menuOpen, setMenuOpen] = useState(false);

  // Signup & Login states
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [savedUser, setSavedUser] = useState(null);

  // API & Detail states
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);

  // Settings & Notification states
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    loadPersistedData();
    fetchExternalData();
  }, []);

  const loadPersistedData = async () => {
    try {
      const rawUser = await AsyncStorage.getItem(STORAGE_USER_KEY);
      const rawNotif = await AsyncStorage.getItem(STORAGE_NOTIF_KEY);
      if (rawUser) {
        const parsedUser = JSON.parse(rawUser);
        setSavedUser(parsedUser);
        setScreen("home");
      }
      if (rawNotif !== null) {
        setNotificationsEnabled(JSON.parse(rawNotif));
      }
    } catch (error) {
      console.error("Local storage load error:", error);
    }
  };

  const fetchExternalData = async () => {
    try {
      const response = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=5");
      const data = await response.json();
      setItems(data);
    } catch (error) {
      console.error("API fetch error:", error);
    }
  };

  const handleSignup = async () => {
    if (!username.trim() || !email.trim() || !password.trim()) {
