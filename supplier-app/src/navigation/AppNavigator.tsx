import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "../screens/LoginScreen";
import AvailabilityScreen from "../screens/AvailabilityScreen";
import IncomingRequestScreen from "../screens/IncomingRequestScreen";
import ActiveOrderScreen from "../screens/ActiveOrderScreen";
import EarningsScreen from "../screens/EarningsScreen";
import { colors } from "../theme/colors";

const Stack = createNativeStackNavigator();

// MVP screen set only — per H2O_INTENT.md Section 5.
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
        <Stack.Screen name="Availability" component={AvailabilityScreen} options={{ title: "H2O Driver" }} />
        <Stack.Screen name="IncomingRequest" component={IncomingRequestScreen} options={{ title: "New Request", presentation: "modal" }} />
        <Stack.Screen name="ActiveOrder" component={ActiveOrderScreen} options={{ title: "Deliver" }} />
        <Stack.Screen name="Earnings" component={EarningsScreen} options={{ title: "Earnings" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
