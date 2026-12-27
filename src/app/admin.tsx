import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const BASE_URL = "http://localhost:8000";

export default function AdminScreen() {
  // Login State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Dashboard & Menu States
  const [analytics, setAnalytics] = useState({
    total_orders: 0,
    total_revenue: 0,
  });
  const [orders, setOrders] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Hot");
  const [desc, setDesc] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleLogin = async () => {
    try {
      const res = await fetch(`${BASE_URL}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        setIsLoggedIn(true);
        setLoginError("");
        loadDashboard();
      } else {
        setLoginError("❌ Invalid credentials (Try: admin / coffee123)");
      }
    } catch {
      setLoginError("❌ Server connection failed");
    }
  };

  const loadDashboard = () => {
    fetch(`${BASE_URL}/analytics`)
      .then((r) => r.json())
      .then(setAnalytics);
    fetch(`${BASE_URL}/orders`)
      .then((r) => r.json())
      .then(setOrders);
    fetch(`${BASE_URL}/menu`)
      .then((r) => r.json())
      .then(setMenuItems);
  };

  useEffect(() => {
    if (isLoggedIn) loadDashboard();
  }, [isLoggedIn]);

  const handleMarkReady = async (orderId: number) => {
    await fetch(`${BASE_URL}/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Ready" }),
    });
    setStatusMsg(`✅ Order #${orderId} marked as Ready!`);
    loadDashboard();
  };

  const handleAddCoffee = async () => {
    if (!name.trim() || !price.trim() || !desc.trim()) return;
    const res = await fetch(`${BASE_URL}/add-menu`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        price: parseFloat(price),
        category,
        desc: desc.trim(),
      }),
    });
    if (res.ok) {
      setStatusMsg(`✅ Added ${name} to menu!`);
      setName("");
      setPrice("");
      setDesc("");
      loadDashboard();
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`${BASE_URL}/menu/${id}`, { method: "DELETE" });
    setStatusMsg(`🗑️ Removed item #${id}`);
    loadDashboard();
  };

  if (!isLoggedIn) {
    return (
      <View style={styles.loginContainer}>
        <View style={styles.loginCard}>
          <Text style={styles.loginIcon}>🔐</Text>
          <Text style={styles.loginTitle}>Admin Portal Login</Text>
          <Text style={styles.loginHint}>Default: admin / coffee123</Text>

          {loginError ? (
            <Text style={styles.errorText}>{loginError}</Text>
          ) : null}

          <TextInput
            style={styles.input}
            placeholder="Username"
            placeholderTextColor="#8c7a70"
            value={username}
            onChangeText={setUsername}
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#8c7a70"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <Pressable style={styles.saveBtn} onPress={handleLogin}>
            <Text style={styles.saveBtnText}>Unlock Dashboard</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ alignItems: "center", paddingBottom: 40 }}
    >
      <View style={styles.wrapper}>
        <Text style={styles.header}>Business Analytics & Control</Text>

        {statusMsg && (
          <View style={styles.banner}>
            <Text style={styles.bannerText}>{statusMsg}</Text>
          </View>
        )}

        {/* Revenue & Orders Analytics */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>TOTAL REVENUE</Text>
            <Text style={styles.statValue}>₹{analytics.total_revenue}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>TOTAL ORDERS</Text>
            <Text style={styles.statValue}>{analytics.total_orders}</Text>
          </View>
        </View>

        {/* Live Order Queue */}
        <Text style={styles.sectionTitle}>Live Orders Queue</Text>
        {orders.map((ord) => (
          <View key={ord.id} style={styles.itemCard}>
            <View>
              <Text style={styles.itemName}>
                #{ord.id} • {ord.customer_name} (Table {ord.table_no})
              </Text>
              <Text style={styles.itemPrice}>
                ₹{ord.total_price} • Status: {ord.status}
              </Text>
            </View>
            {ord.status !== "Ready" ? (
              <Pressable
                style={styles.readyBtn}
                onPress={() => handleMarkReady(ord.id)}
              >
                <Text style={styles.readyBtnText}>Mark Ready</Text>
              </Pressable>
            ) : (
              <Text style={{ color: "#74c69d", fontWeight: "bold" }}>
                ✅ Done
              </Text>
            )}
          </View>
        ))}

        {/* Add New Coffee Form */}
        <Text style={styles.sectionTitle}>Add New Menu Item</Text>
        <View style={styles.formCard}>
          <TextInput
            style={styles.input}
            placeholder="Coffee Name"
            placeholderTextColor="#8c7a70"
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Price in ₹"
            placeholderTextColor="#8c7a70"
            keyboardType="numeric"
            value={price}
            onChangeText={setPrice}
          />
          <View style={styles.catRow}>
            {["Hot", "Cold", "Snacks"].map((c) => (
              <Pressable
                key={c}
                style={[styles.catBtn, category === c && styles.catBtnActive]}
                onPress={() => setCategory(c)}
              >
                <Text
                  style={[
                    styles.catBtnText,
                    category === c && { color: "#120c08" },
                  ]}
                >
                  {c}
                </Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            style={styles.input}
            placeholder="Short Description"
            placeholderTextColor="#8c7a70"
            value={desc}
            onChangeText={setDesc}
          />
          <Pressable style={styles.saveBtn} onPress={handleAddCoffee}>
            <Text style={styles.saveBtnText}>+ Save to Menu</Text>
          </Pressable>
        </View>

        {/* Manage Menu Items */}
        <Text style={styles.sectionTitle}>
          Manage Existing Menu ({menuItems.length})
        </Text>
        {menuItems.map((item) => (
          <View key={item.id} style={styles.itemCard}>
            <View>
              <Text style={styles.itemName}>
                {item.name} [{item.category}]
              </Text>
              <Text style={styles.itemPrice}>₹{item.price}</Text>
            </View>
            <Pressable
              style={styles.deleteBtn}
              onPress={() => handleDelete(item.id)}
            >
              <Text style={styles.deleteBtnText}>Delete</Text>
            </Pressable>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loginContainer: {
    flex: 1,
    backgroundColor: "#120c08",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loginCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#241710",
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#d4a373",
    alignItems: "center",
  },
  loginIcon: { fontSize: 38, marginBottom: 8 },
  loginTitle: { fontSize: 22, fontWeight: "bold", color: "#f5ebe0" },
  loginHint: { fontSize: 12, color: "#a38f85", marginBottom: 16, marginTop: 4 },
  errorText: { color: "#ff8fa3", marginBottom: 10, fontSize: 13 },
  container: { flex: 1, backgroundColor: "#120c08" },
  wrapper: { width: "100%", maxWidth: 700, padding: 20 },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#f5ebe0",
    textAlign: "center",
    marginBottom: 16,
  },
  banner: {
    backgroundColor: "#1b4332",
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
  },
  bannerText: { color: "#d8f3dc", fontWeight: "bold", textAlign: "center" },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  statCard: {
    width: "48%",
    backgroundColor: "#241710",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#d4a373",
    alignItems: "center",
  },
  statLabel: { color: "#a38f85", fontSize: 11, fontWeight: "bold" },
  statValue: {
    color: "#d4a373",
    fontSize: 26,
    fontWeight: "bold",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#d4a373",
    marginTop: 16,
    marginBottom: 10,
  },
  formCard: {
    backgroundColor: "#241710",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#382419",
  },
  input: {
    width: "100%",
    backgroundColor: "#120c08",
    color: "#fff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#382419",
  },
  catRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  catBtn: {
    flex: 1,
    backgroundColor: "#120c08",
    paddingVertical: 8,
    marginHorizontal: 3,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#382419",
  },
  catBtnActive: { backgroundColor: "#d4a373" },
  catBtnText: { color: "#fff", fontWeight: "bold", fontSize: 12 },
  saveBtn: {
    width: "100%",
    backgroundColor: "#d4a373",
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 4,
  },
  saveBtnText: { color: "#120c08", fontWeight: "bold", fontSize: 15 },
  itemCard: {
    backgroundColor: "#241710",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#382419",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemName: { color: "#f5ebe0", fontSize: 15, fontWeight: "bold" },
  itemPrice: { color: "#d4a373", fontSize: 13, marginTop: 2 },
  readyBtn: {
    backgroundColor: "#2d6a4f",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  readyBtnText: { color: "#fff", fontWeight: "bold", fontSize: 12 },
  deleteBtn: {
    backgroundColor: "rgba(155, 34, 38, 0.25)",
    borderWidth: 1,
    borderColor: "#e63946",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  deleteBtnText: { color: "#ff8fa3", fontWeight: "bold", fontSize: 12 },
});
