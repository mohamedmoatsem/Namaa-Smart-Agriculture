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
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/context/AuthContext";
import { useGetDashboardSummary, useGetDashboardActivity } from "@workspace/api-client-react";

const SEVERITY_COLOR: Record<string, string> = {
  healthy: "#16A34A",
  mild: "#D97706",
  moderate: "#EA580C",
  severe: "#DC2626",
};

const ACTIVITY_ICON: Record<string, string> = {
  crop_health_check: "activity",
  irrigation_log: "droplet",
  satellite_scan: "radio",
  farm_added: "map",
};

const QUICK_ACTIONS = [
  { key: "analyzeCrop", icon: "camera", route: "/(tabs)/clinic", gradient: ["#1B5E20", "#2E7D32"] as [string, string] },
  { key: "irrigate", icon: "droplet", route: "/(tabs)/irrigation", gradient: ["#1565C0", "#1976D2"] as [string, string] },
  { key: "addFarm", icon: "plus", route: "/farms/new", gradient: ["#6A1B9A", "#8E24AA"] as [string, string] },
];

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const { t, isRTL } = useTranslation();

  const { data: summary, isLoading: sumLoading, refetch: refetchSum } = useGetDashboardSummary();
  const { data: activities, isLoading: actLoading, refetch: refetchAct } = useGetDashboardActivity({ limit: 8 });

  const isLoading = sumLoading || actLoading;
  const refresh = () => { refetchSum(); refetchAct(); };
  const firstName = user?.name?.split(" ")[0] ?? "";
  const textAlign = isRTL ? "right" : "left";
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const stats = [
    { label: t("totalFarms"), value: summary?.totalFarms ?? 0, icon: "map", color: "#2E7D32" },
    { label: t("areaHa"), value: summary?.totalAreaHectares ?? 0, icon: "maximize-2", color: "#1565C0" },
    { label: t("healthChecks"), value: summary?.cropHealthChecksThisMonth ?? 0, icon: "activity", color: (summary?.farmsWithIssues ?? 0) > 0 ? "#DC2626" : "#2E7D32" },
    { label: t("irrigations"), value: summary?.irrigationLogsThisMonth ?? 0, icon: "droplet", color: "#0277BD" },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} tintColor="#fff" />}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 84 + 24 : 90 }}
      >
        {/* ── Gradient header ── */}
        <LinearGradient colors={["#1A4D1E", "#2E7D32"]} style={{ paddingTop: topPadding + 12, paddingBottom: 68, paddingHorizontal: 20 }}>
          <View style={[{ flexDirection: isRTL ? "row-reverse" : "row", justifyContent: "space-between", alignItems: "flex-start" }]}>
            <View style={{ alignItems: isRTL ? "flex-end" : "flex-start" }}>
              <Text style={[styles.greetingSmall, { textAlign }]}>{t("greeting")}</Text>
              <Text style={[styles.greetingName, { textAlign }]}>{firstName} 👋</Text>
              <Text style={[styles.greetingDate, { textAlign }]}>
                {new Date().toLocaleDateString(isRTL ? "ar-SD" : "en-US", { weekday: "long", day: "numeric", month: "long" })}
              </Text>
            </View>
            {user?.subscriptionTier === "premium" && (
              <View style={styles.premiumPill}>
                <Feather name="star" size={11} color="#FCD34D" />
                <Text style={styles.premiumPillText}>{t("premiumPlan")}</Text>
              </View>
            )}
          </View>
        </LinearGradient>

        {/* ── Stats card (overlaps gradient) ── */}
        <View style={styles.statsCard}>
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ paddingVertical: 32 }} />
          ) : (
            <View style={styles.statsGrid}>
              {stats.map((s) => (
                <View key={s.label} style={styles.statItem}>
                  <View style={[styles.statIconBox, { backgroundColor: s.color + "18" }]}>
                    <Feather name={s.icon as any} size={20} color={s.color} />
                  </View>
                  <Text style={[styles.statValue, { color: colors.foreground }]}>{String(s.value)}</Text>
                  <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* ── Alert banner ── */}
        {summary?.recentDisease && (
          <View style={[styles.alertBanner, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
            <View style={styles.alertIcon}>
              <Feather name="alert-triangle" size={16} color="#EA580C" />
            </View>
            <Text style={[styles.alertText, { textAlign }]}>
              {t("recent")}: <Text style={{ fontFamily: "Inter_600SemiBold" }}>{summary.recentDisease.split("(")[0]?.trim()}</Text>
            </Text>
          </View>
        )}

        {/* ── Quick actions ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, textAlign }]}>{t("quickActions")}</Text>
          <View style={[styles.actionsRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
            {QUICK_ACTIONS.map(({ key, icon, route, gradient }) => (
              <TouchableOpacity
                key={key}
                style={styles.actionCard}
                onPress={() => router.push(route as any)}
                activeOpacity={0.85}
              >
                <LinearGradient colors={gradient} style={styles.actionGradient}>
                  <Feather name={icon as any} size={22} color="#fff" />
                </LinearGradient>
                <Text style={[styles.actionLabel, { color: colors.foreground }]}>{t(key as any)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Activity feed ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, textAlign }]}>{t("recentActivity")}</Text>
          {(activities?.length ?? 0) === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
              <View style={[styles.emptyIconBox, { backgroundColor: colors.secondary }]}>
                <Feather name="clock" size={28} color={colors.mutedForeground} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{t("noActivityYet")}</Text>
              <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>{t("noActivitySubtext")}</Text>
            </View>
          ) : (
            <View style={[styles.activityCard, { backgroundColor: colors.card }]}>
              {activities?.map((item, idx) => {
                const sColor = item.severity ? (SEVERITY_COLOR[item.severity] ?? colors.primary) : colors.primary;
                const isLast = idx === (activities?.length ?? 0) - 1;
                return (
                  <View key={item.id} style={[styles.activityRow, { flexDirection: isRTL ? "row-reverse" : "row" }, !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                    {/* Timeline dot + line */}
                    <View style={styles.timelineCol}>
                      <View style={[styles.timelineDot, { backgroundColor: sColor }]} />
                      {!isLast && <View style={[styles.timelineLine, { backgroundColor: colors.border }]} />}
                    </View>
                    {/* Content */}
                    <View style={[styles.activityContent, { alignItems: isRTL ? "flex-end" : "flex-start" }]}>
                      <Text style={[styles.activityTitle, { color: colors.foreground, textAlign }]}>{item.title}</Text>
                      <Text style={[styles.activityDesc, { color: colors.mutedForeground, textAlign }]} numberOfLines={1}>{item.description}</Text>
                      <View style={[styles.activityMeta, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                        <Feather name="clock" size={11} color={colors.mutedForeground} />
                        <Text style={[styles.activityTime, { color: colors.mutedForeground }]}>
                          {new Date(item.createdAt).toLocaleDateString(isRTL ? "ar-SD" : "en-US", { month: "short", day: "numeric" })}
                        </Text>
                      </View>
                    </View>
                    {/* Severity badge */}
                    {item.severity && item.severity !== "healthy" && (
                      <View style={[styles.severityBadge, { backgroundColor: sColor + "18" }]}>
                        <View style={[styles.severityDot, { backgroundColor: sColor }]} />
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  greetingSmall: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.75)" },
  greetingName: { fontSize: 26, fontFamily: "Inter_700Bold", color: "#fff", marginTop: 2 },
  greetingDate: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.65)", marginTop: 2 },
  premiumPill: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: "rgba(255,255,255,0.18)", borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  premiumPillText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#FCD34D" },

  statsCard: {
    marginHorizontal: 20, marginTop: -40,
    backgroundColor: "#fff", borderRadius: 18,
    paddingVertical: 8,
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 16, elevation: 6,
  },
  statsGrid: { flexDirection: "row", flexWrap: "wrap" },
  statItem: {
    width: "50%", alignItems: "center",
    paddingVertical: 16, paddingHorizontal: 8,
  },
  statIconBox: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  statValue: { fontSize: 28, fontFamily: "Inter_700Bold", lineHeight: 32 },
  statLabel: { fontSize: 11, fontFamily: "Inter_500Medium", marginTop: 2, textAlign: "center" },

  alertBanner: {
    alignItems: "center", gap: 10,
    marginHorizontal: 20, marginTop: 16,
    backgroundColor: "#FFF7ED", borderLeftWidth: 3, borderLeftColor: "#EA580C",
    borderRadius: 10, padding: 12,
  },
  alertIcon: { width: 30, height: 30, borderRadius: 8, backgroundColor: "#FEE2CA", alignItems: "center", justifyContent: "center" },
  alertText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", color: "#9A3412" },

  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 14 },

  actionsRow: { gap: 12 },
  actionCard: { flex: 1, alignItems: "center", gap: 8 },
  actionGradient: {
    width: "100%", aspectRatio: 1.3,
    borderRadius: 16, alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 6, elevation: 3,
  },
  actionLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "center" },

  emptyCard: {
    borderRadius: 16, padding: 28, alignItems: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  emptyIconBox: { width: 60, height: 60, borderRadius: 18, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  emptyDesc: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },

  activityCard: {
    borderRadius: 16, overflow: "hidden",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  activityRow: { alignItems: "flex-start", padding: 14, gap: 12 },
  timelineCol: { alignItems: "center", width: 16, paddingTop: 3 },
  timelineDot: { width: 10, height: 10, borderRadius: 5 },
  timelineLine: { width: 2, flex: 1, marginTop: 4, minHeight: 20 },
  activityContent: { flex: 1 },
  activityTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  activityDesc: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#6B7A65" },
  activityMeta: { alignItems: "center", gap: 4, marginTop: 4 },
  activityTime: { fontSize: 11, fontFamily: "Inter_400Regular" },
  severityBadge: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  severityDot: { width: 8, height: 8, borderRadius: 4 },
});
