import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

const BASE_URL = "http://localhost:8000";

type OrderRecord = {
  id: number;
  customer_name: string;
  table_no: string;
  items: { [key: string]: number };
  total_items: number;
  total_price: number;
  discount_applied: number;
  loyalty_points: number;
  status: string;
  created_at: string;
};

export default function OrdersScreen() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    fetch(`${BASE_URL}/orders`)
      .then((res) => res.json())
      .then((data) => {
        setOrders(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  // Real-time auto-polling every 5 seconds
  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const totalPoints = orders.reduce(
    (sum, o) => sum + (o.loyalty_points || 0),
    0,
  );

  return (
    <View style={styles.container}>
      <View style={styles.wrapper}>
        <View style={styles.topRow}>
          <Text style={styles.header}>Live Order Tracker</Text>
          <Text style={styles.liveBadge}>● LIVE (5s)</Text>
        </View>

        {/* Loyalty Points Summary Card */}
        <View style={styles.pointsCard}>
          <Text style={styles.pointsTitle}>🌟 Total Coffee Loyalty Points</Text>
          <Text style={styles.pointsValue}>{totalPoints} Pts</Text>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#d4a373"
            style={{ marginTop: 50 }}
          />
        ) : orders.length === 0 ? (
          <Text style={styles.emptyText}>No active orders found.</Text>
        ) : (
          <FlatList
            data={orders}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => {
              const isReady = item.status === "Ready";
              return (
                <View style={styles.card}>
                  <View style={styles.row}>
                    <Text style={styles.orderId}>
                      Order #{item.id} • Table {item.table_no}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        isReady && styles.statusReady,
                      ]}
                    >
                      <Text style={styles.statusText}>
                        {isReady ? "✅ Ready for Pickup" : "☕ Preparing"}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.custName}>👤 {item.customer_name}</Text>
                  <Text style={styles.date}>🕒 {item.created_at}</Text>

                  <View style={styles.itemsBox}>
                    {Object.entries(item.items).map(([itemName, qty]) => (
                      <View key={itemName} style={styles.itemLine}>
                        <Text style={styles.itemText}>• {itemName}</Text>
                        <Text style={styles.qtyBadge}>x{qty}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.bottomRow}>
                    <Text style={styles.earnedText}>
                      +{item.loyalty_points} Pts Earned
                    </Text>
                    <Text style={styles.totalText}>
                      Paid: ₹{item.total_price}
                    </Text>
                  </View>
                </View>
              );
            }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#120c08", alignItems: "center" },
  wrapper: { flex: 1, width: "100%", maxWidth: 700, padding: 20 },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  header: { fontSize: 24, fontWeight: "bold", color: "#f5ebe0" },
  liveBadge: {
    color: "#74c69d",
    fontWeight: "bold",
    fontSize: 12,
    backgroundColor: "rgba(64,145,108,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  pointsCard: {
    backgroundColor: "#241710",
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#d4a373",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pointsTitle: { color: "#f5ebe0", fontWeight: "bold", fontSize: 15 },
  pointsValue: { color: "#d4a373", fontWeight: "bold", fontSize: 20 },
  emptyText: {
    color: "#a38f85",
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
  },
  card: {
    backgroundColor: "#241710",
    padding: 18,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#382419",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderId: { fontSize: 17, fontWeight: "bold", color: "#f5ebe0" },
  statusBadge: {
    backgroundColor: "rgba(212, 163, 115, 0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusReady: { backgroundColor: "rgba(64, 145, 108, 0.25)" },
  statusText: { color: "#f5ebe0", fontWeight: "bold", fontSize: 12 },
  custName: {
    color: "#d4a373",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 6,
  },
  date: { fontSize: 12, color: "#a38f85", marginTop: 2, marginBottom: 10 },
  itemsBox: { borderTopWidth: 1, borderTopColor: "#382419", paddingTop: 8 },
  itemLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  itemText: { color: "#e6ccb2", fontSize: 14 },
  qtyBadge: { color: "#d4a373", fontWeight: "bold" },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#382419",
  },
  earnedText: { color: "#d4a373", fontSize: 12, fontWeight: "bold" },
  totalText: { color: "#74c69d", fontWeight: "bold", fontSize: 16 },
});
