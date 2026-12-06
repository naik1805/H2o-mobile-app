import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { api } from "../api/client";

interface OrderSummary {
  id: string;
  tankSizeLiters: number;
  status: string;
  requestedAt: string;
  priceFlatRate: number;
}

// MVP: simple list view, per H2O_INTENT.md Section 5. No filters/search yet.
export default function OrderHistoryScreen({ navigation }: any) {
  const [orders, setOrders] = useState<OrderSummary[]>([]);

  useEffect(() => {
    // TODO: add a GET /orders (list for current client) endpoint on the backend —
    // only single-order GET /orders/:id exists so far.
    api.get("/orders").then(({ data }) => setOrders(data)).catch(() => setOrders([]));
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Order History</Text>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => navigation.navigate("Tracking", { orderId: item.id })}
          >
            <Text style={styles.rowTitle}>{item.tankSizeLiters}L — {item.status}</Text>
            <Text style={styles.rowSubtitle}>
              {new Date(item.requestedAt).toLocaleDateString()} · ₹{item.priceFlatRate}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No orders yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: colors.white },
  heading: { fontSize: 28, fontWeight: "700", color: colors.textDark, marginBottom: 24 },
  row: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowTitle: { fontSize: 16, fontWeight: "600", color: colors.textDark },
  rowSubtitle: { fontSize: 13, color: colors.textGrey, marginTop: 4 },
  emptyText: { color: colors.textGrey, textAlign: "center", marginTop: 48 },
});
