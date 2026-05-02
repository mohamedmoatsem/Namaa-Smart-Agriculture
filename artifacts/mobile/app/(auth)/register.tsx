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
import { Link, useRouter } from "expo-router";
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
    register({ data: { name: name.trim(), email: email.trim().toLowerCase(), password, location: location.trim() || undefined } });
  };

  const textAlign = isRTL ? "right" : "left";

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={[styles.iconContainer, { backgroundColor: colors.primary }]}>
            <Text style={styles.iconText}>🌾</Text>
          </View>
          <Text style={[styles.appName, { color: colors.primary }]}>{t("appName")}</Text>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>{t("taglineJoin")}</Text>
        </View>

        <View style={[styles.form, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.foreground, textAlign }]}>{t("createYourAccount")}</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground, textAlign }]}>{t("startFarming")}</Text>

          {[
            { label: t("fullName"), value: name, setter: setName, placeholder: t("fullNamePlaceholder"), keyboard: "default" as const, cap: "words" as const },
            { label: t("email"), value: email, setter: setEmail, placeholder: t("emailPlaceholder"), keyboard: "email-address" as const, cap: "none" as const },
            { label: t("password"), value: password, setter: setPassword, placeholder: t("passwordPlaceholder"), keyboard: "default" as const, cap: "none" as const, secure: true },
            { label: t("locationOptional"), value: location, setter: setLocation, placeholder: t("locationPlaceholder"), keyboard: "default" as const, cap: "words" as const },
          ].map(({ label, value, setter, placeholder, keyboard, cap, secure }) => (
            <View key={label} style={styles.field}>
              <Text style={[styles.label, { color: colors.foreground, textAlign }]}>{label}</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.foreground, textAlign }]}
                value={value}
                onChangeText={setter}
                placeholder={placeholder}
                placeholderTextColor={colors.mutedForeground}
                keyboardType={keyboard}
                autoCapitalize={cap}
                autoCorrect={false}
                secureTextEntry={secure}
              />
            </View>
          ))}

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }, isPending && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={isPending}
            activeOpacity={0.8}
          >
            {isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>{t("createAccount")}</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.mutedForeground }]}>{t("alreadyAccount")} </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity>
                <Text style={[styles.link, { color: colors.primary }]}>{t("signInLink")}</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 24 },
  header: { alignItems: "center", marginBottom: 32 },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  iconText: { fontSize: 32 },
  appName: { fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 4 },
  tagline: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  form: {
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  title: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 4 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 24 },
  field: { marginBottom: 16 },
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  button: { borderRadius: 12, paddingVertical: 15, alignItems: "center", marginTop: 8 },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 20, flexWrap: "wrap" },
  footerText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  link: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
