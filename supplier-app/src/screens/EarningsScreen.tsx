import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { api } from "../api/client";

interface CompletedOrder {
  id: string;
  priceFlatRate: number;
  deliveredAt: string;
}

// Simple running total, no payouts automation yet — per H2O_INTENT.md Section 5.
export default function EarningsScreen() {
  const [orders, setOrders] = useState<CompletedOrder[]>([]);

  useEffect(() => {
    // TODO: add a GET /suppliers/me/earnings endpoint on the backend —
    // not yet implemented in the MVP scaffold.
    api.get("/suppliers/me/earnings").then(({ data }) => setOrders(data)).catch(() => setOrders([]));
  }, []);

  const total = orders.reduce((sum, o) => sum + o.priceFlatRate, 0);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Earnings</Text>
      <Text style={styles.total}>₹{total.toFixed(0)}</Text>
      <Text style={styles.totalLabel}>Total earned</Text>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowText}>₹{item.priceFlatRate}</Text>
            <Text style={styles.rowDate}>{new Date(item.deliveredAt).toLocaleDateString()}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No completed deliveries yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: colors.white },
  heading: { fontSize: 22, fontWeight: "700", color: colors.textDark, marginBottom: 24 },
  total: { fontSize: 40, fontWeight: "700", color: colors.brandBlue },
  totalLabel: { fontSize: 13, color: colors.textGrey, marginBottom: 32 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowText: { fontSize: 16, color: colors.textDark, fontWeight: "600" },
  rowDate: { fontSize: 13, color: colors.textGrey },
  emptyText: { color: colors.textGrey, textAlign: "center", marginTop: 48 },
});
