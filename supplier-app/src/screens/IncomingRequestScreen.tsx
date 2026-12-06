import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { api } from "../api/client";

// Accept/reject with a countdown, per H2O_INTENT.md Section 5.
// DRIVER_ACCEPT_TIMEOUT_SECONDS on the backend controls the real timeout —
// this local countdown is a UI mirror of that value (keep in sync, or fetch from a config endpoint).
const ACCEPT_TIMEOUT_SECONDS = 30;

export default function IncomingRequestScreen({ route, navigation }: any) {
  const { orderId, tankSizeLiters, distanceKm } = route.params;
  const [secondsLeft, setSecondsLeft] = useState(ACCEPT_TIMEOUT_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) {
      navigation.goBack(); // timed out — request offered to next nearest driver
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  async function handleAccept() {
    await api.patch(`/orders/${orderId}/status`, { status: "MATCHED" });
    navigation.replace("ActiveOrder", { orderId });
  }

  function handleReject() {
    navigation.goBack();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.countdown}>{secondsLeft}s</Text>
      <Text style={styles.heading}>New Request</Text>
      <Text style={styles.detail}>{tankSizeLiters}L tank · {distanceKm?.toFixed(1)} km away</Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.rejectButton} onPress={handleReject}>
          <Text style={styles.rejectText}>Decline</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.acceptButton} onPress={handleAccept}>
          <Text style={styles.acceptText}>Accept</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.white },
  countdown: { fontSize: 20, color: colors.textGrey, marginBottom: 16 },
  heading: { fontSize: 26, fontWeight: "700", color: colors.textDark, marginBottom: 8 },
  detail: { fontSize: 16, color: colors.textGrey, marginBottom: 48 },
  actions: { flexDirection: "row", gap: 16, width: "100%" },
  rejectButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 18,
    alignItems: "center",
  },
  rejectText: { color: colors.textGrey, fontSize: 16, fontWeight: "600" },
  acceptButton: { flex: 1, backgroundColor: colors.brandBlue, borderRadius: 12, padding: 18, alignItems: "center" },
  acceptText: { color: colors.white, fontSize: 16, fontWeight: "700" },
});
