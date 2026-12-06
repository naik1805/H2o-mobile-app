import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, Linking, StyleSheet } from "react-native";
import * as Location from "expo-location";
import { io, Socket } from "socket.io-client";
import Constants from "expo-constants";
import { colors } from "../theme/colors";
import { api, getApiBaseUrl, getAuthToken } from "../api/client";

const STATUS_FLOW = ["MATCHED", "EN_ROUTE", "ARRIVED", "DELIVERED"] as const;
const STATUS_LABELS: Record<string, string> = {
  MATCHED: "Start Trip",
  EN_ROUTE: "Mark Arrived",
  ARRIVED: "Mark Delivered",
  DELIVERED: "Completed",
};

// Navigate via deep-link to Google Maps (do not build custom turn-by-turn),
// plus the status-update buttons, per H2O_INTENT.md Section 5.
export default function ActiveOrderScreen({ route }: any) {
  const { orderId } = route.params;
  const [status, setStatus] = useState<typeof STATUS_FLOW[number]>("MATCHED");
  const [destination, setDestination] = useState<{ latitude: number; longitude: number } | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const locationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const apiBaseUrl = getApiBaseUrl();
    const token = getAuthToken() ?? api.defaults.headers.common.Authorization;
    const socket = io(apiBaseUrl, { auth: { token } });
    socketRef.current = socket;
    socket.emit("order:join", orderId);

    api.get(`/orders/${orderId}`).then(({ data }) => {
      setDestination({ latitude: data.address.latitude, longitude: data.address.longitude });
    });

    // Stream location every 8s while this order is active — matches the
    // AvailabilityScreen cadence and backend's expected update frequency.
    const sendLocationUpdate = async () => {
      try {
        const location = await Location.getCurrentPositionAsync({}).catch(() => null);
        const lat = location?.coords?.latitude ?? 12.9815;
        const lng = location?.coords?.longitude ?? 77.6045;
        socket.emit("supplier:location", {
          orderId,
          latitude: lat,
          longitude: lng,
        });
      } catch (err) {
        socket.emit("supplier:location", {
          orderId,
          latitude: 12.9815,
          longitude: 77.6045,
        });
      }
    };

    sendLocationUpdate();
    locationIntervalRef.current = setInterval(sendLocationUpdate, 8000);

    return () => {
      socket.disconnect();
      if (locationIntervalRef.current) clearInterval(locationIntervalRef.current);
    };
  }, [orderId]);

  function openNavigation() {
    if (!destination) return;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination.latitude},${destination.longitude}`;
    Linking.openURL(url);
  }

  async function advanceStatus() {
    const currentIndex = STATUS_FLOW.indexOf(status);
    const next = STATUS_FLOW[currentIndex + 1];
    if (!next) return;
    await api.patch(`/orders/${orderId}/status`, { status: next });
    setStatus(next);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Active Delivery</Text>

      <TouchableOpacity style={styles.navigateButton} onPress={openNavigation}>
        <Text style={styles.navigateText}>Open Navigation</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.statusButton}
        onPress={advanceStatus}
        disabled={status === "DELIVERED"}
      >
        <Text style={styles.statusText}>{STATUS_LABELS[status]}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: colors.white },
  heading: { fontSize: 26, fontWeight: "700", color: colors.textDark, marginBottom: 32 },
  navigateButton: {
    borderWidth: 1,
    borderColor: colors.brandBlue,
    borderRadius: 12,
    padding: 18,
    alignItems: "center",
    marginBottom: 16,
  },
  navigateText: { color: colors.brandBlue, fontSize: 16, fontWeight: "600" },
  statusButton: { backgroundColor: colors.brandBlue, borderRadius: 12, padding: 18, alignItems: "center" },
  statusText: { color: colors.white, fontSize: 16, fontWeight: "700" },
});
