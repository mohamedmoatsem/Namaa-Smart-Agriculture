import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useAnalyzeCropHealth } from "@workspace/api-client-react";

const CROP_TYPES = ["Wheat", "Sorghum", "Sesame", "Cotton", "Maize", "Millet", "Groundnut", "Other"];

const SEVERITY_CONFIG = {
  healthy: { color: "#2E7D32", bg: "#E8F5E9", label: "Healthy" },
  mild: { color: "#F57C00", bg: "#FFF3E0", label: "Mild Issue" },
  moderate: { color: "#E65100", bg: "#FBE9E7", label: "Moderate" },
  severe: { color: "#C62828", bg: "#FFEBEE", label: "Severe" },
};

interface AnalysisResult {
  disease: string;
  confidence: number;
  severity: "healthy" | "mild" | "moderate" | "severe";
  treatments: string[];
  preventionTips: string[];
  recordId: number;
}

export default function ClinicScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string>("");
  const [selectedCrop, setSelectedCrop] = useState<string>("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const { mutate: analyze, isPending } = useAnalyzeCropHealth({
    mutation: {
      onSuccess: (data) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setResult(data as AnalysisResult);
      },
      onError: (err: Error) => {
        Alert.alert("Analysis Failed", err.message || "Could not analyze the image");
      },
    },
  });

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Please allow access to your photo library");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 ?? "");
      setResult(null);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Please allow camera access");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 ?? "");
      setResult(null);
    }
  };

  const handleAnalyze = () => {
    if (!imageUri) {
      Alert.alert("No Image", "Please select or take a photo first");
      return;
    }
    if (!selectedCrop) {
      Alert.alert("Select Crop", "Please select your crop type");
      return;
    }
    analyze({ data: { imageBase64: imageBase64 || "placeholder", cropType: selectedCrop } });
  };

  const reset = () => {
    setImageUri(null);
    setImageBase64("");
    setSelectedCrop("");
    setResult(null);
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const severityConfig = result ? SEVERITY_CONFIG[result.severity] : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 84 + 34 : 80 }}
      >
        <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
          <Text style={[styles.title, { color: colors.foreground }]}>Crop Health Clinic</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Upload a leaf image for AI disease detection
          </Text>
        </View>

        {/* Image Upload Area */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.imageBox, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={pickImage}
            activeOpacity={0.9}
          >
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.previewImage} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <View style={[styles.uploadIcon, { backgroundColor: colors.primary + "15" }]}>
                  <Feather name="camera" size={32} color={colors.primary} />
                </View>
                <Text style={[styles.uploadText, { color: colors.foreground }]}>Tap to upload leaf photo</Text>
                <Text style={[styles.uploadSubtext, { color: colors.mutedForeground }]}>JPG, PNG up to 10MB</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.imageActions}>
            <TouchableOpacity
              style={[styles.imageActionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={pickImage}
            >
              <Feather name="image" size={16} color={colors.primary} />
              <Text style={[styles.imageActionText, { color: colors.primary }]}>Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.imageActionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={takePhoto}
            >
              <Feather name="camera" size={16} color={colors.primary} />
              <Text style={[styles.imageActionText, { color: colors.primary }]}>Camera</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Crop Type Selection */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Crop Type</Text>
          <View style={styles.cropGrid}>
            {CROP_TYPES.map((crop) => (
              <TouchableOpacity
                key={crop}
                style={[
                  styles.cropChip,
                  {
                    backgroundColor: selectedCrop === crop ? colors.primary : colors.card,
                    borderColor: selectedCrop === crop ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  setSelectedCrop(crop);
                  Haptics.selectionAsync();
                }}
              >
                <Text style={[styles.cropChipText, { color: selectedCrop === crop ? "#fff" : colors.foreground }]}>
                  {crop}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Analyze Button */}
        {!result && (
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.analyzeButton, { backgroundColor: colors.primary }, (!imageUri || !selectedCrop || isPending) && styles.disabled]}
              onPress={handleAnalyze}
              disabled={!imageUri || !selectedCrop || isPending}
              activeOpacity={0.85}
            >
              {isPending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Feather name="search" size={18} color="#fff" />
                  <Text style={styles.analyzeButtonText}>Analyze Plant</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Result */}
        {result && severityConfig && (
          <View style={styles.section}>
            <View style={[styles.resultCard, { backgroundColor: colors.card }]}>
              <View style={[styles.severityHeader, { backgroundColor: severityConfig.bg }]}>
                <View style={[styles.severityBadge, { backgroundColor: severityConfig.color }]}>
                  <Text style={styles.severityBadgeText}>{severityConfig.label}</Text>
                </View>
                <Text style={[styles.confidenceText, { color: severityConfig.color }]}>
                  {Math.round(result.confidence * 100)}% confidence
                </Text>
              </View>

              <View style={styles.resultBody}>
                <Text style={[styles.diseaseName, { color: colors.foreground }]}>{result.disease}</Text>

                <Text style={[styles.resultLabel, { color: colors.mutedForeground }]}>Recommended Treatments</Text>
                {result.treatments.map((t, i) => (
                  <View key={i} style={styles.listItem}>
                    <View style={[styles.bullet, { backgroundColor: severityConfig.color }]} />
                    <Text style={[styles.listText, { color: colors.foreground }]}>{t}</Text>
                  </View>
                ))}

                <Text style={[styles.resultLabel, { color: colors.mutedForeground, marginTop: 16 }]}>Prevention Tips</Text>
                {result.preventionTips.map((t, i) => (
                  <View key={i} style={styles.listItem}>
                    <View style={[styles.bullet, { backgroundColor: colors.primary }]} />
                    <Text style={[styles.listText, { color: colors.foreground }]}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>

            <TouchableOpacity
              style={[styles.resetButton, { borderColor: colors.border }]}
              onPress={reset}
            >
              <Feather name="refresh-cw" size={16} color={colors.primary} />
              <Text style={[styles.resetText, { color: colors.primary }]}>Analyze Another</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  imageBox: {
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: "dashed",
    overflow: "hidden",
    height: 200,
  },
  previewImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  uploadIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  uploadSubtext: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  imageActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
  },
  imageActionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  imageActionText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  sectionLabel: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 12,
  },
  cropGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  cropChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  cropChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  analyzeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  analyzeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  disabled: { opacity: 0.5 },
  resultCard: {
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  severityHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  severityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  severityBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  confidenceText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  resultBody: {
    padding: 16,
  },
  diseaseName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    marginBottom: 16,
  },
  resultLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  listItem: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 8,
    alignItems: "flex-start",
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 5,
  },
  listText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 14,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  resetText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
