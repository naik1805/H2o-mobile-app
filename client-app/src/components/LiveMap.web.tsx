import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../theme/colors";

interface LiveMapProps {
  location: { latitude: number; longitude: number };
}

export default function LiveMap({ location }: LiveMapProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Live Truck Location (Web Preview)</Text>
      <Text style={styles.coords}>
        Lat: {location.latitude.toFixed(5)}, Lng: {location.longitude.toFixed(5)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    padding: 24,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textDark,
    marginBottom: 8,
  },
  coords: {
    fontSize: 14,
    color: colors.textGrey,
  },
});
