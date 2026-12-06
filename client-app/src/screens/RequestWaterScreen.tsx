import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { api, getTestAddressId, setTestAddressId } from "../api/client";

// MVP: one big clear action, smart defaults, minimal choices — per the
// Apple-inspired brand pillar in H2O_INTENT.md Section 3.
// TEMPORARY scaffolding: auto-creates one hardcoded Bengaluru test address
// via POST /clients/me/addresses so the core order loop can be tested.
// Replace with a real map-pin / saved-address picker before launch
// (H2O_INTENT.md Section 5; client-app README — RequestWaterScreen).
const TANK_SIZES = [1000, 2000, 5000];
const TEST_ADDRESS = {
  label: "Test",
  line1: "Bengaluru (test pin)",
  latitude: 12.9716,
  longitude: 77.5946,
};

export default function RequestWaterScreen({ navigation }: any) {
  const [tankSize, setTankSize] = useState(2000);
  const [scheduleLater, setScheduleLater] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [addressId, setAddressId] = useState<string | null>(getTestAddressId());

  useEffect(() => {
    if (addressId) return;
    let cancelled = false;
    (async () => {
      const { data } = await api.post("/clients/me/addresses", TEST_ADDRESS);
      if (cancelled) return;
      setTestAddressId(data.id);
      setAddressId(data.id);
    })();
    return () => {
      cancelled = true;
    };
  }, [addressId]);

  async function handleRequest() {
    if (!addressId) return;
    setSubmitting(true);
    try {
      const { data } = await api.post("/orders", {
        addressId,
        tankSizeLiters: tankSize,
        scheduledFor: scheduleLater ? undefined : undefined, // wire up date picker for scheduled orders
      });
      navigation.navigate("Tracking", { orderId: data.id });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Request Water</Text>

      <Text style={styles.label}>Tank size</Text>
      <View style={styles.row}>
        {TANK_SIZES.map((size) => (
          <TouchableOpacity
            key={size}
            style={[styles.sizeOption, tankSize === size && styles.sizeOptionActive]}
            onPress={() => setTankSize(size)}
          >
            <Text style={[styles.sizeText, tankSize === size && styles.sizeTextActive]}>
              {size}L
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.toggleRow} onPress={() => setScheduleLater(!scheduleLater)}>
        <Text style={styles.label}>{scheduleLater ? "Scheduled" : "Deliver now"}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.cta} onPress={handleRequest} disabled={submitting || !addressId}>
        <Text style={styles.ctaText}>{submitting ? "Requesting..." : "Request Water"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: colors.white },
  heading: { fontSize: 28, fontWeight: "700", color: colors.textDark, marginBottom: 32 },
  label: { fontSize: 14, color: colors.textGrey, marginBottom: 12 },
  row: { flexDirection: "row", gap: 12, marginBottom: 32 },
  sizeOption: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 20,
    alignItems: "center",
  },
  sizeOptionActive: { backgroundColor: colors.brandBlueLight, borderColor: colors.brandBlue },
  sizeText: { fontSize: 16, color: colors.textDark, fontWeight: "600" },
  sizeTextActive: { color: colors.brandBlue },
  toggleRow: { marginBottom: 48 },
  cta: { backgroundColor: colors.brandBlue, borderRadius: 12, padding: 18, alignItems: "center" },
  ctaText: { color: colors.white, fontSize: 17, fontWeight: "700" },
});
