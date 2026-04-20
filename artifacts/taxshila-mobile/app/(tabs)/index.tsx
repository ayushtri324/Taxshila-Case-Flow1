import { Feather } from "@expo/vector-icons";
import {
  useGetDashboardSummary,
  useListCases,
} from "@workspace/api-client-react";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CaseCard } from "@/components/CaseCard";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

interface StatCardProps {
  label: string;
  value: number;
  color: string;
  icon: string;
}

function StatCard({ label, value, color, icon }: StatCardProps) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.statCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={[styles.statIcon, { backgroundColor: color + "20" }]}>
        <Feather name={icon as any} size={18} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.foreground }]}>
        {value}
      </Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
    </View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const { data: summary, isLoading: summaryLoading, refetch: refetchSummary } =
    useGetDashboardSummary({ query: { enabled: isAdmin } });

  const { data: cases, isLoading: casesLoading, refetch: refetchCases } =
    useListCases(
      { agentId: isAdmin ? undefined : user?.id },
      { query: { enabled: !isAdmin } }
    );

  const isLoading = isAdmin ? summaryLoading : casesLoading;

  const handleRefresh = () => {
    if (isAdmin) refetchSummary();
    else refetchCases();
  };

  const topPad =
    insets.top + (Platform.OS === "web" ? 67 : 0);

  if (isAdmin) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: insets.bottom + 34 }}
        refreshControl={
          <RefreshControl refreshing={summaryLoading} onRefresh={handleRefresh} />
        }
      >
        <Text style={[styles.greeting, { color: colors.foreground }]}>
          Good day, {user?.name}
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Here's your operations overview
        </Text>

        {summaryLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : summary ? (
          <>
            <View style={styles.statsGrid}>
              <StatCard
                label="Total Cases"
                value={summary.totalCases}
                color="#2563eb"
                icon="briefcase"
              />
              <StatCard
                label="New"
                value={summary.newCases}
                color="#64748b"
                icon="plus-circle"
              />
              <StatCard
                label="Interested"
                value={summary.interestedCases}
                color="#22c55e"
                icon="thumbs-up"
              />
              <StatCard
                label="Converted"
                value={summary.convertedCases}
                color="#16a34a"
                icon="check-circle"
              />
              <StatCard
                label="Not Interested"
                value={summary.notInterestedCases}
                color="#ef4444"
                icon="thumbs-down"
              />
              <StatCard
                label="Not Picking"
                value={summary.notPickingCases}
                color="#f59e0b"
                icon="phone-missed"
              />
            </View>

            <View
              style={[
                styles.agentCard,
                { backgroundColor: colors.primary, marginHorizontal: 16 },
              ]}
            >
              <Feather name="users" size={24} color="#fff" />
              <View style={{ marginLeft: 14 }}>
                <Text
                  style={{ color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold" }}
                >
                  {summary.totalAgents}
                </Text>
                <Text
                  style={{
                    color: "rgba(255,255,255,0.8)",
                    fontSize: 13,
                    fontFamily: "Inter_400Regular",
                  }}
                >
                  Active Agents
                </Text>
              </View>
            </View>
          </>
        ) : null}
      </ScrollView>
    );
  }

  // Agent view — show their cases
  return (
    <FlatList
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: topPad + 16,
        paddingBottom: insets.bottom + 34,
      }}
      refreshControl={
        <RefreshControl refreshing={casesLoading} onRefresh={handleRefresh} />
      }
      ListHeaderComponent={
        <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
          <Text style={[styles.greeting, { color: colors.foreground }]}>
            My Cases
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {cases?.length ?? 0} assigned to you
          </Text>
        </View>
      }
      data={cases ?? []}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => <CaseCard item={item} />}
      ListEmptyComponent={
        !casesLoading ? (
          <View style={styles.empty}>
            <Feather name="inbox" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No cases assigned to you
            </Text>
          </View>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  greeting: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 4,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  statCard: {
    width: "46%",
    margin: "2%",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  statValue: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  agentCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  empty: {
    alignItems: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
});
