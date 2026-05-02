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
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { useAnalyzeCropHealth } from "@workspace/api-client-react";

const CROP_KEYS = ["wheat", "sorghum", "sesame", "cotton", "maize", "millet", "groundnut", "other"] as const;

const SEVERITY_CONFIG = {
  healthy: { color: "#16A34A", bg: "#F0FDF4", gradients: ["#166534", "#16A34A"] as [string, string] },
  mild:    { color: "#D97706", bg: "#FFFBEB", gradients: ["#92400E", "#D97706"] as [string, string] },
  moderate:{ color: "#EA580C", bg: "#FFF7ED", gradients: ["#9A3412", "#EA580C"] as [string, string] },
  severe:  { color: "#DC2626", bg: "#FEF2F2", gradients: ["#991B1B", "#DC2626"] as [string, string] },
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
  const { t, isRTL } = useTranslation();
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
        Alert.alert(t("analysisFailedTitle"), err.message || t("errorMsg"));
      },
    },
  });

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") { Alert.alert(t("permissionRequired"), t("galleryPermission")); return; }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.5, base64: true });
    if (!res.canceled && res.assets[0]) { setImageUri(res.assets[0].uri); setImageBase64(res.assets[0].base64 ?? ""); setResult(null); }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") { Alert.alert(t("permissionRequired"), t("cameraPermission")); return; }
    const res = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.5, base64: true });
    if (!res.canceled && res.assets[0]) { setImageUri(res.assets[0].uri); setImageBase64(res.assets[0].base64 ?? ""); setResult(null); }
  };

  const handleAnalyze = () => {
    if (!imageUri) { Alert.alert(t("noImage"), t("noImageMsg")); return; }
    if (!selectedCrop) { Alert.alert(t("selectCropType"), t("selectCropMsg")); return; }
    analyze({ data: { imageBase64: imageBase64 || "placeholder", cropType: selectedCrop } });
  };

  const reset = () => { setImageUri(null); setImageBase64(""); setSelectedCrop(""); setResult(null); };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const textAlign = isRTL ? "right" : "left";
  const severityConfig = result ? SEVERITY_CONFIG[result.severity] : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 84 + 34 : 90 }}>

        {/* ── Gradient header ── */}
        <LinearGradient colors={["#1A4D1E", "#2E7D32"]} style={{ paddingTop: topPadding + 12, paddingBottom: 20, paddingHorizontal: 20 }}>
          <View style={[{ flexDirection: isRTL ? "row-reverse" : "row", alignItems: "center", gap: 12 }]}>
            <View style={styles.headerIcon}>
              <Feather name="activity" size={20} color="#fff" />
            </View>
            <View style={{ flex: 1, alignItems: isRTL ? "flex-end" : "flex-start" }}>
              <Text style={styles.headerTitle}>{t("cropHealthClinic")}</Text>
              <Text style={styles.headerSubtitle}>{t("clinicSubtitle")}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>

          {/* ── Image upload ── */}
          <View style={[styles.imageBox, { backgroundColor: colors.card, borderColor: imageUri ? "transparent" : colors.border }]}>
            {imageUri ? (
              <>
                <Image source={{ uri: imageUri }} style={styles.previewImage} />
                <TouchableOpacity style={styles.changeImgBtn} onPress={pickImage}>
                  <Feather name="edit-2" size={14} color="#fff" />
                  <Text style={styles.changeImgText}>{t("changeImage")}</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity style={styles.imagePlaceholder} onPress={pickImage} activeOpacity={0.9}>
                <View style={[styles.uploadIconBox, { backgroundColor: colors.secondary }]}>
                  <Feather name="upload" size={28} color={colors.primary} />
                </View>
                <Text style={[styles.uploadTitle, { color: colors.foreground }]}>{t("tapToUpload")}</Text>
                <Text style={[styles.uploadHint, { color: colors.mutedForeground }]}>{t("jpgPngLimit")}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* ── Image source buttons ── */}
          <View style={[styles.sourceRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
            <TouchableOpacity style={[styles.sourceBtn, { backgroundColor: colors.card, borderColor: colors.border, flexDirection: isRTL ? "row-reverse" : "row" }]} onPress={pickImage} activeOpacity={0.85}>
              <Feather name="image" size={16} color={colors.primary} />
              <Text style={[styles.sourceBtnText, { color: colors.primary }]}>{t("gallery")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.sourceBtn, { backgroundColor: colors.card, borderColor: colors.border, flexDirection: isRTL ? "row-reverse" : "row" }]} onPress={takePhoto} activeOpacity={0.85}>
              <Feather name="camera" size={16} color={colors.primary} />
              <Text style={[styles.sourceBtnText, { color: colors.primary }]}>{t("camera")}</Text>
            </TouchableOpacity>
          </View>

          {/* ── Crop selection ── */}
          <View style={[styles.cropCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.cardLabel, { color: colors.foreground, textAlign }]}>{t("cropType")}</Text>
            <View style={[styles.chipGrid, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
              {CROP_KEYS.map((crop) => (
                <TouchableOpacity
                  key={crop}
                  style={[styles.chip, { backgroundColor: selectedCrop === crop ? colors.primary : colors.secondary, borderColor: selectedCrop === crop ? colors.primary : "transparent" }]}
                  onPress={() => { setSelectedCrop(crop); Haptics.selectionAsync(); }}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipText, { color: selectedCrop === crop ? "#fff" : colors.foreground }]}>{t(crop as any)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ── Analyze button ── */}
          {!result && (
            <TouchableOpacity
              style={[styles.analyzeBtn, (!imageUri || !selectedCrop || isPending) && { opacity: 0.5 }]}
              onPress={handleAnalyze}
              disabled={!imageUri || !selectedCrop || isPending}
              activeOpacity={0.88}
            >
              <LinearGradient
                colors={["#1B5E20", "#2E7D32"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.analyzeBtnGrad, { flexDirection: isRTL ? "row-reverse" : "row" }]}
              >
                {isPending ? <ActivityIndicator color="#fff" /> : (
                  <>
                    <Feather name="search" size={18} color="#fff" />
                    <Text style={styles.analyzeBtnText}>{t("analyzePlant")}</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          )}

          {/* ── Result card ── */}
          {result && severityConfig && (
            <View style={[styles.resultCard, { backgroundColor: colors.card }]}>
              {/* Severity header */}
              <LinearGradient colors={severityConfig.gradients} style={styles.resultHeader}>
                <View style={[styles.resultHeaderRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                  <View style={styles.severityPill}>
                    <Text style={styles.severityPillText}>{t(result.severity as any)}</Text>
                  </View>
                  <Text style={styles.confidenceText}>{Math.round(result.confidence * 100)}% {t("confidence")}</Text>
                </View>
                <Text style={[styles.diseaseName, { textAlign }]}>{result.disease}</Text>
              </LinearGradient>

              {/* Body */}
              <View style={styles.resultBody}>
                <ResultSection label={t("recommendedTreatments")} items={result.treatments} dotColor={severityConfig.color} textAlign={textAlign} isRTL={isRTL} foreground={colors.foreground} muted={colors.mutedForeground} />
                <ResultSection label={t("preventionTips")} items={result.preventionTips} dotColor={colors.primary} textAlign={textAlign} isRTL={isRTL} foreground={colors.foreground} muted={colors.mutedForeground} />
              </View>
            </View>
          )}

          {result && (
            <TouchableOpacity style={[styles.resetBtn, { borderColor: colors.border, flexDirection: isRTL ? "row-reverse" : "row" }]} onPress={reset} activeOpacity={0.85}>
              <Feather name="refresh-cw" size={16} color={colors.primary} />
              <Text style={[styles.resetBtnText, { color: colors.primary }]}>{t("analyzeAnother")}</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function ResultSection({ label, items, dotColor, textAlign, isRTL, foreground, muted }: {
  label: string; items: string[]; dotColor: string; textAlign: any; isRTL: boolean; foreground: string; muted: string;
}) {
  return (
    <View style={{ marginTop: 16 }}>
      <Text style={[styles.resultSectionLabel, { color: muted, textAlign }]}>{label}</Text>
      {items.map((item, i) => (
        <View key={i} style={[styles.listRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
          <View style={[styles.listDot, { backgroundColor: dotColor }]} />
          <Text style={[styles.listText, { color: foreground, textAlign }]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  headerIcon: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center",
  },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSubtitle: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.75)", marginTop: 2 },

  imageBox: {
    height: 200, borderRadius: 16, borderWidth: 2, borderStyle: "dashed",
    overflow: "hidden", marginBottom: 12,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  previewImage: { width: "100%", height: "100%", resizeMode: "cover" },
  changeImgBtn: {
    position: "absolute", bottom: 12, right: 12,
    flexDirection: "row", alignItems: "center", gap: 6,
    backgroundColor: "rgba(0,0,0,0.55)", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
  },
  changeImgText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#fff" },
  imagePlaceholder: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  uploadIconBox: { width: 64, height: 64, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  uploadTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  uploadHint: { fontSize: 12, fontFamily: "Inter_400Regular" },

  sourceRow: { gap: 12, marginBottom: 20 },
  sourceBtn: {
    flex: 1, alignItems: "center", justifyContent: "center", gap: 7,
    paddingVertical: 12, borderRadius: 12, borderWidth: 1.5,
  },
  sourceBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },

  cropCard: {
    borderRadius: 16, padding: 16, marginBottom: 20,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  cardLabel: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 12 },
  chipGrid: { flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5 },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },

  analyzeBtn: {
    borderRadius: 14, overflow: "hidden", marginBottom: 20,
    shadowColor: "#2E7D32", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  analyzeBtnGrad: { alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 15 },
  analyzeBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },

  resultCard: {
    borderRadius: 18, overflow: "hidden", marginBottom: 12,
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5,
  },
  resultHeader: { padding: 18 },
  resultHeaderRow: { justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  severityPill: { backgroundColor: "rgba(255,255,255,0.25)", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  severityPillText: { fontSize: 12, fontFamily: "Inter_700Bold", color: "#fff", letterSpacing: 0.5 },
  confidenceText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.9)" },
  diseaseName: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff", lineHeight: 26 },
  resultBody: { padding: 18 },
  resultSectionLabel: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 10 },
  listRow: { alignItems: "flex-start", gap: 10, marginBottom: 8 },
  listDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6 },
  listText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 21 },

  resetBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    marginBottom: 20, paddingVertical: 13, borderRadius: 12, borderWidth: 1.5,
  },
  resetBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
