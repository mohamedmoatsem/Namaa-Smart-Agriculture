import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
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
import { getApiBaseUrl } from "@/lib/apiToken";

interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  location: string | null;
  subscriptionTier: "free" | "premium";
  effectiveTier: "free" | "premium";
  isBypass: boolean;
  createdAt: string;
}

export default function AdminScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { token, user: me } = useAuth();
  const { t, isRTL } = useTranslation();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toggling, setToggling] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const textAlign = isRTL ? "right" : "left";

  const fetchUsers = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setUsers(data);
    } catch (e: any) {
      setError(e.message ?? t("errorMsg"));
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  React.useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const toggleSubscription = async (targetUser: AdminUser) => {
    const newTier = targetUser.subscriptionTier === "premium" ? "free" : "premium";
    const label = newTier === "premium" ? t("activatePremium") : t("downgrade");
    Alert.alert(
      t("confirmAction"),
      `${label}: ${targetUser.name}?`,
      [
        { text: t("cancel"), style: "cancel" },
        {
          text: label,
          onPress: async () => {
            setToggling(targetUser.id);
            try {
              const res = await fetch(
                `${getApiBaseUrl()}/api/admin/users/${targetUser.id}/subscription`,
                {
                  method: "PUT",
                  headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({ tier: newTier }),
                }
              );
              if (!res.ok) throw new Error(await res.text());
              setUsers((prev) =>
                prev.map((u) =>
                  u.id === targetUser.id
                    ? { ...u, subscriptionTier: newTier, effectiveTier: newTier }
                    : u
                )
              );
            } catch (e: any) {
              Alert.alert(t("errorTitle"), e.message ?? t("errorMsg"));
            } finally {
              setToggling(null);
            }
          },
        },
      ]
    );
  };

  const stats = {
    total: users.length,
    premium: users.filter((u) => u.effectiveTier === "premium").length,
    bypass: users.filter((u) => u.isBypass).length,
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={["#1A237E", "#283593"]}
        style={{ paddingTop: topPadding + 12, paddingBottom: 64, paddingHorizontal: 20 }}
      >
        <View style={[styles.headerRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backBtn, { [isRTL ? "marginLeft" : "marginRight"]: 12 }]}
          >
            <Feather name={isRTL ? "chevron-right" : "chevron-left"} size={22} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: isRTL ? "flex-end" : "flex-start" }}>
            <Text style={styles.headerTitle}>{t("adminPanel")}</Text>
            <Text style={styles.headerSub}>{t("adminPanelSub")}</Text>
          </View>
          <View style={styles.shieldIcon}>
            <Feather name="shield" size={20} color="#fff" />
          </View>
        </View>
      </LinearGradient>

      {/* Stats card */}
      <View style={[styles.statsCard, { backgroundColor: colors.card, marginHorizontal: 20 }]}>
        <StatItem label={t("totalUsers")} value={stats.total} icon="users" color="#1565C0" colors={colors} />
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <StatItem label={t("premiumUsers")} value={stats.premium} icon="star" color="#F59E0B" colors={colors} />
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <StatItem label={t("bypassUsers")} value={stats.bypass} icon="zap" color="#7C3AED" colors={colors} />
      </View>

      {/* User list */}
      {isLoading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#283593" />
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>{t("loadingUsers")}</Text>
        </View>
      ) : error ? (
        <View style={styles.errorWrap}>
          <Feather name="alert-circle" size={32} color={colors.destructive} />
          <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
          <TouchableOpacity style={[styles.retryBtn, { borderColor: colors.destructive }]} onPress={fetchUsers}>
            <Text style={[styles.retryText, { color: colors.destructive }]}>{t("retry")}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => String(item.id)}
          refreshControl={<RefreshControl refreshing={false} onRefresh={fetchUsers} tintColor="#283593" />}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const isMe = item.id === me?.id;
            const isPremium = item.effectiveTier === "premium";
            const isToggling = toggling === item.id;
            return (
              <View style={[styles.userCard, { backgroundColor: colors.card }]}>
                {/* Left: avatar + info */}
                <View style={[styles.userLeft, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                  <View style={[styles.avatar, { backgroundColor: isPremium ? "#FEF3C7" : colors.secondary }]}>
                    <Text style={[styles.avatarText, { color: isPremium ? "#D97706" : colors.primary }]}>
                      {item.name[0]?.toUpperCase() ?? "?"}
                    </Text>
                  </View>
                  <View style={{ flex: 1, alignItems: isRTL ? "flex-end" : "flex-start" }}>
                    <View style={[styles.nameRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                      <Text style={[styles.userName, { color: colors.foreground }]} numberOfLines={1}>
                        {item.name}
                      </Text>
                      {isMe && (
                        <View style={[styles.meBadge, { backgroundColor: colors.secondary }]}>
                          <Text style={[styles.meBadgeText, { color: colors.primary }]}>{t("you")}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.userEmail, { color: colors.mutedForeground }]} numberOfLines={1}>
                      {item.email}
                    </Text>
                    <View style={[styles.badgeRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                      {/* Effective tier badge */}
                      <View style={[styles.tierBadge, { backgroundColor: isPremium ? "#FEF3C7" : colors.muted }]}>
                        <Feather name={isPremium ? "star" : "user"} size={10} color={isPremium ? "#D97706" : colors.mutedForeground} />
                        <Text style={[styles.tierBadgeText, { color: isPremium ? "#D97706" : colors.mutedForeground }]}>
                          {isPremium ? t("premiumPlan") : t("freePlan")}
                        </Text>
                      </View>
                      {/* Bypass badge */}
                      {item.isBypass && (
                        <View style={[styles.bypassBadge, { backgroundColor: "#EDE9FE" }]}>
                          <Feather name="zap" size={10} color="#7C3AED" />
                          <Text style={styles.bypassText}>{t("bypassActive")}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>

                {/* Right: toggle button */}
                {!item.isBypass && (
                  <TouchableOpacity
                    style={[
                      styles.toggleBtn,
                      { backgroundColor: isPremium ? "#FEF3C7" : colors.secondary },
                    ]}
                    onPress={() => toggleSubscription(item)}
                    disabled={isToggling}
                    activeOpacity={0.8}
                  >
                    {isToggling ? (
                      <ActivityIndicator size="small" color={isPremium ? "#D97706" : colors.primary} />
                    ) : (
                      <>
                        <Feather
                          name={isPremium ? "toggle-right" : "toggle-left"}
                          size={18}
                          color={isPremium ? "#D97706" : colors.mutedForeground}
                        />
                        <Text style={[styles.toggleText, { color: isPremium ? "#D97706" : colors.mutedForeground }]}>
                          {isPremium ? t("premiumOn") : t("premiumOff")}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

function StatItem({ label, value, icon, color, colors }: {
  label: string; value: number; icon: string; color: string; colors: any;
}) {
  return (
    <View style={styles.statItem}>
      <View style={[styles.statIconBox, { backgroundColor: color + "18" }]}>
        <Feather name={icon as any} size={16} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: { alignItems: "center", gap: 8 },
  backBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.7)", marginTop: 2 },
  shieldIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },

  statsCard: {
    flexDirection: "row", borderRadius: 18, padding: 16, marginTop: -32,
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 6,
  },
  statItem: { flex: 1, alignItems: "center", gap: 6 },
  statDivider: { width: 1, marginVertical: 4 },
  statIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 10, fontFamily: "Inter_500Medium", textAlign: "center" },

  loader: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 14, fontFamily: "Inter_400Regular" },

  errorWrap: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, paddingHorizontal: 40 },
  errorText: { fontSize: 14, fontFamily: "Inter_500Medium", textAlign: "center" },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5 },
  retryText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },

  list: { paddingHorizontal: 20, paddingTop: 16, gap: 10 },
  userCard: {
    borderRadius: 16, padding: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  userLeft: { flex: 1, alignItems: "center", gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 18, fontFamily: "Inter_700Bold" },
  nameRow: { alignItems: "center", gap: 6, flexWrap: "wrap" },
  userName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  meBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  meBadgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  userEmail: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  badgeRow: { gap: 6, marginTop: 4, flexWrap: "wrap" },
  tierBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  tierBadgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  bypassBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  bypassText: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#7C3AED" },

  toggleBtn: { alignItems: "center", gap: 4, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, minWidth: 72 },
  toggleText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
});
