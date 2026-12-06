import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "../screens/LoginScreen";
import RequestWaterScreen from "../screens/RequestWaterScreen";
import TrackingScreen from "../screens/TrackingScreen";
import OrderHistoryScreen from "../screens/OrderHistoryScreen";
import { colors } from "../theme/colors";

const Stack = createNativeStackNavigator();

// MVP screen set only — per H2O_INTENT.md Section 5. Do not add screens
// (ratings, chat, wallet, etc.) beyond what's scoped there.
export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.white },
          headerTintColor: colors.brandBlue,
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="RequestWater" component={RequestWaterScreen} options={{ title: "H2O" }} />
        <Stack.Screen name="Tracking" component={TrackingScreen} options={{ title: "Track Order" }} />
        <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} options={{ title: "History" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
