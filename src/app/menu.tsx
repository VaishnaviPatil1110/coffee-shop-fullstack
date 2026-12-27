import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const BASE_URL = "http://localhost:8000";

type MenuItem = {
  id: string;
  name: string;
  price: number;
  category: string;
  desc: string;
};

export default function MenuScreen() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [largeSize, setLargeSize] = useState<{ [key: string]: boolean }>({});
  const [cart, setCart] = useState<{ [key: string]: number }>({});

  // AI Barista State
  const [aiTip, setAiTip] = useState<string | null>(null);

  // Checkout & Promo Code States
  const [checkoutVisible, setCheckoutVisible] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [tableNo, setTableNo] = useState("1");
  const [promoCode, setPromoCode] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${BASE_URL}/menu`)
      .then((res) => res.json())
      .then((data) => {
        setMenuItems(data);
        setLoading(false);
      })
      .catch(() => {
        setStatusMsg("❌ Could not connect to FastAPI server.");
        setLoading(false);
      });
  }, []);

  const askAiBarista = async (mood: string) => {
    try {
      const res = await fetch(`${BASE_URL}/ai-suggest?mood=${mood}`);
      const data = await res.json();
      setAiTip(`🤖 AI Recommends: ${data.coffee} — ${data.reason}`);
      setSearchQuery(data.coffee);
    } catch {
      setAiTip("🤖 Try our classic Cappuccino!");
    }
  };

  const toggleSize = (id: string) => {
    setLargeSize((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getItemPrice = (item: MenuItem) =>
    largeSize[item.id] ? item.price + 40 : item.price;

  const addItem = (id: string) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const removeItem = (id: string) => {
    setCart((prev) => {
      const currentQty = prev[id] || 0;
      if (currentQty <= 1) {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      }
      return { ...prev, [id]: currentQty - 1 };
    });
  };

  const filteredMenu = menuItems.filter((item) => {
    const matchesCat =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const totalItems = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const rawTotal = menuItems.reduce(
    (sum, item) => sum + (cart[item.id] || 0) * getItemPrice(item),
    0,
  );

  const previewDiscount =
    promoCode.trim().toUpperCase() === "COFFEE20"
      ? Math.round(rawTotal * 0.2)
      : promoCode.trim().toUpperCase() === "FIRST50" && rawTotal >= 150
        ? 50
        : 0;

  const finalPayable = Math.max(0, rawTotal - previewDiscount);

  const confirmPaymentAndOrder = async () => {
    if (!customerName.trim()) {
      alert("Please enter your name");
      return;
    }

    const formattedCart: { [key: string]: number } = {};
    Object.entries(cart).forEach(([id, qty]) => {
      const item = menuItems.find((m) => m.id === id);
      if (item) {
        const label = `${item.name} (${largeSize[id] ? "Large" : "Regular"})`;
        formattedCart[label] = qty;
      }
    });

    try {
      const response = await fetch(`${BASE_URL}/place-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          table_no: tableNo,
          items: formattedCart,
          total_items: totalItems,
          total_price: rawTotal,
          promo_code: promoCode,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setCheckoutVisible(false);
        setStatusMsg(`✅ ${data.message} | Paid: ₹${data.total_paid}`);
        setCart({});
        setCustomerName("");
        setPromoCode("");
        setTimeout(() => setStatusMsg(null), 6000);
      }
    } catch {
      setStatusMsg("❌ Order failed. Check FastAPI server.");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.wrapper}>
        <Text style={styles.header}>Handcrafted Menu</Text>

        {statusMsg && (
          <View style={styles.banner}>
            <Text style={styles.bannerText}>{statusMsg}</Text>
          </View>
        )}

        {/* AI Smart Barista Box */}
        <View style={styles.aiBox}>
          <View style={styles.aiHeader}>
            <Text style={styles.aiTitle}>
              🤖 AI Smart Barista — What is your mood?
            </Text>
            {searchQuery ? (
              <Pressable
                onPress={() => {
                  setSearchQuery("");
                  setAiTip(null);
                }}
              >
                <Text style={styles.clearLink}>Reset</Text>
              </Pressable>
            ) : null}
          </View>
          <View style={styles.moodRow}>
            {[
              { key: "tired", label: "😴 Tired" },
              { key: "hot", label: "☀️ Hot Day" },
              { key: "sweet", label: "🍫 Sweet" },
              { key: "relaxed", label: "😌 Relaxed" },
            ].map((m) => (
              <Pressable
                key={m.key}
                style={styles.moodBtn}
                onPress={() => askAiBarista(m.key)}
              >
                <Text style={styles.moodBtnText}>{m.label}</Text>
              </Pressable>
            ))}
          </View>
          {aiTip && <Text style={styles.aiTipText}>{aiTip}</Text>}
        </View>

        {/* Search Bar */}
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Search coffee or snacks..."
          placeholderTextColor="#8c7a70"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {/* Category Filter Pills */}
        <View style={styles.catRow}>
          {["All", "Hot", "Cold", "Snacks"].map((cat) => (
            <Pressable
              key={cat}
              style={[
                styles.catPill,
                selectedCategory === cat && styles.catPillActive,
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text
                style={[
                  styles.catText,
                  selectedCategory === cat && styles.catTextActive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#d4a373"
            style={{ marginTop: 40 }}
          />
        ) : (
          <FlatList
            data={filteredMenu}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 110 }}
            renderItem={({ item }) => {
              const qty = cart[item.id] || 0;
              const isLarge = !!largeSize[item.id];
              return (
                <View style={styles.card}>
                  <View style={styles.cardContent}>
                    <View style={styles.row}>
                      <Text style={styles.itemName}>
                        {item.name}{" "}
                        <Text style={styles.catTag}>[{item.category}]</Text>
                      </Text>
                      <Text style={styles.itemPrice}>
                        ₹{getItemPrice(item)}
                      </Text>
                    </View>
                    <Text style={styles.itemDesc}>{item.desc}</Text>

                    <View style={styles.bottomRow}>
                      {item.category !== "Snacks" ? (
                        <Pressable
                          style={styles.sizeBtn}
                          onPress={() => toggleSize(item.id)}
                        >
                          <Text style={styles.sizeBtnText}>
                            Size: {isLarge ? "Large (+₹40)" : "Regular"} 🔄
                          </Text>
                        </Pressable>
                      ) : (
                        <View />
                      )}

                      {qty === 0 ? (
                        <Pressable
                          style={styles.addBtn}
                          onPress={() => addItem(item.id)}
                        >
                          <Text style={styles.addBtnText}>+ Add</Text>
                        </Pressable>
                      ) : (
                        <View style={styles.qtyBox}>
                          <Pressable
                            style={styles.qtyBtn}
                            onPress={() => removeItem(item.id)}
                          >
                            <Text style={styles.qtyBtnText}>−</Text>
                          </Pressable>
                          <Text style={styles.qtyText}>{qty}</Text>
                          <Pressable
                            style={styles.qtyBtn}
                            onPress={() => addItem(item.id)}
                          >
                            <Text style={styles.qtyBtnText}>+</Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              );
            }}
          />
        )}
      </View>

      {totalItems > 0 && (
        <View style={styles.footer}>
          <View>
            <Text style={styles.footerItems}>{totalItems} Item(s)</Text>
            <Text style={styles.footerTotal}>₹{rawTotal}</Text>
          </View>
          <Pressable
            style={styles.orderBtn}
            onPress={() => setCheckoutVisible(true)}
          >
            <Text style={styles.orderBtnText}>Proceed to Pay →</Text>
          </Pressable>
        </View>
      )}

      {/* Table, Promo Code & UPI Checkout Modal */}
      <Modal visible={checkoutVisible} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Checkout & Rewards</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Your Name"
              placeholderTextColor="#8c7a70"
              value={customerName}
              onChangeText={setCustomerName}
            />

            <Text style={styles.modalLabel}>Select Table Number:</Text>
            <View style={styles.tableRow}>
              {["1", "2", "3", "4", "5"].map((num) => (
                <Pressable
                  key={num}
                  style={[
                    styles.tableChip,
                    tableNo === num && styles.tableChipActive,
                  ]}
                  onPress={() => setTableNo(num)}
                >
                  <Text
                    style={[
                      styles.tableText,
                      tableNo === num && styles.tableTextActive,
                    ]}
                  >
                    T-{num}
                  </Text>
                </Pressable>
              ))}
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="Promo Code (Try: COFFEE20 or FIRST50)"
              placeholderTextColor="#8c7a70"
              autoCapitalize="characters"
              value={promoCode}
              onChangeText={setPromoCode}
            />

            <View style={styles.qrBox}>
              <Text style={styles.qrTitle}>Subtotal: ₹{rawTotal}</Text>
              {previewDiscount > 0 && (
                <Text style={styles.discountText}>
                  🎉 Promo Discount: -₹{previewDiscount}
                </Text>
              )}
              <Text style={styles.qrAmount}>Payable: ₹{finalPayable}</Text>
              <Text style={styles.pointsHint}>
                🌟 You will earn +{Math.floor(finalPayable / 10)} Loyalty
                Points!
              </Text>
            </View>

            <Pressable style={styles.payBtn} onPress={confirmPaymentAndOrder}>
              <Text style={styles.payBtnText}>Confirm UPI Payment</Text>
            </Pressable>

            <Pressable
              style={styles.cancelBtn}
              onPress={() => setCheckoutVisible(false)}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#120c08", alignItems: "center" },
  wrapper: { flex: 1, width: "100%", maxWidth: 700, padding: 20 },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#f5ebe0",
    textAlign: "center",
    marginBottom: 10,
  },
  banner: {
    backgroundColor: "#1b4332",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  bannerText: { color: "#d8f3dc", fontWeight: "bold", textAlign: "center" },
  aiBox: {
    backgroundColor: "#1e140e",
    padding: 12,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#d4a373",
  },
  aiHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  aiTitle: { color: "#d4a373", fontWeight: "bold", fontSize: 13 },
  clearLink: { color: "#ff8fa3", fontSize: 12, fontWeight: "bold" },
  moodRow: { flexDirection: "row", justifyContent: "space-between" },
  moodBtn: {
    flex: 1,
    backgroundColor: "#2c1c14",
    paddingVertical: 6,
    marginHorizontal: 3,
    borderRadius: 8,
    alignItems: "center",
  },
  moodBtnText: { color: "#f5ebe0", fontSize: 11, fontWeight: "bold" },
  aiTipText: {
    color: "#74c69d",
    fontSize: 12,
    marginTop: 8,
    fontWeight: "600",
  },
  searchInput: {
    backgroundColor: "#241710",
    color: "#ffffff",
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#382419",
  },
  catRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  catPill: {
    flex: 1,
    backgroundColor: "#241710",
    paddingVertical: 8,
    borderRadius: 10,
    marginHorizontal: 4,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#382419",
  },
  catPillActive: { backgroundColor: "#d4a373", borderColor: "#d4a373" },
  catText: { color: "#b09e94", fontWeight: "bold", fontSize: 13 },
  catTextActive: { color: "#120c08" },
  card: {
    backgroundColor: "#241710",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#382419",
  },
  cardContent: { flex: 1 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  itemName: { fontSize: 18, fontWeight: "bold", color: "#f5ebe0" },
  catTag: { fontSize: 12, color: "#d4a373" },
  itemPrice: { fontSize: 17, fontWeight: "bold", color: "#d4a373" },
  itemDesc: { fontSize: 13, color: "#b09e94", marginBottom: 12 },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sizeBtn: {
    backgroundColor: "#120c08",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#382419",
  },
  sizeBtnText: { color: "#e6ccb2", fontSize: 12 },
  addBtn: {
    backgroundColor: "#d4a373",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: { color: "#120c08", fontWeight: "bold", fontSize: 13 },
  qtyBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#120c08",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#d4a373",
    paddingHorizontal: 6,
  },
  qtyBtn: { paddingHorizontal: 10, paddingVertical: 2 },
  qtyBtnText: { color: "#d4a373", fontSize: 18, fontWeight: "bold" },
  qtyText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "bold",
    marginHorizontal: 8,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    width: "92%",
    maxWidth: 660,
    backgroundColor: "#d4a373",
    padding: 16,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerItems: { color: "#3d281c", fontSize: 12, fontWeight: "bold" },
  footerTotal: { color: "#120c08", fontSize: 22, fontWeight: "bold" },
  orderBtn: {
    backgroundColor: "#120c08",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  orderBtnText: { color: "#f5ebe0", fontWeight: "bold", fontSize: 15 },
  modalBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#241710",
    padding: 22,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#d4a373",
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#f5ebe0",
    textAlign: "center",
    marginBottom: 14,
  },
  modalInput: {
    backgroundColor: "#120c08",
    color: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#382419",
  },
  modalLabel: {
    color: "#d4a373",
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 8,
  },
  tableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  tableChip: {
    flex: 1,
    backgroundColor: "#120c08",
    paddingVertical: 10,
    marginHorizontal: 3,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#382419",
  },
  tableChipActive: { backgroundColor: "#d4a373" },
  tableText: { color: "#fff", fontWeight: "bold" },
  tableTextActive: { color: "#120c08" },
  qrBox: {
    backgroundColor: "#120c08",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#382419",
  },
  qrTitle: { color: "#b09e94", fontSize: 13 },
  discountText: {
    color: "#74c69d",
    fontWeight: "bold",
    fontSize: 14,
    marginTop: 4,
  },
  qrAmount: {
    color: "#f5ebe0",
    fontWeight: "bold",
    fontSize: 20,
    marginTop: 4,
  },
  pointsHint: {
    color: "#d4a373",
    fontSize: 12,
    marginTop: 6,
    fontWeight: "bold",
  },
  payBtn: {
    backgroundColor: "#2d6a4f",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 8,
  },
  payBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  cancelBtn: { paddingVertical: 6, alignItems: "center" },
  cancelBtnText: { color: "#a38f85", fontSize: 14 },
});
