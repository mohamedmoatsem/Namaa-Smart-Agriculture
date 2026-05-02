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
import { useGetIrrigationRecommendation } from "@workspace/api-client-react";

const SOIL_KEYS = ["clay", "sandy", "loamy", "silty", "peaty", "chalky"] as const;
const CROP_KEYS = ["wheat", "sorghum", "sesame", "cotton", "maize", "millet"] as const;
const STAGE_KEYS = ["seedling", "vegetative", "flowering", "fruiting", "harvest"] as const;

function Slider({ label, value, min, max, unit, onChange, color }: {
  label: string; value: number; min: number; max: number; unit: string; onChange: (v: number) => void; color: string;
}) {
  const threshold = Math.round((value - min) / (max - min) * 20);
  return (
    <View style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
        <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color }}>{label}</Text>
        <Text style={{ fontSize: 15, fontFamily: "Inter_700Bold", color }}>{value}{unit}</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 3 }}>
        {Array.from({ length: 20 }, (_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => onChange(Math.round(min + (i / 19) * (max - min)))}
            style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < threshold ? color : color + "30" }}
          />
        ))}
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 4 }}>
        <Text style={{ fontSize: 10, color: "#9E9E9E" }}>{min}{unit}</Text>
        <Text style={{ fontSize: 10, color: "#9E9E9E" }}>{max}{unit}</Text>
      </View>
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
      onSuccess: (data) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setResult(data);
      },
      onError: (err: Error) => {
        Alert.alert(t("errorTitle"), err.message || t("errorMsg"));
      },
    },
  });

  const handleRecommend = () => {
    recommend({
      data: {
        temperature,
        humidity,
        soilType: soilType as any,
        cropType,
        cropGrowthStage: growthStage as any,
      },
    });
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const textAlign = isRTL ? "right" : "left";

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 84 + 34 : 80 }}>
        <View style={{ paddingTop: topPadding + 16, paddingHorizontal: 20, paddingBottom: 20 }}>
          <Text style={[styles.title, { color: colors.foreground, textAlign }]}>{t("smartIrrigation")}</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground, textAlign }]}>{t("irrigationSubtitle")}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, marginHorizontal: 20 }]}>
          <Slider label={t("temperature")} value={temperature} min={15} max={50} unit="°C" onChange={setTemperature} color="#E65100" />
          <Slider label={t("humidity")} value={humidity} min={10} max={100} unit="%" onChange={setHumidity} color="#1565C0" />

          <Text style={[styles.sectionLabel, { color: colors.foreground, textAlign }]}>{t("soilType")}</Text>
          <View style={[styles.chipGrid, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
            {SOIL_KEYS.map(s => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, { backgroundColor: soilType === s ? colors.primary : colors.secondary, borderColor: soilType === s ? colors.primary : colors.border }]}
                onPress={() => { setSoilType(s); Haptics.selectionAsync(); }}
              >
                <Text style={[styles.chipText, { color: soilType === s ? "#fff" : colors.foreground }]}>{t(s as any)}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.foreground, marginTop: 16, textAlign }]}>{t("cropType")}</Text>
          <View style={[styles.chipGrid, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
            {CROP_KEYS.map(c => (
              <TouchableOpacity
                key={c}
                style={[styles.chip, { backgroundColor: cropType === c ? colors.primary : colors.secondary, borderColor: cropType === c ? colors.primary : colors.border }]}
                onPress={() => { setCropType(c); Haptics.selectionAsync(); }}
              >
                <Text style={[styles.chipText, { color: cropType === c ? "#fff" : colors.foreground }]}>{t(c as any)}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.foreground, marginTop: 16, textAlign }]}>
            {t("irrigations") === "عمليات الري" ? "مرحلة النمو" : "Growth Stage"}
          </Text>
          <View style={[styles.chipGrid, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
            {STAGE_KEYS.map(g => (
              <TouchableOpacity
                key={g}
                style={[styles.chip, { backgroundColor: growthStage === g ? colors.primary : colors.secondary, borderColor: growthStage === g ? colors.primary : colors.border }]}
                onPress={() => { setGrowthStage(g); Haptics.selectionAsync(); }}
              >
                <Text style={[styles.chipText, { color: growthStage === g ? "#fff" : colors.foreground }]}>{t(g as any)}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary, opacity: isPending ? 0.7 : 1, marginTop: 20, flexDirection: isRTL ? "row-reverse" : "row" }]}
            onPress={handleRecommend}
            disabled={isPending}
            activeOpacity={0.85}
          >
            {isPending ? <ActivityIndicator color="#fff" /> : (
              <>
                <Feather name="droplet" size={18} color="#fff" />
                <Text style={styles.buttonText}>{t("getRecommendation")}</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {result && (
          <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
            <View style={[styles.alertBox, { backgroundColor: result.shouldIrrigateNow ? "#E8F5E9" : "#FFF3E0", flexDirection: isRTL ? "row-reverse" : "row" }]}>
              <Feather name={result.shouldIrrigateNow ? "check-circle" : "clock"} size={24} color={result.shouldIrrigateNow ? "#2E7D32" : "#F57C00"} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.alertTitle, { color: result.shouldIrrigateNow ? "#2E7D32" : "#E65100", textAlign }]}>
                  {result.shouldIrrigateNow ? t("irrigateNow") : `${t("nextIrrigationIn")} ${Math.round(result.nextIrrigationHours)}h`}
                </Text>
                <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: "#666", textAlign }}>
                  {Math.round(result.waterAmountLitersPerHectare).toLocaleString()} {t("litersPerHectare")}
                </Text>
              </View>
            </View>

            <Text style={[styles.sectionLabel, { color: colors.foreground, marginTop: 16, marginBottom: 10, textAlign }]}>{t("sevenDaySchedule")}</Text>
            <View style={[styles.scheduleCard, { backgroundColor: colors.card }]}>
              {result.schedule.map((entry: any, i: number) => (
                <View key={i} style={[styles.scheduleRow, { flexDirection: isRTL ? "row-reverse" : "row" }, i < result.schedule.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                  <Text style={[styles.scheduleDay, { color: colors.foreground }]}>{entry.day}</Text>
                  <View style={{ alignItems: isRTL ? "flex-start" : "flex-end" }}>
                    <Text style={[styles.scheduleTime, { color: colors.primary }]}>{entry.timeOfDay}</Text>
                    <Text style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>{entry.durationMinutes} min</Text>
                  </View>
                </View>
              ))}
              {result.schedule.length === 0 && (
                <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 13, padding: 12, textAlign: "center" }}>
                  {t("noIrrigationWeek")}
                </Text>
              )}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.foreground, marginTop: 16, marginBottom: 10, textAlign }]}>{t("tips")}</Text>
            {result.tips.map((tip: string, i: number) => (
              <View key={i} style={[styles.tipRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                <View style={[styles.tipBullet, { backgroundColor: colors.primary }]} />
                <Text style={[styles.tipText, { color: colors.foreground, textAlign }]}>{tip}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 4 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular" },
  card: { borderRadius: 16, padding: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  sectionLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  chipGrid: { flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5 },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  button: { alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 12 },
  buttonText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  alertBox: { alignItems: "center", gap: 14, borderRadius: 14, padding: 16 },
  alertTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  scheduleCard: { borderRadius: 14, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  scheduleRow: { justifyContent: "space-between", alignItems: "center", padding: 14 },
  scheduleDay: { fontSize: 14, fontFamily: "Inter_500Medium" },
  scheduleTime: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  tipRow: { gap: 10, marginBottom: 10, alignItems: "flex-start" },
  tipBullet: { width: 6, height: 6, borderRadius: 3, marginTop: 5 },
  tipText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
});
