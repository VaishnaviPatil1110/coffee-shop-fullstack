import { StyleSheet, Text, View } from "react-native";

export default function ContactScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.icon}>☕</Text>
        <Text style={styles.title}>Coffee Shop</Text>
        <Text style={styles.subtitle}>We would love to serve you</Text>

        <View style={styles.infoRow}>
          <Text style={styles.rowIcon}>📍</Text>
          <View>
            <Text style={styles.label}>Location</Text>
            <Text style={styles.text}>MG Road, Pune, Maharashtra 411001</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.rowIcon}>📞</Text>
          <View>
            <Text style={styles.label}>Phone</Text>
            <Text style={styles.text}>+91 98765 43210</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.rowIcon}>🕒</Text>
          <View>
            <Text style={styles.label}>Opening Hours</Text>
            <Text style={styles.text}>Mon - Sat: 8:00 AM to 10:00 PM</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#120c08",
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "100%",
    maxWidth: 450,
    backgroundColor: "#241710",
    padding: 26,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#382419",
    alignItems: "center",
  },
  icon: {
    fontSize: 40,
    marginBottom: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#f5ebe0",
  },
  subtitle: {
    fontSize: 15,
    color: "#d4a373",
    marginBottom: 24,
    marginTop: 4,
  },
  infoRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#120c08",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#382419",
  },
  rowIcon: {
    fontSize: 22,
    marginRight: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#d4a373",
    textTransform: "uppercase",
  },
  text: {
    fontSize: 15,
    color: "#f5ebe0",
    marginTop: 2,
  },
});
