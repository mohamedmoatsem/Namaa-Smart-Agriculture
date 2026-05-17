import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Link, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/context/AuthContext";
import { useRegister } from "@workspace/api-client-react";
import type { AuthUser } from "@/context/AuthContext";

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { setAuth } = useAuth();
  const { t, isRTL } = useTranslation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [location, setLocation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  const { mutate: register, isPending } = useRegister({
    mutation: {
      onSuccess: (data) => {
        setAuth(data.token, data.user as AuthUser);
        router.replace("/(tabs)");
      },
      onError: (err: Error) => {
        Alert.alert(t("registrationFailed"), err.message || t("errorMsg"));
      },
    },
  });

  const handleRegister = () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert(t("errorTitle"), t("allFieldsRequired"));
      return;
    }
    if (password.length < 6) {
      Alert.alert(t("errorTitle"), t("passwordMinLength"));
      return;
    }
    register({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        location: location.trim() || undefined,
      },
    });
  };

  const textAlign = isRTL ? "right" : "left";
  const icon = (isRTL ? styles.iconRTL : styles.iconLTR);

  const Field = ({
    id, iconName, value, onChangeText, placeholder, keyboard, cap, secure,
  }: {
    id: string; iconName: string; value: string;
    onChangeText: (v: string) => void; placeholder: string;
    keyboard?: any; cap?: any; secure?: boolean;
  }) => (
    <View style={[styles.fieldGroup, { borderColor: focused === id ? colors.primary : colors.border }]}>
      <Feather
        name={iconName as any}
        size={18}
        color={focused === id ? colors.primary : colors.mutedForeground}
        style={icon}
      />
      <TextInput
        style={[styles.fieldInput, { color: colors.foreground, textAlign }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        keyboardType={keyboard}
        autoCapitalize={cap ?? "none"}
        autoCorrect={false}
        secureTextEntry={secure && !showPassword}
        onFocus={() => setFocused(id)}
        onBlur={() => setFocused(null)}
      />
      {secure && (
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
          <Feather name={showPassword ? "eye-off" : "eye"} size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Hero */}
      <LinearGradient
        colors={["#1A4D1E", "#2E7D32"]}
        style={[styles.hero, { paddingTop: insets.top + 24 }]}
      >
        <View style={styles.logoWrap}>
          <View style={styles.logoIcon}>
            <Text style={styles.logoEmoji}>🌱</Text>
          </View>
          <Text style={styles.appName}>{t("appName")}</Text>
          <Text style={styles.tagline}>{t("taglineJoin")}</Text>
        </View>
      </LinearGradient>

      {/* Form card */}
      <ScrollView
        style={styles.sheet}
        contentContainerStyle={[styles.sheetContent, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.formTitle, { color: colors.foreground, textAlign }]}>{t("createYourAccount")}</Text>
        <Text style={[styles.formSubtitle, { color: colors.mutedForeground, textAlign }]}>{t("startFarming")}</Text>

        <Field id="name" iconName="user" value={name} onChangeText={setName} placeholder={t("fullNamePlaceholder")} cap="words" />
        <Field id="email" iconName="mail" value={email} onChangeText={setEmail} placeholder={t("emailPlaceholder")} keyboard="email-address" />
        <Field id="password" iconName="lock" value={password} onChangeText={setPassword} placeholder={t("passwordPlaceholder")} secure />
        <Field id="location" iconName="map-pin" value={location} onChangeText={setLocation} placeholder={t("locationPlaceholder")} cap="words" />

        <TouchableOpacity
          style={[styles.submitBtn, isPending && { opacity: 0.7 }]}
          onPress={handleRegister}
          disabled={isPending}
          activeOpacity={0.88}
        >
          <LinearGradient
            colors={["#2E7D32", "#43A047"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.submitGradient}
          >
            {isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitText}>{t("createAccount")}</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>{t("alreadyAccount")} </Text>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity>
              <Text style={[styles.footerLink, { color: colors.primary }]}>{t("signInLink")}</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: { paddingBottom: 44, paddingHorizontal: 24 },
  logoWrap: { alignItems: "center", gap: 8 },
  logoIcon: {
    width: 76, height: 76, borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center", justifyContent: "center", marginBottom: 4,
  },
  logoEmoji: { fontSize: 36 },
  appName: { fontSize: 30, fontFamily: "Inter_700Bold", color: "#fff", letterSpacing: 0.5 },
  tagline: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.75)", textAlign: "center" },
  sheet: {
    flex: 1, backgroundColor: "#fff",
    borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: -28,
  },
  sheetContent: { paddingTop: 28, paddingHorizontal: 24 },
  formTitle: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 4 },
  formSubtitle: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 24 },
  fieldGroup: {
    flexDirection: "row", alignItems: "center",
    borderWidth: 1.5, borderRadius: 12,
    backgroundColor: "#F8FAF8",
    paddingHorizontal: 14, height: 52, marginBottom: 12,
  },
  iconLTR: { marginRight: 10 },
  iconRTL: { marginLeft: 10 },
  fieldInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", height: 52 },
  eyeBtn: { padding: 4 },
  submitBtn: {
    borderRadius: 14, overflow: "hidden", marginTop: 8,
    shadowColor: "#2E7D32", shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  submitGradient: { height: 54, alignItems: "center", justifyContent: "center" },
  submitText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold", letterSpacing: 0.3 },
  footer: { flexDirection: "row", justifyContent: "center", flexWrap: "wrap", marginTop: 22 },
  footerText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  footerLink: { fontSize: 14, fontFamily: "Inter_700Bold" },
});
