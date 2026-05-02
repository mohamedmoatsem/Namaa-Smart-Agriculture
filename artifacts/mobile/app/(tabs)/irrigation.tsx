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
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { useGetIrrigationRecommendation } from "@workspace/api-client-react";

const SOIL_KEYS = ["clay", "sandy", "loamy", "silty", "peaty", "chalky"] as const;
const CROP_KEYS = ["wheat", "sorghum", "sesame", "cotton", "maize", "millet"] as const;
const STAGE_KEYS = ["seedling", "vegetative", "flowering", "fruiting", "harvest"] as const;

function SliderInput({ label, value, min, max, unit, onChange, color }: {
  label: string; value: number; min: number; max: number; unit: string; onChange: (v: number) => void; color: string;
}) {
  const steps = 20;
  const threshold = Math.round((value - min) / (max - min) * steps);
  return (
    <View style={sliderStyles.wrap}>
      <View style={sliderStyles.row}>
        <Text style={[sliderStyles.label, { color }]}>{label}</Text>
        <View style={[sliderStyles.valueBubble, { backgroundColor: color + "18" }]}>
          <Text style={[sliderStyles.value, { color }]}>{value}{unit}</Text>
        </View>
      </View>
      <View style={sliderStyles.track}>
        {Array.from({ length: steps }, (_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => { onChange(Math.round(min + (i / (steps - 1)) * (max - min))); Haptics.selectionAsync(); }}
            style={[sliderStyles.segment, { backgroundColor: i < threshold ? color : color + "22" }]}
          />
        ))}
      </View>
      <View style={sliderStyles.minMax}>
        <Text style={sliderStyles.minMaxText}>{min}{unit}</Text>
        <Text style={sliderStyles.minMaxText}>{max}{unit}</Text>
      </View>
    </View>
  );
}

function ChipGroup({ keys, selected, onSelect, t, isRTL }: {
  keys: readonly string[]; selected: string; onSelect: (v: string) => void; t: (k: any) => string; isRTL: boolean;
}) {
  return (
    <View style={[chipStyles.grid, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
      {keys.map((key) => (
        <TouchableOpacity
          key={key}
          onPress={() => { onSelect(key); Haptics.selectionAsync(); }}
          activeOpacity={0.8}
        >
          {selected === key ? (
            <LinearGradient colors={["#1B5E20", "#2E7D32"]} style={chipStyles.active}>
              <Text style={chipStyles.activeText}>{t(key as any)}</Text>
            </LinearGradient>
          ) : (
            <View style={chipStyles.inactive}>
              <Text style={chipStyles.inactiveText}>{t(key as any)}</Text>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function IrrigationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, isRTL } = useTranslation();
  const [temperature, setTemperature] = useState(30);
  const [humidity, setHumidity] = useState(50);
  const [soilType, setSoilType] = useState("loamy");
  const [cropType, setCropType] = useState("wheat");
  const [growthStage, setGrowthStage] = useState("vegetative");
  const [result, setResult] = useState<any>(null);

  const { mutate: recommend, isPending } = useGetIrrigationRecommendation({
    mutation: {
      onSuccess: (data) => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); setResult(data); },
      onError: (err: Error) => Alert.alert(t("errorTitle"), err.message || t("errorMsg")),
    },
  });

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const textAlign = isRTL ? "right" : "left";

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 84 + 34 : 90 }}>

        {/* ── Gradient header ── */}
        <LinearGradient colors={["#01579B", "#0288D1"]} style={{ paddingTop: topPadding + 12, paddingBottom: 20, paddingHorizontal: 20 }}>
          <View style={[{ flexDirection: isRTL ? "row-reverse" : "row", alignItems: "center", gap: 12 }]}>
            <View style={styles.headerIcon}>
              <Feather name="droplet" size={20} color="#fff" />
            </View>
            <View style={{ flex: 1, alignItems: isRTL ? "flex-end" : "flex-start" }}>
              <Text style={styles.headerTitle}>{t("smartIrrigation")}</Text>
              <Text style={styles.headerSubtitle}>{t("irrigationSubtitle")}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>

          {/* ── Environment sliders ── */}
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground, textAlign }]}>{t("environmentalConditions")}</Text>
            <SliderInput label={t("temperature")} value={temperature} min={15} max={50} unit="°C" onChange={setTemperature} color="#EA580C" />
            <SliderInput label={t("humidity")} value={humidity} min={10} max={100} unit="%" onChange={setHumidity} color="#0288D1" />
          </View>

          {/* ── Soil type ── */}
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground, textAlign }]}>{t("soilType")}</Text>
            <ChipGroup keys={SOIL_KEYS} selected={soilType} onSelect={setSoilType} t={t} isRTL={isRTL} />
          </View>

          {/* ── Crop type ── */}
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground, textAlign }]}>{t("cropType")}</Text>
            <ChipGroup keys={CROP_KEYS} selected={cropType} onSelect={setCropType} t={t} isRTL={isRTL} />
          </View>

          {/* ── Growth stage ── */}
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground, textAlign }]}>{t("growthStageLabel")}</Text>
            <ChipGroup keys={STAGE_KEYS} selected={growthStage} onSelect={setGrowthStage} t={t} isRTL={isRTL} />
          </View>

          {/* ── Submit ── */}
          <TouchableOpacity
            style={[styles.submitBtn, isPending && { opacity: 0.7 }]}
            onPress={() => recommend({ data: { temperature, humidity, soilType: soilType as any, cropType, cropGrowthStage: growthStage as any } })}
            disabled={isPending}
            activeOpacity={0.88}
          >
            <LinearGradient
              colors={["#01579B", "#0288D1"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.submitGrad, { flexDirection: isRTL ? "row-reverse" : "row" }]}
            >
              {isPending ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Feather name="droplet" size={18} color="#fff" />
                  <Text style={styles.submitText}>{t("getRecommendation")}</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          {/* ── Result ── */}
          {result && (
            <>
              {/* Irrigation decision banner */}
              <View style={[styles.decisionBanner, { flexDirection: isRTL ? "row-reverse" : "row", backgroundColor: result.shouldIrrigateNow ? "#F0FDF4" : "#FFF7ED", borderLeftColor: result.shouldIrrigateNow ? "#16A34A" : "#D97706", borderLeftWidth: 4 }]}>
                <View style={[styles.decisionIcon, { backgroundColor: result.shouldIrrigateNow ? "#DCFCE7" : "#FEF3C7" }]}>
                  <Feather name={result.shouldIrrigateNow ? "check-circle" : "clock"} size={22} color={result.shouldIrrigateNow ? "#16A34A" : "#D97706"} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.decisionTitle, { color: result.shouldIrrigateNow ? "#166534" : "#92400E", textAlign }]}>
                    {result.shouldIrrigateNow ? t("irrigateNow") : `${t("nextIrrigationIn")} ${Math.round(result.nextIrrigationHours)}h`}
                  </Text>
                  <Text style={[styles.decisionSub, { textAlign }]}>
                    {Math.round(result.waterAmountLitersPerHectare).toLocaleString()} {t("litersPerHectare")}
                  </Text>
                </View>
              </View>

              {/* 7-day schedule */}
              <Text style={[styles.sectionLabel, { color: colors.foreground, textAlign }]}>{t("sevenDaySchedule")}</Text>
              <View style={[styles.scheduleCard, { backgroundColor: colors.card }]}>
                {result.schedule.length === 0 ? (
                  <Text style={[styles.emptySchedule, { color: colors.mutedForeground, textAlign }]}>{t("noIrrigationWeek")}</Text>
                ) : result.schedule.map((entry: any, i: number) => (
                  <View key={i} style={[styles.scheduleRow, { flexDirection: isRTL ? "row-reverse" : "row" }, i < result.schedule.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                    <View style={[styles.scheduleLeft, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                      <View style={styles.scheduleDot} />
                      <Text style={[styles.scheduleDay, { color: colors.foreground }]}>{entry.day}</Text>
                    </View>
                    <View style={{ alignItems: isRTL ? "flex-start" : "flex-end" }}>
                      <Text style={[styles.scheduleTime, { color: "#0288D1" }]}>{entry.timeOfDay}</Text>
                      <Text style={[styles.scheduleDuration, { color: colors.mutedForeground }]}>{entry.durationMinutes} min</Text>
                    </View>
                  </View>
                ))}
              </View>

              {/* Tips */}
              <Text style={[styles.sectionLabel, { color: colors.foreground, textAlign, marginTop: 16 }]}>{t("tips")}</Text>
              <View style={[styles.tipsCard, { backgroundColor: colors.card }]}>
                {result.tips.map((tip: string, i: number) => (
                  <View key={i} style={[styles.tipRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                    <View style={styles.tipDot} />
                    <Text style={[styles.tipText, { color: colors.foreground, textAlign }]}>{tip}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSubtitle: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.75)", marginTop: 2 },

  card: {
    borderRadius: 16, padding: 18, marginBottom: 14,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 16 },

  submitBtn: {
    borderRadius: 14, overflow: "hidden", marginBottom: 20,
    shadowColor: "#0288D1", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  submitGrad: { alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 15 },
  submitText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },

  decisionBanner: {
    alignItems: "center", gap: 14, borderRadius: 14, padding: 16, marginBottom: 20,
  },
  decisionIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  decisionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 3 },
  decisionSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#6B7A65" },

  sectionLabel: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 10 },

  scheduleCard: {
    borderRadius: 14, overflow: "hidden",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
    marginBottom: 4,
  },
  emptySchedule: { padding: 16, textAlign: "center", fontFamily: "Inter_400Regular", fontSize: 13 },
  scheduleRow: { justifyContent: "space-between", alignItems: "center", padding: 14 },
  scheduleLeft: { alignItems: "center", gap: 10 },
  scheduleDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#0288D1" },
  scheduleDay: { fontSize: 14, fontFamily: "Inter_500Medium" },
  scheduleTime: { fontSize: 13, fontFamily: "Inter_700Bold" },
  scheduleDuration: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },

  tipsCard: {
    borderRadius: 14, padding: 16, marginBottom: 4,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  tipRow: { alignItems: "flex-start", gap: 10, marginBottom: 10 },
  tipDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#0288D1", marginTop: 6 },
  tipText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 21 },
});

const sliderStyles = StyleSheet.create({
  wrap: { marginBottom: 18 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  valueBubble: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  value: { fontSize: 14, fontFamily: "Inter_700Bold" },
  track: { flexDirection: "row", gap: 2 },
  segment: { flex: 1, height: 8, borderRadius: 4 },
  minMax: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
  minMaxText: { fontSize: 10, fontFamily: "Inter_400Regular", color: "#9CA3AF" },
});

const chipStyles = StyleSheet.create({
  grid: { flexWrap: "wrap", gap: 8 },
  active: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  activeText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#fff" },
  inactive: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: "#EDF5ED", borderWidth: 1.5, borderColor: "transparent" },
  inactiveText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#374151" },
});
