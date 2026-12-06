import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { api, setAuthToken } from "../api/client";

// Phone OTP login, same pattern as the client app. Verification (truck details,
// ID proof) is a separate onboarding step handled after first login — keep this
// screen focused on getting the driver in, per H2O_INTENT.md Section 5.
export default function LoginScreen({ navigation }: any) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSendOtp() {
    setLoading(true);
    try {
      await api.post("/auth/otp/request", { phone, role: "supplier" });
      setOtpSent(true);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp() {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/otp/verify", { phone, otp, role: "supplier" });
      setAuthToken(data.token);
      navigation.replace("Availability");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>H2O Driver</Text>
      <Text style={styles.tagline}>Deliver trust, one tanker at a time.</Text>

      <TextInput
        style={styles.input}
        placeholder="Phone number"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
        editable={!otpSent}
      />

      {otpSent && (
        <TextInput
          style={styles.input}
          placeholder="6-digit code"
          keyboardType="number-pad"
          maxLength={6}
          value={otp}
          onChangeText={setOtp}
        />
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={otpSent ? handleVerifyOtp : handleSendOtp}
        disabled={loading || !phone}
      >
        <Text style={styles.buttonText}>{otpSent ? "Verify & Continue" : "Send Code"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: colors.white },
  title: { fontSize: 40, fontWeight: "700", color: colors.brandBlue, textAlign: "center" },
  tagline: { fontSize: 15, color: colors.textGrey, textAlign: "center", marginBottom: 48 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
  },
  button: { backgroundColor: colors.brandBlue, borderRadius: 12, padding: 16, alignItems: "center" },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: "600" },
});
