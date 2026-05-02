import React from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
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
import { useGetFarms } from "@workspace/api-client-react";

const SOIL_CONFIG: Record<string, { color: string; gradient: [string, string] }> = {
  clay:   { color: "#8D6E63", gradient: ["#6D4C41", "#8D6E63"] },
  sandy:  { color: "#F9A825", gradient: ["#F57F17", "#F9A825"] },
  loamy:  { color: "#558B2F", gradient: ["#33691E", "#558B2F"] },
  silty:  { color: "#0288D1", gradient: ["#01579B", "#0288D1"] },
  peaty:  { color: "#4E342E", gradient: ["#3E2723", "#4E342E"] },
  chalky: { color: "#78909C", gradient: ["#546E7A", "#78909C"] },
};

const DEFAULT_GRADIENT: [string, string] = ["#2E7D32", "#43A047"];

export default function FarmsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t, isRTL } = useTranslation();
  const { data: farms, isLoading, refetch } = useGetFarms();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const textAlign = isRTL ? "right" : "left";

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient colors={["#1A4D1E", "#2E7D32"]} style={{ paddingTop: topPadding + 12, paddingBottom: 20, paddingHorizontal: 20 }}>
        <View style={[styles.headerRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
          <Text style={styles.headerTitle}>{t("myFarms")}</Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push("/farms/new")}
            activeOpacity={0.85}
          >
            <Feather name="plus" size={20} color="#2E7D32" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {isLoading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={farms ?? []}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={[styles.list, { paddingBottom: Platform.OS === "web" ? 84 + 24 : 90 }]}
          refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} tintColor={colors.primary} />}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <View style={[styles.emptyIconBox, { backgroundColor: colors.secondary }]}>
                <Feather name="map" size={36} color={colors.primary} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{t("noFarmsYet")}</Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{t("noFarmsSubtext")}</Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => router.push("/farms/new")}
                activeOpacity={0.85}
              >
                <LinearGradient colors={["#2E7D32", "#43A047"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.emptyBtnGrad}>
                  <Feather name="plus" size={16} color="#fff" />
                  <Text style={styles.emptyBtnText}>{t("addFarm")}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => {
            const cfg = SOIL_CONFIG[item.soilType] ?? { color: "#2E7D32", gradient: DEFAULT_GRADIENT };
            return (
              <TouchableOpacity
                style={[styles.card, { backgroundColor: colors.card }]}
                onPress={() => router.push(`/farms/${item.id}`)}
                activeOpacity={0.88}
              >
                {/* Colored header strip */}
                <LinearGradient colors={cfg.gradient} style={styles.cardStrip}>
                  <View style={[styles.cardStripRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                    <View style={styles.soilBadge}>
                      <Text style={styles.soilBadgeText}>{t(item.soilType as any) || item.soilType}</Text>
                    </View>
                    <Feather name={isRTL ? "chevron-left" : "chevron-right"} size={18} color="rgba(255,255,255,0.8)" />
                  </View>
                  <Text style={[styles.cardFarmName, { textAlign }]}>{item.name}</Text>
                </LinearGradient>

                {/* Card body */}
                <View style={styles.cardBody}>
                  <View style={[styles.metaRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                    <View style={[styles.metaItem, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                      <Feather name="map-pin" size={13} color={colors.mutedForeground} />
                      <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{item.location}</Text>
                    </View>
                    {item.areaHectares && (
                      <View style={[styles.metaItem, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                        <Feather name="maximize-2" size={13} color={colors.mutedForeground} />
                        <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{item.areaHectares} ha</Text>
                      </View>
                    )}
                  </View>
                  <View style={[styles.cropTag, { backgroundColor: colors.secondary, alignSelf: isRTL ? "flex-end" : "flex-start" }]}>
                    <Feather name="feather" size={11} color={colors.primary} />
                    <Text style={[styles.cropTagText, { color: colors.primary }]}>{item.cropType}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: { justifyContent: "space-between", alignItems: "center" },
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#fff" },
  addBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: "#fff", alignItems: "center", justifyContent: "center",
  },
  loader: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { paddingHorizontal: 20, paddingTop: 16, gap: 14 },

  card: {
    borderRadius: 16, overflow: "hidden",
    shadowColor: "#000", shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08, shadowRadius: 10, elevation: 3,
  },
  cardStrip: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 16 },
  cardStripRow: { justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  soilBadge: { backgroundColor: "rgba(255,255,255,0.25)", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  soilBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#fff" },
  cardFarmName: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  cardBody: { paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  metaRow: { gap: 16 },
  metaItem: { alignItems: "center", gap: 5 },
  metaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  cropTag: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  cropTagText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },

  emptyWrap: { alignItems: "center", paddingTop: 80, paddingHorizontal: 40 },
  emptyIconBox: { width: 80, height: 80, borderRadius: 24, alignItems: "center", justifyContent: "center", marginBottom: 20 },
  emptyTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 8 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 21, marginBottom: 28 },
  emptyBtn: { borderRadius: 14, overflow: "hidden" },
  emptyBtnGrad: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 24, paddingVertical: 14 },
  emptyBtnText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 15 },
});
