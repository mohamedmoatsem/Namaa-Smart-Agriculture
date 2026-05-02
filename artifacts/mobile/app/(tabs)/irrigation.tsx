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
import { useGetIrrigationRecommendation, useGetIrrigationLogs } from "@workspace/api-client-react";

const SOIL_TYPES = ["Clay", "Sandy", "Loamy", "Silty", "Peaty", "Chalky"];
const CROP_TYPES = ["Wheat", "Sorghum", "Sesame", "Cotton", "Maize", "Millet"];
const GROWTH_STAGES = ["Seedling", "Vegetative", "Flowering", "Fruiting", "Harvest"];

function Slider({ label, value, min, max, unit, onChange, color }: {
  label: string; value: number; min: number; max: number; unit: string; onChange: (v: number) => void; color: string;
}) {
  const steps = Array.from({ length: max - min + 1 }, (_, i) => min + i).filter((_, i) => i % Math.ceil((max - min) / 10) === 0 || min + i === max);
  return (
    <View style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
        <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color }}>{label}</Text>
        <Text style={{ fontSize: 15, fontFamily: "Inter_700Bold", color }}>{value}{unit}</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 3 }}>
        {Array.from({ length: 20 }, (_, i) => {
          const threshold = Math.round((value - min) / (max - min) * 20);
          return (
            <TouchableOpacity
              key={i}
              onPress={() => onChange(Math.round(min + (i / 19) * (max - min)))}
              style={{
                flex: 1,
                height: 6,
                borderRadius: 3,
                backgroundColor: i < threshold ? color : color + "30",
              }}
            />
          );
        })}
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
  const [temperature, setTemperature] = useState(30);
  const [humidity, setHumidity] = useState(50);
  const [soilType, setSoilType] = useState("Loamy");
  const [cropType, setCropType] = useState("Wheat");
  const [growthStage, setGrowthStage] = useState("Vegetative");
  const [result, setResult] = useState<any>(null);

  const { mutate: recommend, isPending } = useGetIrrigationRecommendation({
    mutation: {
      onSuccess: (data) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setResult(data);
      },
      onError: (err: Error) => {
        Alert.alert("Error", err.message || "Could not get recommendation");
      },
    },
  });

  const handleRecommend = () => {
    recommend({
      data: {
        temperature,
        humidity,
        soilType: soilType.toLowerCase() as any,
        cropType,
        cropGrowthStage: growthStage.toLowerCase() as any,
      },
    });
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 84 + 34 : 80 }}>
        <View style={{ paddingTop: topPadding + 16, paddingHorizontal: 20, paddingBottom: 20 }}>
          <Text style={[styles.title, { color: colors.foreground }]}>Smart Irrigation</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Get AI-powered watering recommendations</Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, marginHorizontal: 20 }]}>
          <Slider label="Temperature" value={temperature} min={15} max={50} unit="°C" onChange={setTemperature} color="#E65100" />
          <Slider label="Humidity" value={humidity} min={10} max={100} unit="%" onChange={setHumidity} color="#1565C0" />

          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Soil Type</Text>
          <View style={styles.chipGrid}>
            {SOIL_TYPES.map(s => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, { backgroundColor: soilType === s ? colors.primary : colors.secondary, borderColor: soilType === s ? colors.primary : colors.border }]}
                onPress={() => { setSoilType(s); Haptics.selectionAsync(); }}
              >
                <Text style={[styles.chipText, { color: soilType === s ? "#fff" : colors.foreground }]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.foreground, marginTop: 16 }]}>Crop Type</Text>
          <View style={styles.chipGrid}>
            {CROP_TYPES.map(c => (
              <TouchableOpacity
                key={c}
                style={[styles.chip, { backgroundColor: cropType === c ? colors.primary : colors.secondary, borderColor: cropType === c ? colors.primary : colors.border }]}
                onPress={() => { setCropType(c); Haptics.selectionAsync(); }}
              >
                <Text style={[styles.chipText, { color: cropType === c ? "#fff" : colors.foreground }]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.foreground, marginTop: 16 }]}>Growth Stage</Text>
          <View style={styles.chipGrid}>
            {GROWTH_STAGES.map(g => (
              <TouchableOpacity
                key={g}
                style={[styles.chip, { backgroundColor: growthStage === g ? colors.primary : colors.secondary, borderColor: growthStage === g ? colors.primary : colors.border }]}
                onPress={() => { setGrowthStage(g); Haptics.selectionAsync(); }}
              >
                <Text style={[styles.chipText, { color: growthStage === g ? "#fff" : colors.foreground }]}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary, opacity: isPending ? 0.7 : 1, marginTop: 20 }]}
            onPress={handleRecommend}
            disabled={isPending}
            activeOpacity={0.85}
          >
            {isPending ? <ActivityIndicator color="#fff" /> : (
              <>
                <Feather name="droplet" size={18} color="#fff" />
                <Text style={styles.buttonText}>Get Recommendation</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {result && (
          <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
            {/* Irrigate Now Alert */}
            <View style={[styles.alertBox, { backgroundColor: result.shouldIrrigateNow ? "#E8F5E9" : "#FFF3E0" }]}>
              <Feather
                name={result.shouldIrrigateNow ? "check-circle" : "clock"}
                size={24}
                color={result.shouldIrrigateNow ? "#2E7D32" : "#F57C00"}
              />
              <View style={{ flex: 1 }}>
                <Text style={[styles.alertTitle, { color: result.shouldIrrigateNow ? "#2E7D32" : "#E65100" }]}>
                  {result.shouldIrrigateNow ? "Irrigate Now" : `Next irrigation in ${Math.round(result.nextIrrigationHours)}h`}
                </Text>
                <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: "#666" }}>
                  {Math.round(result.waterAmountLitersPerHectare).toLocaleString()} L/hectare
                </Text>
              </View>
            </View>

            {/* Schedule */}
            <Text style={[styles.sectionLabel, { color: colors.foreground, marginTop: 16, marginBottom: 10 }]}>7-Day Schedule</Text>
            <View style={[styles.scheduleCard, { backgroundColor: colors.card }]}>
              {result.schedule.map((entry: any, i: number) => (
                <View key={i} style={[styles.scheduleRow, i < result.schedule.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                  <Text style={[styles.scheduleDay, { color: colors.foreground }]}>{entry.day}</Text>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={[styles.scheduleTime, { color: colors.primary }]}>{entry.timeOfDay}</Text>
                    <Text style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>{entry.durationMinutes} min</Text>
                  </View>
                </View>
              ))}
              {result.schedule.length === 0 && (
                <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 13, padding: 12, textAlign: "center" }}>
                  No irrigation needed this week
                </Text>
              )}
            </View>

            {/* Tips */}
            <Text style={[styles.sectionLabel, { color: colors.foreground, marginTop: 16, marginBottom: 10 }]}>Tips</Text>
            {result.tips.map((tip: string, i: number) => (
              <View key={i} style={styles.tipRow}>
                <View style={[styles.tipBullet, { backgroundColor: colors.primary }]} />
                <Text style={[styles.tipText, { color: colors.foreground }]}>{tip}</Text>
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
  card: {
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  chipGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  alertBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 14,
    padding: 16,
  },
  alertTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  scheduleCard: {
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  scheduleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
  },
  scheduleDay: { fontSize: 14, fontFamily: "Inter_500Medium" },
  scheduleTime: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  tipRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
    alignItems: "flex-start",
  },
  tipBullet: { width: 6, height: 6, borderRadius: 3, marginTop: 5 },
  tipText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
});
