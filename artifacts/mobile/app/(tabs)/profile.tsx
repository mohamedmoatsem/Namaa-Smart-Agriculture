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
import { useAuth } from "@/context/AuthContext";
import { useUpdateSubscription } from "@workspace/api-client-react";
import type { AuthUser } from "@/context/AuthContext";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, updateUser } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { mutate: updateSubscription, isPending: subPending } = useUpdateSubscription({
    mutation: {
      onSuccess: (data) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        updateUser(data as AuthUser);
      },
      onError: (err: Error) => {
        Alert.alert("Error", err.message || "Could not update subscription");
      },
    },
  });

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          setIsLoggingOut(true);
          await logout();
        },
      },
    ]);
  };

  const handleUpgrade = () => {
    Alert.alert(
      "Upgrade to Premium",
      "Premium includes satellite NDVI monitoring, advanced analytics and priority support.\n\nActivate premium for free in this demo?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Activate Premium",
          onPress: () => updateSubscription({ data: { tier: "premium" } }),
        },
      ],
    );
  };

  const handleDowngrade = () => {
    Alert.alert("Downgrade to Free", "You will lose access to satellite monitoring.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Downgrade",
        style: "destructive",
        onPress: () => updateSubscription({ data: { tier: "free" } }),
      },
    ]);
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const isPremium = user?.subscriptionTier === "premium";

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 84 + 34 : 80 }}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
          <Text style={[styles.title, { color: colors.foreground }]}>Profile</Text>
        </View>

        {/* Avatar & User Info */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>
                {user?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) ?? "?"}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.userName, { color: colors.foreground }]}>{user?.name}</Text>
              <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>{user?.email}</Text>
              {user?.location && (
                <View style={styles.locationRow}>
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
            <View style={styles.subHeader}>
              <View style={styles.subTitleRow}>
                {isPremium && <Feather name="star" size={18} color={colors.accent} />}
                <Text style={[styles.subTitle, { color: isPremium ? colors.accent : colors.foreground }]}>
                  {isPremium ? "Premium Plan" : "Free Plan"}
                </Text>
              </View>
              {subPending ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : isPremium ? (
                <TouchableOpacity onPress={handleDowngrade}>
                  <Text style={[styles.subAction, { color: colors.mutedForeground }]}>Downgrade</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.upgradeBtn, { backgroundColor: colors.accent }]}
                  onPress={handleUpgrade}
                  activeOpacity={0.85}
                >
                  <Feather name="star" size={12} color="#fff" />
                  <Text style={styles.upgradeBtnText}>Upgrade</Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={[styles.subDesc, { color: colors.mutedForeground }]}>
              {isPremium
                ? "You have access to satellite monitoring, advanced analytics and all premium features."
                : "Upgrade to unlock satellite NDVI monitoring, advanced crop analytics, and priority support."}
            </Text>

            {!isPremium && (
              <View style={{ marginTop: 14, gap: 8 }}>
                {["Satellite NDVI monitoring", "Advanced crop analytics", "Priority support"].map(f => (
                  <View key={f} style={styles.featureRow}>
                    <Feather name="check" size={14} color={colors.accent} />
                    <Text style={[styles.featureText, { color: colors.foreground }]}>{f}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Info */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>ACCOUNT DETAILS</Text>
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <InfoRow label="Member since" value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" }) : "-"} colors={colors} />
            <InfoRow label="Phone" value={user?.phone ?? "Not set"} colors={colors} last />
          </View>
        </View>

        {/* Logout */}
        <View style={{ paddingHorizontal: 20 }}>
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
                <Text style={[styles.logoutText, { color: colors.destructive }]}>Sign Out</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function InfoRow({ label, value, colors, last }: { label: string; value: string; colors: any; last?: boolean }) {
  return (
    <View style={[styles.infoRow, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  userName: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  locationText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  subCard: {
    borderRadius: 16,
    padding: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  subHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  subTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  subTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  subAction: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  upgradeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  upgradeBtnText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  subDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  featureText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  infoCard: {
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14,
  },
  infoLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  infoValue: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  logoutText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});
