import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/context/AuthContext";
import { useUpdateSubscription } from "@workspace/api-client-react";
import type { AuthUser } from "@/context/AuthContext";
import type { Language } from "@/lib/i18n";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, updateUser } = useAuth();
  const { t, isRTL, language, setLanguage } = useTranslation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { mutate: updateSubscription, isPending: subPending } = useUpdateSubscription({
    mutation: {
      onSuccess: (data) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        updateUser(data as AuthUser);
      },
      onError: (err: Error) => {
        Alert.alert(t("errorTitle"), err.message || t("errorMsg"));
      },
    },
  });

  const handleLogout = () => {
    Alert.alert(t("signOutTitle"), t("signOutMsg"), [
      { text: t("cancel"), style: "cancel" },
      { text: t("signOut"), style: "destructive", onPress: async () => { setIsLoggingOut(true); await logout(); } },
    ]);
  };

  const handleUpgrade = () => {
    Alert.alert(t("upgradePremiumTitle"), t("upgradePremiumMsg"), [
      { text: t("cancel"), style: "cancel" },
      { text: t("activatePremium"), onPress: () => updateSubscription({ data: { tier: "premium" } }) },
    ]);
  };

  const handleDowngrade = () => {
    Alert.alert(t("downgradeFreeTitle"), t("downgradeFreeMsg"), [
      { text: t("cancel"), style: "cancel" },
      { text: t("downgrade"), style: "destructive", onPress: () => updateSubscription({ data: { tier: "free" } }) },
    ]);
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const isPremium = user?.subscriptionTier === "premium";
  const textAlign = isRTL ? "right" : "left";

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 84 + 34 : 80 }}>
        <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
          <Text style={[styles.title, { color: colors.foreground, textAlign }]}>{t("profile")}</Text>
        </View>

        {/* Avatar & User Info */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <View style={[styles.profileCard, { backgroundColor: colors.card, flexDirection: isRTL ? "row-reverse" : "row" }]}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>
                {user?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) ?? "?"}
              </Text>
            </View>
            <View style={{ flex: 1, alignItems: isRTL ? "flex-end" : "flex-start" }}>
              <Text style={[styles.userName, { color: colors.foreground }]}>{user?.name}</Text>
              <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>{user?.email}</Text>
              {user?.location && (
                <View style={[styles.locationRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                  <Feather name="map-pin" size={12} color={colors.mutedForeground} />
                  <Text style={[styles.locationText, { color: colors.mutedForeground }]}>{user.location}</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Subscription Card */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <View style={[styles.subCard, { backgroundColor: isPremium ? colors.premiumBg : colors.card }]}>
            <View style={[styles.subHeader, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
              <View style={[styles.subTitleRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                {isPremium && <Feather name="star" size={18} color={colors.accent} />}
                <Text style={[styles.subTitle, { color: isPremium ? colors.accent : colors.foreground }]}>
                  {isPremium ? t("premiumPlan") : t("freePlan")}
                </Text>
              </View>
              {subPending ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : isPremium ? (
                <TouchableOpacity onPress={handleDowngrade}>
                  <Text style={[styles.subAction, { color: colors.mutedForeground }]}>{t("downgrade")}</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={[styles.upgradeBtn, { backgroundColor: colors.accent, flexDirection: isRTL ? "row-reverse" : "row" }]} onPress={handleUpgrade} activeOpacity={0.85}>
                  <Feather name="star" size={12} color="#fff" />
                  <Text style={styles.upgradeBtnText}>{t("upgrade")}</Text>
                </TouchableOpacity>
              )}
            </View>
            <Text style={[styles.subDesc, { color: colors.mutedForeground, textAlign }]}>
              {isPremium ? t("premiumDesc") : t("freeDesc")}
            </Text>
            {!isPremium && (
              <View style={{ marginTop: 14, gap: 8 }}>
                {(["premiumFeature1", "premiumFeature2", "premiumFeature3"] as const).map(f => (
                  <View key={f} style={[styles.featureRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                    <Feather name="check" size={14} color={colors.accent} />
                    <Text style={[styles.featureText, { color: colors.foreground }]}>{t(f)}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Language Switcher */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, textAlign }]}>{t("languageSection")}</Text>
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <View style={[styles.langRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
              <View style={[styles.langBtnWrap, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                <Feather name="globe" size={16} color={colors.mutedForeground} />
                <Text style={[styles.langLabel, { color: colors.foreground }]}>{t("language")}</Text>
              </View>
              <View style={[styles.langButtons, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                {(["en", "ar"] as Language[]).map(lang => (
                  <TouchableOpacity
                    key={lang}
                    style={[styles.langBtn, { backgroundColor: language === lang ? colors.primary : colors.secondary, borderColor: language === lang ? colors.primary : colors.border }]}
                    onPress={() => setLanguage(lang)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.langBtnText, { color: language === lang ? "#fff" : colors.foreground }]}>
                      {lang === "en" ? t("english") : t("arabic")}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Account Info */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, textAlign }]}>{t("accountDetails").toUpperCase()}</Text>
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <InfoRow label={t("memberSince")} value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString(isRTL ? "ar-SD" : "en-US", { year: "numeric", month: "long" }) : "-"} colors={colors} isRTL={isRTL} />
            <InfoRow label={t("phone")} value={user?.phone ?? t("notSet")} colors={colors} isRTL={isRTL} last />
          </View>
        </View>

        {/* Logout */}
        <View style={{ paddingHorizontal: 20 }}>
          <TouchableOpacity
            style={[styles.logoutBtn, { borderColor: colors.destructive, flexDirection: isRTL ? "row-reverse" : "row" }]}
            onPress={handleLogout}
            disabled={isLoggingOut}
            activeOpacity={0.85}
          >
            {isLoggingOut ? <ActivityIndicator color={colors.destructive} /> : (
              <>
                <Feather name="log-out" size={16} color={colors.destructive} />
                <Text style={[styles.logoutText, { color: colors.destructive }]}>{t("signOut")}</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function InfoRow({ label, value, colors, isRTL, last }: { label: string; value: string; colors: any; isRTL: boolean; last?: boolean }) {
  return (
    <View style={[styles.infoRow, { flexDirection: isRTL ? "row-reverse" : "row" }, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  profileCard: { alignItems: "center", gap: 16, borderRadius: 16, padding: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  avatar: { width: 60, height: 60, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold" },
  userName: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 2 },
  userEmail: { fontSize: 13, fontFamily: "Inter_400Regular" },
  locationRow: { alignItems: "center", gap: 4, marginTop: 4 },
  locationText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  subCard: { borderRadius: 16, padding: 18, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  subHeader: { justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  subTitleRow: { alignItems: "center", gap: 6 },
  subTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  subAction: { fontSize: 13, fontFamily: "Inter_500Medium" },
  upgradeBtn: { alignItems: "center", gap: 5, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  upgradeBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  subDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  featureRow: { alignItems: "center", gap: 8 },
  featureText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5, marginBottom: 8 },
  infoCard: { borderRadius: 14, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  infoRow: { justifyContent: "space-between", padding: 14 },
  infoLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  infoValue: { fontSize: 13, fontFamily: "Inter_500Medium" },
  logoutBtn: { alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 12, borderWidth: 1.5 },
  logoutText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  langRow: { alignItems: "center", justifyContent: "space-between", padding: 14 },
  langBtnWrap: { alignItems: "center", gap: 8 },
  langLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  langButtons: { gap: 8 },
  langBtn: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5 },
  langBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
});
