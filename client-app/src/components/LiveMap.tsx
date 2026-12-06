import React from "react";
import { StyleSheet } from "react-native";
import MapView, { Marker } from "react-native-maps";

interface LiveMapProps {
  location: { latitude: number; longitude: number };
}

export default function LiveMap({ location }: LiveMapProps) {
  return (
    <MapView
      style={styles.map}
      region={{
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }}
    >
      <Marker coordinate={location} title="Your truck" />
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
});
