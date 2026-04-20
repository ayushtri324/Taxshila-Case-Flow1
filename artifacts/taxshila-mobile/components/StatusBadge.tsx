import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

type CaseStatus =
  | "new"
  | "interested"
  | "not_interested"
  | "not_picking"
  | "converted"
  | "not_converted";

const STATUS_LABELS: Record<CaseStatus, string> = {
  new: "New",
  interested: "Interested",
  not_interested: "Not Interested",
  not_picking: "Not Picking",
  converted: "Converted",
  not_converted: "Not Converted",
};

interface StatusBadgeProps {
  status: CaseStatus | string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const colors = useColors();

  const getColors = () => {
    switch (status as CaseStatus) {
      case "new":
        return { bg: "#eff6ff", text: "#1d4ed8" };
      case "interested":
        return { bg: "#f0fdf4", text: "#15803d" };
      case "not_interested":
        return { bg: "#fef2f2", text: "#b91c1c" };
      case "not_picking":
        return { bg: "#fffbeb", text: "#b45309" };
      case "converted":
        return { bg: "#dcfce7", text: "#15803d" };
      case "not_converted":
        return { bg: "#fee2e2", text: "#991b1b" };
      default:
        return { bg: colors.muted, text: colors.mutedForeground };
    }
  };

  const { bg, text } = getColors();
  const label = STATUS_LABELS[status as CaseStatus] ?? status;

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
});
