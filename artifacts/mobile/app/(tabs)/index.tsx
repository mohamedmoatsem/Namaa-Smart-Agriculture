import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { useGetDashboardSummary, useGetDashboardActivity } from "@workspace/api-client-react";

const SEVERITY_COLORS: Record<string, string> = {
  healthy: "#2E7D32",
  mild: "#F57C00",
  moderate: "#E65100",
  severe: "#C62828",
};

const ACTIVITY_ICONS: Record<string, string> = {
  crop_health_check: "activity",
  irrigation_log: "droplet",
  satellite_scan: "radio",
  farm_added: "map",
};

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();

  const { data: summary, isLoading: summaryLoading, refetch: refetchSummary } = useGetDashboardSummary();
  const { data: activities, isLoading: activityLoading, refetch: refetchActivity } = useGetDashboardActivity({ limit: 8 });

  const isLoading = summaryLoading || activityLoading;
  const refresh = () => { refetchSummary(); refetchActivity(); };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const styles = makeStyles(colors);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} tintColor={colors.primary} />}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 84 + 34 : 80 }}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.name?.split(" ")[0]}</Text>
            <Text style={styles.date}>{new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })}</Text>
          </View>
          {user?.subscriptionTier === "premium" && (
            <View style={styles.premiumBadge}>
              <Feather name="star" size={12} color={colors.accent} />
              <Text style={styles.premiumText}>Premium</Text>
            </View>
          )}
        </View>

        {isLoading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <>
            {/* Stats Grid */}
            <View style={styles.statsGrid}>
              <StatCard
                label="Total Farms"
                value={String(summary?.totalFarms ?? 0)}
                icon="map"
                color={colors.primary}
                colors={colors}
              />
              <StatCard
                label="Area (ha)"
                value={String(summary?.totalAreaHectares ?? 0)}
                icon="maximize"
                color="#1565C0"
                colors={colors}
              />
              <StatCard
                label="Health Checks"
                value={String(summary?.cropHealthChecksThisMonth ?? 0)}
                icon="activity"
                color={summary?.farmsWithIssues ?? 0 > 0 ? "#E65100" : colors.primary}
                colors={colors}
              />
              <StatCard
                label="Irrigations"
                value={String(summary?.irrigationLogsThisMonth ?? 0)}
                icon="droplet"
                color="#1565C0"
                colors={colors}
              />
            </View>

            {/* Alert Banner */}
            {summary?.recentDisease && (
              <View style={[styles.alertBanner, { backgroundColor: "#FFF3E0" }]}>
                <Feather name="alert-triangle" size={16} color="#E65100" />
                <Text style={styles.alertText}>
                  Recent: <Text style={{ fontFamily: "Inter_600SemiBold" }}>{summary.recentDisease.split("(")[0]?.trim()}</Text>
                </Text>
              </View>
            )}

            {/* Quick Actions */}
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.actionsRow}>
              <ActionButton label="Analyze Crop" icon="camera" color={colors.primary} onPress={() => router.push("/(tabs)/clinic")} colors={colors} />
              <ActionButton label="Irrigate" icon="droplet" color="#1565C0" onPress={() => router.push("/(tabs)/irrigation")} colors={colors} />
              <ActionButton label="Add Farm" icon="plus" color="#2E7D32" onPress={() => router.push("/farms/new")} colors={colors} />
            </View>

            {/* Recent Activity */}
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            {(activities?.length ?? 0) === 0 ? (
              <View style={styles.emptyActivity}>
                <Feather name="clock" size={32} color={colors.mutedForeground} />
                <Text style={styles.emptyText}>No activity yet</Text>
                <Text style={styles.emptySubtext}>Start by analyzing a crop or adding a farm</Text>
              </View>
            ) : (
              <View style={styles.activityList}>
                {activities?.map((item) => (
                  <View key={item.id} style={styles.activityItem}>
                    <View style={[styles.activityIcon, { backgroundColor: item.severity ? (SEVERITY_COLORS[item.severity] ?? colors.primary) + "20" : colors.secondary }]}>
                      <Feather
                        name={(ACTIVITY_ICONS[item.type] ?? "clock") as any}
                        size={16}
                        color={item.severity ? (SEVERITY_COLORS[item.severity] ?? colors.primary) : colors.primary}
                      />
                    </View>
                    <View style={styles.activityContent}>
                      <Text style={styles.activityTitle}>{item.title}</Text>
                      <Text style={styles.activityDesc} numberOfLines={1}>{item.description}</Text>
                      <Text style={styles.activityTime}>
                        {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </Text>
                    </View>
                    {item.severity && (
                      <View style={[styles.severityDot, { backgroundColor: SEVERITY_COLORS[item.severity] ?? colors.primary }]} />
                    )}
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function StatCard({ label, value, icon, color, colors }: { label: string; value: string; icon: string; color: string; colors: any }) {
  return (
    <View style={[statStyles.card, { backgroundColor: colors.card }]}>
      <View style={[statStyles.iconBox, { backgroundColor: color + "15" }]}>
        <Feather name={icon as any} size={18} color={color} />
      </View>
      <Text style={[statStyles.value, { color: colors.foreground }]}>{value}</Text>
      <Text style={[statStyles.label, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function ActionButton({ label, icon, color, onPress, colors }: { label: string; icon: string; color: string; onPress: () => void; colors: any }) {
  return (
    <TouchableOpacity style={[actionStyles.button, { backgroundColor: color }]} onPress={onPress} activeOpacity={0.85}>
      <Feather name={icon as any} size={20} color="#fff" />
      <Text style={actionStyles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

const statStyles = StyleSheet.create({
  card: {
    width: "47%",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  value: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  label: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});

const actionStyles = StyleSheet.create({
  button: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    gap: 6,
  },
  label: {
    color: "#fff",
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
});

function makeStyles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: { flex: 1 },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    greeting: {
      fontSize: 22,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    date: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 2,
    },
    premiumBadge: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.premiumBg,
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 5,
      gap: 4,
    },
    premiumText: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
      color: colors.accent,
    },
    loader: {
      paddingTop: 60,
      alignItems: "center",
    },
    statsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      marginBottom: 4,
    },
    alertBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginHorizontal: 20,
      marginBottom: 16,
      borderRadius: 10,
      padding: 12,
    },
    alertText: {
      flex: 1,
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: "#BF360C",
    },
    sectionTitle: {
      fontSize: 16,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      paddingHorizontal: 20,
      marginBottom: 12,
    },
    actionsRow: {
      flexDirection: "row",
      gap: 10,
      paddingHorizontal: 20,
      marginBottom: 24,
    },
    emptyActivity: {
      alignItems: "center",
      paddingVertical: 40,
    },
    emptyText: {
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      marginTop: 12,
    },
    emptySubtext: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 4,
      textAlign: "center",
      paddingHorizontal: 40,
    },
    activityList: {
      paddingHorizontal: 20,
      gap: 8,
    },
    activityItem: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 12,
      gap: 12,
    },
    activityIcon: {
      width: 38,
      height: 38,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    activityContent: {
      flex: 1,
    },
    activityTitle: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    activityDesc: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 1,
    },
    activityTime: {
      fontSize: 11,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 2,
    },
    severityDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
  });
}
