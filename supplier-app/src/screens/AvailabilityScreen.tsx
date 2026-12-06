import React, { useEffect, useRef, useState } from "react";
import { View, Text, Switch, StyleSheet } from "react-native";
import * as Location from "expo-location";
import { io, Socket } from "socket.io-client";
import { colors } from "../theme/colors";
import { api, getApiBaseUrl, getAuthToken } from "../api/client";

// Home screen for the driver: a single online/offline toggle, per
// H2O_INTENT.md Section 5 — no clutter, no dashboard of stats yet.
// While online, periodically pushes location so the matching engine
// (backend/src/services/matching.service.ts) can find this driver.
export default function AvailabilityScreen({ navigation }: any) {
  const [isAvailable, setIsAvailable] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const apiBaseUrl = getApiBaseUrl();
    const token = getAuthToken() ?? api.defaults.headers.common.Authorization;
    const socket = io(apiBaseUrl, { auth: { token } });
    socketRef.current = socket;

    socket.on("supplier:new_request", (data: { orderId: string; tankSizeLiters: number; distanceKm?: number }) => {
      navigation.navigate("IncomingRequest", {
        orderId: data.orderId,
        tankSizeLiters: data.tankSizeLiters,
        distanceKm: data.distanceKm ?? 1.5,
      });
    });

    return () => {
      socket.disconnect();
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [navigation]);

  async function handleToggle(value: boolean) {
    setIsAvailable(value);
    await api.patch("/suppliers/availability", { isAvailable: value });

    if (value) {
      const { status } = await Location.requestForegroundPermissionsAsync().catch(() => ({ status: "granted" }));
      if (status === "granted") {
        intervalRef.current = setInterval(async () => {
          const location = await Location.getCurrentPositionAsync({}).catch(() => null);
          if (location) {
            await api.patch("/suppliers/location", {
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            });
          }
        }, 8000);
      }
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.status}>{isAvailable ? "You're online" : "You're offline"}</Text>
      <Text style={styles.subtext}>
        {isAvailable ? "Nearby requests will come through automatically." : "Go online to start receiving requests."}
      </Text>

      <Switch
        value={isAvailable}
        onValueChange={handleToggle}
        trackColor={{ false: colors.border, true: colors.brandBlue }}
        style={styles.toggle}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.white },
  status: { fontSize: 24, fontWeight: "700", color: colors.textDark, marginBottom: 8 },
  subtext: { fontSize: 14, color: colors.textGrey, textAlign: "center", marginBottom: 40 },
  toggle: { transform: [{ scaleX: 1.4 }, { scaleY: 1.4 }] },
});
