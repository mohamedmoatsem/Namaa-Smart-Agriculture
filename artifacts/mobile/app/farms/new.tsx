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
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { useCreateFarm, getGetFarmsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const SOIL_KEYS = ["clay", "sandy", "loamy", "silty", "peaty", "chalky"] as const;

export default function NewFarmScreen() {
  const colors = useColors();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t, isRTL } = useTranslation();
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [cropType, setCropType] = useState("");
  const [areaHectares, setAreaHectares] = useState("");
  const [soilType, setSoilType] = useState("loamy");
  const [notes, setNotes] = useState("");

  const { mutate: createFarm, isPending } = useCreateFarm({
    mutation: {
      onSuccess: () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        queryClient.invalidateQueries({ queryKey: getGetFarmsQueryKey() });
        router.back();
      },
      onError: (err: Error) => {
        Alert.alert(t("errorTitle"), err.message || t("errorMsg"));
      },
    },
  });

  const handleCreate = () => {
    if (!name.trim() || !location.trim() || !cropType.trim()) {
      Alert.alert(t("missingFields"), t("missingFieldsMsg"));
      return;
    }
    createFarm({
      data: {
        name: name.trim(),
        location: location.trim(),
        cropType: cropType.trim(),
        soilType: soilType as any,
        areaHectares: areaHectares ? parseFloat(areaHectares) : undefined,
        notes: notes.trim() || undefined,
      },
    });
  };

  const textAlign = isRTL ? "right" : "left";

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {[
          { label: `${t("farmName")} *`, value: name, setter: setName, placeholder: t("farmNamePlaceholder") },
          { label: `${t("location")} *`, value: location, setter: setLocation, placeholder: t("locationFarmPlaceholder") },
          { label: `${t("cropType")} *`, value: cropType, setter: setCropType, placeholder: t("cropTypePlaceholder") },
          { label: t("areaHectares"), value: areaHectares, setter: setAreaHectares, placeholder: t("areaPlaceholder"), numeric: true },
        ].map(({ label, value, setter, placeholder, numeric }) => (
          <View key={label} style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground, textAlign }]}>{label}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, textAlign }]}
              value={value}
              onChangeText={setter}
              placeholder={placeholder}
              placeholderTextColor={colors.mutedForeground}
              keyboardType={numeric ? "numeric" : "default"}
            />
          </View>
        ))}

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground, textAlign }]}>{t("soilType")}</Text>
          <View style={[styles.soilGrid, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
            {SOIL_KEYS.map(s => (
              <TouchableOpacity
                key={s}
                style={[styles.soilChip, { backgroundColor: soilType === s ? colors.primary : colors.card, borderColor: soilType === s ? colors.primary : colors.border }]}
                onPress={() => { setSoilType(s); Haptics.selectionAsync(); }}
              >
                <Text style={[styles.soilChipText, { color: soilType === s ? "#fff" : colors.foreground }]}>{t(s as any)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground, textAlign }]}>{t("notesOptional")}</Text>
          <TextInput
            style={[styles.input, styles.textarea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, textAlign }]}
            value={notes}
            onChangeText={setNotes}
            placeholder={t("notesPlaceholder")}
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
          />
        </View>

        <TouchableOpacity
          style={[styles.createButton, { backgroundColor: colors.primary, opacity: isPending ? 0.7 : 1, flexDirection: isRTL ? "row-reverse" : "row" }]}
          onPress={handleCreate}
          disabled={isPending}
          activeOpacity={0.85}
        >
          {isPending ? <ActivityIndicator color="#fff" /> : (
            <>
              <Feather name="plus" size={18} color="#fff" />
              <Text style={styles.createButtonText}>{t("addFarm")}</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  field: { marginBottom: 18 },
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 7 },
  input: { borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: "Inter_400Regular" },
  textarea: { height: 80, textAlignVertical: "top", paddingTop: 12 },
  soilGrid: { flexWrap: "wrap", gap: 8 },
  soilChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5 },
  soilChipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  createButton: { alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 15, borderRadius: 14, marginTop: 8 },
  createButtonText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
