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
import { useCreateFarm } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetFarmsQueryKey } from "@workspace/api-client-react";

const SOIL_TYPES = [
  { key: "clay", label: "Clay" },
  { key: "sandy", label: "Sandy" },
  { key: "loamy", label: "Loamy" },
  { key: "silty", label: "Silty" },
  { key: "peaty", label: "Peaty" },
  { key: "chalky", label: "Chalky" },
];

export default function NewFarmScreen() {
  const colors = useColors();
  const router = useRouter();
  const queryClient = useQueryClient();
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
        Alert.alert("Error", err.message || "Could not create farm");
      },
    },
  });

  const handleCreate = () => {
    if (!name.trim() || !location.trim() || !cropType.trim()) {
      Alert.alert("Missing Fields", "Please fill in name, location and crop type");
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

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Farm Name *</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={name}
            onChangeText={setName}
            placeholder="e.g. North Gezira Farm"
            placeholderTextColor={colors.mutedForeground}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Location *</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={location}
            onChangeText={setLocation}
            placeholder="e.g. Gezira State, Sudan"
            placeholderTextColor={colors.mutedForeground}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Crop Type *</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={cropType}
            onChangeText={setCropType}
            placeholder="e.g. Wheat, Sorghum, Cotton"
            placeholderTextColor={colors.mutedForeground}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Area (hectares)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={areaHectares}
            onChangeText={setAreaHectares}
            placeholder="e.g. 5.5"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Soil Type</Text>
          <View style={styles.soilGrid}>
            {SOIL_TYPES.map(s => (
              <TouchableOpacity
                key={s.key}
                style={[
                  styles.soilChip,
                  {
                    backgroundColor: soilType === s.key ? colors.primary : colors.card,
                    borderColor: soilType === s.key ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => { setSoilType(s.key); Haptics.selectionAsync(); }}
              >
                <Text style={[styles.soilChipText, { color: soilType === s.key ? "#fff" : colors.foreground }]}>
                  {s.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Notes (optional)</Text>
          <TextInput
            style={[styles.input, styles.textarea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Any additional notes about this farm..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
          />
        </View>

        <TouchableOpacity
          style={[styles.createButton, { backgroundColor: colors.primary, opacity: isPending ? 0.7 : 1 }]}
          onPress={handleCreate}
          disabled={isPending}
          activeOpacity={0.85}
        >
          {isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Feather name="plus" size={18} color="#fff" />
              <Text style={styles.createButtonText}>Add Farm</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  field: {
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 7,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  textarea: {
    height: 80,
    textAlignVertical: "top",
    paddingTop: 12,
  },
  soilGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  soilChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  soilChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 8,
  },
  createButtonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
