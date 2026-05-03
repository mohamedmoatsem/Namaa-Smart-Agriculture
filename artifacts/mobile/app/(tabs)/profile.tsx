import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  TextInput,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/context/AuthContext";
import { useUpdateSubscription } from "@workspace/api-client-react";
import { getApiBaseUrl } from "@/lib/apiToken";
import type { AuthUser } from "@/context/AuthContext";
import type { Language } from "@/lib/i18n";
import { LANGUAGES } from "@/context/LanguageContext";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, token, logout, updateUser } = useAuth();
  const { t, isRTL, language, setLanguage } = useTranslation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Activation code state
  const [activationCode, setActivationCode] = useState("");
  const [isActivating, setIsActivating] = useState(false);

  const isPremium = user?.subscriptionTier === "premium";
  const isAdmin = !!user?.isAdmin;
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const textAlign = isRTL ? "right" : "left";

  const { mutate: updateSubscription, isPending: subPending } = useUpdateSubscription({
    mutation: {
      onSuccess: (data) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        updateUser(data as AuthUser);
      },
      onError: (err: Error) => Alert.alert(t("errorTitle"), err.message || t("errorMsg")),
    },
  });

  const handleLogout = () =>
    Alert.alert(t("signOutTitle"), t("signOutMsg"), [
      { text: t("cancel"), style: "cancel" },
      { text: t("signOut"), style: "destructive", onPress: async () => { setIsLoggingOut(true); await logout(); } },
    ]);

  const handleUpgrade = () =>
    Alert.alert(t("upgradePremiumTitle"), t("upgradePremiumMsg"), [
      { text: t("cancel"), style: "cancel" },
      { text: t("activatePremium"), onPress: () => updateSubscription({ data: { tier: "premium" } }) },
    ]);

  const handleDowngrade = () =>
    Alert.alert(t("downgradeFreeTitle"), t("downgradeFreeMsg"), [
      { text: t("cancel"), style: "cancel" },
      { text: t("downgrade"), style: "destructive", onPress: () => updateSubscription({ data: { tier: "free" } }) },
    ]);

  const handleActivateCode = async () => {
    const code = activationCode.trim().toUpperCase();
    if (!code) return;
    setIsActivating(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/auth/activate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) {
        Alert.alert(t("errorTitle"), t("invalidCode"));
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await updateUser(data.user as AuthUser);
      setActivationCode("");
      Alert.alert("🌱", t("codeActivated"));
    } catch {
      Alert.alert(t("errorTitle"), t("errorMsg"));
    } finally {
      setIsActivating(false);
    }
  };

  const initials = user?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) ?? "?";

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 84 + 24 : 90 }}>

        {/* ── Gradient header ── */}
        <LinearGradient colors={["#1A4D1E", "#2E7D32"]} style={{ paddingTop: topPadding + 12, paddingBottom: 56, paddingHorizontal: 20 }}>
          <Text style={[styles.headerTitle, { textAlign }]}>{t("profile")}</Text>
        </LinearGradient>

        {/* ── Avatar card (overlaps gradient) ── */}
        <View style={[styles.avatarCard, { backgroundColor: colors.card, marginHorizontal: 20, marginTop: -36 }]}>
          <View style={[{ flexDirection: isRTL ? "row-reverse" : "row" }, styles.avatarRow]}>
            <LinearGradient colors={["#1B5E20", "#2E7D32"]} style={styles.avatarCircle}>
              <Text style={styles.avatarInitials}>{initials}</Text>
            </LinearGradient>
            <View style={{ flex: 1, alignItems: isRTL ? "flex-end" : "flex-start" }}>
              <View style={[styles.nameRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                <Text style={[styles.userName, { color: colors.foreground }]}>{user?.name}</Text>
                {isAdmin && (
                  <View style={styles.adminBadge}>
                    <Feather name="shield" size={10} color="#fff" />
                    <Text style={styles.adminBadgeText}>Admin</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>{user?.email}</Text>
              {user?.location && (
                <View style={[styles.locationRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                  <Feather name="map-pin" size={11} color={colors.mutedForeground} />
                  <Text style={[styles.locationText, { color: colors.mutedForeground }]}>{user.location}</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={{ paddingHorizontal: 20, marginTop: 16, gap: 14 }}>

          {/* ── Admin Panel button (only for admins) ── */}
          {isAdmin && (
            <TouchableOpacity
              style={[styles.adminBtn, { backgroundColor: "#1A237E" }]}
              onPress={() => router.push("/admin")}
              activeOpacity={0.88}
            >
              <View style={[styles.adminBtnInner, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                <View style={styles.adminBtnIcon}>
                  <Feather name="shield" size={18} color="#fff" />
                </View>
                <View style={{ flex: 1, alignItems: isRTL ? "flex-end" : "flex-start" }}>
                  <Text style={styles.adminBtnTitle}>{t("adminPanel")}</Text>
                  <Text style={styles.adminBtnSub}>{t("adminPanelSub")}</Text>
                </View>
                <Feather name={isRTL ? "chevron-left" : "chevron-right"} size={18} color="rgba(255,255,255,0.6)" />
              </View>
            </TouchableOpacity>
          )}

          {/* ── Subscription card ── */}
          {isPremium ? (
            <LinearGradient colors={["#E65100", "#F59E0B"]} style={styles.premiumCard}>
              <View style={[styles.premiumCardTop, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                <View style={[styles.premiumTitleRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                  <Feather name="star" size={18} color="#fff" />
                  <Text style={styles.premiumCardTitle}>{t("premiumPlan")}</Text>
                </View>
                {subPending ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <TouchableOpacity onPress={handleDowngrade}>
                    <Text style={styles.premiumDowngrade}>{t("downgrade")}</Text>
                  </TouchableOpacity>
                )}
              </View>
              <Text style={[styles.premiumCardDesc, { textAlign }]}>{t("premiumDesc")}</Text>
            </LinearGradient>
          ) : (
            <View style={[styles.freeCard, { backgroundColor: colors.card }]}>
              <View style={[{ flexDirection: isRTL ? "row-reverse" : "row" }, styles.freeCardTop]}>
                <View style={{ flex: 1, alignItems: isRTL ? "flex-end" : "flex-start" }}>
                  <Text style={[styles.freeCardTitle, { color: colors.foreground }]}>{t("freePlan")}</Text>
                  <Text style={[styles.freeCardDesc, { color: colors.mutedForeground, textAlign }]}>{t("freeDesc")}</Text>
                </View>
              </View>
              {/* Feature list */}
              <View style={styles.featureList}>
                {(["premiumFeature1", "premiumFeature2", "premiumFeature3"] as const).map((f) => (
                  <View key={f} style={[styles.featureRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                    <View style={styles.featureCheck}>
                      <Feather name="check" size={12} color={colors.accent} />
                    </View>
                    <Text style={[styles.featureText, { color: colors.foreground }]}>{t(f)}</Text>
                  </View>
                ))}
              </View>
              {subPending ? (
                <ActivityIndicator color={colors.accent} />
              ) : (
                <TouchableOpacity style={styles.upgradeBtn} onPress={handleUpgrade} activeOpacity={0.88}>
                  <LinearGradient colors={["#E65100", "#F59E0B"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.upgradeBtnGrad}>
                    <Feather name="star" size={15} color="#fff" />
                    <Text style={styles.upgradeBtnText}>{t("upgrade")}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* ── Activation Code (hidden once premium) ── */}
          {!isPremium && (
            <View>
              <Text style={[styles.groupLabel, { color: colors.mutedForeground, textAlign }]}>
                {t("activationCodeSection")}
              </Text>
              <View style={[styles.settingsCard, { backgroundColor: colors.card, padding: 16 }]}>
                <Text style={[styles.codeDesc, { color: colors.mutedForeground, textAlign }]}>
                  {t("activationCodeDesc")}
                </Text>
                <View style={[styles.codeRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                  <TextInput
                    style={[
                      styles.codeInput,
                      {
                        backgroundColor: colors.secondary,
                        color: colors.foreground,
                        borderColor: colors.border,
                        textAlign: isRTL ? "right" : "left",
                      },
                    ]}
                    placeholder={t("activationCodePlaceholder")}
                    placeholderTextColor={colors.mutedForeground}
                    value={activationCode}
                    onChangeText={setActivationCode}
                    autoCapitalize="characters"
                    autoCorrect={false}
                  />
                  <TouchableOpacity
                    style={[styles.codeBtn, { opacity: activationCode.trim() ? 1 : 0.5 }]}
                    onPress={handleActivateCode}
                    disabled={isActivating || !activationCode.trim()}
                    activeOpacity={0.85}
                  >
                    <LinearGradient colors={["#1B5E20", "#2E7D32"]} style={styles.codeBtnGrad}>
                      {isActivating ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <Text style={styles.codeBtnText}>{t("activateCode")}</Text>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          {/* ── Language ── */}
          <View>
            <Text style={[styles.groupLabel, { color: colors.mutedForeground, textAlign }]}>{t("languageSection")}</Text>
            <View style={[styles.settingsCard, { backgroundColor: colors.card }]}>
              <View style={[styles.settingsRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                <View style={[styles.settingsLeft, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                  <View style={[styles.settingsIconBox, { backgroundColor: colors.secondary }]}>
                    <Feather name="globe" size={16} color={colors.primary} />
                  </View>
                  <Text style={[styles.settingsLabel, { color: colors.foreground }]}>{t("language")}</Text>
                </View>
                <View style={[styles.langPills, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                  {LANGUAGES.map((lang) => (
                    <TouchableOpacity key={lang.code} onPress={() => setLanguage(lang.code)} activeOpacity={0.8}>
                      {language === lang.code ? (
                        <LinearGradient colors={["#1B5E20", "#2E7D32"]} style={styles.langPillActive}>
                          <Text style={styles.langPillActiveText}>{lang.nativeLabel}</Text>
                        </LinearGradient>
                      ) : (
                        <View style={[styles.langPillInactive, { borderColor: colors.border, backgroundColor: colors.secondary }]}>
                          <Text style={[styles.langPillInactiveText, { color: colors.foreground }]}>{lang.nativeLabel}</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </View>

          {/* ── Account details ── */}
          <View>
            <Text style={[styles.groupLabel, { color: colors.mutedForeground, textAlign }]}>{t("accountDetails").toUpperCase()}</Text>
            <View style={[styles.settingsCard, { backgroundColor: colors.card }]}>
              <SettingsRow icon="calendar" label={t("memberSince")} value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString(isRTL ? "ar-SD" : "en-US", { year: "numeric", month: "long" }) : "—"} colors={colors} isRTL={isRTL} />
              <SettingsRow icon="phone" label={t("phone")} value={user?.phone ?? t("notSet")} colors={colors} isRTL={isRTL} last />
            </View>
          </View>

          {/* ── Sign out ── */}
          <TouchableOpacity
            style={[styles.logoutBtn, { borderColor: colors.destructive }]}
            onPress={handleLogout}
            disabled={isLoggingOut}
            activeOpacity={0.85}
          >
            {isLoggingOut ? (
              <ActivityIndicator color={colors.destructive} />
            ) : (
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

function SettingsRow({ icon, label, value, colors, isRTL, last }: {
  icon: string; label: string; value: string; colors: any; isRTL: boolean; last?: boolean;
}) {
  return (
    <View style={[styles.settingsRow, { flexDirection: isRTL ? "row-reverse" : "row" }, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <View style={[styles.settingsLeft, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
        <View style={[styles.settingsIconBox, { backgroundColor: colors.secondary }]}>
          <Feather name={icon as any} size={16} color={colors.primary} />
        </View>
        <Text style={[styles.settingsLabel, { color: colors.foreground }]}>{label}</Text>
      </View>
      <Text style={[styles.settingsValue, { color: colors.mutedForeground }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#fff" },

  avatarCard: {
    borderRadius: 18, padding: 18,
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 16, elevation: 6,
  },
  avatarRow: { alignItems: "center", gap: 16 },
  avatarCircle: { width: 64, height: 64, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  avatarInitials: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  nameRow: { alignItems: "center", gap: 8, flexWrap: "wrap" },
  userName: { fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 2 },
  userEmail: { fontSize: 13, fontFamily: "Inter_400Regular" },
  locationRow: { alignItems: "center", gap: 4, marginTop: 4 },
  locationText: { fontSize: 12, fontFamily: "Inter_400Regular" },

  adminBadge: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: "#1A237E", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20,
  },
  adminBadgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#fff" },

  adminBtn: {
    borderRadius: 16, overflow: "hidden",
    shadowColor: "#1A237E", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 5,
  },
  adminBtnInner: { alignItems: "center", padding: 16, gap: 14 },
  adminBtnIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  adminBtnTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  adminBtnSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.65)", marginTop: 1 },

  premiumCard: { borderRadius: 16, padding: 18 },
  premiumCardTop: { justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  premiumTitleRow: { alignItems: "center", gap: 8 },
  premiumCardTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
  premiumDowngrade: { fontSize: 12, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.75)" },
  premiumCardDesc: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.85)", lineHeight: 20 },

  freeCard: {
    borderRadius: 16, padding: 18,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  freeCardTop: { justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 },
  freeCardTitle: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 4 },
  freeCardDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
  featureList: { gap: 8, marginBottom: 16 },
  featureRow: { alignItems: "center", gap: 10 },
  featureCheck: { width: 22, height: 22, borderRadius: 6, backgroundColor: "#FEF3C7", alignItems: "center", justifyContent: "center" },
  featureText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  upgradeBtn: { borderRadius: 12, overflow: "hidden" },
  upgradeBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 13 },
  upgradeBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },

  codeDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 12 },
  codeRow: { gap: 10, alignItems: "center" },
  codeInput: {
    flex: 1, height: 46, borderRadius: 12, borderWidth: 1.5,
    paddingHorizontal: 14, fontSize: 14, fontFamily: "Inter_500Medium",
    letterSpacing: 1,
  },
  codeBtn: { borderRadius: 12, overflow: "hidden" },
  codeBtnGrad: { paddingHorizontal: 18, height: 46, alignItems: "center", justifyContent: "center" },
  codeBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },

  groupLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5, marginBottom: 8, marginLeft: 4 },
  settingsCard: {
    borderRadius: 14,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
    overflow: "hidden",
  },
  settingsRow: { alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14 },
  settingsLeft: { alignItems: "center", gap: 12 },
  settingsIconBox: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  settingsLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  settingsValue: { fontSize: 13, fontFamily: "Inter_400Regular" },

  langPills: { gap: 8 },
  langPillActive: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  langPillActiveText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#fff" },
  langPillInactive: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5 },
  langPillInactiveText: { fontSize: 13, fontFamily: "Inter_500Medium" },

  logoutBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1.5,
  },
  logoutText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
