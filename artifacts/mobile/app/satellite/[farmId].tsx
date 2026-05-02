import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { useGetSatelliteNdvi, useGetSatelliteHistory } from "@workspace/api-client-react";

const NDVI_CONFIG = {
  bare_soil: { color: "#BF360C", bg: "#FFEBEE" },
  sparse_vegetation: { color: "#F57C00", bg: "#FFF3E0" },
  moderate_vegetation: { color: "#F9A825", bg: "#FFFDE7" },
  dense_vegetation: { color: "#2E7D32", bg: "#E8F5E9" },
};

function NdviGauge({ value, category, t, isRTL }: { value: number; category: string; t: (k: any) => string; isRTL: boolean }) {
  const config = NDVI_CONFIG[category as keyof typeof NDVI_CONFIG] ?? NDVI_CONFIG.moderate_vegetation;
  const percentage = Math.max(0, Math.min(1, (value + 1) / 2));
  const label = t(category as any);

  return (
    <View style={[gaugeStyles.container, { backgroundColor: config.bg }]}>
      <View style={[gaugeStyles.header, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
        <View style={{ alignItems: isRTL ? "flex-end" : "flex-start" }}>
          <Text style={[gaugeStyles.label, { color: config.color }]}>NDVI</Text>
          <Text style={[gaugeStyles.value, { color: config.color }]}>{value.toFixed(3)}</Text>
        </View>
        <View style={[gaugeStyles.badge, { backgroundColor: config.color }]}>
          <Text style={gaugeStyles.badgeText}>{label}</Text>
        </View>
      </View>
      <View style={gaugeStyles.track}>
        <View style={[gaugeStyles.fill, { width: `${percentage * 100}%` as any, backgroundColor: config.color }]} />
      </View>
      <View style={[gaugeStyles.scale, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
        <Text style={gaugeStyles.scaleText}>{isRTL ? "+1 (كثيف)" : "-1 (Dead)"}</Text>
        <Text style={gaugeStyles.scaleText}>0</Text>
        <Text style={gaugeStyles.scaleText}>{isRTL ? "-1 (جرداء)" : "+1 (Lush)"}</Text>
      </View>
    </View>
  );
}

export default function SatelliteScreen() {
  const colors = useColors();
  const { t, isRTL } = useTranslation();
  const { farmId: farmIdStr } = useLocalSearchParams<{ farmId: string }>();
  const farmId = parseInt(farmIdStr ?? "0");

  const { data: ndviData, isLoading, error, refetch } = useGetSatelliteNdvi(farmId);

  const { data: history } = useGetSatelliteHistory(farmId, { limit: 5 });

  const textAlign = isRTL ? "right" : "left";

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 12 }}>{t("fetchingSatellite")}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background, padding: 40 }}>
        <Feather name="alert-circle" size={40} color={colors.destructive} />
        <Text style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 18, marginTop: 16, textAlign: "center" }}>{t("satelliteUnavailable")}</Text>
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 14, marginTop: 8, textAlign: "center" }}>{(error as Error).message}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        <View style={[styles.refreshRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
          <Text style={[styles.lastUpdated, { color: colors.mutedForeground }]}>
            {t("lastUpdated")}: {ndviData ? new Date(ndviData.capturedAt).toLocaleString(isRTL ? "ar-SD" : "en-US") : "-"}
          </Text>
          <TouchableOpacity onPress={() => refetch()} style={styles.refreshBtn}>
            <Feather name="refresh-cw" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {ndviData && <NdviGauge value={ndviData.ndviIndex} category={ndviData.ndviCategory} t={t} isRTL={isRTL} />}

        {ndviData && (
          <View style={[styles.analysisCard, { backgroundColor: colors.card }]}>
            <View style={[styles.analysisHeader, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
              <Feather name="info" size={16} color={colors.primary} />
              <Text style={[styles.analysisTitle, { color: colors.foreground }]}>{t("analysis")}</Text>
            </View>
            <Text style={[styles.analysisText, { color: colors.foreground, textAlign }]}>{ndviData.analysis}</Text>
            <View style={[styles.cloudRow, { backgroundColor: colors.secondary, flexDirection: isRTL ? "row-reverse" : "row" }]}>
              <Feather name="cloud" size={14} color={colors.mutedForeground} />
              <Text style={[styles.cloudText, { color: colors.mutedForeground }]}>
                {t("cloudCoverage")}: {ndviData.cloudCoverage.toFixed(1)}%
              </Text>
            </View>
          </View>
        )}

        {(history?.length ?? 0) > 0 && (
          <View>
            <Text style={[styles.historyTitle, { color: colors.foreground, textAlign }]}>{t("ndviHistory")}</Text>
            {history?.map((item) => {
              const cfg = NDVI_CONFIG[item.ndviCategory as keyof typeof NDVI_CONFIG] ?? NDVI_CONFIG.moderate_vegetation;
              return (
                <View key={item.id} style={[styles.historyItem, { backgroundColor: colors.card, flexDirection: isRTL ? "row-reverse" : "row" }]}>
                  <View style={{ flex: 1, alignItems: isRTL ? "flex-end" : "flex-start" }}>
                    <Text style={[styles.historyDate, { color: colors.foreground }]}>
                      {new Date(item.capturedAt).toLocaleDateString(isRTL ? "ar-SD" : "en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </Text>
                    <Text style={[styles.historyCategory, { color: cfg.color }]}>{t(item.ndviCategory as any)}</Text>
                  </View>
                  <Text style={[styles.historyNdvi, { color: cfg.color }]}>{item.ndviIndex.toFixed(3)}</Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const gaugeStyles = StyleSheet.create({
  container: { borderRadius: 16, padding: 18, marginBottom: 16 },
  header: { justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  label: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  value: { fontSize: 36, fontFamily: "Inter_700Bold", marginTop: 2 },
  badge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  badgeText: { color: "#fff", fontSize: 11, fontFamily: "Inter_600SemiBold" },
  track: { height: 10, borderRadius: 5, backgroundColor: "rgba(0,0,0,0.1)", overflow: "hidden", marginBottom: 6 },
  fill: { height: "100%", borderRadius: 5 },
  scale: { justifyContent: "space-between" },
  scaleText: { fontSize: 10, fontFamily: "Inter_400Regular", color: "rgba(0,0,0,0.4)" },
});

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  refreshRow: { justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  lastUpdated: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
  refreshBtn: { padding: 6 },
  analysisCard: { borderRadius: 16, padding: 16, marginBottom: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  analysisHeader: { alignItems: "center", gap: 8, marginBottom: 10 },
  analysisTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  analysisText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20, marginBottom: 12 },
  cloudRow: { alignItems: "center", gap: 6, borderRadius: 8, padding: 10 },
  cloudText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  historyTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 12 },
  historyItem: { alignItems: "center", borderRadius: 12, padding: 14, marginBottom: 8 },
  historyDate: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  historyCategory: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  historyNdvi: { fontSize: 20, fontFamily: "Inter_700Bold" },
});
