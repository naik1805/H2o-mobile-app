import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { io, Socket } from "socket.io-client";
import Constants from "expo-constants";
import { colors } from "../theme/colors";
import { api, getApiBaseUrl, getAuthToken } from "../api/client";

const STATUS_LABELS: Record<string, string> = {
  REQUESTED: "Finding a truck for you",
  MATCHED: "Truck assigned",
  EN_ROUTE: "On the way",
  ARRIVED: "Truck has arrived",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

// Live tracking per H2O_INTENT.md Section 5 (Client App) — status bar + live
// map + real-time ETA, driven by the backend's Socket.IO order:<id> room.
export default function TrackingScreen({ route }: any) {
  const { orderId } = route.params;
  const [status, setStatus] = useState("REQUESTED");
  const [eta, setEta] = useState<number | null>(null);
  const [supplierLocation, setSupplierLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const apiBaseUrl = getApiBaseUrl();
    const token = getAuthToken() ?? api.defaults.headers.common.Authorization;
    const socket = io(apiBaseUrl, { auth: { token } });
    socketRef.current = socket;

    socket.emit("order:join", orderId);
    socket.on("order:status", (payload: { status: string }) => setStatus(payload.status));
    socket.on("order:location", (payload: { latitude: number; longitude: number }) =>
      setSupplierLocation({ latitude: payload.latitude, longitude: payload.longitude })
    );

    // Poll order once on mount to hydrate initial state (status/eta/supplier location) before live events arrive.
    api.get(`/orders/${orderId}`).then(({ data }) => {
      setStatus(data.status);
      setEta(data.etaMinutes);
      if (data.supplier?.currentLatitude && data.supplier?.currentLongitude) {
        setSupplierLocation({
          latitude: data.supplier.currentLatitude,
          longitude: data.supplier.currentLongitude,
        });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [orderId]);

  return (
    <View style={styles.container}>
      <View style={styles.statusBar}>
        <Text style={styles.statusText}>{STATUS_LABELS[status] ?? status}</Text>
        {eta !== null && <Text style={styles.etaText}>ETA: {eta} min</Text>}
      </View>

      {supplierLocation ? (
        <MapView
          style={styles.map}
          region={{
            latitude: supplierLocation.latitude,
            longitude: supplierLocation.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }}
        >
          <Marker coordinate={supplierLocation} title="Your truck" />
        </MapView>
      ) : (
        <View style={styles.mapPlaceholder}>
          <Text style={styles.placeholderText}>Waiting for truck location...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  statusBar: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statusText: { fontSize: 20, fontWeight: "700", color: colors.textDark },
  etaText: { fontSize: 14, color: colors.textGrey, marginTop: 4 },
  map: { flex: 1 },
  mapPlaceholder: { flex: 1, alignItems: "center", justifyContent: "center" },
  placeholderText: { color: colors.textGrey },
});
