import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { useGetFarm, useUpdateFarm, useDeleteFarm, useGetCropHealthHistory, useGetIrrigationLogs, getGetFarmsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";

export default function FarmDetailScreen() {
  const colors = useColors();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const farmId = parseInt(id ?? "0");
  const { user } = useAuth();
  const { t, isRTL } = useTranslation();
  const isPremium = user?.subscriptionTier === "premium";

  const { data: farm, isLoading } = useGetFarm(farmId);
  const { data: healthHistory } = useGetCropHealthHistory({ farmId, limit: 3 });
  const { data: irrigationHistory } = useGetIrrigationLogs({ farmId, limit: 3 });

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [cropType, setCropType] = useState("");
  const [notes, setNotes] = useState("");

  const { mutate: updateFarm, isPending: updatePending } = useUpdateFarm({
    mutation: {
      onSuccess: () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        queryClient.invalidateQueries({ queryKey: getGetFarmsQueryKey() });
        setEditing(false);
      },
      onError: (err: Error) => Alert.alert(t("errorTitle"), err.message),
    },
  });

  const { mutate: deleteFarm, isPending: deletePending } = useDeleteFarm({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetFarmsQueryKey() });
        router.back();
      },
      onError: (err: Error) => Alert.alert(t("errorTitle"), err.message),
    },
  });

  const startEdit = () => {
    setName(farm?.name ?? "");
    setLocation(farm?.location ?? "");
    setCropType(farm?.cropType ?? "");
    setNotes(farm?.notes ?? "");
    setEditing(true);
  };

  const handleSave = () => {
    updateFarm({ farmId, data: { name, location, cropType, soilType: farm?.soilType as any, notes: notes || undefined } });
  };

  const handleDelete = () => {
    Alert.alert(t("deleteFarmTitle"), `"${farm?.name}"\n${t("deleteFarmMsg")}`, [
      { text: t("cancel"), style: "cancel" },
      { text: t("delete"), style: "destructive", onPress: () => deleteFarm({ farmId }) },
    ]);
  };

  const textAlign = isRTL ? "right" : "left";

  if (isLoading) {
    return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }
  if (!farm) {
    return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}><Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>{t("farmNotFound")}</Text></View>;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        {/* Hero Card */}
        <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
          <Text style={[styles.heroName, { textAlign }]}>{farm.name}</Text>
          <View style={[styles.heroMeta, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
            <Feather name="map-pin" size={13} color="rgba(255,255,255,0.8)" />
            <Text style={styles.heroLocation}>{farm.location}</Text>
          </View>
          <View style={[styles.heroBadges, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
            {[farm.cropType, `${t(farm.soilType as any) || farm.soilType} ${t("soilType").toLowerCase()}`, farm.areaHectares ? `${farm.areaHectares} ha` : null].filter(Boolean).map((b, i) => (
              <View key={i} style={styles.heroBadge}><Text style={styles.heroBadgeText}>{b}</Text></View>
            ))}
          </View>
        </View>

        {/* Actions */}
        <View style={[styles.actions, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border, flexDirection: isRTL ? "row-reverse" : "row" }]} onPress={startEdit}>
            <Feather name="edit-2" size={16} color={colors.primary} />
            <Text style={[styles.actionBtnText, { color: colors.primary }]}>{t("edit")}</Text>
          </TouchableOpacity>
          {isPremium && (
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.premiumBg, borderColor: colors.accent, flexDirection: isRTL ? "row-reverse" : "row" }]} onPress={() => router.push(`/satellite/${farmId}`)}>
              <Feather name="radio" size={16} color={colors.accent} />
              <Text style={[styles.actionBtnText, { color: colors.accent }]}>{t("satellite")}</Text>
            </TouchableOpacity>
          )}
          {deletePending ? <ActivityIndicator color={colors.destructive} /> : (
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#FFEBEE", borderColor: colors.destructive, flexDirection: isRTL ? "row-reverse" : "row" }]} onPress={handleDelete}>
              <Feather name="trash-2" size={16} color={colors.destructive} />
              <Text style={[styles.actionBtnText, { color: colors.destructive }]}>{t("delete")}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Edit Form */}
        {editing && (
          <View style={[styles.editCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, textAlign }]}>{t("editFarm")}</Text>
            {[
              { label: t("farmName"), value: name, setter: setName },
              { label: t("location"), value: location, setter: setLocation },
              { label: t("cropType"), value: cropType, setter: setCropType },
            ].map(({ label, value, setter }) => (
              <View key={label} style={{ marginBottom: 14 }}>
                <Text style={[styles.inputLabel, { color: colors.foreground, textAlign }]}>{label}</Text>
                <TextInput
                  style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.surface, textAlign }]}
                  value={value}
                  onChangeText={setter}
                  placeholderTextColor={colors.mutedForeground}
                />
              </View>
            ))}
            <View style={{ marginBottom: 16 }}>
              <Text style={[styles.inputLabel, { color: colors.foreground, textAlign }]}>{t("notes")}</Text>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.surface, height: 72, textAlignVertical: "top", paddingTop: 10, textAlign }]}
                value={notes}
                onChangeText={setNotes}
                multiline
                placeholderTextColor={colors.mutedForeground}
              />
            </View>
            <View style={{ flexDirection: isRTL ? "row-reverse" : "row", gap: 10 }}>
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary, flex: 1, opacity: updatePending ? 0.7 : 1 }]} onPress={handleSave} disabled={updatePending}>
                {updatePending ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.saveBtnText}>{t("save")}</Text>}
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.secondary, flex: 1 }]} onPress={() => setEditing(false)}>
                <Text style={[styles.saveBtnText, { color: colors.foreground }]}>{t("cancel")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Health History */}
        {(healthHistory?.length ?? 0) > 0 && (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 10, textAlign }]}>{t("recentHealthChecks")}</Text>
            {healthHistory?.map(r => (
              <View key={r.id} style={[styles.historyItem, { backgroundColor: colors.card, flexDirection: isRTL ? "row-reverse" : "row" }]}>
                <View style={[styles.severityDot, { backgroundColor: r.severity === "healthy" ? "#2E7D32" : r.severity === "mild" ? "#F57C00" : r.severity === "moderate" ? "#E65100" : "#C62828" }]} />
                <View style={{ flex: 1, alignItems: isRTL ? "flex-end" : "flex-start" }}>
                  <Text style={[styles.historyTitle, { color: colors.foreground }]}>{r.disease.split("(")[0]?.trim()}</Text>
                  <Text style={[styles.historyDate, { color: colors.mutedForeground }]}>{new Date(r.createdAt).toLocaleDateString(isRTL ? "ar-SD" : "en-US")}</Text>
                </View>
                <Text style={[styles.confidenceText, { color: colors.mutedForeground }]}>{Math.round(r.confidence * 100)}%</Text>
              </View>
            ))}
          </View>
        )}

        {/* Irrigation History */}
        {(irrigationHistory?.length ?? 0) > 0 && (
          <View style={{ marginTop: 8 }}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 10, textAlign }]}>{t("recentIrrigationLogs")}</Text>
            {irrigationHistory?.map(r => (
              <View key={r.id} style={[styles.historyItem, { backgroundColor: colors.card, flexDirection: isRTL ? "row-reverse" : "row" }]}>
                <Feather name="droplet" size={16} color={r.shouldIrrigateNow ? "#1565C0" : colors.mutedForeground} />
                <View style={{ flex: 1, alignItems: isRTL ? "flex-end" : "flex-start" }}>
                  <Text style={[styles.historyTitle, { color: colors.foreground }]}>{r.shouldIrrigateNow ? t("irrigationNeeded") : t("noIrrigationNeeded")}</Text>
                  <Text style={[styles.historyDate, { color: colors.mutedForeground }]}>{r.cropGrowthStage} · {new Date(r.createdAt).toLocaleDateString(isRTL ? "ar-SD" : "en-US")}</Text>
                </View>
                <Text style={[styles.confidenceText, { color: colors.mutedForeground }]}>{r.temperature}°C</Text>
              </View>
            ))}
          </View>
        )}

        {!isPremium && (
          <View style={[styles.premiumBanner, { backgroundColor: colors.premiumBg, flexDirection: isRTL ? "row-reverse" : "row" }]}>
            <Feather name="star" size={16} color={colors.accent} />
            <Text style={[styles.premiumBannerText, { color: colors.foreground, textAlign }]}>{t("premiumBannerText")}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  heroCard: { borderRadius: 18, padding: 20, marginBottom: 16 },
  heroName: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff", marginBottom: 6 },
  heroMeta: { alignItems: "center", gap: 5, marginBottom: 12 },
  heroLocation: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)" },
  heroBadges: { gap: 8, flexWrap: "wrap" },
  heroBadge: { backgroundColor: "rgba(255,255,255,0.25)", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  heroBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#fff" },
  actions: { gap: 10, marginBottom: 20 },
  actionBtn: { flex: 1, alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 11, borderRadius: 10, borderWidth: 1.5 },
  actionBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  editCard: { borderRadius: 14, padding: 16, marginBottom: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 14 },
  inputLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  input: { borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14, fontFamily: "Inter_400Regular" },
  saveBtn: { paddingVertical: 12, borderRadius: 10, alignItems: "center" },
  saveBtnText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 },
  historyItem: { alignItems: "center", gap: 12, borderRadius: 12, padding: 12, marginBottom: 8 },
  severityDot: { width: 10, height: 10, borderRadius: 5 },
  historyTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  historyDate: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  confidenceText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  premiumBanner: { alignItems: "center", gap: 10, borderRadius: 12, padding: 14, marginTop: 16 },
  premiumBannerText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
});
