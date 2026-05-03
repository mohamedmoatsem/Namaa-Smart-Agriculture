/**
 * AppLogo — Kufic-style logo for نماء (Namaa)
 *
 * Uses Reem Kufi — a modern Kufic Arabic typeface with soft, rounded geometry —
 * to render the brand mark across the app.
 *
 * Props
 * ─────
 *  size     : "lg" (login/splash) | "md" (register) | "sm" (compact)
 *  variant  : "light" on dark bg | "dark" on light bg
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface AppLogoProps {
  size?: "lg" | "md" | "sm";
  variant?: "light" | "dark";
}

const SCALE = { lg: 1, md: 0.82, sm: 0.65 };

export function AppLogo({ size = "lg", variant = "light" }: AppLogoProps) {
  const sc = SCALE[size];
  const isLight = variant === "light";

  const primary   = isLight ? "#FFFFFF"                 : "#1B5E20";
  const secondary = isLight ? "rgba(255,255,255,0.82)"  : "#2E7D32";
  const muted     = isLight ? "rgba(255,255,255,0.58)"  : "#4E7A50";
  const accent    = isLight ? "rgba(255,255,255,0.35)"  : "#A5D6A7";

  return (
    <View style={styles.root}>

      {/* ── Ornamental top mark ── */}
      <View style={styles.ornamentRow}>
        <View style={[styles.ornamentLine, { backgroundColor: accent, width: 28 * sc }]} />
        <Text style={[styles.ornamentDiamond, { color: accent, fontSize: 10 * sc }]}>◆</Text>
        <View style={[styles.ornamentLine, { backgroundColor: accent, width: 28 * sc }]} />
      </View>

      {/* ── Main logotype: نماء ── */}
      <Text
        style={[
          styles.logotype,
          {
            color: primary,
            fontSize: 62 * sc,
            letterSpacing: 6 * sc,
            textShadowColor: isLight ? "rgba(0,0,0,0.18)" : "transparent",
            textShadowOffset: { width: 0, height: 2 * sc },
            textShadowRadius: 6 * sc,
          },
        ]}
      >
        نماء
      </Text>

      {/* ── Curved divider ── */}
      <View style={[styles.dividerRow, { marginVertical: 8 * sc }]}>
        <View style={[styles.dividerArm, { backgroundColor: accent, width: 18 * sc }]} />
        <View style={[styles.dividerCurve, { borderColor: accent, width: 36 * sc, height: 10 * sc }]} />
        <Text style={[styles.dividerLeaf, { color: accent, fontSize: 14 * sc }]}>🌿</Text>
        <View style={[styles.dividerCurve, styles.dividerCurveRight, { borderColor: accent, width: 36 * sc, height: 10 * sc }]} />
        <View style={[styles.dividerArm, { backgroundColor: accent, width: 18 * sc }]} />
      </View>

      {/* ── Subtitle: الزراعة الذكية في السودان ── */}
      <Text
        style={[
          styles.subtitle,
          {
            color: secondary,
            fontSize: 15 * sc,
            letterSpacing: 1.2 * sc,
          },
        ]}
      >
        الزراعة الذكية في السودان
      </Text>

      {/* ── Tagline separator ── */}
      <View style={[styles.taglineSep, { marginVertical: 7 * sc }]}>
        <Text style={[styles.taglineDot, { color: muted, fontSize: 5 * sc }]}>◉</Text>
        <Text style={[styles.taglineDot, { color: muted, fontSize: 5 * sc }]}>◉</Text>
        <Text style={[styles.taglineDot, { color: muted, fontSize: 5 * sc }]}>◉</Text>
      </View>

      {/* ── Tagline: التكنولوجيا في خدمة الأرض ── */}
      <Text
        style={[
          styles.tagline,
          {
            color: muted,
            fontSize: 12 * sc,
            letterSpacing: 0.8 * sc,
          },
        ]}
      >
        التكنولوجيا في خدمة الأرض
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    gap: 0,
  },

  ornamentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  ornamentLine: {
    height: 1,
    borderRadius: 1,
  },
  ornamentDiamond: {
    fontFamily: "ReemKufi_400Regular",
  },

  logotype: {
    fontFamily: "ReemKufi_700Bold",
    includeFontPadding: false,
    textAlign: "center",
  },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dividerArm: {
    height: 1,
    borderRadius: 1,
  },
  dividerCurve: {
    borderBottomWidth: 1,
    borderRadius: 50,
  },
  dividerCurveRight: {
    // mirror — same style
  },
  dividerLeaf: {
    lineHeight: 16,
  },

  subtitle: {
    fontFamily: "ReemKufi_500Medium",
    textAlign: "center",
  },

  taglineSep: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  taglineDot: {
    lineHeight: 10,
  },

  tagline: {
    fontFamily: "ReemKufi_400Regular",
    textAlign: "center",
  },
});
