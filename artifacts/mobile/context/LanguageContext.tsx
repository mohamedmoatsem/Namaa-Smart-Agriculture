import React, { createContext, useContext, useEffect, useState } from "react";
import { I18nManager, Alert, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { reloadAppAsync } from "expo";
import { translations, type Language, type TranslationKey } from "@/lib/i18n";

const LANG_KEY = "app_language";

interface LanguageContextValue {
  language: Language;
  isRTL: boolean;
  t: (key: TranslationKey) => string;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    AsyncStorage.getItem(LANG_KEY).then((stored) => {
      if (stored === "ar" || stored === "en") {
        setLanguageState(stored);
        applyRTL(stored);
      }
    });
  }, []);

  const applyRTL = (lang: Language) => {
    const rtl = lang === "ar";
    if (Platform.OS !== "web") {
      I18nManager.allowRTL(rtl);
      I18nManager.forceRTL(rtl);
    }
  };

  const setLanguage = (lang: Language) => {
    if (lang === language) return;
    Alert.alert(
      lang === "ar" ? "تغيير اللغة" : "Switch Language",
      lang === "ar"
        ? "سيُعاد تشغيل التطبيق لتطبيق اللغة العربية."
        : "The app will restart to apply English.",
      [
        {
          text: lang === "ar" ? "إلغاء" : "Cancel",
          style: "cancel",
        },
        {
          text: lang === "ar" ? "إعادة التشغيل" : "Restart Now",
          onPress: async () => {
            await AsyncStorage.setItem(LANG_KEY, lang);
            applyRTL(lang);
            await reloadAppAsync();
          },
        },
      ],
    );
  };

  const isRTL = language === "ar";

  const t = (key: TranslationKey): string => {
    return translations[language][key] ?? translations.en[key] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ language, isRTL, t, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
