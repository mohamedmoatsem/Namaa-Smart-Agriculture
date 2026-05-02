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
import { useLogin } from "@workspace/api-client-react";
import type { AuthUser } from "@/context/AuthContext";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { setAuth } = useAuth();
  const { t, isRTL } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const { mutate: login, isPending } = useLogin({
    mutation: {
      onSuccess: (data) => {
        setAuth(data.token, data.user as AuthUser);
        router.replace("/(tabs)");
      },
      onError: (err: Error) => {
        Alert.alert(t("loginFailed"), err.message || t("errorMsg"));
      },
    },
  });

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert(t("errorTitle"), t("emailPasswordRequired"));
      return;
    }
    login({ data: { email: email.trim().toLowerCase(), password } });
  };

  const textAlign = isRTL ? "right" : "left";

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* ── Hero gradient ── */}
      <LinearGradient
        colors={["#1A4D1E", "#2E7D32"]}
        style={[styles.hero, { paddingTop: insets.top + 32 }]}
      >
        <View style={styles.logoWrap}>
          <View style={styles.logoIcon}>
            <Text style={styles.logoEmoji}>🌱</Text>
          </View>
          <Text style={styles.appName}>{t("appName")}</Text>
          <Text style={styles.tagline}>{t("taglineFarming")}</Text>
        </View>
      </LinearGradient>

      {/* ── Form card ── */}
      <ScrollView
        style={styles.sheet}
        contentContainerStyle={[
          styles.sheetContent,
          { paddingBottom: insets.bottom + 32 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.formTitle, { color: colors.foreground, textAlign }]}>
          {t("welcomeBack")}
        </Text>
        <Text style={[styles.formSubtitle, { color: colors.mutedForeground, textAlign }]}>
          {t("signInAccount")}
        </Text>

        {/* Email */}
        <View style={[styles.fieldGroup, { borderColor: focusedField === "email" ? colors.primary : colors.border }]}>
          <Feather
            name="mail"
            size={18}
            color={focusedField === "email" ? colors.primary : colors.mutedForeground}
            style={isRTL ? styles.iconRTL : styles.iconLTR}
          />
          <TextInput
            style={[styles.fieldInput, { color: colors.foreground, textAlign }]}
            value={email}
            onChangeText={setEmail}
            placeholder={t("emailPlaceholder")}
            placeholderTextColor={colors.mutedForeground}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            onFocus={() => setFocusedField("email")}
            onBlur={() => setFocusedField(null)}
          />
        </View>

        {/* Password */}
        <View style={[styles.fieldGroup, { borderColor: focusedField === "password" ? colors.primary : colors.border }]}>
          <Feather
            name="lock"
            size={18}
            color={focusedField === "password" ? colors.primary : colors.mutedForeground}
            style={isRTL ? styles.iconRTL : styles.iconLTR}
          />
          <TextInput
            style={[styles.fieldInput, { color: colors.foreground, textAlign }]}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor={colors.mutedForeground}
            secureTextEntry={!showPassword}
            onFocus={() => setFocusedField("password")}
            onBlur={() => setFocusedField(null)}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
            <Feather name={showPassword ? "eye-off" : "eye"} size={18} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, isPending && { opacity: 0.7 }]}
          onPress={handleLogin}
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
              <Text style={styles.submitText}>{t("signIn")}</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
            {t("noAccount")}{" "}
          </Text>
          <Link href="/(auth)/register" asChild>
            <TouchableOpacity>
              <Text style={[styles.footerLink, { color: colors.primary }]}>
                {t("createAccountLink")}
              </Text>
            </TouchableOpacity>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingBottom: 48,
    paddingHorizontal: 24,
  },
  logoWrap: {
    alignItems: "center",
    gap: 10,
  },
  logoIcon: {
    width: 88,
    height: 88,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  logoEmoji: { fontSize: 44 },
  appName: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
  },
  sheet: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -28,
  },
  sheetContent: {
    paddingTop: 32,
    paddingHorizontal: 24,
  },
  formTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  formSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 28,
  },
  fieldGroup: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 12,
    backgroundColor: "#F8FAF8",
    paddingHorizontal: 14,
    height: 54,
    marginBottom: 14,
  },
  iconLTR: { marginRight: 10 },
  iconRTL: { marginLeft: 10 },
  fieldInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    height: 54,
  },
  eyeBtn: {
    padding: 4,
  },
  submitBtn: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 8,
    shadowColor: "#2E7D32",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitGradient: {
    height: 54,
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    marginTop: 24,
  },
  footerText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  footerLink: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
});
