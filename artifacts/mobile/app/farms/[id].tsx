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
import { useGetFarm, useUpdateFarm, useDeleteFarm, useGetCropHealthHistory, useGetIrrigationLogs } from "@workspace/api-client-react";
import { getGetFarmsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";

export default function FarmDetailScreen() {
  const colors = useColors();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const farmId = parseInt(id ?? "0");
  const { user } = useAuth();
  const isPremium = user?.subscriptionTier === "premium";

  const { data: farm, isLoading } = useGetFarm(farmId);
  const { data: healthHistory } = useGetCropHealthHistory({ farmId, limit: 3 });
  const { data: irrigationHistory } = useGetIrrigationLogs({ farmId, limit: 3 });

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [cropType, setCropType] = useState("");
  const [notes, setNotes] = useState("");

  const { mutate: updateFarm, isPending: updatePending } = useUpdateFarm(farmId, {
    mutation: {
      onSuccess: () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        queryClient.invalidateQueries({ queryKey: getGetFarmsQueryKey() });
        setEditing(false);
      },
      onError: (err: Error) => Alert.alert("Error", err.message),
    },
  });

  const { mutate: deleteFarm, isPending: deletePending } = useDeleteFarm(farmId, {
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetFarmsQueryKey() });
        router.back();
      },
      onError: (err: Error) => Alert.alert("Error", err.message),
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
    updateFarm({ data: { name, location, cropType, soilType: farm?.soilType as any, notes: notes || undefined } });
  };

  const handleDelete = () => {
    Alert.alert("Delete Farm", `Delete "${farm?.name}"? This cannot be undone.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteFarm({}) },
    ]);
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!farm) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>Farm not found</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        {/* Header card */}
        <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
          <Text style={styles.heroName}>{farm.name}</Text>
          <View style={styles.heroMeta}>
            <Feather name="map-pin" size={13} color="rgba(255,255,255,0.8)" />
            <Text style={styles.heroLocation}>{farm.location}</Text>
          </View>
          <View style={styles.heroBadges}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>{farm.cropType}</Text>
            </View>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>{farm.soilType} soil</Text>
            </View>
            {farm.areaHectares && (
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>{farm.areaHectares} ha</Text>
              </View>
            )}
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={startEdit}
          >
            <Feather name="edit-2" size={16} color={colors.primary} />
            <Text style={[styles.actionBtnText, { color: colors.primary }]}>Edit</Text>
          </TouchableOpacity>
          {isPremium && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.premiumBg, borderColor: colors.accent }]}
              onPress={() => router.push(`/satellite/${farmId}`)}
            >
              <Feather name="radio" size={16} color={colors.accent} />
              <Text style={[styles.actionBtnText, { color: colors.accent }]}>Satellite</Text>
            </TouchableOpacity>
          )}
          {deletePending ? (
            <ActivityIndicator color={colors.destructive} />
          ) : (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: "#FFEBEE", borderColor: colors.destructive }]}
              onPress={handleDelete}
            >
              <Feather name="trash-2" size={16} color={colors.destructive} />
              <Text style={[styles.actionBtnText, { color: colors.destructive }]}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Edit Form */}
        {editing && (
          <View style={[styles.editCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Edit Farm</Text>
            {[
              { label: "Name", value: name, setter: setName, placeholder: "Farm name" },
              { label: "Location", value: location, setter: setLocation, placeholder: "Location" },
              { label: "Crop Type", value: cropType, setter: setCropType, placeholder: "Crop type" },
            ].map(({ label, value, setter, placeholder }) => (
              <View key={label} style={{ marginBottom: 14 }}>
                <Text style={[styles.inputLabel, { color: colors.foreground }]}>{label}</Text>
                <TextInput
                  style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.surface }]}
                  value={value}
                  onChangeText={setter}
                  placeholder={placeholder}
                  placeholderTextColor={colors.mutedForeground}
                />
              </View>
            ))}
            <View style={{ marginBottom: 16 }}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Notes</Text>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.surface, height: 72, textAlignVertical: "top", paddingTop: 10 }]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Notes..."
                placeholderTextColor={colors.mutedForeground}
                multiline
              />
            </View>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: colors.primary, flex: 1, opacity: updatePending ? 0.7 : 1 }]}
                onPress={handleSave}
                disabled={updatePending}
              >
                {updatePending ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.saveBtnText}>Save</Text>}
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: colors.secondary, flex: 1 }]}
                onPress={() => setEditing(false)}
              >
                <Text style={[styles.saveBtnText, { color: colors.foreground }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Recent Health Checks */}
        {(healthHistory?.length ?? 0) > 0 && (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 10 }]}>Recent Health Checks</Text>
            {healthHistory?.map(r => (
              <View key={r.id} style={[styles.historyItem, { backgroundColor: colors.card }]}>
                <View style={[styles.severityDot, { backgroundColor: r.severity === "healthy" ? "#2E7D32" : r.severity === "mild" ? "#F57C00" : r.severity === "moderate" ? "#E65100" : "#C62828" }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.historyTitle, { color: colors.foreground }]}>{r.disease.split("(")[0]?.trim()}</Text>
                  <Text style={[styles.historyDate, { color: colors.mutedForeground }]}>{new Date(r.createdAt).toLocaleDateString()}</Text>
                </View>
                <Text style={[styles.confidenceText, { color: colors.mutedForeground }]}>{Math.round(r.confidence * 100)}%</Text>
              </View>
            ))}
          </View>
        )}

        {/* Recent Irrigation */}
        {(irrigationHistory?.length ?? 0) > 0 && (
          <View style={{ marginTop: 8 }}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 10 }]}>Recent Irrigation Logs</Text>
            {irrigationHistory?.map(r => (
              <View key={r.id} style={[styles.historyItem, { backgroundColor: colors.card }]}>
                <Feather name="droplet" size={16} color={r.shouldIrrigateNow ? "#1565C0" : colors.mutedForeground} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.historyTitle, { color: colors.foreground }]}>
                    {r.shouldIrrigateNow ? "Irrigation needed" : "No irrigation needed"}
                  </Text>
                  <Text style={[styles.historyDate, { color: colors.mutedForeground }]}>{r.cropGrowthStage} · {new Date(r.createdAt).toLocaleDateString()}</Text>
                </View>
                <Text style={[styles.confidenceText, { color: colors.mutedForeground }]}>{r.temperature}°C</Text>
              </View>
            ))}
          </View>
        )}

        {!isPremium && (
          <View style={[styles.premiumBanner, { backgroundColor: colors.premiumBg }]}>
            <Feather name="star" size={16} color={colors.accent} />
            <Text style={[styles.premiumBannerText, { color: colors.foreground }]}>
              Upgrade to Premium for satellite NDVI monitoring of this farm
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  heroCard: {
    borderRadius: 18,
    padding: 20,
    marginBottom: 16,
  },
  heroName: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff", marginBottom: 6 },
  heroMeta: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 12 },
  heroLocation: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)" },
  heroBadges: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  heroBadge: { backgroundColor: "rgba(255,255,255,0.25)", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  heroBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#fff" },
  actions: { flexDirection: "row", gap: 10, marginBottom: 20 },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  actionBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  editCard: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 14 },
  inputLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  saveBtn: { paddingVertical: 12, borderRadius: 10, alignItems: "center" },
  saveBtnText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  severityDot: { width: 10, height: 10, borderRadius: 5 },
  historyTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  historyDate: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  confidenceText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  premiumBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
  },
  premiumBannerText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
});
