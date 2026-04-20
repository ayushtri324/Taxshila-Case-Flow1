import { Feather } from "@expo/vector-icons";
import { useChangePassword } from "@workspace/api-client-react";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

interface MenuItemProps {
  icon: string;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

function MenuItem({ icon, label, onPress, destructive }: MenuItemProps) {
  const colors = useColors();
  const color = destructive ? colors.destructive : colors.foreground;

  return (
    <TouchableOpacity
      style={[styles.menuItem, { borderBottomColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Feather name={icon as any} size={20} color={color} />
      <Text style={[styles.menuLabel, { color }]}>{label}</Text>
      {!destructive && (
        <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
      )}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const router = useRouter();

  const [showPwModal, setShowPwModal] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwError, setPwError] = useState("");

  const changePwMutation = useChangePassword({
    mutation: {
      onSuccess: () => {
        Alert.alert("Success", "Password updated successfully.");
        setShowPwModal(false);
        setCurrentPw(""); setNewPw(""); setConfirmPw(""); setPwError("");
      },
      onError: (err: any) => {
        setPwError(err?.error || "Failed to update password");
      },
    },
  });

  const handleChangePw = () => {
    if (!currentPw || !newPw || !confirmPw) { setPwError("All fields are required"); return; }
    if (newPw !== confirmPw) { setPwError("New passwords do not match"); return; }
    if (newPw.length < 6) { setPwError("Password must be at least 6 characters"); return; }
    setPwError("");
    changePwMutation.mutate({ data: { currentPassword: currentPw, newPassword: newPw } });
  };

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/login");
        },
      },
    ]);
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: topPad + 24,
        paddingBottom: insets.bottom + 34,
      }}
    >
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>
            {user?.name?.charAt(0).toUpperCase() ?? "U"}
          </Text>
        </View>
        <Text style={[styles.name, { color: colors.foreground }]}>
          {user?.name}
        </Text>
        <Text style={[styles.email, { color: colors.mutedForeground }]}>
          {user?.email}
        </Text>
        <View style={[styles.roleBadge, { backgroundColor: colors.primary + "20" }]}>
          <Text style={[styles.roleText, { color: colors.primary }]}>
            {user?.role === "admin" ? "Administrator" : "Agent"}
          </Text>
        </View>
      </View>

      {/* Menu */}
      <View
        style={[
          styles.menuGroup,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        {user?.role === "admin" && (
          <MenuItem
            icon="users"
            label="Manage Agents"
            onPress={() => router.push("/(tabs)/agents")}
          />
        )}
        <MenuItem
          icon="briefcase"
          label="My Cases"
          onPress={() => router.push("/(tabs)/cases")}
        />
        <MenuItem
          icon="lock"
          label="Change Password"
          onPress={() => setShowPwModal(true)}
        />
      </View>

      <View
        style={[
          styles.menuGroup,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            marginTop: 16,
          },
        ]}
      >
        <MenuItem
          icon="log-out"
          label="Sign Out"
          onPress={handleLogout}
          destructive
        />
      </View>

      <Modal
        visible={showPwModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPwModal(false)}
      >
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Change Password</Text>
            <TouchableOpacity onPress={() => { setShowPwModal(false); setCurrentPw(""); setNewPw(""); setConfirmPw(""); setPwError(""); }}>
              <Feather name="x" size={22} color={colors.foreground} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalBody} keyboardShouldPersistTaps="handled">
            <Text style={[styles.label, { color: colors.foreground }]}>Current Password</Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card }]}
              placeholder="••••••••"
              placeholderTextColor={colors.mutedForeground}
              value={currentPw}
              onChangeText={setCurrentPw}
              secureTextEntry
            />
            <Text style={[styles.label, { color: colors.foreground }]}>New Password</Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card }]}
              placeholder="••••••••"
              placeholderTextColor={colors.mutedForeground}
              value={newPw}
              onChangeText={setNewPw}
              secureTextEntry
            />
            <Text style={[styles.label, { color: colors.foreground }]}>Confirm New Password</Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card }]}
              placeholder="••••••••"
              placeholderTextColor={colors.mutedForeground}
              value={confirmPw}
              onChangeText={setConfirmPw}
              secureTextEntry
            />
            {!!pwError && (
              <Text style={[styles.pwError, { color: colors.destructive }]}>{pwError}</Text>
            )}
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: colors.primary }, changePwMutation.isPending && { opacity: 0.6 }]}
              onPress={handleChangePw}
              disabled={changePwMutation.isPending}
              activeOpacity={0.8}
            >
              {changePwMutation.isPending
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.saveBtnText}>Update Password</Text>
              }
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      <Text style={[styles.version, { color: colors.mutedForeground }]}>
        Taxshila v1.0 • {user?.role === "admin" ? "Admin" : "Agent"} Portal
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  avatarSection: {
    alignItems: "center",
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  avatarText: {
    color: "#fff",
    fontSize: 32,
    fontFamily: "Inter_700Bold",
  },
  name: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 10,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  roleText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  menuGroup: {
    marginHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 15,
    gap: 14,
    borderBottomWidth: 1,
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  version: {
    textAlign: "center",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 32,
  },
  modal: { flex: 1, paddingTop: 20 },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    marginBottom: 20,
  },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  modalBody: { paddingHorizontal: 20 },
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
  pwError: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12 },
  saveBtn: {
    height: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    marginBottom: 32,
  },
  saveBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
