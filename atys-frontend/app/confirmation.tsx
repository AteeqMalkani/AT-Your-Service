import React from "react";
import { StyleSheet, Text, View, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";

// 1. Strong TypeScript interface for search parameters
type SearchParams = {
  title?: string;
  message?: string;
  status?: string;
};

export default function ConfirmationScreen() {
  const { title, message, status } = useLocalSearchParams<SearchParams>();

  const handleStartNewRequest = () => {
    router.replace("/");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Visual Header */}
        <View style={styles.iconCircle}>
          <Text
            style={styles.icon}
            accessibilityRole="image"
            aria-label="Success checkmark"
          >
            ✅
          </Text>
        </View>

        <Text style={styles.heading}>Request Launched!</Text>

        {/* Dynamic Title with Fallback */}
        <Text style={styles.title}>
          {typeof title === "string" ? title : "Your Request"}
        </Text>

        {/* Status Card */}
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>Status</Text>
          <Text style={styles.statusValue}>
            {typeof status === "string" && status.trim() !== ""
              ? status
              : "Finding providers..."}
          </Text>
        </View>

        {/* Dynamic Message with Fallback */}
        {message ? (
          <Text style={styles.message}>
            {Array.isArray(message) ? message.join(" ") : message}
          </Text>
        ) : null}

        {/* Footer & Action Area */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            You can now close this screen. We will notify you once a provider is
            found.
          </Text>

          {/* 2. Replaced text onPress with an accessible Pressable button */}
          <Pressable
            onPress={handleStartNewRequest}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Start New Request"
          >
            <Text style={styles.buttonText}>Start New Request</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#e6f7ff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  icon: {
    fontSize: 40,
  },
  heading: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1a1a1a",
    marginBottom: 8,
    textAlign: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "500",
    color: "#666666",
    marginBottom: 32,
    textAlign: "center",
  },
  statusCard: {
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    padding: 16,
    width: "100%",
    alignItems: "center",
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#eeeeee",
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#999999",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  statusValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#007AFF",
  },
  message: {
    fontSize: 16,
    color: "#444444",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 48,
  },
  footer: {
    width: "100%",
    alignItems: "center",
  },
  footerText: {
    fontSize: 14,
    color: "#999999",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  button: {
    width: "100%",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 10,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
});
