import { Feather } from "@expo/vector-icons";
import {
  getGetCaseQueryKey,
  getListCasesQueryKey,
  useAddFollowUp,
  useGetCase,
  useListUsers,
  useUpdateCase,
  useAssignCase,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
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
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

const STATUSES = [
  { value: "new", label: "New" },
  { value: "interested", label: "Interested" },
  { value: "not_interested", label: "Not Interested" },
  { value: "not_picking", label: "Not Picking Call" },
  { value: "converted", label: "Converted" },
  { value: "not_converted", label: "Not Converted" },
];

export default function CaseDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const caseId = parseInt(id as string, 10);
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const queryClient = useQueryClient();

  const [showFollowUp, setShowFollowUp] = useState(false);
  const [followUpDate, setFollowUpDate] = useState("");
  const [remarks, setRemarks] = useState("");
  const [showAssign, setShowAssign] = useState(false);

  const { data: caseData, isLoading } = useGetCase(caseId, {
    query: { enabled: !!caseId, queryKey: getGetCaseQueryKey(caseId) },
  });

  const { data: users } = useListUsers({ query: { enabled: isAdmin } });
  const agents = (users ?? []).filter((u) => u.role === "agent");

  const updateMutation = useUpdateCase({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCaseQueryKey(caseId) });
        queryClient.invalidateQueries({ queryKey: getListCasesQueryKey() });
      },
    },
  });

  const assignMutation = useAssignCase({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCaseQueryKey(caseId) });
        setShowAssign(false);
      },
    },
  });

  const followUpMutation = useAddFollowUp({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCaseQueryKey(caseId) });
        setShowFollowUp(false);
        setFollowUpDate("");
        setRemarks("");
      },
    },
  });

  const handleStatusChange = (newStatus: string) => {
    Alert.alert(
      "Update Status",
      `Change status to "${STATUSES.find((s) => s.value === newStatus)?.label}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () =>
            updateMutation.mutate({ id: caseId, data: { status: newStatus } }),
        },
      ]
    );
  };

  const handleAddFollowUp = () => {
    if (!followUpDate.trim() || !remarks.trim()) {
      Alert.alert("Error", "Both date and remarks are required");
      return;
    }
    followUpMutation.mutate({
      id: caseId,
      data: { followUpDate: followUpDate.trim(), remarks: remarks.trim() },
    });
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!caseData) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>Case not found</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: topPad + 16,
        paddingBottom: insets.bottom + 34,
        paddingHorizontal: 16,
      }}
    >
      {/* Back + title */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>Case Detail</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Client info card */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.clientName, { color: colors.foreground }]}>
            {caseData.clientName}
          </Text>
          <StatusBadge status={caseData.status} />
        </View>

        <InfoRow icon="phone" text={caseData.phone} colors={colors} />
        <InfoRow icon="mail" text={caseData.email} colors={colors} />
        {caseData.notes && (
          <InfoRow icon="file-text" text={caseData.notes} colors={colors} />
        )}
        {caseData.assignedAgent && (
          <InfoRow
            icon="user"
            text={`Assigned: ${caseData.assignedAgent.name}`}
            colors={colors}
          />
        )}
      </View>

      {/* Status update */}
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        Update Status
      </Text>
      <View style={styles.statusGrid}>
        {STATUSES.map((s) => (
          <TouchableOpacity
            key={s.value}
            style={[
              styles.statusBtn,
              {
                backgroundColor:
                  caseData.status === s.value ? colors.primary : colors.muted,
                borderColor:
                  caseData.status === s.value ? colors.primary : colors.border,
              },
            ]}
            onPress={() => handleStatusChange(s.value)}
            disabled={caseData.status === s.value || updateMutation.isPending}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.statusBtnText,
                {
                  color:
                    caseData.status === s.value ? "#fff" : colors.foreground,
                },
              ]}
            >
              {s.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Admin: Assign */}
      {isAdmin && (
        <>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Assignment
          </Text>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={() => setShowAssign(true)}
            activeOpacity={0.7}
          >
            <Feather name="user-check" size={18} color={colors.primary} />
            <Text style={[styles.actionBtnText, { color: colors.foreground }]}>
              {caseData.assignedAgent
                ? `Reassign (${caseData.assignedAgent.name})`
                : "Assign to Agent"}
            </Text>
          </TouchableOpacity>
        </>
      )}

      {/* Follow-ups */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Follow-ups ({caseData.followUps.length})
        </Text>
        <TouchableOpacity
          style={[styles.smallBtn, { backgroundColor: colors.primary }]}
          onPress={() => setShowFollowUp(true)}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={14} color="#fff" />
          <Text style={styles.smallBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      {caseData.followUps.length === 0 && (
        <Text style={[styles.emptyFollowUp, { color: colors.mutedForeground }]}>
          No follow-ups yet
        </Text>
      )}

      {caseData.followUps.map((fu, idx) => (
        <View
          key={fu.id ?? idx}
          style={[
            styles.followUpCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.followUpHeader}>
            <Feather name="calendar" size={14} color={colors.primary} />
            <Text style={[styles.followUpDate, { color: colors.primary }]}>
              {fu.followUpDate}
            </Text>
          </View>
          <Text style={[styles.followUpRemarks, { color: colors.foreground }]}>
            {fu.remarks}
          </Text>
        </View>
      ))}

      {/* Follow-up Modal */}
      <Modal
        visible={showFollowUp}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowFollowUp(false)}
      >
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              Add Follow-Up
            </Text>
            <TouchableOpacity onPress={() => setShowFollowUp(false)}>
              <Feather name="x" size={22} color={colors.foreground} />
            </TouchableOpacity>
          </View>
          <View style={styles.modalBody}>
            <Text style={[styles.label, { color: colors.foreground }]}>Follow-Up Date</Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card }]}
              placeholder="e.g. 2026-05-01 or tomorrow"
              placeholderTextColor={colors.mutedForeground}
              value={followUpDate}
              onChangeText={setFollowUpDate}
            />
            <Text style={[styles.label, { color: colors.foreground }]}>Remarks</Text>
            <TextInput
              style={[
                styles.input,
                styles.textarea,
                { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card },
              ]}
              placeholder="What was discussed..."
              placeholderTextColor={colors.mutedForeground}
              value={remarks}
              onChangeText={setRemarks}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <TouchableOpacity
              style={[
                styles.createBtn,
                { backgroundColor: colors.primary },
                followUpMutation.isPending && { opacity: 0.6 },
              ]}
              onPress={handleAddFollowUp}
              disabled={followUpMutation.isPending}
              activeOpacity={0.8}
            >
              {followUpMutation.isPending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.createBtnText}>Add Follow-Up</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Assign Modal */}
      <Modal
        visible={showAssign}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAssign(false)}
      >
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              Assign to Agent
            </Text>
            <TouchableOpacity onPress={() => setShowAssign(false)}>
              <Feather name="x" size={22} color={colors.foreground} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalBody}>
            <TouchableOpacity
              style={[
                styles.agentOption,
                { borderColor: colors.border },
                caseData.assignedTo == null && {
                  backgroundColor: colors.primary + "15",
                },
              ]}
              onPress={() =>
                assignMutation.mutate({ id: caseId, data: { agentId: null } })
              }
            >
              <Text style={[styles.agentOptionText, { color: colors.foreground }]}>
                Unassign
              </Text>
              {caseData.assignedTo == null && (
                <Feather name="check" size={16} color={colors.primary} />
              )}
            </TouchableOpacity>

            {agents.map((agent) => (
              <TouchableOpacity
                key={agent.id}
                style={[
                  styles.agentOption,
                  { borderColor: colors.border },
                  caseData.assignedTo === agent.id && {
                    backgroundColor: colors.primary + "15",
                  },
                ]}
                onPress={() =>
                  assignMutation.mutate({
                    id: caseId,
                    data: { agentId: agent.id },
                  })
                }
              >
                <View>
                  <Text
                    style={[styles.agentOptionText, { color: colors.foreground }]}
                  >
                    {agent.name}
                  </Text>
                  <Text
                    style={[styles.agentOptionEmail, { color: colors.mutedForeground }]}
                  >
                    {agent.email}
                  </Text>
                </View>
                {caseData.assignedTo === agent.id && (
                  <Feather name="check" size={16} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}

function InfoRow({ icon, text, colors }: any) {
  return (
    <View style={styles.infoRow}>
      <Feather name={icon} size={14} color={colors.mutedForeground} />
      <Text style={[styles.infoText, { color: colors.mutedForeground }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  screenTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  card: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  clientName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    flex: 1,
    marginRight: 10,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  infoText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 20,
  },
  statusGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  statusBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusBtnText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  actionBtnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  smallBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  smallBtnText: { color: "#fff", fontSize: 12, fontFamily: "Inter_500Medium" },
  followUpCard: {
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  followUpHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  followUpDate: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  followUpRemarks: { fontSize: 14, fontFamily: "Inter_400Regular" },
  emptyFollowUp: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    fontStyle: "italic",
    marginBottom: 16,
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
  textarea: { height: 100, paddingTop: 12 },
  createBtn: {
    height: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  createBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  agentOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
  },
  agentOptionText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  agentOptionEmail: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});
