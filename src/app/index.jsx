import { Link } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

export default function App() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/image1.png")}
        style={styles.backgroundImage}
      />
      <View style={styles.overlay} />

      <View style={styles.heroCard}>
        <Text style={styles.badge}>☕ ARTISAN ROASTERY</Text>
        <Text style={styles.title}>Coffee Shop</Text>
        <Text style={styles.tagline}>
          Freshly brewed happiness in every single cup.
        </Text>
      </View>

      <View style={styles.menuGrid}>
        <Link href="/menu" asChild>
          <Pressable style={styles.primaryCard}>
            <Text style={styles.cardIcon}>☕</Text>
            <Text style={styles.primaryTitle}>View Menu</Text>
            <Text style={styles.primarySub}>Order fresh coffee</Text>
          </Pressable>
        </Link>

        <Link href="/orders" asChild>
          <Pressable style={styles.secondaryCard}>
            <Text style={styles.cardIcon}>🧾</Text>
            <Text style={styles.secondaryTitle}>My Orders</Text>
            <Text style={styles.secondarySub}>Track past bills</Text>
          </Pressable>
        </Link>

        <Link href="/admin" asChild>
          <Pressable style={styles.secondaryCard}>
            <Text style={styles.cardIcon}>⚙️</Text>
            <Text style={styles.secondaryTitle}>Admin Panel</Text>
            <Text style={styles.secondarySub}>Manage items</Text>
          </Pressable>
        </Link>

        <Link href="/contact" asChild>
          <Pressable style={styles.secondaryCard}>
            <Text style={styles.cardIcon}>📍</Text>
            <Text style={styles.secondaryTitle}>Contact Us</Text>
            <Text style={styles.secondarySub}>Visit our cafe</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#120c08",
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(18, 12, 8, 0.72)",
  },
  heroCard: {
    alignItems: "center",
    marginBottom: 40,
    paddingHorizontal: 16,
  },
  badge: {
    color: "#d4a373",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
    backgroundColor: "rgba(212, 163, 115, 0.15)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
    overflow: "hidden",
  },
  title: {
    color: "#f5ebe0",
    fontSize: 44,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  tagline: {
    color: "#d5bdaf",
    fontSize: 15,
    textAlign: "center",
    maxWidth: 280,
  },
  menuGrid: {
    width: "100%",
    maxWidth: 420,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  primaryCard: {
    width: "48%",
    backgroundColor: "#d4a373",
    padding: 18,
    borderRadius: 18,
    marginBottom: 14,
    elevation: 4,
  },
  secondaryCard: {
    width: "48%",
    backgroundColor: "rgba(36, 23, 16, 0.92)",
    padding: 18,
    borderRadius: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#3d281c",
  },
  cardIcon: {
    fontSize: 26,
    marginBottom: 10,
  },
  primaryTitle: {
    color: "#120c08",
    fontSize: 17,
    fontWeight: "bold",
  },
  primarySub: {
    color: "#3d281c",
    fontSize: 12,
    marginTop: 2,
  },
  secondaryTitle: {
    color: "#f5ebe0",
    fontSize: 17,
    fontWeight: "bold",
  },
  secondarySub: {
    color: "#a38f85",
    fontSize: 12,
    marginTop: 2,
  },
});
