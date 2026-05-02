/**
 * LanguageContext
 *
 * UI language management for Namaa (نماء).
 * - Default language: Arabic (ar) — Sudanese market
 * - Server/code stays in English for technical stability
 * - RTL is applied before first render on native; CSS direction on web
 *
 * Adding a new language:
 *   1. Add its key to `lib/i18n.ts`
 *   2. Add it to the `Language` type and `LANGUAGES` list below
 *   3. Done — the switcher in ProfileScreen picks it up automatically
 */

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Alert, I18nManager, Platform, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { reloadAppAsync } from "expo";
import { translations, type Language, type TranslationKey } from "@/lib/i18n";

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = "farmassist_language";

/** Default language shown on first install */
const DEFAULT_LANGUAGE: Language = "ar";

/** All supported languages — extend this list when adding a new locale */
export const LANGUAGES: { code: Language; label: string; nativeLabel: string }[] =
  [
    { code: "ar", label: "Arabic", nativeLabel: "العربية" },
    { code: "en", label: "English", nativeLabel: "English" },
  ];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function applyRTL(lang: Language) {
  if (Platform.OS === "web") return; // web handles direction via CSS
  const shouldBeRTL = lang === "ar";
  if (I18nManager.isRTL !== shouldBeRTL) {
    I18nManager.allowRTL(shouldBeRTL);
    I18nManager.forceRTL(shouldBeRTL);
  }
}

/** Synchronously apply RTL for the Arabic default before first render */
applyRTL(DEFAULT_LANGUAGE);

// ─── Context ──────────────────────────────────────────────────────────────────

interface LanguageContextValue {
  language: Language;
  isRTL: boolean;
  /** Translate a UI key to the current language string */
  t: (key: TranslationKey) => string;
  /** Switch language — shows a restart prompt on native */
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(DEFAULT_LANGUAGE);
  const [ready, setReady] = useState(false);
  const initialized = useRef(false);

  // On mount: read stored preference; switch only when explicitly saved
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      const valid = LANGUAGES.map((l) => l.code);
      if (stored && valid.includes(stored as Language) && stored !== DEFAULT_LANGUAGE) {
        const lang = stored as Language;
        applyRTL(lang);
        setLanguageState(lang);
      }
      setReady(true);
    });
  }, []);

  const setLanguage = (lang: Language) => {
    if (lang === language) return;

    const targetLang = LANGUAGES.find((l) => l.code === lang);
    const currentLang = LANGUAGES.find((l) => l.code === language);

    Alert.alert(
      lang === "ar" ? "تغيير اللغة" : "Switch Language",
      lang === "ar"
        ? `التبديل إلى ${targetLang?.nativeLabel}. سيُعاد تشغيل التطبيق.`
        : `Switch to ${targetLang?.nativeLabel}. The app will restart.`,
      [
        { text: lang === "ar" ? "إلغاء" : "Cancel", style: "cancel" },
        {
          text: lang === "ar" ? "إعادة التشغيل" : "Restart",
          onPress: async () => {
            await AsyncStorage.setItem(STORAGE_KEY, lang);
            applyRTL(lang);
            await reloadAppAsync();
          },
        },
      ],
    );
  };

  const isRTL = language === "ar";

  const t = (key: TranslationKey): string =>
    translations[language]?.[key] ?? translations[DEFAULT_LANGUAGE]?.[key] ?? String(key);

  // Avoid flash of wrong-language content on first render
  if (!ready) {
    return <View style={{ flex: 1 }} />;
  }

  return (
    <LanguageContext.Provider value={{ language, isRTL, t, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}
