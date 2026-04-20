import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { StatusBadge } from "./StatusBadge";

interface Case {
  id: number;
  clientName: string;
  phone: string;
  email: string;
  status: string;
  assignedAgent?: { name: string } | null;
  followUps: any[];
  updatedAt: string;
}

interface CaseCardProps {
  item: Case;
  showAgent?: boolean;
}

export function CaseCard({ item, showAgent = false }: CaseCardProps) {
  const colors = useColors();
  const router = useRouter();

  const styles = StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 16,
      marginHorizontal: 16,
      marginVertical: 6,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 10,
    },
    name: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      flex: 1,
      marginRight: 8,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 4,
    },
    meta: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    footer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 10,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    agentText: {
      fontSize: 12,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    followUpBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    followUpText: {
      fontSize: 12,
      fontFamily: "Inter_500Medium",
      color: colors.primary,
    },
  });

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/case/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text style={styles.name}>{item.clientName}</Text>
        <StatusBadge status={item.status} />
      </View>

      <View style={styles.row}>
        <Feather name="phone" size={13} color={colors.mutedForeground} />
        <Text style={styles.meta}>{item.phone}</Text>
      </View>

      <View style={styles.row}>
        <Feather name="mail" size={13} color={colors.mutedForeground} />
        <Text style={styles.meta}>{item.email}</Text>
      </View>

      <View style={styles.footer}>
        {showAgent ? (
          <Text style={styles.agentText}>
            {item.assignedAgent ? `Agent: ${item.assignedAgent.name}` : "Unassigned"}
          </Text>
        ) : (
          <Text style={styles.agentText}>
            {new Date(item.updatedAt).toLocaleDateString()}
          </Text>
        )}

        {item.followUps.length > 0 && (
          <View style={styles.followUpBadge}>
            <Feather name="calendar" size={12} color={colors.primary} />
            <Text style={styles.followUpText}>
              {item.followUps.length} follow-up{item.followUps.length > 1 ? "s" : ""}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
