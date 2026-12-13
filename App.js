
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
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_KEY = "@habitflow_user";
const NOTIF_KEY = "@habitflow_notifications";
const THEME_KEY = "@habitflow_darkmode";

export default function App() {
  const [screen, setScreen] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [savedUser, setSavedUser] = useState(null);
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const bg = darkMode ? "#101827" : "#F4F6FB";
  const card = darkMode ? "#1F2A3D" : "#FFFFFF";
  const color = darkMode ? "#FFFFFF" : "#172033";
  const muted = darkMode ? "#B8C2D3" : "#687386";
  const accent = "#6658E8";

  useEffect(() => {
    initialize();
    fetchExternalData();
  }, []);

  const initialize = async () => {
    try {
      const user = await AsyncStorage.getItem(USER_KEY);
      const notif = await AsyncStorage.getItem(NOTIF_KEY);
      const theme = await AsyncStorage.getItem(THEME_KEY);

      if (user) {
        const parsed = JSON.parse(user);
        setSavedUser(parsed);
        setScreen("home");
      }

      if (notif !== null) {
        setNotificationsEnabled(JSON.parse(notif));
      }

      if (theme !== null) {
        setDarkMode(JSON.parse(theme));
      }
    } catch (e) {
      console.log("Storage error:", e);
    }
  };

  const fetchExternalData = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/posts?_limit=10"
      );
      if (!response.ok) throw new Error("Network error");
      const data = await response.json();
      setItems(data);
    } catch (e) {
      Alert.alert("Internet Error", "Unable to load posts. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    if (!username.trim() || !email.trim() || !password.trim()) {
      Alert.alert("Missing Details", "Please fill all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert("Invalid Email", "Enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Weak Password", "Password must be at least 6 characters.");
      return;
    }

    const user = {
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password,
    };

    try {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
      setSavedUser(user);
      setPassword("");
      setScreen("home");
      Alert.alert("Welcome!", "Your account has been created.");
    } catch (e) {
      Alert.alert("Error", "Could not save account.");
    }
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing Details", "Enter email and password.");
      return;
    }

    try {
      const raw = await AsyncStorage.getItem(USER_KEY);

      if (!raw) {
        Alert.alert("Account Not Found", "Please create an account first.");
        return;
      }

      const user = JSON.parse(raw);

      if (
        user.email === email.trim().toLowerCase() &&
        user.password === password
      ) {
        setSavedUser(user);
        setPassword("");
        setScreen("home");
      } else {
        Alert.alert("Login Failed", "Incorrect email or password.");
      }
    } catch (e) {
      Alert.alert("Error", "Unable to login.");
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem(USER_KEY);
    setSavedUser(null);
    setEmail("");
    setPassword("");
    setMenuOpen(false);
    setScreen("login");
  };

  const changeNotifications = async (value) => {
    setNotificationsEnabled(value);
    await AsyncStorage.setItem(NOTIF_KEY, JSON.stringify(value));
  };

  const changeTheme = async (value) => {
    setDarkMode(value);
    await AsyncStorage.setItem(THEME_KEY, JSON.stringify(value));
  };

  const openScreen = (name) => {
    setMenuOpen(false);
    setScreen(name);
  };

  const button = (label, action, secondary = false) => (
    <TouchableOpacity
      onPress={action}
      style={[
        styles.button,
        { backgroundColor: secondary ? card : accent,
          borderWidth: secondary ? 1 : 0,
          borderColor: accent }
      ]}
    >
      <Text style={{ color: secondary ? accent : "#FFFFFF", fontWeight: "bold" }}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const input = (placeholder, value, setter, secure = false) => (
    <TextInput
      style={[styles.input, { backgroundColor: card, color, borderColor: muted }]}
      placeholder={placeholder}
      placeholderTextColor={muted}
      value={value}
      onChangeText={setter}
      secureTextEntry={secure}
      autoCapitalize="none"
    />
  );

  const renderHeader = () => (
    <View style={[styles.header, { backgroundColor: card }]}>
      <Text style={{ fontSize: 23, fontWeight: "bold", color: accent }}>
        HabitFlow
      </Text>
      <TouchableOpacity onPress={() => setMenuOpen(!menuOpen)}>
        <Text style={{ fontSize: 25, color }}>☰</Text>
      </TouchableOpacity>
    </View>
  );

  const renderMenu = () =>
    menuOpen ? (
      <View style={[styles.menu, { backgroundColor: card }]}>
        {["home", "settings"].map((name) => (
          <TouchableOpacity
            key={name}
            style={styles.menuItem}
            onPress={() => openScreen(name)}
          >
            <Text style={{ color, fontSize: 16 }}>
              {name === "home" ? "Home" : "Settings"}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
          <Text style={{ color: "#EF5350", fontSize: 16 }}>Logout</Text>
        </TouchableOpacity>
      </View>
    ) : null;

  const renderAuth = () => (
    <ScrollView contentContainerStyle={styles.authContainer}>
      <Text style={{ fontSize: 38, fontWeight: "bold", color: accent }}>
        HabitFlow
      </Text>
      <Text style={{ fontSize: 17, color: muted, marginBottom: 30 }}>
        Build better habits, every day.
      </Text>

      <Text style={[styles.heading, { color }]}>
        {screen === "login" ? "Welcome Back!" : "Create Account"}
      </Text>

      {screen === "signup" &&
        input("Username", username, setUsername)}

      {input("Email Address", email, setEmail)}
      {input("Password", password, setPassword, true)}

      {button(
        screen === "login" ? "Login" : "Create Account",
        screen === "login" ? handleLogin : handleSignup
      )}

      <TouchableOpacity
        onPress={() => {
          setScreen(screen === "login" ? "signup" : "login");
          setPassword("");
        }}
        style={{ marginTop: 22 }}
      >
        <Text style={{ color: accent, textAlign: "center", fontWeight: "bold" }}>
          {screen === "login"
            ? "New here? Create an account"
            : "Already registered? Login"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const renderHome = () => (
    <ScrollView contentContainerStyle={{ padding: 18 }}>
      <Text style={[styles.heading, { color }]}>
        Hello, {savedUser?.username || "User"}! 👋
      </Text>
      <Text style={{ color: muted, marginBottom: 20 }}>
        Welcome to your personal space.
      </Text>

      <View style={[styles.infoCard, { backgroundColor: accent }]}>
        <Text style={{ color: "#FFFFFF", fontSize: 22, fontWeight: "bold" }}>
          Your Daily Overview
        </Text>
        <Text style={{ color: "#FFFFFF", marginTop: 10 }}>
          Small steps create big changes.
        </Text>
        <Text style={{ color: "#FFFFFF", marginTop: 15 }}>
          Explore articles and build your daily routine.
        </Text>
      </View>

      <Text style={[styles.sectionTitle, { color }]}>Explore Posts</Text>

      {loading && <ActivityIndicator size="large" color={accent} />}

      {!loading && items.length === 0 && (
        <Text style={{ color: muted }}>No posts available.</Text>
      )}

      {items.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[styles.postCard, { backgroundColor: card }]}
          onPress={() => {
            setSelectedItem(item);
            setScreen("detail");
          }}
        >
          <Text style={{ color: accent, fontWeight: "bold" }}>
            POST #{item.id}
          </Text>
          <Text style={{ color, fontSize: 17, fontWeight: "bold", marginTop: 6 }}>
            {item.title}
          </Text>
          <Text style={{ color: muted, marginTop: 7 }}>
            Tap to read more →
          </Text>
        </TouchableOpacity>
      ))}

      {button("Refresh Posts", fetchExternalData, true)}
      {button("Open Settings", () => setScreen("settings"), true)}
    </ScrollView>
  );

  const renderDetail = () => (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      {button("← Back to Home", () => setScreen("home"), true)}
      {selectedItem ? (
        <View style={[styles.postCard, { backgroundColor: card, marginTop: 20 }]}>
          <Text style={{ color: accent, fontWeight: "bold" }}>
            POST #{selectedItem.id}
          </Text>
          <Text style={[styles.heading, { color, marginTop: 15 }]}>
            {selectedItem.title}
          </Text>
          <Text style={{ color, fontSize: 16, lineHeight: 26, marginTop: 15 }}>
            {selectedItem.body}
          </Text>
        </View>
      ) : (
        <Text style={{ color }}>No post selected.</Text>
      )}
    </ScrollView>
  );

  const renderSettings = () => (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Text style={[styles.heading, { color }]}>Settings ⚙️</Text>

      <View style={[styles.settingCard, { backgroundColor: card }]}>
        <View style={styles.settingRow}>
          <View>
            <Text style={{ color, fontWeight: "bold" }}>Dark Mode</Text>
            <Text style={{ color: muted }}>Change app appearance</Text>
          </View>
          <Switch value={darkMode} onValueChange={changeTheme} />
        </View>
      </View>

      <View style={[styles.settingCard, { backgroundColor: card }]}>
        <View style={styles.settingRow}>
          <View>
            <Text style={{ color, fontWeight: "bold" }}>Notifications</Text>
            <Text style={{ color: muted }}>Save notification preference</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={changeNotifications}
          />
        </View>
      </View>

      <View style={[styles.settingCard, { backgroundColor: card }]}>
        <Text style={{ color, fontWeight: "bold" }}>Profile</Text>
        <Text style={{ color: muted, marginTop: 8 }}>
          {savedUser?.username}
        </Text>
        <Text style={{ color: muted }}>{savedUser?.email}</Text>
      </View>

      {button("Back to Home", () => setScreen("home"), true)}
      {button("Logout", handleLogout)}
    </ScrollView>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      {screen === "login" || screen === "signup" ? (
        renderAuth()
      ) : (
        <>
          {renderHeader()}
          {renderMenu()}
          {screen === "home" && renderHome()}
          {screen === "detail" && renderDetail()}
          {screen === "settings" && renderSettings()}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  authContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 25,
  },
  heading: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    marginVertical: 8,
  },
  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  header: {
    padding: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 3,
  },
  menu: {
    margin: 10,
    padding: 10,
    borderRadius: 12,
    elevation: 4,
  },
  menuItem: {
    padding: 13,
  },
  infoCard: {
    padding: 22,
    borderRadius: 18,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "bold",
    marginBottom: 12,
  },
  postCard: {
    padding: 17,
    borderRadius: 14,
    marginBottom: 13,
    elevation: 2,
  },
  settingCard: {
    padding: 18,
    borderRadius: 14,
    marginBottom: 15,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
