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
import { useGetSatelliteNdvi, useGetSatelliteHistory } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetSatelliteNdviQueryKey } from "@workspace/api-client-react";

const NDVI_CONFIG = {
  bare_soil: { label: "Bare Soil", color: "#BF360C", bg: "#FFEBEE" },
  sparse_vegetation: { label: "Sparse Vegetation", color: "#F57C00", bg: "#FFF3E0" },
  moderate_vegetation: { label: "Moderate Vegetation", color: "#F9A825", bg: "#FFFDE7" },
  dense_vegetation: { label: "Healthy Vegetation", color: "#2E7D32", bg: "#E8F5E9" },
};

function NdviGauge({ value, category }: { value: number; category: string }) {
  const config = NDVI_CONFIG[category as keyof typeof NDVI_CONFIG] ?? NDVI_CONFIG.moderate_vegetation;
  const percentage = Math.max(0, Math.min(1, (value + 1) / 2));

  return (
    <View style={[gaugeStyles.container, { backgroundColor: config.bg }]}>
      <View style={gaugeStyles.header}>
        <View>
          <Text style={[gaugeStyles.label, { color: config.color }]}>NDVI Index</Text>
          <Text style={[gaugeStyles.value, { color: config.color }]}>{value.toFixed(3)}</Text>
        </View>
        <View style={[gaugeStyles.badge, { backgroundColor: config.color }]}>
          <Text style={gaugeStyles.badgeText}>{config.label}</Text>
        </View>
      </View>
      <View style={gaugeStyles.track}>
        <View style={[gaugeStyles.fill, { width: `${percentage * 100}%` as any, backgroundColor: config.color }]} />
      </View>
      <View style={gaugeStyles.scale}>
        <Text style={gaugeStyles.scaleText}>-1 (Dead)</Text>
        <Text style={gaugeStyles.scaleText}>0</Text>
        <Text style={gaugeStyles.scaleText}>+1 (Lush)</Text>
      </View>
    </View>
  );
}

export default function SatelliteScreen() {
  const colors = useColors();
  const { farmId: farmIdStr } = useLocalSearchParams<{ farmId: string }>();
  const farmId = parseInt(farmIdStr ?? "0");
  const queryClient = useQueryClient();

  const { data: ndviData, isLoading, error, refetch } = useGetSatelliteNdvi(farmId, {
    query: { enabled: farmId > 0 },
  });

  const { data: history } = useGetSatelliteHistory(farmId, { limit: 5 }, {
    query: { enabled: farmId > 0 },
  });

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 12 }}>
          Fetching satellite data...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background, padding: 40 }}>
        <Feather name="alert-circle" size={40} color={colors.destructive} />
        <Text style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 18, marginTop: 16, textAlign: "center" }}>
          Satellite data unavailable
        </Text>
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 14, marginTop: 8, textAlign: "center" }}>
          {(error as Error).message}
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        {/* Refresh */}
        <View style={styles.refreshRow}>
          <Text style={[styles.lastUpdated, { color: colors.mutedForeground }]}>
            Last updated: {ndviData ? new Date(ndviData.capturedAt).toLocaleString() : "-"}
          </Text>
          <TouchableOpacity onPress={() => refetch()} style={styles.refreshBtn}>
            <Feather name="refresh-cw" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* NDVI Gauge */}
        {ndviData && (
          <NdviGauge value={ndviData.ndviIndex} category={ndviData.ndviCategory} />
        )}

        {/* Analysis */}
        {ndviData && (
          <View style={[styles.analysisCard, { backgroundColor: colors.card }]}>
            <View style={styles.analysisHeader}>
              <Feather name="info" size={16} color={colors.primary} />
              <Text style={[styles.analysisTitle, { color: colors.foreground }]}>Analysis</Text>
            </View>
            <Text style={[styles.analysisText, { color: colors.foreground }]}>{ndviData.analysis}</Text>

            <View style={[styles.cloudRow, { backgroundColor: colors.secondary }]}>
              <Feather name="cloud" size={14} color={colors.mutedForeground} />
              <Text style={[styles.cloudText, { color: colors.mutedForeground }]}>
                Cloud coverage: {ndviData.cloudCoverage.toFixed(1)}%
              </Text>
            </View>
          </View>
        )}

        {/* History */}
        {(history?.length ?? 0) > 0 && (
          <View>
            <Text style={[styles.historyTitle, { color: colors.foreground }]}>NDVI History</Text>
            {history?.map((item, index) => {
              const cfg = NDVI_CONFIG[item.ndviCategory as keyof typeof NDVI_CONFIG] ?? NDVI_CONFIG.moderate_vegetation;
              return (
                <View key={item.id} style={[styles.historyItem, { backgroundColor: colors.card }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.historyDate, { color: colors.foreground }]}>
                      {new Date(item.capturedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </Text>
                    <Text style={[styles.historyCategory, { color: cfg.color }]}>{cfg.label}</Text>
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
  container: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  label: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  value: { fontSize: 36, fontFamily: "Inter_700Bold", marginTop: 2 },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgeText: { color: "#fff", fontSize: 11, fontFamily: "Inter_600SemiBold" },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: "rgba(0,0,0,0.1)",
    overflow: "hidden",
    marginBottom: 6,
  },
  fill: { height: "100%", borderRadius: 5 },
  scale: { flexDirection: "row", justifyContent: "space-between" },
  scaleText: { fontSize: 10, fontFamily: "Inter_400Regular", color: "rgba(0,0,0,0.4)" },
});

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  refreshRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  lastUpdated: { fontSize: 12, fontFamily: "Inter_400Regular" },
  refreshBtn: { padding: 6 },
  analysisCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  analysisHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  analysisTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  analysisText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20, marginBottom: 12 },
  cloudRow: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 8, padding: 10 },
  cloudText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  historyTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 12 },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  historyDate: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  historyCategory: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  historyNdvi: { fontSize: 20, fontFamily: "Inter_700Bold" },
});
