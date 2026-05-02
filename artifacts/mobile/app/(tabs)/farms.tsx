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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { useGetFarms } from "@workspace/api-client-react";

const SOIL_COLORS: Record<string, string> = {
  clay: "#8D6E63",
  sandy: "#F9A825",
  loamy: "#558B2F",
  silty: "#0288D1",
  peaty: "#4E342E",
  chalky: "#9E9E9E",
};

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
      <View style={[styles.header, { paddingTop: topPadding + 16, flexDirection: isRTL ? "row-reverse" : "row" }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t("myFarms")}</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/farms/new")}
          activeOpacity={0.85}
        >
          <Feather name="plus" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={farms ?? []}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={[styles.list, { paddingBottom: Platform.OS === "web" ? 84 + 34 : 80 }]}
          refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} tintColor={colors.primary} />}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Feather name="map" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{t("noFarmsYet")}</Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{t("noFarmsSubtext")}</Text>
              <TouchableOpacity
                style={[styles.emptyButton, { backgroundColor: colors.primary }]}
                onPress={() => router.push("/farms/new")}
              >
                <Text style={styles.emptyButtonText}>{t("addFarm")}</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.card, { backgroundColor: colors.card }]}
              onPress={() => router.push(`/farms/${item.id}`)}
              activeOpacity={0.85}
            >
              <View style={[styles.cardHeader, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                <View style={[styles.soilBadge, { backgroundColor: (SOIL_COLORS[item.soilType] ?? colors.primary) + "20", flexDirection: isRTL ? "row-reverse" : "row" }]}>
                  <View style={[styles.soilDot, { backgroundColor: SOIL_COLORS[item.soilType] ?? colors.primary }]} />
                  <Text style={[styles.soilText, { color: SOIL_COLORS[item.soilType] ?? colors.primary }]}>
                    {t(item.soilType as any) || item.soilType}
                  </Text>
                </View>
                <Feather name={isRTL ? "chevron-left" : "chevron-right"} size={18} color={colors.mutedForeground} />
              </View>
              <Text style={[styles.farmName, { color: colors.foreground, textAlign }]}>{item.name}</Text>
              <View style={[styles.farmMeta, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                <View style={[styles.metaItem, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                  <Feather name="map-pin" size={12} color={colors.mutedForeground} />
                  <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{item.location}</Text>
                </View>
                {item.areaHectares && (
                  <View style={[styles.metaItem, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                    <Feather name="maximize" size={12} color={colors.mutedForeground} />
                    <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{item.areaHectares} {t("areaHa").replace("(", "").replace(")", "").replace("المساحة ", "").replace("Area ", "").trim().replace("ha", "هكتار").replace("هكتار", "هكتار")}</Text>
                  </View>
                )}
              </View>
              <View style={[styles.cropTag, { backgroundColor: colors.secondary, alignSelf: isRTL ? "flex-end" : "flex-start" }]}>
                <Text style={[styles.cropText, { color: colors.primary }]}>{item.cropType}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  addButton: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  loader: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { paddingHorizontal: 20, gap: 12 },
  card: { borderRadius: 16, padding: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  cardHeader: { justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  soilBadge: { alignItems: "center", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, gap: 5 },
  soilDot: { width: 6, height: 6, borderRadius: 3 },
  soilText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  farmName: { fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 8 },
  farmMeta: { gap: 14, marginBottom: 10 },
  metaItem: { alignItems: "center", gap: 4 },
  metaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  cropTag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  cropText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  empty: { alignItems: "center", paddingTop: 80, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginTop: 16 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", marginTop: 8, marginBottom: 24 },
  emptyButton: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  emptyButtonText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 15 },
});
