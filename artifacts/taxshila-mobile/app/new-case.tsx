import { Feather } from "@expo/vector-icons";
import {
  getListCasesQueryKey,
  useCreateCase,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

export default function NewCaseScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [clientName, setClientName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const createMutation = useCreateCase({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCasesQueryKey() });
        router.back();
      },
      onError: () => {
        setError("Failed to create case. Please try again.");
      },
    },
  });

  const handleSubmit = () => {
    if (!clientName.trim() || !phone.trim() || !email.trim()) {
      setError("Name, phone, and email are required");
      return;
    }
    setError("");
    createMutation.mutate({
      data: {
        clientName: clientName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        notes: notes.trim() || undefined,
      },
    });
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: topPad + 16,
        paddingBottom: insets.bottom + 34,
        paddingHorizontal: 16,
      }}
    >
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>New Case</Text>
        <View style={{ width: 22 }} />
      </View>

      <Text style={[styles.label, { color: colors.foreground }]}>Client Name *</Text>
      <TextInput
        style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card }]}
        placeholder="Full name"
        placeholderTextColor={colors.mutedForeground}
        value={clientName}
        onChangeText={setClientName}
      />

      <Text style={[styles.label, { color: colors.foreground }]}>Phone *</Text>
      <TextInput
        style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card }]}
        placeholder="Phone number"
        placeholderTextColor={colors.mutedForeground}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      <Text style={[styles.label, { color: colors.foreground }]}>Email *</Text>
      <TextInput
        style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card }]}
        placeholder="email@example.com"
        placeholderTextColor={colors.mutedForeground}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={[styles.label, { color: colors.foreground }]}>Notes</Text>
      <TextInput
        style={[
          styles.input,
          styles.textarea,
          { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card },
        ]}
        placeholder="Any additional notes..."
        placeholderTextColor={colors.mutedForeground}
        value={notes}
        onChangeText={setNotes}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      {!!error && (
        <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text>
      )}

      <TouchableOpacity
        style={[
          styles.button,
          { backgroundColor: colors.primary },
          createMutation.isPending && { opacity: 0.6 },
        ]}
        onPress={handleSubmit}
        disabled={createMutation.isPending}
        activeOpacity={0.8}
      >
        {createMutation.isPending ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Create Case</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  input: {
    height: 46,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    marginBottom: 16,
  },
  textarea: {
    height: 100,
    paddingTop: 12,
  },
  error: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12 },
  button: {
    height: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
